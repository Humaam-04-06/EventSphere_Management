import express from 'express';
import {
  getExpos,
  getAnalytics,
  getExpoById,
  createExpo,
  updateExpo,
  deleteExpo,
} from '../controllers/expoController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getExpos);
router.get('/analytics', protect, authorize('admin'), getAnalytics);
router.get('/:id', getExpoById);
router.post('/', protect, authorize('admin'), createExpo);
router.put('/:id', protect, authorize('admin'), updateExpo);
router.delete('/:id', protect, authorize('admin'), deleteExpo);

export default router;
