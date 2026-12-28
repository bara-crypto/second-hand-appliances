const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const { signToken, revokeToken } = require('../middleware/authMiddleware');
const { cleanString } = require('../utils/validation');

const login = async (req, res) => {
  const identifier = cleanString(req.body.identifier || req.body.email, 150).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!identifier || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const admin = await Admin.findOne({ email: identifier });
  if (!admin) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const { token } = signToken(admin);
  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
  });
};

const logout = async (req, res) => {
  revokeToken(req.tokenJti);
  res.json({ success: true, message: 'Logged out successfully.' });
};

const me = async (req, res) => {
  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
      createdAt: req.admin.createdAt,
    },
  });
};

module.exports = { login, logout, me };
