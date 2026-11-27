import express from 'express';
import {
  getRegistrations,
  getTelemetryLogs,
  registerPass,
  verifyTurnstile,
} from '../controllers/registrationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getRegistrations);
router.get('/telemetry', getTelemetryLogs);
router.post('/', protect, registerPass);
router.post('/verify-turnstile', verifyTurnstile);

export default router;
