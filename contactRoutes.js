const express = require('express');
const ContactMessage = require('../models/ContactMessage');

const router = express.Router();

// POST /api/contact
router.post('/', async (req, res, next) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    const subject = (req.body.subject || '').trim();
    const message = (req.body.message || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ message: 'Please enter your name.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email.' });
    }
    if (!subject) {
      return res.status(400).json({ message: 'Please select a subject.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ message: 'Please write a message (at least 10 chars).' });
    }

    const saved = await ContactMessage.create({ name, email, subject, message });

    res.status(201).json({
      success: true,
      message: 'Message received!',
      id: saved._id
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
