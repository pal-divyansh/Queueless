const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    name: { type: String, required: true, trim: true },
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true, index: true },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    activeQueue: { type: mongoose.Schema.Types.ObjectId, ref: 'Queue', default: null },
    status: { type: String, enum: ['open', 'closed', 'paused'], default: 'closed' },
    openingHours: {
      open: { type: String, default: '09:00' },
      close: { type: String, default: '18:00' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Branch', branchSchema);
