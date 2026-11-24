import express from 'express';
import {
  getRegistrations,
  getTelemetryLogs,
  registerPass,
  verifyTurnstile,
} from '../controllers/registrationController.js';

const router = express.Router();

router.get('/', getRegistrations);
router.get('/telemetry', getTelemetryLogs);
router.post('/', registerPass);
router.post('/verify-turnstile', verifyTurnstile);

export default router;
