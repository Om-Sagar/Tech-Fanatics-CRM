import express from 'express';
import { getAdminDashboard, getDealerDashboard, getSalesDashboard } from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Admin routes
router.get('/admin', [protect, authorize('admin')], getAdminDashboard);

// Dealer routes
router.get('/dealer', [protect], getDealerDashboard);

// Sales team routes
router.get('/sales', [protect], getSalesDashboard);

export default router;
