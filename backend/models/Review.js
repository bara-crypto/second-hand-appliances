const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    sparePartId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SparePart',
      required: true,
      index: true,
    },
    customerName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, minlength: 3, maxlength: 1500 },
    status: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

reviewSchema.index({ sparePartId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
