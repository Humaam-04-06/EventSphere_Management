import express from 'express';
import rateLimit from 'express-rate-limit';
import { chatWithAssistant } from '../controllers/chatController.js';

const router = express.Router();

const chatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 200 : 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many chat requests from this client. Please pause a moment and try again.',
  },
});

router.post('/', chatRateLimiter, chatWithAssistant);

export default router;
