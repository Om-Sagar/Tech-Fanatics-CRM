import mongoose from 'mongoose';

const trashSchema = new mongoose.Schema({
  originalCollection: {
    type: String,
    required: true,
    enum: ['Lead', 'Order', 'Payment', 'Ticket', 'Dealer', 'User']
  },
  originalId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deletedAt: {
    type: Date,
    default: Date.now,
    expires: 2592000 // Automatically purge after 30 days (optional)
  }
});

// Index to quickly find by originalId or originalCollection
trashSchema.index({ originalCollection: 1, originalId: 1 });

const Trash = mongoose.model('Trash', trashSchema);

export default Trash;
