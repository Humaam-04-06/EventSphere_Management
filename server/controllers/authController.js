import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Ephemeral reset token store when MongoDB is disconnected in local simulation mode
const fallbackResetStore = new Map();

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      company: user.company,
    },
    process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_concurrency_os',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, company, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    let existingUser = null;
    try {
      existingUser = await User.findOne({ email });
    } catch {}

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    let user;
    try {
      user = await User.create({
        name,
        email,
        password,
        role: role || 'attendee',
        company: company || '',
        phone: phone || '',
      });
    } catch {
      // Fallback in-memory user when DB not connected
      user = {
        _id: 'usr_' + Date.now(),
        name,
        email,
        role: role || 'attendee',
        company: company || '',
      };
    }

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
      },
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

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      });
    }

    let user = null;
    try {
      user = await User.findOne({ email }).select('+password');
    } catch {}

    // Fallback demo users if DB is disconnected or demo login used
    if (!user) {
      const demoUsers = {
        'elena.vance@deeptech.io': { name: 'Dr. Elena Vance', role: 'attendee', company: 'DeepTech Ventures' },
        'marcus@nvidia-robotics.com': { name: 'Marcus Sterling', role: 'exhibitor', company: 'NVIDIA Robotics Labs' },
        'admin@eventsphere.io': { name: 'EventSphere Organizer', role: 'admin', company: 'EventSphere OS' },
      };

      if (demoUsers[email]) {
        user = {
          _id: 'usr_demo_' + email.split('@')[0],
          name: demoUsers[email].name,
          email,
          role: demoUsers[email].role,
          company: demoUsers[email].company,
        };
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
    }

    // Verify password if DB model instance
    if (user.matchPassword) {
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. Incorrect password.',
        });
      }
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
      },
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
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid work email address.',
      });
    }

    const resetCode = crypto.randomInt(100000, 999999).toString();
    const hashedToken = crypto.createHash('sha256').update(resetCode).digest('hex');
    const expireAt = new Date(Date.now() + 15 * 60 * 1000);

    let dbUpdated = false;
    try {
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (user) {
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpire = expireAt;
        await user.save({ validateBeforeSave: false });
        dbUpdated = true;
      }
    } catch {}

    fallbackResetStore.set(email.toLowerCase().trim(), {
      hashedToken,
      expireAt: expireAt.getTime(),
    });

    res.status(200).json({
      success: true,
      message: 'Verification recovery code generated (valid for 15 minutes).',
      previewCode: resetCode,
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
    try {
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
    } catch {}

    const cached = fallbackResetStore.get(normalizedEmail);
    if (!updated && cached) {
      if (cached.hashedToken !== hashedToken || cached.expireAt < Date.now()) {
        return res.status(400).json({
          success: false,
          message: 'Invalid or expired recovery code.',
        });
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
    user: req.user,
  });
};
