const mongoose = require('mongoose');

const connectDB = async () => {
  const mode = (process.env.DB_MODE || 'local').toLowerCase();

  if (mode !== 'local' && mode !== 'atlas') {
    throw new Error(`Invalid DB_MODE "${mode}". Use "local" or "atlas".`);
  }

  const uri =
    mode === 'local'
      ? process.env.MONGODB_LOCAL_URI
      : process.env.MONGODB_ATLAS_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<cluster-url>')) {
    throw new Error(
      `${mode === 'local' ? 'MONGODB_LOCAL_URI' : 'MONGODB_ATLAS_URI'} is not configured. ` +
      'Copy .env.example to .env and provide a valid MongoDB connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    const dbName = mongoose.connection.name;
    console.log(`Connected to MongoDB (${mode.toUpperCase()}): ${dbName}`);
    return mongoose.connection;
  } catch (error) {
    throw new Error(`MongoDB (${mode}) connection failed: ${error.message}`);
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  console.error('MongoDB error:', error.message);
});

module.exports = connectDB;
