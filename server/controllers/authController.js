import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import { isDBConnected } from '../config/db.js';
import {
  generateBase32Secret,
  getJwtSecret,
  stripHtmlTags,
  validateAvatarDataUrl,
  verifyTotpCode,
} from '../config/security.js';
import { resolveMfaState, resolveResetTokenState } from '../config/stateMachines.js';
import {
  CSRF_COOKIE_NAME,
  getCookieBaseOptions,
  issueCsrfToken,
  SESSION_COOKIE_NAME,
} from '../middleware/securityMiddleware.js';

const fallbackResetStore = new Map();

const getSeedPassword = (role) => {
  if (role === 'admin') return process.env.SEED_ADMIN_PASSWORD || 'EsAdm!2026#Vault9xQ';
  if (role === 'exhibitor') return process.env.SEED_EXHIBITOR_PASSWORD || 'EsExh!2026#Vault4kP';
  return process.env.SEED_ATTENDEE_PASSWORD || 'EsAtt!2026#Vault7mN';
};

const fallbackUserStore = new Map([
  [
    'elena.vance@deeptech.io',
    {
      _id: 'usr_demo_elena',
      name: 'Dr. Elena Vance',
      email: 'elena.vance@deeptech.io',
      password: getSeedPassword('attendee'),
      role: 'attendee',
      company: 'DeepTech Ventures',
      phone: '+1 (415) 555-0142',
      profileImage: '',
      badgePassId: 'VIP-948210',
      mfaEnabled: false,
      mfaSecret: '',
      mfaTempSecret: '',
    },
  ],
  [
    'marcus@nvidia-robotics.com',
    {
      _id: 'usr_demo_marcus',
      name: 'Marcus Sterling',
      email: 'marcus@nvidia-robotics.com',
      password: getSeedPassword('exhibitor'),
      role: 'exhibitor',
      company: 'NVIDIA Robotics Labs',
      phone: '+1 (408) 555-0199',
      profileImage: '',
      badgePassId: 'EXH-772104',
      mfaEnabled: false,
      mfaSecret: '',
      mfaTempSecret: '',
    },
  ],
  [
    'admin@eventsphere.io',
    {
      _id: 'usr_demo_admin',
      name: 'EventSphere Admin',
      email: 'admin@eventsphere.io',
      password: getSeedPassword('admin'),
      role: 'admin',
      company: 'EventSphere Management Inc.',
      phone: '+1 (415) 555-0100',
      profileImage: '',
      badgePassId: 'ADM-100001',
      mfaEnabled: false,
      mfaSecret: '',
      mfaTempSecret: '',
    },
  ],
]);

export const getFallbackUserByEmail = (email) =>
  fallbackUserStore.get(String(email || '').toLowerCase().trim()) || null;

const serializeUser = (user) => ({
  id: user._id || user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  company: user.company || '',
  phone: user.phone || '',
  profileImage: user.profileImage || '',
  badgePassId: user.badgePassId || '',
  mfaEnabled: Boolean(user.mfaEnabled),
});

const isStrongPassword = (pw) =>
  typeof pw === 'string' &&
  pw.length >= 8 &&
  /[A-Z]/.test(pw) &&
  /[a-z]/.test(pw) &&
  /([0-9]|[^A-Za-z0-9])/.test(pw);

const generateToken = (user, expiresIn = process.env.JWT_EXPIRE || '7d', type = 'session') =>
  jwt.sign(
    {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company || '',
      type,
    },
    getJwtSecret(),
    { expiresIn }
  );

const issueSessionResponse = (res, user, statusCode = 200, extra = {}) => {
  const token = generateToken(user, process.env.JWT_EXPIRE || '7d', 'session');
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...getCookieBaseOptions(true),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  const csrfToken = issueCsrfToken(res);

  return res.status(statusCode).json({
    success: true,
    csrfToken,
    user: serializeUser(user),
    ...extra,
  });
};

const sendRecoveryEmailIfConfigured = async (toEmail, resetCode) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: SMTP_FROM || `EventSphere Security <${SMTP_USER}>`,
    to: toEmail,
    subject: 'EventSphere Password Reset Code',
    text: `Your EventSphere password recovery code is ${resetCode}. It expires in 15 minutes.`,
    html: `<p>Your EventSphere password recovery code is <strong>${resetCode}</strong>. It expires in 15 minutes.</p>`,
  });
  return true;
};

// @desc    Issue CSRF double-submit cookie & token
// @route   GET /api/auth/csrf-token
// @access  Public
export const getCsrfToken = (req, res) => {
  res.set('Cache-Control', 'no-store');
  const csrfToken = issueCsrfToken(res);
  res.status(200).json({ success: true, csrfToken });
};

const resolvePublicRegistrationRole = (requestedRole, inviteCode) => {
  if (requestedRole === 'admin') {
    const allowUnrestrictedAdmin = process.env.ALLOW_ADMIN_SIGNUP === 'true';
    const configuredInvite = process.env.ORGANIZER_INVITE_CODE;
    const validInvite =
      Boolean(configuredInvite) &&
      typeof inviteCode === 'string' &&
      inviteCode.length === configuredInvite.length &&
      crypto.timingSafeEqual(Buffer.from(inviteCode), Buffer.from(configuredInvite));

    if (!allowUnrestrictedAdmin && !validInvite) {
      return {
        allowed: false,
        message:
          'Organizer accounts cannot be self-assigned publicly. Register as Attendee or Exhibitor, or use an administrator invite.',
      };
    }
    return { allowed: true, role: 'admin' };
  }

  return {
    allowed: true,
    role: requestedRole === 'exhibitor' ? 'exhibitor' : 'attendee',
  };
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, company, phone, profileImage, inviteCode } = req.body;

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password must be valid text values.',
      });
    }

    const cleanName = stripHtmlTags(name).trim();
    const normalizedEmail = email.toLowerCase().trim();

    if (!cleanName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.',
      });
    }

    let safeAvatar = '';
    if (profileImage !== undefined && profileImage !== '') {
      const check = validateAvatarDataUrl(profileImage);
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }
      safeAvatar = check.value;
    }

    const roleCheck = resolvePublicRegistrationRole(role, inviteCode);
    if (!roleCheck.allowed) {
      return res.status(403).json({ success: false, message: roleCheck.message });
    }
    const safeRole = roleCheck.role;
    const cleanCompany = typeof company === 'string' ? stripHtmlTags(company).trim() : '';
    const cleanPhone = typeof phone === 'string' ? stripHtmlTags(phone).trim() : '';

    if (isDBConnected()) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      const user = await User.create({
        name: cleanName,
        email: normalizedEmail,
        password,
        role: safeRole,
        authProvider: 'local',
        company: cleanCompany,
        phone: cleanPhone,
        profileImage: safeAvatar,
      });

      return issueSessionResponse(res, user, 201);
    }

    if (fallbackUserStore.has(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const memUser = {
      _id: 'usr_' + Date.now(),
      name: cleanName,
      email: normalizedEmail,
      password,
      role: safeRole,
      authProvider: 'local',
      company: cleanCompany,
      phone: cleanPhone,
      profileImage: safeAvatar,
      badgePassId: 'PASS-' + Math.floor(Math.random() * 900000 + 100000),
      mfaEnabled: false,
      mfaSecret: '',
      mfaTempSecret: '',
    };
    fallbackUserStore.set(normalizedEmail, memUser);

    return issueSessionResponse(res, memUser, 201);
  } catch (err) {
    next(err);
  }
};

// @desc    Authenticate user & set HttpOnly cookie (or challenge with MFA)
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Email and password must be valid strings.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    let user = null;
    if (isDBConnected()) {
      user = await User.findOne({ email: normalizedEmail }).select('+password +mfaSecret');
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }
    } else {
      user = fallbackUserStore.get(normalizedEmail);
      if (!user || user.password !== password) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }
    }

    if (user.mfaEnabled && user.mfaSecret) {
      const mfaToken = generateToken(user, '5m', 'mfa_pending');
      return res.status(200).json({
        success: true,
        mfaRequired: true,
        mfaToken,
        message: 'Multi-factor authenticator verification required.',
      });
    }

    return issueSessionResponse(res, user, 200);
  } catch (err) {
    next(err);
  }
};

// @desc    Development-only 1-tap Demo Login (keeps credentials strictly server-side)
// @route   POST /api/auth/demo
// @access  Public (Development / Non-Production Only)
export const demoLogin = async (req, res, next) => {
  try {
    const allowDemo =
      process.env.ALLOW_DEMO_LOGIN === 'true' ||
      (process.env.NODE_ENV !== 'production' && process.env.DISABLE_DEMO_LOGIN !== 'true');

    if (!allowDemo) {
      return res.status(403).json({
        success: false,
        message: 'Demo login shortcuts are disabled in production environments.',
      });
    }

    const { role } = req.body;
    const targetRole = ['attendee', 'exhibitor', 'admin'].includes(role) ? role : 'attendee';
    const demoEmails = {
      admin: 'admin@eventsphere.io',
      exhibitor: 'marcus@nvidia-robotics.com',
      attendee: 'elena.vance@deeptech.io',
    };
    const email = demoEmails[targetRole];

    let user = null;
    if (isDBConnected()) {
      user = await User.findOne({ email });
    } else {
      user = fallbackUserStore.get(email);
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Seeded demo user not found.',
      });
    }

    return issueSessionResponse(res, user, 200);
  } catch (err) {
    next(err);
  }
};

// @desc    Continue / Sign in or Register with social provider (Google, GitHub, OnlyFans)
// @route   POST /api/auth/oauth
// @access  Public (Simulated OAuth restricted when demo auth disabled in production; blocks existing account takeover)
export const oauthContinue = async (req, res, next) => {
  try {
    const allowSimulatedOAuth =
      process.env.ALLOW_DEMO_LOGIN === 'true' ||
      (process.env.NODE_ENV !== 'production' && process.env.DISABLE_DEMO_LOGIN !== 'true');

    if (!allowSimulatedOAuth) {
      return res.status(403).json({
        success: false,
        message: 'Unverified social sign-in is disabled in strict production mode.',
      });
    }

    const { provider, email, name, role, company, profileImage, inviteCode } = req.body;
    const normalizedProvider = typeof provider === 'string' ? provider.toLowerCase().trim() : '';
    const allowedProviders = ['google', 'github', 'onlyfans'];

    if (!allowedProviders.includes(normalizedProvider)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported social login provider. Use Google, GitHub, or OnlyFans.',
      });
    }

    const roleCheck = resolvePublicRegistrationRole(role, inviteCode);
    if (!roleCheck.allowed) {
      return res.status(403).json({ success: false, message: roleCheck.message });
    }
    const safeRole = roleCheck.role;
    const providerTitle =
      normalizedProvider === 'github'
        ? 'GitHub'
        : normalizedProvider === 'onlyfans'
        ? 'OnlyFans'
        : 'Google';

    const defaultEmails = {
      google: 'alex.morgan@gmail.com',
      github: 'dev.jordan@github.users.io',
      onlyfans: 'creator.sam@onlyfans.social',
    };
    const defaultNames = {
      google: 'Alex Morgan',
      github: 'Jordan Rivera',
      onlyfans: 'Sam Carter',
    };

    const normalizedEmail = (typeof email === 'string' && email.trim() ? email : defaultEmails[normalizedProvider])
      .toLowerCase()
      .trim();
    const displayName = stripHtmlTags(
      typeof name === 'string' && name.trim() ? name : defaultNames[normalizedProvider]
    ).trim();
    const cleanCompany =
      typeof company === 'string' && company.trim()
        ? stripHtmlTags(company).trim()
        : `${providerTitle} Member`;

    let safeImage = '';
    if (profileImage !== undefined && profileImage !== '') {
      const check = validateAvatarDataUrl(profileImage);
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }
      safeImage = check.value;
    }

    const verifyExistingOAuthMatch = (existing) => {
      const boundProvider = existing.authProvider || 'local';
      if (boundProvider !== normalizedProvider) {
        return {
          ok: false,
          status: 409,
          message:
            'An account with this email is already registered with password or another provider. Sign in with email & password.',
        };
      }
      if (existing.role === 'admin' && safeRole !== 'admin') {
        return {
          ok: false,
          status: 403,
          message: 'Privileged accounts cannot sign in via simulated social auth.',
        };
      }
      return { ok: true };
    };

    if (isDBConnected()) {
      let user = await User.findOne({ email: normalizedEmail }).select('+mfaSecret');
      if (user) {
        const matchCheck = verifyExistingOAuthMatch(user);
        if (!matchCheck.ok) {
          return res.status(matchCheck.status).json({ success: false, message: matchCheck.message });
        }
        if (user.mfaEnabled && user.mfaSecret) {
          const mfaToken = generateToken(user, '5m', 'mfa_pending');
          return res.status(200).json({
            success: true,
            mfaRequired: true,
            mfaToken,
            message: 'Two-factor authenticator verification required. Please complete MFA via email login.',
          });
        }
      } else {
        user = await User.create({
          name: displayName,
          email: normalizedEmail,
          password: crypto.randomBytes(24).toString('hex'),
          role: safeRole,
          authProvider: normalizedProvider,
          company: cleanCompany,
          profileImage: safeImage,
        });
      }
      return issueSessionResponse(res, user, 200, { provider: normalizedProvider });
    }

    let fallbackUser = fallbackUserStore.get(normalizedEmail);
    if (fallbackUser) {
      const matchCheck = verifyExistingOAuthMatch(fallbackUser);
      if (!matchCheck.ok) {
        return res.status(matchCheck.status).json({ success: false, message: matchCheck.message });
      }
      if (fallbackUser.mfaEnabled && fallbackUser.mfaSecret) {
        const mfaToken = generateToken(fallbackUser, '5m', 'mfa_pending');
        return res.status(200).json({
          success: true,
          mfaRequired: true,
          mfaToken,
          message: 'Two-factor authenticator verification required. Please complete MFA via email login.',
        });
      }
    } else {
      fallbackUser = {
        _id: `usr_oauth_${normalizedProvider}_${Date.now()}`,
        name: displayName,
        email: normalizedEmail,
        password: crypto.randomBytes(16).toString('hex'),
        role: safeRole,
        authProvider: normalizedProvider,
        company: cleanCompany,
        phone: '',
        profileImage: safeImage,
        badgePassId: 'PASS-' + Math.floor(Math.random() * 900000 + 100000),
        mfaEnabled: false,
        mfaSecret: '',
        mfaTempSecret: '',
      };
      fallbackUserStore.set(normalizedEmail, fallbackUser);
    }

    return issueSessionResponse(res, fallbackUser, 200, { provider: normalizedProvider });
  } catch (err) {
    next(err);
  }
};

// @desc    Clear session & CSRF cookies
// @route   POST /api/auth/logout
// @access  Public
export const logout = (req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, getCookieBaseOptions(true));
  res.clearCookie(CSRF_COOKIE_NAME, getCookieBaseOptions(false));
  res.status(200).json({ success: true, message: 'Signed out cleanly.' });
};

// @desc    Update logged-in user's profile & avatar image (validated by binary magic bytes)
// @route   PATCH /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, company, phone, profileImage } = req.body;

    if (profileImage !== undefined) {
      const check = validateAvatarDataUrl(profileImage);
      if (!check.valid) {
        return res.status(400).json({ success: false, message: check.message });
      }
    }

    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = stripHtmlTags(name).trim();
    if (typeof company === 'string') updates.company = stripHtmlTags(company).trim();
    if (typeof phone === 'string') updates.phone = stripHtmlTags(phone).trim();
    if (profileImage !== undefined) updates.profileImage = profileImage;

    if (isDBConnected()) {
      const updated = await User.findByIdAndUpdate(req.user._id, updates, {
        new: true,
        runValidators: true,
      }).select('-password');

      if (!updated) {
        return res.status(404).json({ success: false, message: 'User account not found.' });
      }
      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        user: serializeUser(updated),
      });
    }

    const emailKey = String(req.user.email || '').toLowerCase().trim();
    const existing = fallbackUserStore.get(emailKey);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }
    const updatedFallback = { ...existing, ...updates };
    fallbackUserStore.set(emailKey, updatedFallback);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: serializeUser(updatedFallback),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Start TOTP MFA Setup (returns base32 secret & otpauth provisioning URI)
// @route   POST /api/auth/mfa/setup
// @access  Private
export const setupMfa = async (req, res, next) => {
  try {
    const emailKey = String(req.user.email || '').toLowerCase().trim();
    const existingUser = isDBConnected()
      ? await User.findById(req.user._id).select('+mfaSecret +mfaTempSecret')
      : fallbackUserStore.get(emailKey);

    if (!existingUser) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    if (resolveMfaState(existingUser) === 'enabled') {
      return res.status(409).json({
        success: false,
        message: 'Two-factor authentication is already active. Disable it before enrolling a new key.',
      });
    }

    const secret = generateBase32Secret(20);
    const label = encodeURIComponent(`EventSphere:${req.user.email}`);
    const issuer = encodeURIComponent('EventSphere Management OS');
    const otpauthUrl = `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

    if (isDBConnected()) {
      existingUser.mfaTempSecret = secret;
      await existingUser.save({ validateBeforeSave: false });
    } else {
      existingUser.mfaTempSecret = secret;
    }

    res.status(200).json({
      success: true,
      secret,
      otpauthUrl,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Confirm TOTP MFA Setup with valid 6-digit code
// @route   POST /api/auth/mfa/verify-setup
// @access  Private
export const verifyMfaSetup = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (typeof code !== 'string') {
      return res.status(400).json({ success: false, message: '6-digit verification code is required.' });
    }

    const emailKey = String(req.user.email || '').toLowerCase().trim();
    const user = isDBConnected()
      ? await User.findById(req.user._id).select('+mfaSecret +mfaTempSecret')
      : fallbackUserStore.get(emailKey);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    const mfaState = resolveMfaState(user);
    if (mfaState === 'enabled') {
      return res.status(409).json({
        success: false,
        message: 'Two-factor authentication is already enabled.',
      });
    }
    if (mfaState !== 'setup_pending') {
      return res.status(409).json({
        success: false,
        message: 'No pending MFA setup found. Generate an authenticator secret first.',
      });
    }

    if (!verifyTotpCode(user.mfaTempSecret, code)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check your authenticator clock.',
      });
    }

    user.mfaEnabled = true;
    user.mfaSecret = user.mfaTempSecret;
    user.mfaTempSecret = '';
    if (isDBConnected()) {
      await user.save({ validateBeforeSave: false });
    }

    return res.status(200).json({
      success: true,
      message: 'Two-factor authentication enabled successfully.',
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Disable TOTP MFA after verifying TOTP code or password
// @route   POST /api/auth/mfa/disable
// @access  Private
export const disableMfa = async (req, res, next) => {
  try {
    const { code, password } = req.body;
    const emailKey = String(req.user.email || '').toLowerCase().trim();

    if (isDBConnected()) {
      const user = await User.findById(req.user._id).select('+password +mfaSecret');
      if (!user) {
        return res.status(404).json({ success: false, message: 'Account not found.' });
      }
      if (resolveMfaState(user) !== 'enabled') {
        return res.status(409).json({
          success: false,
          message: 'Two-factor authentication is not currently active.',
        });
      }
      const validCode = typeof code === 'string' && verifyTotpCode(user.mfaSecret, code);
      const validPw = typeof password === 'string' && (await user.matchPassword(password));
      if (!validCode && !validPw) {
        return res.status(401).json({
          success: false,
          message: 'Provide a valid 6-digit MFA code or account password to disable MFA.',
        });
      }
      user.mfaEnabled = false;
      user.mfaSecret = '';
      user.mfaTempSecret = '';
      await user.save({ validateBeforeSave: false });
      return res.status(200).json({
        success: true,
        message: 'Two-factor authentication disabled.',
        user: serializeUser(user),
      });
    }

    const user = fallbackUserStore.get(emailKey);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    if (resolveMfaState(user) !== 'enabled') {
      return res.status(409).json({
        success: false,
        message: 'Two-factor authentication is not currently active.',
      });
    }
    const validCode = typeof code === 'string' && verifyTotpCode(user.mfaSecret, code);
    const validPw = typeof password === 'string' && user.password === password;
    if (!validCode && !validPw) {
      return res.status(401).json({
        success: false,
        message: 'Provide a valid 6-digit MFA code or account password to disable MFA.',
      });
    }
    user.mfaEnabled = false;
    user.mfaSecret = '';
    user.mfaTempSecret = '';
    res.status(200).json({
      success: true,
      message: 'Two-factor authentication disabled.',
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Complete login when MFA is active
// @route   POST /api/auth/mfa/login-verify
// @access  Public (Requires valid 5-minute MFA pending token + 6-digit TOTP)
export const verifyMfaLogin = async (req, res, next) => {
  try {
    const { mfaToken, code } = req.body;
    if (typeof mfaToken !== 'string' || typeof code !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'MFA token and 6-digit code are required.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(mfaToken, getJwtSecret());
    } catch {
      return res.status(401).json({
        success: false,
        message: 'MFA challenge token expired. Please sign in again.',
      });
    }

    if (!decoded || decoded.type !== 'mfa_pending') {
      return res.status(401).json({ success: false, message: 'Invalid MFA token type.' });
    }

    let user = null;
    if (isDBConnected()) {
      user = await User.findById(decoded.id).select('+mfaSecret');
    } else {
      user = fallbackUserStore.get(String(decoded.email || '').toLowerCase().trim());
    }

    if (!user || !user.mfaEnabled || !verifyTotpCode(user.mfaSecret, code)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid 6-digit authenticator code.',
      });
    }

    return issueSessionResponse(res, user, 200);
  } catch (err) {
    next(err);
  }
};

// @desc    Request password reset code / token
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid work email address.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid work email address.',
      });
    }

    const resetCode = crypto.randomInt(100000, 999999).toString();
    const hashedToken = crypto.createHash('sha256').update(resetCode).digest('hex');
    const expireAt = new Date(Date.now() + 15 * 60 * 1000);

    let dbUpdated = false;
    if (isDBConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user) {
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpire = expireAt;
        await user.save({ validateBeforeSave: false });
        dbUpdated = true;
      }
    } else {
      fallbackResetStore.set(normalizedEmail, {
        hashedToken,
        expireAt: expireAt.getTime(),
      });
    }

    let emailDispatched = false;
    try {
      emailDispatched = await sendRecoveryEmailIfConfigured(normalizedEmail, resetCode);
    } catch (mailErr) {
      console.warn('[Mail Warning] Failed to send SMTP recovery email:', mailErr.message);
    }

    const includePreview = !emailDispatched && process.env.NODE_ENV !== 'production';

    res.status(200).json({
      success: true,
      message: emailDispatched
        ? 'Recovery code sent to your email address (valid for 15 minutes).'
        : 'Verification recovery code generated (valid for 15 minutes).',
      ...(includePreview ? { previewCode: resetCode } : {}),
      emailDispatched,
      persistedToDb: dbUpdated,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password with recovery code
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { email, resetCode, newPassword } = req.body;
    if (
      typeof email !== 'string' ||
      typeof resetCode !== 'string' ||
      typeof newPassword !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email, recovery code, and new password must be valid strings.',
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          'New password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedToken = crypto.createHash('sha256').update(resetCode.trim()).digest('hex');

    let updated = false;
    if (isDBConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      const tokenState = resolveResetTokenState(user, hashedToken);
      if (tokenState === 'valid') {
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();
        updated = true;
      }
    } else {
      const cached = fallbackResetStore.get(normalizedEmail);
      const tokenState = resolveResetTokenState(cached, hashedToken);
      if (tokenState !== 'valid') {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired recovery code.',
        });
      }
      const fallbackUser = fallbackUserStore.get(normalizedEmail);
      if (fallbackUser) {
        fallbackUser.password = newPassword;
      }
      fallbackResetStore.delete(normalizedEmail);
      updated = true;
    }

    if (!updated) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired recovery code.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Password encrypted and updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
};
