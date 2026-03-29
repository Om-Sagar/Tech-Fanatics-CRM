import Dealer from '../models/Dealer.js';
import User from '../models/User.js';
import Trash from '../models/Trash.js';
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse } from '../utils/response.js';
import { validateResult, validateName, validatePhone } from '../middleware/validator.js';

/**
 * Create a new dealer
 */
export const createDealer = async (req, res) => {
  try {
    const { dealerCode, companyName, address, area, city, phone, email, logo, notes } = req.body;

    // Check if dealer code already exists
    const existingDealer = await Dealer.findOne({ dealerCode });
    if (existingDealer) {
      return errorResponse(res, 400, 'Dealer code already exists');
    }

    // Create dealer
    const dealer = await Dealer.create({
      userId: req.user.id,
      dealerCode: dealerCode || await Dealer.generateDealerCode(),
      companyName,
      address,
      area,
      city,
      phone,
      email,
      logo,
      notes,
      isVerified: false
    });

    successResponse(res, 201, 'Dealer created successfully', {
      dealer
    });
  } catch (error) {
    console.error('Create dealer error:', error);
    errorResponse(res, 500, 'Failed to create dealer', error.message);
  }
};

/**
 * Get all dealers (Admin only)
 */
export const getAllDealers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, area, isVerified } = req.query;

    const query = {};

    // Filter by search
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { dealerCode: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by area
    if (area) {
      query.area = { $regex: area, $options: 'i' };
    }

    // Filter by verified status
    if (isVerified !== undefined) {
      query.isVerified = isVerified === 'true';
    }

    // Get total count
    const total = await Dealer.countDocuments(query);

    // Get dealers with pagination
    const dealers = await Dealer.find(query)
      .populate('userId', 'name email phone')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    successResponse(res, 200, 'Dealers fetched successfully', {
      dealers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all dealers error:', error);
    errorResponse(res, 500, 'Failed to fetch dealers', error.message);
  }
};

/**
 * Get dealer by ID
 */
export const getDealerById = async (req, res) => {
  try {
    const dealer = await Dealer.findById(req.params.id)
      .populate('userId', 'name email phone avatar')
      .populate('assignedSalesTeam', 'name email phone avatar');

    if (!dealer) {
      return notFoundResponse(res, 'Dealer not found');
    }

    // If dealer is viewing their own profile, add lead count
    if (req.user.role === 'dealer' && dealer.userId.toString() === req.user.id) {
      dealer._doc.leadsCount = await dealer.getLeadsCount();
    }

    successResponse(res, 200, 'Dealer fetched successfully', { dealer });
  } catch (error) {
    console.error('Get dealer by ID error:', error);
    errorResponse(res, 500, 'Failed to fetch dealer', error.message);
  }
};

/**
 * Update dealer profile
 */
export const updateDealer = async (req, res) => {
  try {
    let dealer = await Dealer.findById(req.params.id);

    if (!dealer) {
      return notFoundResponse(res, 'Dealer not found');
    }

    // Check if dealer can update this record
    if (req.user.role === 'dealer' && dealer.userId.toString() !== req.user.id) {
      return errorResponse(res, 403, 'Not authorized to update this dealer');
    }

    const { companyName, address, area, city, phone, email, logo, notes, isVerified, verificationDate } = req.body;

    // Update fields
    if (companyName) dealer.companyName = companyName;
    if (address) dealer.address = address;
    if (area) dealer.area = area;
    if (city) dealer.city = city;
    if (phone) dealer.phone = phone;
    if (email) dealer.email = email;
    if (logo) dealer.logo = logo;
    if (notes) dealer.notes = notes;
    if (isVerified !== undefined) dealer.isVerified = isVerified;
    if (verificationDate) dealer.verificationDate = verificationDate;

    await dealer.save();

    successResponse(res, 200, 'Dealer updated successfully', {
      dealer
    });
  } catch (error) {
    console.error('Update dealer error:', error);
    errorResponse(res, 500, 'Failed to update dealer', error.message);
  }
};

/**
 * Delete dealer
 */
export const deleteDealer = async (req, res) => {
  try {
    const dealer = await Dealer.findById(req.params.id);

    if (!dealer) {
      return notFoundResponse(res, 'Dealer not found');
    }

    // Delete associated user
    if (dealer.userId) {
      await User.findByIdAndDelete(dealer.userId);
    }

    // Save to Trash
    await Trash.create({
      originalCollection: 'Dealer',
      originalId: dealer._id,
      data: dealer.toObject(),
      deletedBy: req.user.id
    });

    // Delete dealer
    await Dealer.findByIdAndDelete(req.params.id);

    successResponse(res, 200, 'Dealer deleted successfully');
  } catch (error) {
    console.error('Delete dealer error:', error);
    errorResponse(res, 500, 'Failed to delete dealer', error.message);
  }
};

/**
 * Get dealer's leads
 */
export const getDealerLeads = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    // Get dealer
    const dealer = await Dealer.findById(req.params.id);
    if (!dealer) {
      return notFoundResponse(res, 'Dealer not found');
    }

    const query = { dealerId: dealer._id };

    // Filter by status
    if (status) {
      query.status = status;
    }

    const total = await dealer.model('Lead').countDocuments(query);
    const leads = await dealer.model('Lead').find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('assignedTo', 'name email');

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
    console.error('Get dealer leads error:', error);
    errorResponse(res, 500, 'Failed to fetch leads', error.message);
  }
};

/**
 * Get dealer's dashboard stats
 */
export const getDealerDashboard = async (req, res) => {
  try {
    const dealer = await Dealer.findById(req.params.id);

    if (!dealer) {
      return notFoundResponse(res, 'Dealer not found');
    }

    // If dealer is viewing their own profile, use their ID
    let dealerId = dealer._id;
    if (req.user.role === 'dealer' && dealer.userId.toString() !== req.user.id) {
      return errorResponse(res, 403, 'Not authorized');
    } else if (req.user.role === 'dealer') {
      dealerId = dealer._id;
    }

    // Get stats
    const Lead = dealer.model('Lead');
    const Order = dealer.model('Order');
    const Payment = dealer.model('Payment');

    const [totalLeads, newLeads, convertedLeads, orders, payments] = await Promise.all([
      Lead.countDocuments({ dealerId }),
      Lead.countDocuments({ dealerId, status: 'new' }),
      Lead.countDocuments({ dealerId, status: 'converted' }),
      Order.countDocuments({ dealerId }),
      Payment.aggregate([
        { $match: { dealerId: dealer._id, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    successResponse(res, 200, 'Dashboard stats fetched successfully', {
      dealer: dealer.getPublicProfile ? dealer.getPublicProfile() : dealer,
      stats: {
        totalLeads,
        newLeads,
        convertedLeads,
        conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
        orders: orders.length,
        totalRevenue: payments[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get dealer dashboard error:', error);
    errorResponse(res, 500, 'Failed to fetch dashboard', error.message);
  }
};

export default {
  createDealer,
  getAllDealers,
  getDealerById,
  updateDealer,
  deleteDealer,
  getDealerLeads,
  getDealerDashboard
};
