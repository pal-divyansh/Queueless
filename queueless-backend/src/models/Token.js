const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    queueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Queue', required: true, index: true },
    tokenNumber: { type: Number, required: true },
    status: {
      type: String,
      enum: ['waiting', 'serving', 'completed', 'skipped', 'cancelled'],
      default: 'waiting',
      index: true,
    },
    joinedAt: { type: Date, default: Date.now },
    calledAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    estimatedTime: { type: Date }, // predicted time this token will be called
    notifiedNearTurn: { type: Boolean, default: false },
  },
  { timestamps: true }
);

tokenSchema.index({ queueId: 1, tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model('Token', tokenSchema);
