import express from 'express';
import {
  demoLogin,
  disableMfa,
  forgotPassword,
  getCsrfToken,
  getMe,
  login,
  logout,
  oauthContinue,
  register,
  resetPassword,
  setupMfa,
  updateProfile,
  verifyMfaLogin,
  verifyMfaSetup,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/securityMiddleware.js';

const router = express.Router();

router.get('/csrf-token', getCsrfToken);
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/demo', authRateLimiter, demoLogin);
router.post('/oauth', authRateLimiter, oauthContinue);
router.post('/logout', logout);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);

router.post('/mfa/login-verify', authRateLimiter, verifyMfaLogin);
router.post('/mfa/setup', protect, setupMfa);
router.post('/mfa/verify-setup', protect, verifyMfaSetup);
router.post('/mfa/disable', protect, disableMfa);

router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);

export default router;
