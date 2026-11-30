import express from 'express';
import {
  getBooths,
  createBooth,
  updateBooth,
  deleteBooth,
  holdBooth,
  reserveBooth,
  assignBooth,
  releaseBooth,
} from '../controllers/boothController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getBooths);
router.post('/', protect, authorize('admin'), createBooth);
router.patch('/:id', protect, authorize('admin'), updateBooth);
router.delete('/:id', protect, authorize('admin'), deleteBooth);
router.post('/:id/hold', protect, authorize('exhibitor', 'admin'), holdBooth);
router.post('/:id/reserve', protect, authorize('exhibitor', 'admin'), reserveBooth);
router.post('/:id/assign', protect, authorize('admin', 'exhibitor'), assignBooth);
router.post('/:id/release', protect, authorize('admin', 'exhibitor'), releaseBooth);

export default router;
