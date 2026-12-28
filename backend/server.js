const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/database');
const UPLOAD_DIR = path.resolve(__dirname, process.env.UPLOAD_DIR || 'uploads');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const sparePartRoutes = require('./routes/sparePartRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const { CONTACT_INFO, APPLIANCE_CATEGORIES } = require('./config/constants');
const PlaceholderImage = require('./models/PlaceholderImage');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Universal Aircons API is running' });
});

let dbConnectPromise = null;
app.use((req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  if (!dbConnectPromise) {
    dbConnectPromise = connectDB().catch((err) => {
      dbConnectPromise = null;
      throw err;
    });
  }
  dbConnectPromise.then(() => next(), next);
});

app.get('/api/config', async (req, res, next) => {
  try {
    const placeholders = await PlaceholderImage.find().sort({ isDefault: -1, filename: 1 }).lean();
    const defaultPlaceholder = placeholders.find((item) => item.isDefault) || placeholders[0] || null;
    res.json({
      success: true,
      contact: CONTACT_INFO,
      categories: APPLIANCE_CATEGORIES,
      placeholderImage: defaultPlaceholder
        ? { url: defaultPlaceholder.url, text: defaultPlaceholder.text, filename: defaultPlaceholder.filename }
        : null,
      placeholderImages: placeholders.map((item) => ({
        filename: item.filename,
        text: item.text,
        url: item.url,
        displayUrl: item.displayUrl,
        thumbUrl: item.thumbUrl,
      })),
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/spare-parts', sparePartRoutes);
app.use('/api/reviews', reviewRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16 || process.env.JWT_SECRET.includes('replace_with')) {
      throw new Error('JWT_SECRET is required (16+ characters). Copy .env.example to .env and set it.');
    }
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
