import express from 'express';
import { getTrashItems, restoreTrashItem, permanentlyDeleteTrashItem } from '../controllers/trashController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All trash routes require Admin privileges
router.use(protect);
router.use(authorize('admin'));

router.get('/', getTrashItems);
router.post('/:id/restore', restoreTrashItem);
router.delete('/:id', permanentlyDeleteTrashItem);

export default router;
