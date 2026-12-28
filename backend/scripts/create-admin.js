require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/database');
const Admin = require('../models/Admin');

const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';
const name = (process.env.ADMIN_NAME || '').trim();

const run = async () => {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address in backend/.env.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters in backend/.env.');
  }
  if (name.length < 2) {
    throw new Error('ADMIN_NAME must be at least 2 characters in backend/.env.');
  }

  await connectDB();
  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.findOneAndUpdate(
    { email },
    { $set: { name, passwordHash, role: 'admin' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const count = await Admin.countDocuments();
  console.log(`Admin ready: ${email} (total admins: ${count})`);
  process.exit(0);
};

run().catch((error) => {
  console.error('Admin bootstrap failed:', error.message);
  process.exit(1);
});
