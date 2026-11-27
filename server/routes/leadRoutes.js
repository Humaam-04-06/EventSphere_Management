import express from 'express';
import { getLeads, captureLead, updateLead } from '../controllers/leadController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('exhibitor', 'admin'), getLeads);
router.post('/', protect, authorize('exhibitor', 'admin'), captureLead);
router.patch('/:id', protect, authorize('exhibitor', 'admin'), updateLead);

export default router;
