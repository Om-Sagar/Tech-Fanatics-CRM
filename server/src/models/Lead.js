import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  leadCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true
  },
  lastName: {
    type: String,
    trim: true,
    default: ''
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  alternatePhone: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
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
  requirement: {
    type: String,
    required: [true, 'Requirement description is required'],
    trim: true
  },
  source: {
    type: String,
    enum: ['website', 'referral', 'social_media', 'event', 'offline', 'other'],
    default: 'website'
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'converted', 'lost', 'follow_up'],
    default: 'new'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  dealerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDate: {
    type: Date,
    default: Date.now
  },
  lastContactDate: {
    type: Date
  },
  conversionDate: {
    type: Date
  },
  lostReason: {
    type: String,
    enum: ['price', 'competitor', 'no_response', 'incompatible', 'other'],
    default: 'other'
  },
  valueEstimate: {
    type: Number,
    default: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  notes: [{
    content: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  interactionHistory: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interaction'
  }]
}, {
  timestamps: true,
  strict: true
});

// Compound unique index for phone in area
leadSchema.index({ phone: 1, area: 1 }, { unique: true, sparse: true });

// Index for lead code
leadSchema.index({ leadCode: 1 });

// Index for dealer assignment
leadSchema.index({ dealerId: 1, status: 1 });

// Static method to generate lead code
leadSchema.statics.generateLeadCode = async function() {
  const count = await this.countDocuments();
  return `LD-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
};

// Method to add note
leadSchema.methods.addNote = async function(content, userId) {
  this.notes.push({ content, addedBy: userId });
  await this.save();
};

// Get lead's associated order
leadSchema.methods.getOrder = async function() {
  const Order = mongoose.model('Order');
  return await Order.findOne({ leadId: this._id });
};

const Lead = mongoose.model('Lead', leadSchema);

export default Lead;
