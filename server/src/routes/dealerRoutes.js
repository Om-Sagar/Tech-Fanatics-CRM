import express from 'express';
import { createDealer, getAllDealers, getDealerById, updateDealer, deleteDealer, getDealerLeads, getDealerDashboard } from '../controllers/dealerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes (for admin)
router.get('/', [protect, authorize('admin')], getAllDealers);

// Dealer routes
router.post('/', [protect, authorize('admin')], createDealer);
router.get('/dashboard/:id', [protect], getDealerDashboard);
router.get('/:id/leads', [protect], getDealerLeads);
router.get('/:id', [protect], getDealerById);
router.put('/:id', [protect], updateDealer);
router.delete('/:id', [protect, authorize('admin')], deleteDealer);

export default router;
