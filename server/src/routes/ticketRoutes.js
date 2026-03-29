import express from 'express';
import { createTicket, getAllTickets, getTicketById, updateTicket, deleteTicket, addTicketMessage, assignTicket, getUserTickets } from '../controllers/ticketController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes (for all authenticated users)
router.get('/', [protect], getAllTickets);
router.get('/my-tickets', [protect], getUserTickets);
router.get('/:id', [protect], getTicketById);

// Dealer and Admin routes
router.post('/', [protect], createTicket);
router.put('/:id', [protect], updateTicket);
router.delete('/:id', [protect, authorize('admin')], deleteTicket);

// Admin routes
router.post('/:id/assign', [protect, authorize('admin')], assignTicket);
router.post('/:id/messages', [protect], addTicketMessage);

export default router;
