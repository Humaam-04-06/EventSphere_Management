import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. Missing authentication token.',
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_concurrency_os'
    );

    // If connected to DB, lookup user; otherwise use decoded token data as fallback
    let user = null;
    try {
      user = await User.findById(decoded.id);
    } catch {}

    req.user = user || {
      _id: decoded.id,
      name: decoded.name || 'Verified User',
      email: decoded.email,
      role: decoded.role || 'attendee',
      company: decoded.company || 'Enterprise Partner',
    };

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Token verification failed or token has expired.',
    });
  }
};
