import Lead from '../models/Lead.js';
import Dealer from '../models/Dealer.js';
import User from '../models/User.js';
import Trash from '../models/Trash.js';
import { successResponse, errorResponse, notFoundResponse } from '../utils/response.js';

/**
 * Create a new lead
 */
export const createLead = async (req, res) => {
  try {
    let { firstName, lastName, fullName, phone, alternatePhone, email, area, city, requirement, source, dealerId, assignedTo } = req.body;

    if (!firstName && fullName) {
      const parts = fullName.trim().split(' ');
      firstName = parts[0];
      lastName = parts.slice(1).join(' ');
    }

    // Generate lead code
    const leadCode = await Lead.generateLeadCode();

    // Find dealer by ID or area-based assignment
    let dealer = null;

    if (dealerId) {
      dealer = await Dealer.findById(dealerId);
      if (!dealer) {
        return errorResponse(res, 404, 'Dealer not found');
      }
    } else {
      // Auto-assign dealer based on area
      dealer = await Dealer.findOne({ area: { $regex: new RegExp(area, 'i') } });
      if (!dealer) {
        // Assign to first available dealer
        dealer = await Dealer.findOne().sort({ createdAt: 1 });
      }
    }

    if (!dealer) {
      return errorResponse(res, 400, 'No dealer available for assignment');
    }

    const lead = await Lead.create({
      leadCode,
      firstName,
      lastName,
      fullName,
      phone,
      alternatePhone,
      email,
      area,
      city,
      requirement,
      source,
      dealerId: dealer._id,
      assignedTo: assignedTo || null
    });

    // Update dealer's lead count
    await Dealer.findByIdAndUpdate(dealer._id, { $inc: { 'performanceMetrics.totalLeads': 1 } });

    successResponse(res, 201, 'Lead created successfully', { lead });
  } catch (error) {
    console.error('Create lead error:', error);
    errorResponse(res, 500, 'Failed to create lead', error.message);
  }
};

/**
 * Get all leads (Admin/Manager)
 */
export const getAllLeads = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, area, dealerId, priority, source } = req.query;

    const query = {};

    // Filter by search
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { leadCode: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by area
    if (area) {
      query.area = { $regex: area, $options: 'i' };
    }

    // Filter by dealer
    if (dealerId) {
      query.dealerId = dealerId;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Filter by source
    if (source) {
      query.source = source;
    }

    // For dealer users, filter by their dealer
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (dealer) {
        query.dealerId = dealer._id;
      }
    }

    const total = await Lead.countDocuments(query);

    const leads = await Lead.find(query)
      .populate('dealerId', 'companyName dealerCode area')
      .populate('assignedTo', 'name email avatar')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    successResponse(res, 200, 'Leads fetched successfully', {
      leads,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all leads error:', error);
    errorResponse(res, 500, 'Failed to fetch leads', error.message);
  }
};

/**
 * Get lead by ID
 */
export const getLeadById = async (req, res) => {
  try {
    let lead = await Lead.findById(req.params.id)
      .populate('dealerId', 'companyName dealerCode area phone email')
      .populate('assignedTo', 'name email avatar');

    if (!lead) {
      return notFoundResponse(res, 'Lead not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || lead.dealerId._id.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to access this lead');
      }
    }

    // Get associated order
    const Order = mongoose.model('Order');
    const order = await Order.findOne({ leadId: lead._id });

    successResponse(res, 200, 'Lead fetched successfully', {
      lead,
      order
    });
  } catch (error) {
    console.error('Get lead by ID error:', error);
    errorResponse(res, 500, 'Failed to fetch lead', error.message);
  }
};

/**
 * Update lead
 */
export const updateLead = async (req, res) => {
  try {
    let lead = await Lead.findById(req.params.id);

    if (!lead) {
      return notFoundResponse(res, 'Lead not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || lead.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to update this lead');
      }
    }

    const { status, priority, area, city, requirement, assignedTo, dealerId, lastContactDate, conversionDate, lostReason, valueEstimate, tags, notes } = req.body;

    // Update fields
    if (status) lead.status = status;
    if (priority) lead.priority = priority;
    if (area) lead.area = area;
    if (city) lead.city = city;
    if (requirement) lead.requirement = requirement;
    if (assignedTo) lead.assignedTo = assignedTo;
    if (dealerId) {
      lead.dealerId = dealerId;
      // Update dealer lead counts
      const oldDealer = lead.dealerId;
      await Dealer.findByIdAndUpdate(oldDealer, { $inc: { 'performanceMetrics.totalLeads': -1 } });
      await Dealer.findByIdAndUpdate(dealerId, { $inc: { 'performanceMetrics.totalLeads': 1 } });
    }
    if (lastContactDate) lead.lastContactDate = lastContactDate;
    if (conversionDate) {
      lead.conversionDate = conversionDate;
      if (status !== 'converted') {
        lead.status = 'converted';
      }
    }
    if (lostReason) lead.lostReason = lostReason;
    if (valueEstimate) lead.valueEstimate = valueEstimate;
    if (tags) lead.tags = tags;

    if (notes) {
      lead.addNote(notes, req.user.id);
    }

    // Update last contact date if status changes
    if (status && ['contacted', 'follow_up'].includes(status) && !lead.lastContactDate) {
      lead.lastContactDate = new Date();
    }

    await lead.save();

    successResponse(res, 200, 'Lead updated successfully', { lead });
  } catch (error) {
    console.error('Update lead error:', error);
    errorResponse(res, 500, 'Failed to update lead', error.message);
  }
};

/**
 * Delete lead
 */
export const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return notFoundResponse(res, 'Lead not found');
    }

    // Check authorization
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || lead.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to delete this lead');
      }
    }

    // Update dealer lead count
    await Dealer.findByIdAndUpdate(lead.dealerId, { $inc: { 'performanceMetrics.totalLeads': -1 } });

    // Save to Trash
    await Trash.create({
      originalCollection: 'Lead',
      originalId: lead._id,
      data: lead.toObject(),
      deletedBy: req.user.id
    });

    // Delete lead
    await Lead.findByIdAndDelete(req.params.id);

    successResponse(res, 200, 'Lead deleted successfully');
  } catch (error) {
    console.error('Delete lead error:', error);
    errorResponse(res, 500, 'Failed to delete lead', error.message);
  }
};

/**
 * Reassign lead
 */
export const reassignLead = async (req, res) => {
  try {
    const { dealerId, salesId } = req.body;

    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return notFoundResponse(res, 'Lead not found');
    }

    // Check authorization
    if (req.user.role !== 'admin') {
      return errorResponse(res, 403, 'Only admin can reassign leads');
    }

    // Validate dealer
    const dealer = await Dealer.findById(dealerId);
    if (!dealer) {
      return errorResponse(res, 404, 'Dealer not found');
    }

    // Update dealer lead counts
    await Dealer.findByIdAndUpdate(lead.dealerId, { $inc: { 'performanceMetrics.totalLeads': -1 } });
    await Dealer.findByIdAndUpdate(dealerId, { $inc: { 'performanceMetrics.totalLeads': 1 } });

    // Update lead
    lead.dealerId = dealerId;
    lead.assignedTo = salesId || null;
    lead.lastContactDate = new Date();
    await lead.save();

    successResponse(res, 200, 'Lead reassigned successfully', { lead });
  } catch (error) {
    console.error('Reassign lead error:', error);
    errorResponse(res, 500, 'Failed to reassign lead', error.message);
  }
};

/**
 * Add note to lead
 */
export const addLeadNote = async (req, res) => {
  try {
    const { content } = req.body;

    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return notFoundResponse(res, 'Lead not found');
    }

    lead.addNote(content, req.user.id);

    successResponse(res, 200, 'Note added successfully', { lead });
  } catch (error) {
    console.error('Add note error:', error);
    errorResponse(res, 500, 'Failed to add note', error.message);
  }
};

export default {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  deleteLead,
  reassignLead,
  addLeadNote
};
