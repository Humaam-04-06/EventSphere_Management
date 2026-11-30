import express from 'express';
import {
  getExhibitors,
  createExhibitor,
  updateExhibitor,
  deleteExhibitor,
} from '../controllers/exhibitorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getExhibitors);
router.post('/', protect, authorize('admin'), createExhibitor);
router.patch('/:id', protect, authorize('exhibitor', 'admin'), updateExhibitor);
router.delete('/:id', protect, authorize('admin'), deleteExhibitor);

export default router;
