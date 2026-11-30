import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDBConnected } from '../config/db.js';
import { getJwtSecret } from '../config/security.js';
import { getFallbackUserByEmail, isFallbackUserDeleted } from '../controllers/authController.js';
import { SESSION_COOKIE_NAME } from './securityMiddleware.js';

export const extractAuthToken = (req) => {
  if (req.cookies && req.cookies[SESSION_COOKIE_NAME]) {
    return req.cookies[SESSION_COOKIE_NAME];
  }
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

export const verifySessionToken = async (token) => {
  if (!token) return null;

  const decoded = jwt.verify(token, getJwtSecret());
  if (!decoded || (decoded.type && decoded.type !== 'session')) {
    return null;
  }

  if (isDBConnected()) {
    const user = await User.findById(decoded.id).select('-password').catch(() => null);
    return user || null;
  }

  if (decoded.email && isFallbackUserDeleted(decoded.email)) {
    return null;
  }

  const fallback = decoded.email ? getFallbackUserByEmail(decoded.email) : null;
  return (
    fallback || {
      _id: decoded.id,
      name: decoded.name || 'Verified User',
      email: decoded.email,
      role: decoded.role || 'attendee',
      company: decoded.company || 'Enterprise Partner',
      profileImage: '',
      mfaEnabled: false,
    }
  );
};

export const protect = async (req, res, next) => {
  const token = extractAuthToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Missing authentication session.',
    });
  }

  try {
    const user = await verifySessionToken(token);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account associated with this session is invalid or no longer exists.',
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Session verification failed or session has expired.',
    });
  }
};
