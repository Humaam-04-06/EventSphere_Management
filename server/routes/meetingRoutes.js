import express from 'express';
import { getMeetings, createMeeting, updateMeeting } from '../controllers/meetingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getMeetings);
router.post('/', protect, createMeeting);
router.patch('/:id', protect, updateMeeting);

export default router;
