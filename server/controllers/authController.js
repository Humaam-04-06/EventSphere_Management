import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Exhibitor from '../models/Exhibitor.js';
import Booth from '../models/Booth.js';
import Expo from '../models/Expo.js';
import { memoryStore } from '../store/memoryStore.js';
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
import {
  isSmtpConfigured,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from '../utils/mailer.js';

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

const deletedFallbackEmails = new Set();

export const getFallbackUserByEmail = (email) =>
  fallbackUserStore.get(String(email || '').toLowerCase().trim()) || null;

export const getFallbackUserByBadgePassId = (badgePassId) => {
  const normalized = String(badgePassId || '').replace(/^#/, '').trim().toUpperCase();
  if (!normalized) return null;
  for (const user of fallbackUserStore.values()) {
    if (String(user.badgePassId || '').replace(/^#/, '').trim().toUpperCase() === normalized) {
      return user;
    }
  }
  return null;
};

export const isFallbackUserDeleted = (email) =>
  deletedFallbackEmails.has(String(email || '').toLowerCase().trim());

export const syncFallbackUserRole = (email, nextRole, companyName) => {
  const key = String(email || '').toLowerCase().trim();
  const entry = fallbackUserStore.get(key);
  if (entry && entry.role !== 'admin') {
    entry.role = nextRole;
    if (companyName && !entry.company) entry.company = companyName;
    return entry;
  }
  return null;
};

export const syncFallbackUserRoleByIdOrEmail = (userId, email, nextRole, companyName) => {
  for (const entry of fallbackUserStore.values()) {
    const idMatches = userId && String(entry._id) === String(userId);
    const emailMatches = email && String(entry.email).toLowerCase() === String(email).toLowerCase().trim();
    if ((idMatches || emailMatches) && entry.role !== 'admin') {
      entry.role = nextRole;
      if (companyName && !entry.company) entry.company = companyName;
      return entry;
    }
  }
  return null;
};

export const removeFallbackUserByEmail = (email) => {
  const key = String(email || '').toLowerCase().trim();
  if (!key) return false;
  const existed = fallbackUserStore.delete(key);
  deletedFallbackEmails.add(key);
  return existed;
};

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

const DEFAULT_JWT_EXPIRE = '30d';

const parseDurationToMs = (value, fallbackMs = 30 * 24 * 60 * 60 * 1000) => {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value * 1000;
  }
  const match = String(value || '').trim().match(/^(\d+(?:\.\d+)?)\s*([dhms])?$/i);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return Math.max(1000, Math.round(amount * (multipliers[unit] || 1000)));
};

const generateToken = (
  user,
  expiresIn = process.env.JWT_EXPIRE || DEFAULT_JWT_EXPIRE,
  type = 'session'
) =>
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
  const expiresIn = process.env.JWT_EXPIRE || DEFAULT_JWT_EXPIRE;
  const token = generateToken(user, expiresIn, 'session');
  res.cookie(SESSION_COOKIE_NAME, token, {
    ...getCookieBaseOptions(true),
    maxAge: parseDurationToMs(expiresIn),
  });
  const csrfToken = issueCsrfToken(res);

  return res.status(statusCode).json({
    success: true,
    csrfToken,
    user: serializeUser(user),
    ...extra,
  });
};

const dispatchSafeMail = async (promise, label = 'email') => {
  if (!isSmtpConfigured()) return false;
  try {
    return await promise;
  } catch (mailErr) {
    console.warn(`[Mail Warning] Failed to send ${label}:`, mailErr.message);
    return false;
  }
};

// @desc    Issue CSRF double-submit cookie & token
// @route   GET /api/auth/csrf-token
// @access  Public
export const getCsrfToken = (req, res) => {
  res.set('Cache-Control', 'no-store');
  const csrfToken = issueCsrfToken(res);
  res.status(200).json({ success: true, csrfToken });
};

const resolvePublicRegistrationRole = (requestedRole) => {
  if (requestedRole === 'admin' || requestedRole === 'exhibitor') {
    return {
      allowed: false,
      message:
        'Exhibitor and Organizer accounts can only be created by an Administrator. Public signup is Attendee-only.',
    };
  }

  return {
    allowed: true,
    role: 'attendee',
  };
};

// @desc    Register a new user (Public Attendee-only)
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, company, phone, profileImage } = req.body;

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

    const roleCheck = resolvePublicRegistrationRole(role);
    if (!roleCheck.allowed) {
      return res.status(403).json({ success: false, message: roleCheck.message });
    }
    const safeRole = roleCheck.role;
    const cleanCompany = typeof company === 'string' ? stripHtmlTags(company).trim() : '';
    const cleanPhone = typeof phone === 'string' ? stripHtmlTags(phone).trim() : '';

    let createdUser;
    if (isDBConnected()) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      createdUser = await User.create({
        name: cleanName,
        email: normalizedEmail,
        password,
        role: safeRole,
        authProvider: 'local',
        company: cleanCompany,
        phone: cleanPhone,
        profileImage: safeAvatar,
      });
    } else {
      if (fallbackUserStore.has(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      createdUser = {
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
      fallbackUserStore.set(normalizedEmail, createdUser);
    }

    await dispatchSafeMail(
      sendWelcomeEmail({
        to: createdUser.email,
        name: createdUser.name,
        role: createdUser.role,
        provider: 'local',
        badgePassId: createdUser.badgePassId,
      }),
      'welcome email'
    );

    return issueSessionResponse(res, createdUser, 201);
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

export const getOAuthProviders = (req, res) => {
  const allowSimulatedOAuth =
    process.env.ALLOW_DEMO_LOGIN === 'true' ||
    (process.env.NODE_ENV !== 'production' && process.env.DISABLE_DEMO_LOGIN !== 'true');

  res.status(200).json({
    success: true,
    providers: {
      google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    },
    simulatedFallback: allowSimulatedOAuth,
  });
};

const OAUTH_NONCE_COOKIE = 'eventsphere_oauth_nonce';

const getOAuthConfig = (provider) => {
  if (provider === 'google') {
    return {
      clientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
      clientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
    };
  }
  if (provider === 'github') {
    return {
      clientId: (process.env.GITHUB_CLIENT_ID || '').trim(),
      clientSecret: (process.env.GITHUB_CLIENT_SECRET || '').trim(),
    };
  }
  return { clientId: '', clientSecret: '' };
};

const resolveAllowedOriginsList = (req) => {
  const list = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (process.env.NODE_ENV !== 'production') {
    if (!list.includes('http://localhost:5173')) list.push('http://localhost:5173');
    if (!list.includes('http://127.0.0.1:5173')) list.push('http://127.0.0.1:5173');
  }
  if (process.env.VERCEL_URL) list.push(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    list.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  const host = req?.get?.('host');
  if (host) {
    list.push(`${req.protocol || 'http'}://${host}`);
  }
  return Array.from(new Set(list));
};

const resolveSafeFrontendOrigin = (requestedOrigin, req) => {
  const allowed = resolveAllowedOriginsList(req);
  if (typeof requestedOrigin === 'string' && allowed.includes(requestedOrigin.trim())) {
    return requestedOrigin.trim();
  }
  return allowed[0] || 'http://localhost:5173';
};

const resolveServerPublicBase = (req, preferredOrigin = '') => {
  if (process.env.SERVER_PUBLIC_URL) {
    return process.env.SERVER_PUBLIC_URL.replace(/\/+$/, '');
  }
  if (process.env.VERCEL) {
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
      return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    }
    if (process.env.CLIENT_URL) {
      const firstHttps = process.env.CLIENT_URL
        .split(',')
        .map((s) => s.trim())
        .find((s) => /^https:\/\//i.test(s));
      if (firstHttps) return firstHttps.replace(/\/+$/, '');
    }
    if (preferredOrigin && /^https:\/\//i.test(preferredOrigin)) {
      return preferredOrigin.replace(/\/+$/, '');
    }
  }
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${process.env.PORT || 5000}`;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  return `${proto}://${host}`;
};

const provisionOrSignInVerifiedOAuthUser = async ({
  provider,
  email,
  name,
  company,
  avatarUrl,
  requestedRole,
}) => {
  const roleCheck = resolvePublicRegistrationRole(requestedRole);
  if (!roleCheck.allowed) {
    return { ok: false, status: 403, message: roleCheck.message };
  }
  const safeRole = roleCheck.role;
  const providerTitle = provider === 'github' ? 'GitHub' : 'Google';
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const displayName = stripHtmlTags(String(name || '')).trim() || `${providerTitle} User`;
  const cleanCompany = stripHtmlTags(String(company || '')).trim() || `${providerTitle} Member`;
  const safeAvatar =
    typeof avatarUrl === 'string' && /^https:\/\/[a-z0-9.-]+\//i.test(avatarUrl)
      ? avatarUrl.slice(0, 500)
      : '';

  const verifyMatch = (existing) => {
    const bound = existing.authProvider || 'local';
    if (existing.role === 'admin' && bound !== provider) {
      return {
        ok: false,
        status: 403,
        message: 'Privileged Organizer accounts must sign in using their configured password & MFA.',
      };
    }
    return { ok: true };
  };

  let isNewUser = false;
  let promptAvatarChoice = false;

  if (isDBConnected()) {
    let user = await User.findOne({ email: normalizedEmail }).select('+mfaSecret');
    if (user) {
      const check = verifyMatch(user);
      if (!check.ok) return check;
      if (safeAvatar && !user.profileImage) {
        user.profileImage = safeAvatar;
        await user.save();
        promptAvatarChoice = true;
      }
      if (user.mfaEnabled && user.mfaSecret) {
        return { ok: true, mfaRequired: true, mfaToken: generateToken(user, '5m', 'mfa_pending') };
      }
    } else {
      isNewUser = true;
      promptAvatarChoice = true;
      user = await User.create({
        name: displayName,
        email: normalizedEmail,
        password: crypto.randomBytes(24).toString('hex'),
        role: safeRole,
        authProvider: provider,
        company: cleanCompany,
        profileImage: safeAvatar,
      });
    }
    return { ok: true, user, isNewUser, promptAvatarChoice };
  }

  let fallbackUser = fallbackUserStore.get(normalizedEmail);
  if (fallbackUser) {
    const check = verifyMatch(fallbackUser);
    if (!check.ok) return check;
    if (safeAvatar && !fallbackUser.profileImage) {
      fallbackUser.profileImage = safeAvatar;
      promptAvatarChoice = true;
    }
    if (fallbackUser.mfaEnabled && fallbackUser.mfaSecret) {
      return {
        ok: true,
        mfaRequired: true,
        mfaToken: generateToken(fallbackUser, '5m', 'mfa_pending'),
      };
    }
  } else {
    isNewUser = true;
    promptAvatarChoice = true;
    fallbackUser = {
      _id: `usr_oauth_${provider}_${Date.now()}`,
      name: displayName,
      email: normalizedEmail,
      password: crypto.randomBytes(16).toString('hex'),
      role: safeRole,
      authProvider: provider,
      company: cleanCompany,
      phone: '',
      profileImage: safeAvatar,
      badgePassId: 'PASS-' + Math.floor(Math.random() * 900000 + 100000),
      mfaEnabled: false,
      mfaSecret: '',
      mfaTempSecret: '',
    };
    fallbackUserStore.set(normalizedEmail, fallbackUser);
  }
  return { ok: true, user: fallbackUser, isNewUser, promptAvatarChoice };
};

// @desc    Initiate real Google / GitHub OAuth 2.0 Authorization Code flow
// @route   GET /api/auth/oauth/:provider/start
// @access  Public
export const oauthStart = (req, res) => {
  const provider = String(req.params.provider || '').toLowerCase().trim();
  const redirectOrigin = resolveSafeFrontendOrigin(req.query.origin, req);

  if (!['google', 'github'].includes(provider)) {
    return res.redirect(`${redirectOrigin}/?oauth_error=${encodeURIComponent('Unsupported OAuth provider.')}`);
  }

  const { clientId, clientSecret } = getOAuthConfig(provider);
  if (!clientId || !clientSecret) {
    return res.redirect(
      `${redirectOrigin}/?oauth_error=${encodeURIComponent(`${provider === 'github' ? 'GitHub' : 'Google'} OAuth is not configured on this server yet.`)}`
    );
  }

  const nonce = crypto.randomBytes(24).toString('hex');
  const requestedFrom =
    typeof req.query.from === 'string' && req.query.from.startsWith('/') && !req.query.from.startsWith('//')
      ? req.query.from
      : '';
  // Public OAuth signups are strictly attendee-scoped (existing users retain their stored role on sign-in)
  const requestedRole = 'attendee';

  const state = jwt.sign(
    {
      type: 'oauth_state',
      provider,
      nonce,
      role: requestedRole,
      from: requestedFrom,
      redirectOrigin,
    },
    getJwtSecret(),
    { expiresIn: '10m' }
  );

  res.cookie(OAUTH_NONCE_COOKIE, nonce, {
    ...getCookieBaseOptions(true),
    maxAge: 10 * 60 * 1000,
  });

  const callbackUrl = `${resolveServerPublicBase(req, redirectOrigin)}/api/auth/oauth/${provider}/callback`;

  if (provider === 'google') {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    });
    return res.redirect(302, `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl,
    scope: 'read:user user:email',
    state,
  });
  return res.redirect(302, `https://github.com/login/oauth/authorize?${params.toString()}`);
};

const exchangeOAuthCodeForProfile = async ({ provider, code, callbackUrl, fetchImpl = fetch }) => {
  const { clientId, clientSecret } = getOAuthConfig(provider);

  if (provider === 'google') {
    const tokenRes = await fetchImpl('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || 'Google token exchange failed.');
    }

    const profileRes = await fetchImpl('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json().catch(() => ({}));
    if (!profileRes.ok || !profile.email || !profile.email_verified) {
      throw new Error('Google account must have a verified email address.');
    }
    return {
      email: profile.email,
      name: profile.name || profile.given_name || 'Google User',
      company: profile.hd || '',
      avatarUrl: profile.picture || '',
    };
  }

  const tokenRes = await fetchImpl('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: callbackUrl,
    }),
  });
  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || 'GitHub token exchange failed.');
  }

  const ghHeaders = {
    Authorization: `Bearer ${tokenData.access_token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'EventSphere-Management-OS',
  };

  const [userRes, emailsRes] = await Promise.all([
    fetchImpl('https://api.github.com/user', { headers: ghHeaders }),
    fetchImpl('https://api.github.com/user/emails', { headers: ghHeaders }),
  ]);

  const ghUser = await userRes.json().catch(() => ({}));
  const ghEmails = await emailsRes.json().catch(() => []);
  if (!userRes.ok) {
    throw new Error('Unable to fetch GitHub profile.');
  }

  let verifiedEmail = '';
  if (Array.isArray(ghEmails)) {
    const primaryVerified = ghEmails.find((e) => e && e.primary && e.verified && e.email);
    const anyVerified = ghEmails.find((e) => e && e.verified && e.email);
    verifiedEmail = (primaryVerified || anyVerified)?.email || '';
  } else if (ghUser.email) {
    verifiedEmail = ghUser.email;
  }

  if (!verifiedEmail) {
    throw new Error('GitHub account must have at least one verified email address.');
  }

  return {
    email: verifiedEmail,
    name: ghUser.name || ghUser.login || 'GitHub Developer',
    company: ghUser.company || '',
    avatarUrl: ghUser.avatar_url || '',
  };
};

// @desc    Handle Google / GitHub OAuth 2.0 callback & set HttpOnly session cookie
// @route   GET /api/auth/oauth/:provider/callback
// @access  Public
export const handleOAuthCallback = async (req, res, { fetchImpl = fetch } = {}) => {
  res.set?.('Cache-Control', 'no-store');
  const provider = String(req.params.provider || '').toLowerCase().trim();
  const fallbackOrigin = resolveSafeFrontendOrigin('', req);

  const redirectError = (origin, message) => {
    res.clearCookie(OAUTH_NONCE_COOKIE, getCookieBaseOptions(true));
    return res.redirect(`${origin}/?oauth_error=${encodeURIComponent(message)}`);
  };

  if (req.query.error) {
    return redirectError(fallbackOrigin, 'Social sign-in was cancelled or denied.');
  }

  const rawState = typeof req.query.state === 'string' ? req.query.state : '';
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const cookieNonce = req.cookies?.[OAUTH_NONCE_COOKIE] || '';

  if (!rawState || !code || !cookieNonce) {
    return redirectError(fallbackOrigin, 'Invalid or expired OAuth session state.');
  }

  let decodedState;
  try {
    decodedState = jwt.verify(rawState, getJwtSecret());
  } catch {
    return redirectError(fallbackOrigin, 'OAuth state expired. Please try signing in again.');
  }

  const safeOrigin = resolveSafeFrontendOrigin(decodedState?.redirectOrigin, req);
  const expectedNonce = String(decodedState?.nonce || '');
  const nonceMatch =
    decodedState?.type === 'oauth_state' &&
    decodedState?.provider === provider &&
    expectedNonce.length === cookieNonce.length &&
    crypto.timingSafeEqual(Buffer.from(expectedNonce), Buffer.from(cookieNonce));

  if (!nonceMatch) {
    return redirectError(safeOrigin, 'OAuth state verification failed.');
  }

  res.clearCookie(OAUTH_NONCE_COOKIE, getCookieBaseOptions(true));

  try {
    const callbackUrl = `${resolveServerPublicBase(req, safeOrigin)}/api/auth/oauth/${provider}/callback`;
    const profile = await exchangeOAuthCodeForProfile({ provider, code, callbackUrl, fetchImpl });

    const result = await provisionOrSignInVerifiedOAuthUser({
      provider,
      email: profile.email,
      name: profile.name,
      company: profile.company,
      avatarUrl: profile.avatarUrl,
      requestedRole: decodedState.role,
    });

    if (!result.ok) {
      return redirectError(safeOrigin, result.message);
    }

    if (result.mfaRequired && result.mfaToken) {
      return res.redirect(
        `${safeOrigin}/?oauth_mfa=1&mfaToken=${encodeURIComponent(result.mfaToken)}`
      );
    }

    if (result.isNewUser && result.user?.email) {
      await dispatchSafeMail(
        sendWelcomeEmail({
          to: result.user.email,
          name: result.user.name,
          role: result.user.role,
          provider,
          badgePassId: result.user.badgePassId,
        }),
        'OAuth welcome email'
      );
    }

    const expiresIn = process.env.JWT_EXPIRE || DEFAULT_JWT_EXPIRE;
    const token = generateToken(result.user, expiresIn, 'session');
    res.cookie(SESSION_COOKIE_NAME, token, {
      ...getCookieBaseOptions(true),
      maxAge: parseDurationToMs(expiresIn),
    });
    issueCsrfToken(res);

    const rolePath =
      result.user.role === 'admin'
        ? '/dashboard/organizer'
        : result.user.role === 'exhibitor'
        ? '/dashboard/exhibitor'
        : '/dashboard/attendee';
    const fromPath =
      typeof decodedState.from === 'string' &&
      decodedState.from.startsWith('/') &&
      !decodedState.from.startsWith('/dashboard')
        ? decodedState.from
        : rolePath;

    const redirectParams = new URLSearchParams({
      oauth_next: fromPath,
      oauth_provider: provider,
      ...(result.promptAvatarChoice ? { oauth_avatar: '1' } : {}),
    });

    return res.redirect(302, `${safeOrigin}/?${redirectParams.toString()}`);
  } catch (err) {
    return redirectError(safeOrigin, err.message || 'Social authentication failed.');
  }
};

export const oauthCallback = (req, res) => handleOAuthCallback(req, res);

// @desc    Continue / Sign in or Register with social provider (Google, GitHub)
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

    const { provider, email, name, role, company, profileImage } = req.body;
    const normalizedProvider = typeof provider === 'string' ? provider.toLowerCase().trim() : '';
    const allowedProviders = ['google', 'github'];

    if (!allowedProviders.includes(normalizedProvider)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported social login provider. Use Google or GitHub.',
      });
    }

    const roleCheck = resolvePublicRegistrationRole(role);
    if (!roleCheck.allowed) {
      return res.status(403).json({ success: false, message: roleCheck.message });
    }
    const safeRole = roleCheck.role;
    const providerTitle = normalizedProvider === 'github' ? 'GitHub' : 'Google';

    const defaultEmails = {
      google: 'alex.morgan@gmail.com',
      github: 'dev.jordan@github.users.io',
    };
    const defaultNames = {
      google: 'Alex Morgan',
      github: 'Jordan Rivera',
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

    let accountExists = false;
    let dbUpdated = false;
    let recipientName = '';
    if (isDBConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (user) {
        accountExists = true;
        recipientName = user.name || '';
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpire = expireAt;
        await user.save({ validateBeforeSave: false });
        dbUpdated = true;
      }
    } else {
      const fallbackUser = fallbackUserStore.get(normalizedEmail);
      if (fallbackUser) {
        accountExists = true;
        recipientName = fallbackUser.name || '';
        fallbackResetStore.set(normalizedEmail, {
          hashedToken,
          expireAt: expireAt.getTime(),
        });
      }
    }

    const smtpConfigured = isSmtpConfigured();
    const actualMailSent = accountExists
      ? await dispatchSafeMail(
          sendPasswordResetEmail({
            to: normalizedEmail,
            name: recipientName,
            resetCode,
          }),
          'password recovery email'
        )
      : false;

    const emailDispatched = smtpConfigured ? (accountExists ? actualMailSent : true) : false;
    const includePreview = accountExists && !actualMailSent && process.env.NODE_ENV !== 'production';

    res.status(200).json({
      success: true,
      message: emailDispatched
        ? 'If an account matches that email, a 6-digit recovery code has been sent (valid for 15 minutes).'
        : smtpConfigured
        ? 'Recovery request received, but email delivery failed. Please retry shortly.'
        : 'Verification recovery code generated (valid for 15 minutes).',
      ...(includePreview ? { previewCode: resetCode } : {}),
      emailDispatched,
      smtpConfigured,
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
    let recipientName = '';
    if (isDBConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      const tokenState = resolveResetTokenState(user, hashedToken);
      if (tokenState === 'valid') {
        recipientName = user.name || '';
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
        recipientName = fallbackUser.name || '';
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

    await dispatchSafeMail(
      sendPasswordChangedEmail({ to: normalizedEmail, name: recipientName }),
      'password confirmation email'
    );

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
  res.set?.('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
};

const VALID_MANAGED_ROLES = new Set(['attendee', 'exhibitor', 'admin']);

const findFallbackUserEntryById = (id) => {
  for (const [emailKey, userObj] of fallbackUserStore.entries()) {
    if (String(userObj._id) === String(id) || emailKey === String(id).toLowerCase().trim()) {
      return { emailKey, userObj };
    }
  }
  return null;
};

const releaseExhibitorAndBoothsForUser = async (io, targetUser) => {
  const userId = targetUser._id;
  const userEmail = String(targetUser.email || '').toLowerCase().trim();
  const userCompany = targetUser.company || '';

  if (isDBConnected()) {
    const linkedExh = await Exhibitor.find({
      $or: [
        { userId },
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    }).lean();
    const linkedBoothNumbers = linkedExh
      .map((e) => e.floorPlanId)
      .filter((fp) => fp && fp !== 'TBD');

    const boothFilter = {
      $or: [
        { bookedBy: userId },
        { heldBy: userId },
        ...(linkedBoothNumbers.length > 0 ? [{ boothNumber: { $in: linkedBoothNumbers } }] : []),
      ],
    };
    const matchingBooths = await Booth.find(boothFilter).lean();
    if (matchingBooths.length > 0) {
      await Booth.updateMany(boothFilter, {
        status: 'available',
        bookedBy: null,
        bookedCompany: null,
        heldBy: null,
        heldCompanyName: null,
        holdExpiresAt: null,
      });
      for (const b of matchingBooths) {
        if (b.status === 'booked' && b.expoId) {
          await Expo.findByIdAndUpdate(b.expoId, {
            $inc: { allocatedBooths: -1, availableBooths: 1 },
          }).catch(() => {});
        }
        if (io) {
          io.emit('booth_released', {
            boothId: b._id,
            hall: b.hall,
            boothNumber: b.boothNumber,
          });
        }
      }
    }

    if (linkedExh.length > 0) {
      await Exhibitor.deleteMany({ _id: { $in: linkedExh.map((e) => e._id) } });
      for (const exh of linkedExh) {
        if (io) io.emit('exhibitor_deleted', { exhibitorId: exh._id, company: exh.company });
      }
    }
    return;
  }

  // Fallback memoryStore cleanup
  const removedExhs = memoryStore.exhibitors.filter(
    (ex) => String(ex.userId) === String(userId) || (userEmail && String(ex.email || '').toLowerCase() === userEmail)
  );
  const removedBoothNumbers = new Set(
    removedExhs.map((e) => e.floorPlanId).filter((fp) => fp && fp !== 'TBD')
  );
  memoryStore.exhibitors = memoryStore.exhibitors.filter((ex) => !removedExhs.includes(ex));

  memoryStore.booths = memoryStore.booths.map((b) => {
    const matches =
      String(b.bookedBy) === String(userId) ||
      String(b.heldBy) === String(userId) ||
      removedBoothNumbers.has(b.boothNumber) ||
      (userCompany && b.bookedCompany && b.bookedCompany.toLowerCase() === userCompany.toLowerCase());
    if (!matches) return b;
    if (b.status === 'booked' && b.expoId) {
      memoryStore.expos = memoryStore.expos.map((expo) =>
        expo._id === b.expoId || expo.id === b.expoId
          ? {
              ...expo,
              allocatedBooths: Math.max(0, (expo.allocatedBooths || 0) - 1),
              availableBooths: Math.max(0, (expo.availableBooths || 0) + 1),
            }
          : expo
      );
    }
    if (io) {
      io.emit('booth_released', {
        boothId: b._id,
        hall: b.hall,
        boothNumber: b.boothNumber,
      });
    }
    return {
      ...b,
      status: 'available',
      bookedBy: null,
      bookedCompany: null,
      heldBy: null,
      heldCompanyName: null,
      holdExpiresAt: null,
    };
  });

  for (const exh of removedExhs) {
    if (io) io.emit('exhibitor_deleted', { exhibitorId: exh._id, company: exh.company });
  }
};

// @desc    Admin: List all user accounts
// @route   GET /api/auth/users
// @access  Private/Admin
export const adminListUsers = async (req, res, next) => {
  try {
    if (isDBConnected()) {
      const users = await User.find()
        .select('-password -mfaSecret -mfaTempSecret -resetPasswordToken -resetPasswordExpire')
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({
        success: true,
        count: users.length,
        data: users.map(serializeUser),
      });
    }

    const users = Array.from(fallbackUserStore.values()).map(serializeUser);
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Create an Admin, Exhibitor, or Attendee user account directly
// @route   POST /api/auth/users
// @access  Private/Admin
export const adminCreateUser = async (req, res, next) => {
  try {
    const { name, email, password, role, company, phone } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    const cleanName = stripHtmlTags(name).trim();
    const normalizedEmail = email.toLowerCase().trim();
    const requestedRole = typeof role === 'string' ? role.toLowerCase().trim() : 'exhibitor';

    if (!cleanName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password cannot be empty.',
      });
    }
    if (!VALID_MANAGED_ROLES.has(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be attendee, exhibitor, or admin.',
      });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.',
      });
    }

    const cleanCompany = typeof company === 'string' ? stripHtmlTags(company).trim() : '';
    const cleanPhone = typeof phone === 'string' ? stripHtmlTags(phone).trim() : '';
    const badgePrefix = requestedRole === 'admin' ? 'ADM' : requestedRole === 'exhibitor' ? 'EXH' : 'PASS';
    const badgePassId = `${badgePrefix}-${Math.floor(100000 + Math.random() * 900000)}`;

    let createdUser = null;
    if (isDBConnected()) {
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }
      createdUser = await User.create({
        name: cleanName,
        email: normalizedEmail,
        password,
        role: requestedRole,
        authProvider: 'local',
        company: cleanCompany,
        phone: cleanPhone,
        badgePassId,
      });
    } else {
      if (fallbackUserStore.has(normalizedEmail)) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }
      deletedFallbackEmails.delete(normalizedEmail);
      createdUser = {
        _id: `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: cleanName,
        email: normalizedEmail,
        password,
        role: requestedRole,
        authProvider: 'local',
        company: cleanCompany,
        phone: cleanPhone,
        profileImage: '',
        badgePassId,
        mfaEnabled: false,
        mfaSecret: '',
        mfaTempSecret: '',
      };
      fallbackUserStore.set(normalizedEmail, createdUser);
    }

    await dispatchSafeMail(
      sendWelcomeEmail({
        to: createdUser.email,
        name: createdUser.name,
        role: createdUser.role,
        provider: 'local',
        badgePassId: createdUser.badgePassId,
      }),
      'admin-created welcome email'
    );

    if (req.app.get('io')) {
      req.app.get('io').emit('users_changed', {
        action: 'created',
        userId: createdUser._id,
        role: requestedRole,
      });
    }

    res.status(201).json({
      success: true,
      message: `${requestedRole} account created for ${cleanName}.`,
      user: serializeUser(createdUser),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Update a user account's role
// @route   PATCH /api/auth/users/:id/role
// @access  Private/Admin
export const adminUpdateUserRole = async (req, res, next) => {
  try {
    const id = req.params.id;
    const nextRole = String(req.body?.role || '').toLowerCase().trim();
    if (!VALID_MANAGED_ROLES.has(nextRole)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be attendee, exhibitor, or admin.',
      });
    }

    let updatedUser = null;
    if (isDBConnected()) {
      const target = await User.findById(id).catch(() => null);
      if (!target) {
        return res.status(404).json({ success: false, message: 'User account not found.' });
      }
      if (String(target._id) === String(req.user._id) && nextRole !== 'admin') {
        return res.status(409).json({
          success: false,
          message: 'You cannot demote your own active administrator account.',
        });
      }
      if (target.role === 'admin' && nextRole !== 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin' });
        if (adminCount <= 1) {
          return res.status(409).json({
            success: false,
            message: 'At least one administrator account must remain active.',
          });
        }
      }
      target.role = nextRole;
      await target.save();
      updatedUser = target;
    } else {
      const found = findFallbackUserEntryById(id);
      if (!found) {
        return res.status(404).json({ success: false, message: 'User account not found.' });
      }
      const { userObj } = found;
      if (String(userObj._id) === String(req.user._id) && nextRole !== 'admin') {
        return res.status(409).json({
          success: false,
          message: 'You cannot demote your own active administrator account.',
        });
      }
      if (userObj.role === 'admin' && nextRole !== 'admin') {
        const adminCount = Array.from(fallbackUserStore.values()).filter((u) => u.role === 'admin').length;
        if (adminCount <= 1) {
          return res.status(409).json({
            success: false,
            message: 'At least one administrator account must remain active.',
          });
        }
      }
      userObj.role = nextRole;
      updatedUser = userObj;
    }

    if (req.app.get('io')) {
      req.app.get('io').emit('users_changed', {
        action: 'updated',
        userId: updatedUser._id,
        role: nextRole,
      });
    }

    res.status(200).json({
      success: true,
      message: `Updated ${updatedUser.name} role to ${nextRole}.`,
      user: serializeUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Admin: Delete a user account (and clean up linked exhibitor/booths)
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
export const adminDeleteUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    const io = req.app.get('io');

    let deletedUser = null;
    if (isDBConnected()) {
      const target = await User.findById(id).catch(() => null);
      if (!target) {
        return res.status(404).json({ success: false, message: 'User account not found.' });
      }
      if (String(target._id) === String(req.user._id)) {
        return res.status(409).json({
          success: false,
          message: 'You cannot delete your own active administrator account.',
        });
      }
      if (target.role === 'admin') {
        const adminCount = await User.countDocuments({ role: 'admin' });
        if (adminCount <= 1) {
          return res.status(409).json({
            success: false,
            message: 'At least one administrator account must remain active.',
          });
        }
      }
      deletedUser = target.toObject();
      await User.deleteOne({ _id: target._id });
    } else {
      const found = findFallbackUserEntryById(id);
      if (!found) {
        return res.status(404).json({ success: false, message: 'User account not found.' });
      }
      const { emailKey, userObj } = found;
      if (String(userObj._id) === String(req.user._id)) {
        return res.status(409).json({
          success: false,
          message: 'You cannot delete your own active administrator account.',
        });
      }
      if (userObj.role === 'admin') {
        const adminCount = Array.from(fallbackUserStore.values()).filter((u) => u.role === 'admin').length;
        if (adminCount <= 1) {
          return res.status(409).json({
            success: false,
            message: 'At least one administrator account must remain active.',
          });
        }
      }
      deletedUser = userObj;
      fallbackUserStore.delete(emailKey);
      deletedFallbackEmails.add(emailKey);
    }

    await releaseExhibitorAndBoothsForUser(io, deletedUser);

    if (io) {
      io.emit('users_changed', {
        action: 'deleted',
        userId: deletedUser._id,
      });
    }

    res.status(200).json({
      success: true,
      message: `Account for ${deletedUser.email} deleted.`,
    });
  } catch (err) {
    next(err);
  }
};
