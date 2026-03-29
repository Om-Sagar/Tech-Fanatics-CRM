import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  dealerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    required: true
  },
  orderIdFromDealer: {
    type: String,
    trim: true
  },
  orderDate: {
    type: Date,
    required: [true, 'Order date is required']
  },
  deliveryDate: {
    type: Date
  },
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    productName: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    unitPrice: {
      type: Number,
      required: true
    },
    totalPrice: {
      type: Number,
      required: true
    }
  }],
  subtotal: {
    type: Number,
    required: true,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  shipping: {
    type: Number,
    default: 0
  },
  grandTotal: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'partial', 'paid', 'refunded'],
    default: 'unpaid'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer', 'upi', 'emi'],
    default: 'cash'
  },
  deliveryAddress: {
    type: String,
    required: true
  },
  deliveryInstructions: {
    type: String,
    trim: true
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDate: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true
  },
  invoiceNumber: {
    type: String,
    trim: true
  },
  warrantyPeriod: {
    type: Number,
    default: 0 // in months
  }
}, {
  timestamps: true,
  strict: true
});

// Indexes for performance
orderSchema.index({ orderCode: 1 });
orderSchema.index({ leadId: 1 });
orderSchema.index({ dealerId: 1, status: 1 });
orderSchema.index({ status: 1, orderDate: -1 });

// Static method to generate order code
orderSchema.statics.generateOrderCode = async function() {
  const count = await this.countDocuments();
  return `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
};

// Get total from items
orderSchema.methods.calculateTotals = function() {
  this.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  this.grandTotal = this.subtotal - this.discount + this.tax + this.shipping;
  return this;
};

// Get payment summary
orderSchema.methods.getPaymentSummary = async function() {
  const Payment = mongoose.model('Payment');
  const payments = await Payment.find({ orderId: this._id });
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = this.grandTotal - totalPaid;
  return {
    totalPaid,
    balance,
    payments
  };
};

const Order = mongoose.model('Order', orderSchema);

export default Order;
