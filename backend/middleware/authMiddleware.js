const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

const revokedTokens = new Set();

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16 || secret.includes('replace_with')) {
    throw new Error('JWT_SECRET is missing or too weak. Set a secure 16+ character secret in .env.');
  }
  return secret;
};

const signToken = (admin) => {
  const jti = `${admin._id}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const token = jwt.sign(
    { sub: admin._id.toString(), role: admin.role, jti },
    getSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  return { token, jti };
};

const revokeToken = (jti) => {
  if (jti) revokedTokens.add(jti);
};

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, getSecret());
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Invalid or expired session. Please log in again.' });
    }

    if (revokedTokens.has(payload.jti)) {
      return res.status(401).json({ success: false, message: 'Session has been ended. Please log in again.' });
    }

    const admin = await Admin.findById(payload.sub).select('-passwordHash');
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ success: false, message: 'Admin account not found or not authorized.' });
    }

    req.admin = admin;
    req.tokenJti = payload.jti;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protect, signToken, revokeToken };
