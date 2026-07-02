const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Business name is required'], trim: true },
    category: {
      type: String,
      required: true,
      enum: ['canteen', 'clinic', 'salon', 'bank', 'office', 'restaurant', 'pharmacy', 'other'],
      index: true,
    },
    description: { type: String, default: '', maxlength: 1000 },
    logo: { type: String, default: '' },
    coverImage: { type: String, default: '' },
    city: { type: String, required: true, index: true },
    address: { type: String, default: '' },
    branches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Branch' }],
    services: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    ratingsAverage: { type: Number, default: 0, min: 0, max: 5 },
    ratingsCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

businessSchema.index({ name: 'text', description: 'text', city: 'text' });

module.exports = mongoose.model('Business', businessSchema);
