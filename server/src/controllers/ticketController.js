import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import Trash from '../models/Trash.js';
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse } from '../utils/response.js';
import { validateResult } from '../middleware/validator.js';

/**
 * Create a new ticket
 */
export const createTicket = async (req, res) => {
  try {
    const { subject, description, type, priority, severity, relatedTo, relatedModel, category, tags } = req.body;

    // Generate ticket code
    const ticketCode = await Ticket.generateTicketCode();

    const ticket = await Ticket.create({
      ticketCode,
      subject,
      description,
      type,
      priority: priority || 'medium',
      severity: severity || 3,
      status: 'open',
      requesterId: req.user.id,
      relatedTo: relatedTo || null,
      relatedModel: relatedModel || null,
      category: category || '',
      tags: tags || []
    });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('requesterId', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .populate('relatedTo', 'fullName leadCode companyName', 'Lead');

    successResponse(res, 201, 'Ticket created successfully', { ticket: populatedTicket });
  } catch (error) {
    console.error('Create ticket error:', error);
    errorResponse(res, 500, 'Failed to create ticket', error.message);
  }
};

/**
 * Get all tickets
 */
export const getAllTickets = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, priority, type, assignedTo } = req.query;

    const query = {};

    // Filter by search
    if (search) {
      query.$or = [
        { subject: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ticketCode: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Filter by type
    if (type) {
      query.type = type;
    }

    // Filter by assigned user
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // For dealer users, filter by their dealer's tickets
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (dealer) {
        // Dealer tickets are those where requester is dealer's user
        query.requesterId = dealer.userId;
      }
    }

    const total = await Ticket.countDocuments(query);

    const tickets = await Ticket.find(query)
      .populate('requesterId', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .populate('relatedTo', 'fullName leadCode', 'Lead')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    successResponse(res, 200, 'Tickets fetched successfully', {
      tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all tickets error:', error);
    errorResponse(res, 500, 'Failed to fetch tickets', error.message);
  }
};

/**
 * Get ticket by ID
 */
export const getTicketById = async (req, res) => {
  try {
    let ticket = await Ticket.findById(req.params.id)
      .populate('requesterId', 'name email avatar')
      .populate('assignedTo', 'name email avatar')
      .populate('relatedTo', 'fullName leadCode', 'Lead');

    if (!ticket) {
      return notFoundResponse(res, 'Ticket not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || ticket.requesterId.toString() !== dealer.userId.toString()) {
        return errorResponse(res, 403, 'Not authorized to access this ticket');
      }
    }

    // Add activity log
    ticket.activityLog = ticket.getActivityLog();

    successResponse(res, 200, 'Ticket fetched successfully', { ticket });
  } catch (error) {
    console.error('Get ticket by ID error:', error);
    errorResponse(res, 500, 'Failed to fetch ticket', error.message);
  }
};

/**
 * Update ticket
 */
export const updateTicket = async (req, res) => {
  try {
    let ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return notFoundResponse(res, 'Ticket not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || ticket.requesterId.toString() !== dealer.userId.toString()) {
        return errorResponse(res, 403, 'Not authorized to update this ticket');
      }
    }

    const { subject, description, type, priority, status, assignedTo, resolvedDate, closingDate, closingComments, attachments, messages, category, tags } = req.body;

    // Update fields
    if (subject) ticket.subject = subject;
    if (description) ticket.description = description;
    if (type) ticket.type = type;
    if (priority) ticket.priority = priority;
    if (status) {
      const result = await ticket.updateStatus(status, req.user.id);
    }
    if (assignedTo) {
      ticket.assignedTo = assignedTo;
      ticket.assignedDate = new Date();
    }
    if (category) ticket.category = category;
    if (tags) ticket.tags = tags;

    await ticket.save();

    successResponse(res, 200, 'Ticket updated successfully', { ticket });
  } catch (error) {
    console.error('Update ticket error:', error);
    errorResponse(res, 500, 'Failed to update ticket', error.message);
  }
};

/**
 * Delete ticket
 */
export const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return notFoundResponse(res, 'Ticket not found');
    }

    // Check authorization
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || ticket.requesterId.toString() !== dealer.userId.toString()) {
        return errorResponse(res, 403, 'Not authorized to delete this ticket');
      }
    }

    // Save to Trash
    await Trash.create({
      originalCollection: 'Ticket',
      originalId: ticket._id,
      data: ticket.toObject(),
      deletedBy: req.user.id
    });

    // Save to Trash
    await Trash.create({
      originalCollection: 'Ticket',
      originalId: ticket._id,
      data: ticket.toObject(),
      deletedBy: req.user.id
    });

    // Delete ticket
    await Ticket.findByIdAndDelete(req.params.id);

    successResponse(res, 200, 'Ticket deleted successfully');
  } catch (error) {
    console.error('Delete ticket error:', error);
    errorResponse(res, 500, 'Failed to delete ticket', error.message);
  }
};

/**
 * Add message to ticket
 */
export const addTicketMessage = async (req, res) => {
  try {
    const { content, attachments } = req.body;

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return notFoundResponse(res, 'Ticket not found');
    }

    // Check authorization
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || ticket.requesterId.toString() !== dealer.userId.toString()) {
        return errorResponse(res, 403, 'Not authorized to add message');
      }
    }

    await ticket.addMessage(content, req.user.id, false);

    successResponse(res, 200, 'Message added successfully', { ticket });
  } catch (error) {
    console.error('Add ticket message error:', error);
    errorResponse(res, 500, 'Failed to add message', error.message);
  }
};

/**
 * Assign ticket to user
 */
export const assignTicket = async (req, res) => {
  try {
    const { assignedTo } = req.body;

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return notFoundResponse(res, 'Ticket not found');
    }

    // Check authorization - only admin or assigned user can reassign
    if (req.user.role !== 'admin') {
      return errorResponse(res, 403, 'Not authorized to assign tickets');
    }

    // Validate user exists
    const user = await User.findById(assignedTo);
    if (!user) {
      return errorResponse(res, 404, 'User not found');
    }

    ticket.assignedTo = assignedTo;
    ticket.assignedDate = new Date();
    await ticket.save();

    successResponse(res, 200, 'Ticket assigned successfully', { ticket });
  } catch (error) {
    console.error('Assign ticket error:', error);
    errorResponse(res, 500, 'Failed to assign ticket', error.message);
  }
};

/**
 * Get user's assigned tickets
 */
export const getUserTickets = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { assignedTo: req.user.id };

    if (status) {
      query.status = status;
    }

    const total = await Ticket.countDocuments(query);

    const tickets = await Ticket.find(query)
      .populate('requesterId', 'name email avatar')
      .populate('relatedTo', 'fullName leadCode', 'Lead')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    successResponse(res, 200, 'Your tickets fetched successfully', {
      tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user tickets error:', error);
    errorResponse(res, 500, 'Failed to fetch tickets', error.message);
  }
};

export default {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addTicketMessage,
  assignTicket,
  getUserTickets
};
