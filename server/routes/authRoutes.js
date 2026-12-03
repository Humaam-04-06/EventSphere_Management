import express from 'express';
import {
  adminCreateUser,
  adminDeleteUser,
  adminListUsers,
  adminUpdateUserRole,
  demoLogin,
  disableMfa,
  forgotPassword,
  getCsrfToken,
  getMe,
  getOAuthProviders,
  login,
  logout,
  oauthCallback,
  oauthContinue,
  oauthStart,
  register,
  resetPassword,
  setupMfa,
  updateProfile,
  verifyMfaLogin,
  verifyMfaSetup,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { authRateLimiter } from '../middleware/securityMiddleware.js';

const router = express.Router();

router.get('/csrf-token', getCsrfToken);
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/demo', authRateLimiter, demoLogin);
router.get('/oauth/providers', getOAuthProviders);
router.get('/oauth/:provider/start', authRateLimiter, oauthStart);
router.get('/oauth/:provider/callback', authRateLimiter, oauthCallback);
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

router.get('/users', protect, authorize('admin'), adminListUsers);
router.post('/users', protect, authorize('admin'), adminCreateUser);
router.patch('/users/:id/role', protect, authorize('admin'), adminUpdateUserRole);
router.delete('/users/:id', protect, authorize('admin'), adminDeleteUser);

export default router;
