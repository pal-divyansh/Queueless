const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema(
  {
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true, index: true },
    date: { type: Date, default: () => new Date(new Date().setHours(0, 0, 0, 0)) },
    currentToken: { type: Number, default: 0 }, // token number currently being served
    totalTokens: { type: Number, default: 0 }, // total tokens issued so far
    queueStatus: { type: String, enum: ['not_started', 'active', 'paused', 'closed'], default: 'not_started' },
  },
  { timestamps: true }
);

// One active queue per branch+service+day
queueSchema.index({ branchId: 1, serviceId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Queue', queueSchema);
