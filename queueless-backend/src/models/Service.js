const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    serviceName: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    avgServiceTime: { type: Number, required: true, default: 5, min: 1 }, // minutes
    price: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);
