import express from 'express';
import { getBooths, holdBooth, reserveBooth } from '../controllers/boothController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getBooths);
router.post('/:id/hold', holdBooth);
router.post('/:id/reserve', reserveBooth);

export default router;
