import express from 'express';
import {
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  registerForSchedule,
  unregisterFromSchedule,
  setScheduleReminder,
} from '../controllers/scheduleController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getSchedules);
router.post('/', protect, authorize('admin'), createSchedule);
router.put('/:id', protect, authorize('admin'), updateSchedule);
router.delete('/:id', protect, authorize('admin'), deleteSchedule);
router.post('/:id/register', protect, registerForSchedule);
router.delete('/:id/register', protect, unregisterFromSchedule);
router.patch('/:id/reminder', protect, setScheduleReminder);

export default router;
