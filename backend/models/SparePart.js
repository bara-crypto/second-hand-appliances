const mongoose = require('mongoose');
const { CATEGORY_SLUGS } = require('../config/constants');

const sparePartImageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    url: { type: String, required: true },
    alt: { type: String, default: '' },
    imageId: { type: String, default: '' },
    displayUrl: { type: String, default: '' },
    thumbUrl: { type: String, default: '' },
    deleteUrl: { type: String, default: '' },
    provider: { type: String, default: '' },
  },
  { _id: true }
);

const sparePartSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    applianceCategory: {
      type: String,
      required: true,
      enum: CATEGORY_SLUGS,
      index: true,
    },
    compatibleBrand: { type: String, trim: true, default: '', maxlength: 120 },
    compatibleModel: { type: String, trim: true, default: '', maxlength: 180 },
    condition: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
      enum: ['', 'New', 'Refurbished', 'Used - Good', 'Used - Fair'],
    },
    availabilityCount: {
      type: Number,
      required: true,
      min: 0,
      max: 100000,
      default: 0,
    },
    images: { type: [sparePartImageSchema], default: [] },
  },
  { timestamps: true }
);

sparePartSchema.index({ name: 'text', description: 'text', compatibleBrand: 'text', compatibleModel: 'text' });
sparePartSchema.index({ applianceCategory: 1, availabilityCount: 1, createdAt: -1 });
sparePartSchema.index({ createdAt: -1 });

module.exports = mongoose.model('SparePart', sparePartSchema);
