import express from 'express';
import { getMeetings, createMeeting, updateMeeting } from '../controllers/meetingController.js';

const router = express.Router();

router.get('/', getMeetings);
router.post('/', createMeeting);
router.patch('/:id', updateMeeting);

export default router;
