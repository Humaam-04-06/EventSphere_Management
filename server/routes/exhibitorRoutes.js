import express from 'express';
import {
  getExhibitors,
  getMyExhibitorApplication,
  applyAsExhibitor,
  createExhibitor,
  updateExhibitor,
  deleteExhibitor,
} from '../controllers/exhibitorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getExhibitors);
router.get('/mine', protect, getMyExhibitorApplication);
router.post('/apply', protect, authorize('attendee', 'exhibitor'), applyAsExhibitor);
router.post('/', protect, authorize('admin'), createExhibitor);
router.patch('/:id', protect, authorize('exhibitor', 'admin'), updateExhibitor);
router.delete('/:id', protect, authorize('admin'), deleteExhibitor);

export default router;
