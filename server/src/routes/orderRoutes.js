import express from 'express';
import { createOrder, getAllOrders, getOrderById, updateOrder, deleteOrder, updateOrderStatus } from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes (for all authenticated users)
router.get('/', [protect], getAllOrders);
router.get('/:id', [protect], getOrderById);

// Dealer and Admin routes
router.post('/', [protect], createOrder);
router.put('/:id', [protect], updateOrder);
router.delete('/:id', [protect, authorize('admin')], deleteOrder);

// Status update route
router.put('/:id/status', [protect], updateOrderStatus);

export default router;
