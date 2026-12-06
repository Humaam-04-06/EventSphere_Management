import express from 'express';
import {
  broadcastAlert,
  getRegistrations,
  getTelemetryLogs,
  registerPass,
  verifyBadgePass,
  verifyTurnstile,
} from '../controllers/registrationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { telemetrySimLimiter } from '../middleware/securityMiddleware.js';

const router = express.Router();

router.get('/', protect, getRegistrations);
router.get('/telemetry', getTelemetryLogs);
router.post('/', protect, registerPass);
router.post('/verify-pass', telemetrySimLimiter, verifyBadgePass);
router.post('/verify-turnstile', telemetrySimLimiter, verifyTurnstile);
router.post('/broadcast', protect, authorize('admin'), broadcastAlert);

export default router;
