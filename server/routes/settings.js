const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const { requireAdmin, optionalAdmin } = require('../middleware/auth');

// Get settings (creates default if none exist, or updates old phone)
router.get('/', optionalAdmin, async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings({
        contactPhone: '+91-9111962091',
        whatsappNumber: '919111962091'
      });
      await settings.save();
    } else if (settings.contactPhone !== '+91-9111962091') {
      settings.contactPhone = '+91-9111962091';
      settings.whatsappNumber = '919111962091';
      await settings.save();
    }
    const payload = settings.toObject();
    if (!req.admin) {
      delete payload.adminEmails;
    }
    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update settings
router.put('/', requireAdmin, async (req, res) => {
  try {
    const update = { ...req.body };
    delete update._id;
    delete update.__v;
    delete update.createdAt;
    delete update.updatedAt;

    if (Array.isArray(update.adminEmails)) {
      update.adminEmails = Array.from(
        new Set(
          update.adminEmails
            .map((e) => (typeof e === 'string' ? e.trim().toLowerCase() : ''))
            .filter(Boolean)
        )
      );
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings(update);
    } else {
      Object.assign(settings, update);
    }
    const saved = await settings.save();
    res.json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
