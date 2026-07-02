const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    tokenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Token', default: null },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

// One review per user per business
reviewSchema.index({ userId: 1, businessId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
