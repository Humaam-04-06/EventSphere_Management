import express from 'express';
import { getLeads, captureLead, updateLead } from '../controllers/leadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getLeads);
router.post('/', protect, captureLead);
router.patch('/:id', protect, updateLead);

export default router;
