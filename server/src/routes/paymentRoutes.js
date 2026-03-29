import express from 'express';
import { createPayment, getAllPayments, getPaymentById, updatePayment, deletePayment, getDealerPaymentSummary } from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes (for all authenticated users)
router.get('/', [protect], getAllPayments);
router.get('/dealer/:id/summary', [protect], getDealerPaymentSummary);

// Dealer and Admin routes
router.post('/', [protect], createPayment);
router.put('/:id', [protect], updatePayment);
router.delete('/:id', [protect, authorize('admin')], deletePayment);

export default router;
