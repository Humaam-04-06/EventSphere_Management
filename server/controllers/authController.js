import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import { isDBConnected } from '../config/db.js';

// Ephemeral stores when MongoDB is disconnected in local simulation mode
const fallbackResetStore = new Map();
const fallbackUserStore = new Map([
  [
    'elena.vance@deeptech.io',
    {
      _id: 'usr_demo_elena',
      name: 'Dr. Elena Vance',
      email: 'elena.vance@deeptech.io',
      password: 'attendeePassword123!',
      role: 'attendee',
      company: 'DeepTech Ventures',
      phone: '+1 (415) 555-0142',
      profileImage: '',
      badgePassId: 'VIP-948210',
    },
  ],
  [
    'marcus@nvidia-robotics.com',
    {
      _id: 'usr_demo_marcus',
      name: 'Marcus Sterling',
      email: 'marcus@nvidia-robotics.com',
      password: 'exhibitorPassword123!',
      role: 'exhibitor',
      company: 'NVIDIA Robotics Labs',
      phone: '+1 (408) 555-0199',
      profileImage: '',
      badgePassId: 'EXH-772104',
    },
  ],
  [
    'admin@eventsphere.io',
    {
      _id: 'usr_demo_admin',
      name: 'EventSphere Admin',
      email: 'admin@eventsphere.io',
      password: 'adminPassword123!',
      role: 'admin',
      company: 'EventSphere Management Inc.',
      phone: '+1 (415) 555-0100',
      profileImage: '',
      badgePassId: 'ADM-100001',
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
});

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company || '',
    },
    process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_concurrency_os',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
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

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, company, phone, profileImage } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const safeRole = ['attendee', 'exhibitor', 'admin'].includes(role) ? role : 'attendee';

    if (isDBConnected()) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: safeRole,
        company: (company || '').trim(),
        phone: (phone || '').trim(),
        profileImage: typeof profileImage === 'string' && profileImage.startsWith('data:image/') ? profileImage : '',
      });

      const token = generateToken(user);
      return res.status(201).json({
        success: true,
        token,
        user: serializeUser(user),
      });
    }

    if (fallbackUserStore.has(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const memUser = {
      _id: 'usr_' + Date.now(),
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: safeRole,
      company: (company || '').trim(),
      phone: (phone || '').trim(),
      profileImage: typeof profileImage === 'string' && profileImage.startsWith('data:image/') ? profileImage : '',
      badgePassId: 'PASS-' + Math.floor(Math.random() * 900000 + 100000),
    };
    fallbackUserStore.set(normalizedEmail, memUser);

    const token = generateToken(memUser);
    res.status(201).json({
      success: true,
      token,
      user: serializeUser(memUser),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();

    if (!normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    if (isDBConnected()) {
      const user = await User.findOne({ email: normalizedEmail }).select('+password');
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. User not found.',
        });
      }

      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. Incorrect password.',
        });
      }

      const token = generateToken(user);
      return res.status(200).json({
        success: true,
        token,
        user: serializeUser(user),
      });
    }

    const fallbackUser = fallbackUserStore.get(normalizedEmail);
    if (!fallbackUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    if (fallbackUser.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      });
    }

    const token = generateToken(fallbackUser);
    res.status(200).json({
      success: true,
      token,
      user: serializeUser(fallbackUser),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Continue / Sign in or Register with social provider (Google, GitHub, OnlyFans)
// @route   POST /api/auth/oauth
// @access  Public
export const oauthContinue = async (req, res, next) => {
  try {
    const { provider, email, name, role, company, profileImage } = req.body;
    const normalizedProvider = String(provider || '').toLowerCase().trim();
    const allowedProviders = ['google', 'github', 'onlyfans'];

    if (!allowedProviders.includes(normalizedProvider)) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported social login provider. Use Google, GitHub, or OnlyFans.',
      });
    }

    const safeRole = ['attendee', 'exhibitor', 'admin'].includes(role) ? role : 'attendee';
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

    const normalizedEmail = String(email || defaultEmails[normalizedProvider])
      .toLowerCase()
      .trim();
    const displayName = (name || defaultNames[normalizedProvider]).trim();
    const safeImage =
      typeof profileImage === 'string' && profileImage.startsWith('data:image/') ? profileImage : '';

    if (isDBConnected()) {
      let user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        user = await User.create({
          name: displayName,
          email: normalizedEmail,
          password: crypto.randomBytes(24).toString('hex'),
          role: safeRole,
          company: (company || `${providerTitle} Member`).trim(),
          profileImage: safeImage,
        });
      }

      const token = generateToken(user);
      return res.status(200).json({
        success: true,
        provider: normalizedProvider,
        token,
        user: serializeUser(user),
      });
    }

    let fallbackUser = fallbackUserStore.get(normalizedEmail);
    if (!fallbackUser) {
      fallbackUser = {
        _id: `usr_oauth_${normalizedProvider}_${Date.now()}`,
        name: displayName,
        email: normalizedEmail,
        password: crypto.randomBytes(16).toString('hex'),
        role: safeRole,
        company: (company || `${providerTitle} Member`).trim(),
        phone: '',
        profileImage: safeImage,
        badgePassId: 'PASS-' + Math.floor(Math.random() * 900000 + 100000),
      };
      fallbackUserStore.set(normalizedEmail, fallbackUser);
    }

    const token = generateToken(fallbackUser);
    res.status(200).json({
      success: true,
      provider: normalizedProvider,
      token,
      user: serializeUser(fallbackUser),
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update logged-in user's profile & avatar image
// @route   PATCH /api/auth/profile
// @access  Private
export const updateProfile = async (req, res, next) => {
  try {
    const { name, company, phone, profileImage } = req.body;

    if (profileImage !== undefined) {
      if (typeof profileImage !== 'string') {
        return res.status(400).json({ success: false, message: 'Invalid avatar format.' });
      }
      const isEmptyReset = profileImage === '';
      const isSafeDataUri = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(profileImage);
      if (!isEmptyReset && !isSafeDataUri) {
        return res.status(400).json({
          success: false,
          message: 'Avatar must be a PNG, JPG, WebP, or GIF image.',
        });
      }
      if (profileImage.length > 2_000_000) {
        return res.status(400).json({
          success: false,
          message: 'Avatar image exceeds maximum 2MB limit.',
        });
      }
    }

    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof company === 'string') updates.company = company.trim();
    if (typeof phone === 'string') updates.phone = phone.trim();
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

// @desc    Request password reset code / token
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();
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
    }

    fallbackResetStore.set(normalizedEmail, {
      hashedToken,
      expireAt: expireAt.getTime(),
    });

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
    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, recovery code, and new password are required.',
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const hashedToken = crypto.createHash('sha256').update(resetCode.trim()).digest('hex');

    let updated = false;
    if (isDBConnected()) {
      const user = await User.findOne({
        email: normalizedEmail,
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: Date.now() },
      });

      if (user) {
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();
        updated = true;
      }
    }

    const cached = fallbackResetStore.get(normalizedEmail);
    if (!updated && cached) {
      if (cached.hashedToken !== hashedToken || cached.expireAt < Date.now()) {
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
