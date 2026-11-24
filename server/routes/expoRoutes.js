import express from 'express';
import { getExpos, getExpoById, createExpo } from '../controllers/expoController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getExpos);
router.get('/:id', getExpoById);
router.post('/', protect, authorize('admin'), createExpo);

export default router;
