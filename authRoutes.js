const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

function generateToken(user) {
  const secret = process.env.JWT_SECRET || 'ardor_coffee_super_secret_jwt_key_2026';
  return jwt.sign({ id: user._id, role: user.role }, secret, { expiresIn: '7d' });
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name || user.username,
    username: user.username,
    email: user.email || '',
    role: user.role
  };
}

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const rawName = (req.body.name || '').trim();
    const rawUsername = (req.body.username || req.body.email || '').trim().toLowerCase();
    const rawEmail = (req.body.email || '').trim().toLowerCase();
    const password = (req.body.password || '').trim();

    if (!rawUsername || rawUsername.length < 3) {
      return res.status(400).json({ message: 'Username must be at least 3 characters.' });
    }
    if (!password || password.length < 4) {
      return res.status(400).json({ message: 'Password must be at least 4 characters.' });
    }
    if (rawUsername === 'ram@gmail.com' || rawEmail === 'ram@gmail.com') {
      return res.status(400).json({ message: 'This username/email is reserved. Please choose another.' });
    }

    const duplicateQuery = [{ username: rawUsername }];
    if (rawEmail) duplicateQuery.push({ email: rawEmail });

    const existing = await User.findOne({ $or: duplicateQuery });
    if (existing) {
      return res.status(409).json({ message: 'Username or email already exists. Please choose another.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userPayload = {
      name: rawName || rawUsername,
      username: rawUsername,
      password: hashedPassword,
      role: 'user'
    };
    if (rawEmail) {
      userPayload.email = rawEmail;
    }

    const user = await User.create(userPayload);
    const token = generateToken(user);

    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: formatUser(user)
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const identifier = (req.body.identifier || req.body.username || req.body.email || '').trim().toLowerCase();
    const password = (req.body.password || '').trim();

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Please provide both username/email and password.' });
    }

    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid username/email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username/email or password.' });
    }

    const token = generateToken(user);
    res.json({
      message: user.role === 'admin' ? 'Welcome back, Administrator!' : `Welcome back, ${user.name || user.username}!`,
      token,
      user: formatUser(user)
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

module.exports = router;
