import Payment from '../models/Payment.js';
import Dealer from '../models/Dealer.js';
import Order from '../models/Order.js';
import Trash from '../models/Trash.js';
import { successResponse, errorResponse, notFoundResponse } from '../utils/response.js';

/**
 * Create a new payment
 */
export const createPayment = async (req, res) => {
  try {
    const { orderId, amount, paymentDate, paymentMethod, transactionId, bankName, referenceNumber, notes, receiptUrl } = req.body;

    // Find order
    const order = await Order.findById(orderId);
    if (!order) {
      return errorResponse(res, 404, 'Order not found');
    }

    // Validate amount
    if (amount <= 0) {
      return errorResponse(res, 400, 'Payment amount must be greater than zero');
    }

    if (amount > order.grandTotal) {
      return errorResponse(res, 400, 'Payment amount cannot exceed order total');
    }

    // Generate payment code
    const paymentCode = await Payment.generatePaymentCode();

    const payment = await Payment.create({
      paymentCode,
      orderId,
      dealerId: order.dealerId,
      leadId: order.leadId,
      amount,
      paymentDate: paymentDate || new Date(),
      paymentMethod,
      transactionId,
      bankName,
      referenceNumber,
      status: 'completed',
      notes,
      receiptUrl,
      addedBy: req.user.id
    });

    // Update order payment status
    const paymentSummary = await order.getPaymentSummary();

    if (paymentSummary.balance <= 0) {
      order.paymentStatus = 'paid';
    } else if (paymentSummary.totalPaid > 0) {
      order.paymentStatus = 'partial';
    }
    await order.save();

    // Update ledger
    await payment.updateLedger();

    // Populate for frontend
    const populatedPayment = await Payment.findById(payment._id)
      .populate('orderId', 'orderCode leadId grandTotal paymentStatus')
      .populate('dealerId', 'companyName dealerCode area')
      .populate('leadId', 'fullName phone area leadCode')
      .populate('addedBy', 'name email avatar');

    successResponse(res, 201, 'Payment recorded successfully', { payment: populatedPayment });
  } catch (error) {
    console.error('Create payment error:', error);
    errorResponse(res, 500, 'Failed to record payment', error.message);
  }
};

/**
 * Get all payments
 */
export const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, dealerId, startDate, endDate, status, paymentMethod } = req.query;

    const query = {};

    // Filter by dealer
    if (dealerId) {
      query.dealerId = dealerId;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.paymentDate = {};
      if (startDate) query.paymentDate.$gte = new Date(startDate);
      if (endDate) query.paymentDate.$lte = new Date(endDate);
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by payment method
    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }

    // For dealer users, filter by their dealer
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (dealer) {
        query.dealerId = dealer._id;
      }
    }

    const total = await Payment.countDocuments(query);

    const payments = await Payment.find(query)
      .populate('orderId', 'orderCode leadId grandTotal paymentStatus')
      .populate('dealerId', 'companyName dealerCode area')
      .populate('leadId', 'fullName phone area leadCode')
      .populate('addedBy', 'name email avatar')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ paymentDate: -1 });

    successResponse(res, 200, 'Payments fetched successfully', {
      payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all payments error:', error);
    errorResponse(res, 500, 'Failed to fetch payments', error.message);
  }
};

/**
 * Get payment by ID
 */
export const getPaymentById = async (req, res) => {
  try {
    let payment = await Payment.findById(req.params.id)
      .populate('orderId', 'orderCode leadId dealerId grandTotal paymentStatus')
      .populate('dealerId', 'companyName dealerCode area phone email')
      .populate('leadId', 'fullName phone area requirement')
      .populate('addedBy', 'name email avatar');

    if (!payment) {
      return notFoundResponse(res, 'Payment not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || payment.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to access this payment');
      }
    }

    successResponse(res, 200, 'Payment fetched successfully', { payment });
  } catch (error) {
    console.error('Get payment by ID error:', error);
    errorResponse(res, 500, 'Failed to fetch payment', error.message);
  }
};

/**
 * Update payment
 */
export const updatePayment = async (req, res) => {
  try {
    let payment = await Payment.findById(req.params.id);

    if (!payment) {
      return notFoundResponse(res, 'Payment not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || payment.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to update this payment');
      }
    }

    const { amount, paymentDate, paymentMethod, transactionId, bankName, referenceNumber, status, notes } = req.body;

    // Validate amount update
    if (amount && amount <= 0) {
      return errorResponse(res, 400, 'Payment amount must be greater than zero');
    }

    // Update fields
    if (amount) payment.amount = amount;
    if (paymentDate) payment.paymentDate = paymentDate;
    if (paymentMethod) payment.paymentMethod = paymentMethod;
    if (transactionId) payment.transactionId = transactionId;
    if (bankName) payment.bankName = bankName;
    if (referenceNumber) payment.referenceNumber = referenceNumber;
    if (status) payment.status = status;
    if (notes) payment.notes = notes;

    await payment.save();

    // Update order payment status
    const order = await Order.findById(payment.orderId);
    if (order) {
      const paymentSummary = await order.getPaymentSummary();
      if (paymentSummary.balance <= 0) {
        order.paymentStatus = 'paid';
      } else if (paymentSummary.totalPaid > 0) {
        order.paymentStatus = 'partial';
      }
      await order.save();
    }

    // Update ledger
    await payment.updateLedger();

    successResponse(res, 200, 'Payment updated successfully', { payment });
  } catch (error) {
    console.error('Update payment error:', error);
    errorResponse(res, 500, 'Failed to update payment', error.message);
  }
};

/**
 * Delete payment
 */
export const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return notFoundResponse(res, 'Payment not found');
    }

    // Check authorization
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || payment.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to delete this payment');
      }
    }

    // Update order payment status
    const order = await Order.findById(payment.orderId);
    if (order) {
      const paymentSummary = await order.getPaymentSummary();
      if (paymentSummary.balance <= 0) {
        order.paymentStatus = 'paid';
      } else if (paymentSummary.totalPaid > 0) {
        order.paymentStatus = 'partial';
      } else {
        order.paymentStatus = 'unpaid';
      }
      await order.save();
    }

    // Update ledger
    const Ledger = mongoose.model('Ledger');
    const ledger = await Ledger.findOne({ dealerId: payment.dealerId });
    if (ledger) {
      // Remove from transactions and recalculate
      ledger.transactions = ledger.transactions.filter(t => t.referenceId.toString() !== payment._id.toString());
      ledger.currentBalance -= payment.amount;
      await ledger.save();
    }

    // Save to Trash
    await Trash.create({
      originalCollection: 'Payment',
      originalId: payment._id,
      data: payment.toObject(),
      deletedBy: req.user.id
    });

    // Delete payment
    await Payment.findByIdAndDelete(req.params.id);

    successResponse(res, 200, 'Payment deleted successfully');
  } catch (error) {
    console.error('Delete payment error:', error);
    errorResponse(res, 500, 'Failed to delete payment', error.message);
  }
};

/**
 * Get dealer payment summary
 */
export const getDealerPaymentSummary = async (req, res) => {
  try {
    const dealer = await Dealer.findById(req.params.id);

    if (!dealer) {
      return notFoundResponse(res, 'Dealer not found');
    }

    // Check authorization
    if (req.user.role === 'dealer' && dealer.userId.toString() !== req.user.id) {
      return errorResponse(res, 403, 'Not authorized');
    }

    // Get payment stats
    const stats = await Payment.aggregate([
      { $match: { dealerId: dealer._id, status: 'completed' } },
      { $group: {
        _id: null,
        total: { $sum: '$amount' },
        count: { $sum: 1 },
        avg: { $avg: '$amount' }
      }}
    ]);

    // Get pending payments (not yet completed)
    const pendingPayments = await Payment.countDocuments({
      dealerId: dealer._id,
      status: 'pending'
    });

    successResponse(res, 200, 'Payment summary fetched successfully', {
      dealer: dealer.getPublicProfile ? dealer.getPublicProfile() : dealer,
      stats: {
        totalCollected: stats[0]?.total || 0,
        paymentCount: stats[0]?.count || 0,
        averagePayment: stats[0]?.avg ? Math.round(stats[0].avg) : 0,
        pendingPayments
      }
    });
  } catch (error) {
    console.error('Get dealer payment summary error:', error);
    errorResponse(res, 500, 'Failed to fetch payment summary', error.message);
  }
};

export default {
  createPayment,
  getAllPayments,
  getPaymentById,
  updatePayment,
  deletePayment,
  getDealerPaymentSummary
};
