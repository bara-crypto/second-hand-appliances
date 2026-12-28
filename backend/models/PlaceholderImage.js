const mongoose = require('mongoose');

const placeholderImageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, unique: true, trim: true },
    text: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    displayUrl: { type: String, default: '' },
    thumbUrl: { type: String, default: '' },
    imageId: { type: String, default: '' },
    deleteUrl: { type: String, default: '' },
    provider: { type: String, default: 'imgbb' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlaceholderImage', placeholderImageSchema);
