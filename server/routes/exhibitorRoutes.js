import express from 'express';
import { getExhibitors, createExhibitor, updateExhibitor } from '../controllers/exhibitorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getExhibitors);
router.post('/', protect, authorize('exhibitor', 'admin'), createExhibitor);
router.patch('/:id', protect, authorize('exhibitor', 'admin'), updateExhibitor);

export default router;
