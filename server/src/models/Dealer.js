import mongoose from 'mongoose';

const dealerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dealerCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  area: {
    type: String,
    required: [true, 'Area is required'],
    trim: true
  },
  city: {
    type: String,
    required: [true, 'City is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true
  },
  logo: {
    type: String,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDate: {
    type: Date
  },
  performanceMetrics: {
    totalLeads: {
      type: Number,
      default: 0
    },
    convertedLeads: {
      type: Number,
      default: 0
    },
    totalSales: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0
    }
  },
  assignedSalesTeam: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  strict: true
});

// Create index for search
dealerSchema.index({ companyName: 'text', dealerCode: 'text', area: 'text' });

// Static method to generate dealer code
dealerSchema.statics.generateDealerCode = async function() {
  const count = await this.countDocuments();
  return `DLR-${String(count + 1).padStart(4, '0')}`;
};

// Get dealer's leads count
dealerSchema.methods.getLeadsCount = async function() {
  const Lead = mongoose.model('Lead');
  return await Lead.countDocuments({ dealerId: this._id });
};

const Dealer = mongoose.model('Dealer', dealerSchema);

export default Dealer;
