import express from 'express';
import { createLead, getAllLeads, getLeadById, updateLead, deleteLead, reassignLead, addLeadNote } from '../controllers/leadController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes (for all authenticated users)
router.get('/', [protect], getAllLeads);
router.get('/code/:code', [protect], (req, res) => {
  const Lead = require('../models/Lead.js');
  Lead.findOne({ leadCode: req.params.code })
    .populate('dealerId', 'companyName dealerCode area')
    .populate('assignedTo', 'name email avatar')
    .then(lead => {
      if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
      res.json({ success: true, data: lead });
    })
    .catch(err => res.status(500).json({ success: false, message: err.message }));
});

// Dealer and Admin routes
router.post('/', [protect], createLead);
router.put('/:id', [protect], updateLead);
router.delete('/:id', [protect], deleteLead);

// Admin routes
router.post('/:id/reassign', [protect, authorize('admin')], reassignLead);
router.post('/:id/notes', [protect], addLeadNote);

export default router;
