import express from 'express';
import { getTickets, createTicket, updateTicket } from '../controllers/ticketController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', protect, getTickets);
router.post('/', protect, createTicket);
router.patch('/:id', protect, authorize('admin'), updateTicket);

export default router;
