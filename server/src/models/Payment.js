import mongoose from 'mongoose';
import './Ledger.js'; // Ensure Ledger schema is registered before Payment methods use it

const paymentSchema = new mongoose.Schema({
  paymentCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  dealerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    required: true
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    enum: ['USD', 'EUR', 'GBP', 'INR'],
    default: 'INR'
  },
  paymentDate: {
    type: Date,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'online', 'bank_transfer', 'upi', 'emi', 'cheque'],
    required: true
  },
  transactionId: {
    type: String,
    trim: true
  },
  bankName: {
    type: String,
    trim: true
  },
  referenceNumber: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'completed'
  },
  notes: {
    type: String,
    trim: true
  },
  receiptUrl: {
    type: String,
    trim: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  strict: true
});

// Indexes
paymentSchema.index({ paymentCode: 1 });
paymentSchema.index({ orderId: 1 });
paymentSchema.index({ dealerId: 1, paymentDate: -1 });
paymentSchema.index({ dealerId: 1, status: 1 });

// Static method to generate payment code
paymentSchema.statics.generatePaymentCode = async function() {
  const count = await this.countDocuments();
  return `PAY-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
};

// Method to update ledger balance
paymentSchema.methods.updateLedger = async function() {
  const Ledger = mongoose.model('Ledger');

  // Find or create ledger for dealer
  let ledger = await Ledger.findOne({ dealerId: this.dealerId });

  if (!ledger) {
    ledger = new Ledger({
      dealerId: this.dealerId,
      openingBalance: 0,
      currentBalance: 0
    });
  }

  // Update ledger
  ledger.transactions.push({
    type: 'credit', // Payment received
    amount: this.amount,
    referenceId: this._id,
    referenceModel: 'Payment',
    referenceCode: this.paymentCode,
    balanceAfter: ledger.currentBalance + this.amount
  });

  ledger.currentBalance += this.amount;
  ledger.updatedAt = new Date();

  await ledger.save();
  return ledger;
};

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
