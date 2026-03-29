import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  ticketCode: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['technical', 'billing', 'order', 'dealer', 'general', 'complaint', 'inquiry'],
    required: true,
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'on_hold', 'resolved', 'closed', 'rejected'],
    default: 'open'
  },
  severity: {
    type: Number,
    enum: [1, 2, 3, 4, 5],
    default: 3
  },
  requesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relatedTo: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'relatedModel',
    default: null
  },
  relatedModel: {
    type: String,
    enum: ['Lead', 'Order', 'Dealer', 'Payment'],
    default: null
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDate: {
    type: Date
  },
  resolvedDate: {
    type: Date
  },
  closingDate: {
    type: Date
  },
  closingComments: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  attachments: [{
    fileName: String,
    filePath: String,
    fileSize: Number,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  messages: [{
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true
    },
    isSystemMessage: {
      type: Boolean,
      default: false
    },
    attachments: [{
      fileName: String,
      filePath: String
    }],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  resolutionTimeHours: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  strict: true
});

// Indexes
ticketSchema.index({ ticketCode: 1 });
ticketSchema.index({ requesterId: 1, status: 1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ status: 1, priority: 1 });
ticketSchema.index({ relatedTo: 1, relatedModel: 1 });

// Static method to generate ticket code
ticketSchema.statics.generateTicketCode = async function() {
  const count = await this.countDocuments();
  return `TKT-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
};

// Method to add message
ticketSchema.methods.addMessage = async function(content, senderId, isSystemMessage = false) {
  this.messages.push({
    senderId,
    content,
    isSystemMessage
  });
  await this.save();
  return this;
};

// Method to update status
ticketSchema.methods.updateStatus = async function(status, resolverId = null) {
  const previousStatus = this.status;
  this.status = status;

  if (status === 'resolved' && !this.resolvedDate) {
    this.resolvedDate = new Date();
    // Calculate resolution time
    const timeDiff = this.resolvedDate - this.createdAt;
    this.resolutionTimeHours = Math.round(timeDiff / (1000 * 60 * 60));
  }

  if (status === 'closed' && !this.closingDate) {
    this.closingDate = new Date();
  }

  await this.save();
  return { previousStatus, currentStatus: status };
};

// Get ticket activity log
ticketSchema.methods.getActivityLog = function() {
  const log = [];
  log.push({ action: 'created', date: this.createdAt, by: this.requesterId });

  if (this.assignedDate) {
    log.push({ action: 'assigned', date: this.assignedDate, by: 'system' });
  }

  if (this.resolvedDate) {
    log.push({ action: 'resolved', date: this.resolvedDate, by: this.assignedTo || 'agent' });
  }

  if (this.closingDate) {
    log.push({ action: 'closed', date: this.closingDate, by: 'system' });
  }

  return log.sort((a, b) => new Date(b.date) - new Date(a.date));
};

const Ticket = mongoose.model('Ticket', ticketSchema);

export default Ticket;
