import express from 'express';
import { registerPass, verifyTurnstile } from '../controllers/registrationController.js';

const router = express.Router();

router.post('/', registerPass);
router.post('/verify-turnstile', verifyTurnstile);

export default router;
