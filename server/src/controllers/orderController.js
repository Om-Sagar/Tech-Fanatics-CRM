import Order from '../models/Order.js';
import Lead from '../models/Lead.js';
import Dealer from '../models/Dealer.js';
import Trash from '../models/Trash.js';
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse } from '../utils/response.js';
import { validateResult } from '../middleware/validator.js';

/**
 * Create a new order
 */
export const createOrder = async (req, res) => {
  try {
    const { leadId, dealerId, items, deliveryAddress, paymentMethod, notes, deliveryDate, discount, tax, shipping } = req.body;

    // Find lead
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return errorResponse(res, 404, 'Lead not found');
    }

    // Validate dealer
    const dealer = await Dealer.findById(dealerId);
    if (!dealer) {
      return errorResponse(res, 404, 'Dealer not found');
    }

    // Check dealer authorization
    if (req.user.role === 'dealer') {
      const userDealer = await Dealer.findOne({ userId: req.user.id });
      if (!userDealer || userDealer._id.toString() !== dealerId.toString()) {
        return errorResponse(res, 403, 'Not authorized to create order for this dealer');
      }
    }

    // Generate order code
    const orderCode = await Order.generateOrderCode();

    // Calculate totals
    let subtotal = 0;
    const processedItems = items.map(item => {
      const totalPrice = item.unitPrice * item.quantity;
      subtotal += totalPrice;
      return {
        ...item,
        totalPrice
      };
    });

    const grandTotal = subtotal - (discount || 0) + (tax || 0) + (shipping || 0);

    const order = await Order.create({
      orderCode,
      leadId,
      dealerId,
      orderDate: new Date(),
      deliveryDate: deliveryDate || null,
      items: processedItems,
      subtotal,
      discount: discount || 0,
      tax: tax || 0,
      shipping: shipping || 0,
      grandTotal,
      deliveryAddress,
      paymentMethod: paymentMethod || 'cash',
      status: 'pending',
      paymentStatus: 'unpaid',
      notes,
      addedBy: req.user.id
    });

    // Update lead
    await Lead.findByIdAndUpdate(leadId, { status: 'converted' });

    // Populate order before returning
    const populatedOrder = await Order.findById(order._id)
      .populate('leadId', 'fullName phone area leadCode')
      .populate('dealerId', 'companyName dealerCode area');

    successResponse(res, 201, 'Order created successfully', { order: populatedOrder });
  } catch (error) {
    console.error('Create order error:', error);
    errorResponse(res, 500, 'Failed to create order', error.message);
  }
};

/**
 * Get all orders
 */
export const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, paymentStatus, dealerId, startDate, endDate } = req.query;

    const query = {};

    // Filter by search
    if (search) {
      query.$or = [
        { orderCode: { $regex: search, $options: 'i' } },
        { orderIdFromDealer: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by payment status
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.orderDate = {};
      if (startDate) query.orderDate.$gte = new Date(startDate);
      if (endDate) query.orderDate.$lte = new Date(endDate);
    }

    // Filter by dealer
    if (dealerId) {
      query.dealerId = dealerId;
    }

    // For dealer users, filter by their dealer
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (dealer) {
        query.dealerId = dealer._id;
      }
    }

    const total = await Order.countDocuments(query);

    const orders = await Order.find(query)
      .populate('leadId', 'fullName phone area leadCode')
      .populate('dealerId', 'companyName dealerCode area')
      .populate('assignee', 'name email avatar')
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ orderDate: -1 });

    successResponse(res, 200, 'Orders fetched successfully', {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    errorResponse(res, 500, 'Failed to fetch orders', error.message);
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (req, res) => {
  try {
    let order = await Order.findById(req.params.id)
      .populate('leadId', 'fullName phone email area requirement')
      .populate('dealerId', 'companyName dealerCode area phone email')
      .populate('assignee', 'name email avatar');

    if (!order) {
      return notFoundResponse(res, 'Order not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || order.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to access this order');
      }
    }

    // Get payment summary
    const paymentSummary = await order.getPaymentSummary();

    successResponse(res, 200, 'Order fetched successfully', {
      order,
      paymentSummary
    });
  } catch (error) {
    console.error('Get order by ID error:', error);
    errorResponse(res, 500, 'Failed to fetch order', error.message);
  }
};

/**
 * Update order
 */
export const updateOrder = async (req, res) => {
  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return notFoundResponse(res, 'Order not found');
    }

    // Check authorization for dealer users
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || order.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to update this order');
      }
    }

    const { status, paymentStatus, items, deliveryAddress, deliveryDate, notes, paymentMethod, assignee, discount, tax, shipping, invoiceNumber, warrantyPeriod } = req.body;

    // Update fields
    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (deliveryAddress) order.deliveryAddress = deliveryAddress;
    if (deliveryDate) order.deliveryDate = deliveryDate;
    if (notes) order.notes = notes;
    if (paymentMethod) order.paymentMethod = paymentMethod;
    if (assignee) order.assignee = assignee;
    if (invoiceNumber) order.invoiceNumber = invoiceNumber;
    if (warrantyPeriod) order.warrantyPeriod = warrantyPeriod;

    // Update items if provided
    if (items) {
      let subtotal = 0;
      order.items = items.map(item => {
        const totalPrice = item.unitPrice * item.quantity;
        subtotal += totalPrice;
        return { ...item, totalPrice };
      });
      order.subtotal = subtotal;
      order.grandTotal = subtotal - (discount || 0) + (tax || 0) + (shipping || 0);
    }

    // Update totals if only pricing changed
    if (discount !== undefined || tax !== undefined || shipping !== undefined) {
      order.discount = discount || order.discount;
      order.tax = tax || order.tax;
      order.shipping = shipping || order.shipping;
      order.grandTotal = order.subtotal - order.discount + order.tax + order.shipping;
    }

    await order.save();

    successResponse(res, 200, 'Order updated successfully', { order });
  } catch (error) {
    console.error('Update order error:', error);
    errorResponse(res, 500, 'Failed to update order', error.message);
  }
};

/**
 * Delete order
 */
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return notFoundResponse(res, 'Order not found');
    }

    // Check authorization
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || order.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to delete this order');
      }
    }

    // Update lead status if order is deleted
    if (order.status === 'delivered') {
      const Lead = mongoose.model('Lead');
      const lead = await Lead.findById(order.leadId);
      if (lead) {
        lead.status = 'converted';
        await lead.save();
      }
    }

    // Save to Trash
    await Trash.create({
      originalCollection: 'Order',
      originalId: order._id,
      data: order.toObject(),
      deletedBy: req.user.id
    });

    // Delete order
    await Order.findByIdAndDelete(req.params.id);

    successResponse(res, 200, 'Order deleted successfully');
  } catch (error) {
    console.error('Delete order error:', error);
    errorResponse(res, 500, 'Failed to delete order', error.message);
  }
};

/**
 * Update order status
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return notFoundResponse(res, 'Order not found');
    }

    // Check authorization
    if (req.user.role === 'dealer') {
      const dealer = await Dealer.findOne({ userId: req.user.id });
      if (!dealer || order.dealerId.toString() !== dealer._id.toString()) {
        return errorResponse(res, 403, 'Not authorized to update order status');
      }
    }

    // Update status
    const previousStatus = order.status;
    order.status = status;

    if (notes) {
      order.notes = (order.notes || '') + `\n[${new Date().toISOString()}] ${notes}`;
    }

    // Update delivery date if delivered
    if (status === 'delivered' && !order.deliveryDate) {
      order.deliveryDate = new Date();
    }

    await order.save();

    successResponse(res, 200, 'Order status updated', { order, previousStatus });
  } catch (error) {
    console.error('Update order status error:', error);
    errorResponse(res, 500, 'Failed to update order status', error.message);
  }
};

export default {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  updateOrderStatus
};
