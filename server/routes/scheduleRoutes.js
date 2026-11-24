import express from 'express';
import { getSchedules, createSchedule } from '../controllers/scheduleController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getSchedules);
router.post('/', protect, authorize('admin'), createSchedule);

export default router;
