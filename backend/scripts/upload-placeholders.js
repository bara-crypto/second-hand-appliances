require('dotenv').config();
const fs = require('fs');
const path = require('path');
const connectDB = require('../config/database');
const PlaceholderImage = require('../models/PlaceholderImage');
const { uploadImageToImgbb, deleteImgbbImage } = require('../utils/imgbb');

const SAMPLE_IMAGES_DIR = path.resolve(__dirname, '..', '..', 'frontend', 'src', 'assets', 'Sample Images');
const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

const uploadPlaceholders = async () => {
  const files = fs
    .readdirSync(SAMPLE_IMAGES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && MIME_TYPES[path.extname(entry.name).toLowerCase()])
    .map((entry) => entry.name)
    .sort();

  for (const filename of files) {
    const existing = await PlaceholderImage.findOne({ filename });
    if (existing && /^https?:\/\//i.test(existing.url)) {
      console.log(`Kept existing: ${filename}`);
      continue;
    }

    const filePath = path.join(SAMPLE_IMAGES_DIR, filename);
    const ext = path.extname(filename).toLowerCase();
    const buffer = fs.readFileSync(filePath);
    const text = path.basename(filename, ext).replace(/[-_]+/g, ' ').trim();
    const isDefault = filename === '1000161574.jpg';

    const uploaded = await uploadImageToImgbb(
      { buffer, originalname: filename, mimetype: MIME_TYPES[ext] },
      { alt: text, filename }
    );

    try {
      await PlaceholderImage.findOneAndUpdate(
        { filename },
        {
          $set: {
            filename,
            text,
            url: uploaded.url,
            displayUrl: uploaded.displayUrl,
            thumbUrl: uploaded.thumbUrl,
            imageId: uploaded.imageId,
            deleteUrl: uploaded.deleteUrl,
            provider: 'imgbb',
            isDefault,
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
      console.log(`Uploaded to ImgBB + MongoDB: ${filename}`);
    } catch (error) {
      await deleteImgbbImage(uploaded.deleteUrl);
      throw error;
    }
  }
};

const run = async () => {
  try {
    await connectDB();
    await uploadPlaceholders();
    console.log('Placeholder images synced.');
    process.exit(0);
  } catch (error) {
    console.error('Placeholder upload failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  run();
}

module.exports = { uploadPlaceholders, SAMPLE_IMAGES_DIR };
