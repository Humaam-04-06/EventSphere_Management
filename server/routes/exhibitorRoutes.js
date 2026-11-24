import express from 'express';
import { getExhibitors, createExhibitor, updateExhibitor } from '../controllers/exhibitorController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getExhibitors);
router.post('/', createExhibitor);
router.patch('/:id', protect, updateExhibitor);

export default router;
