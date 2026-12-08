const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { JWT_SECRET, requireAdmin } = require('../middleware/auth');
const { hashPassword, verifyPassword } = require('../utils/password');

const MIN_PASSWORD_LENGTH = 6;

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function issueAdminToken(email) {
  return jwt.sign({ role: 'admin', email }, JWT_SECRET, { expiresIn: '12h' });
}

// Email + Password Login (for seeded admin accounts only)
router.post('/login', async (req, res) => {
  try {
    const normalizedEmail = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email: normalizedEmail });
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = issueAdminToken(admin.email);
    return res.json({
      token,
      admin: { email: admin.email, role: admin.role },
      message: 'Login successful',
    });
  } catch (err) {
    console.error('Error in /login:', err);
    return res.status(500).json({ message: 'Failed to log in' });
  }
});

// Verify active session token
router.get('/verify', requireAdmin, (req, res) => {
  res.json({
    valid: true,
    admin: {
      email: req.admin.email,
      role: req.admin.role,
    },
  });
});

// Change current admin password
router.post('/change-password', requireAdmin, async (req, res) => {
  try {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      });
    }

    const email = normalizeEmail(req.admin.email);
    const admin = await Admin.findOne({ email });
    if (!admin || !verifyPassword(currentPassword, admin.passwordHash)) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    admin.passwordHash = hashPassword(newPassword);
    await admin.save();

    return res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Error in /change-password:', err);
    return res.status(500).json({ message: 'Failed to update password' });
  }
});

module.exports = router;
