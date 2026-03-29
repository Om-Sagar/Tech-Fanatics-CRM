import mongoose from 'mongoose';

const ledgerSchema = new mongoose.Schema({
  dealerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    required: true,
    unique: true
  },
  openingBalance: {
    type: Number,
    default: 0,
    required: true
  },
  currentBalance: {
    type: Number,
    default: 0
  },
  creditLimit: {
    type: Number,
    default: 100000 // Default credit limit of 100K
  },
  outstandingAmount: {
    type: Number,
    default: 0
  },
  pendingPayments: {
    type: Number,
    default: 0
  },
  dueAmount: {
    type: Number,
    default: 0
  },
  creditDays: {
    type: Number,
    default: 30
  },
  lastPaymentDate: {
    type: Date
  },
  lastInvoiceDate: {
    type: Date
  },
  transactions: [{
    type: {
      type: String,
      enum: ['debit', 'credit', 'adjustment'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'referenceModel'
    },
    referenceModel: {
      type: String,
      enum: ['Payment', 'Order', 'Invoice'],
      required: true
    },
    referenceCode: {
      type: String,
      trim: true
    },
    balanceAfter: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      trim: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  creditScore: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  }
}, {
  timestamps: true,
  strict: true
});

// Index for dealer lookup
ledgerSchema.index({ dealerId: 1 });

// Static method to find or create ledger
ledgerSchema.statics.getOrCreateLedger = async function(dealerId) {
  let ledger = await this.findOne({ dealerId });
  if (!ledger) {
    ledger = new this({
      dealerId,
      openingBalance: 0,
      currentBalance: 0
    });
    await ledger.save();
  }
  return ledger;
};

// Method to calculate credit utilization
ledgerSchema.methods.getCreditUtilization = function() {
  if (this.creditLimit === 0) return 0;
  return Math.round((this.outstandingAmount / this.creditLimit) * 100);
};

// Method to check if credit limit exceeded
ledgerSchema.methods.isCreditExceeded = function() {
  return this.outstandingAmount > this.creditLimit;
};

// Method to get payment status
ledgerSchema.methods.getPaymentStatus = function() {
  if (this.outstandingAmount === 0) return 'paid';
  if (this.outstandingAmount < this.pendingPayments) return 'partial';
  return 'unpaid';
};

const Ledger = mongoose.model('Ledger', ledgerSchema);

export default Ledger;
