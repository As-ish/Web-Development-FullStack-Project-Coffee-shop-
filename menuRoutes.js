const express = require('express');
const MenuItem = require('../models/MenuItem');

const router = express.Router();

// GET /api/menu
router.get('/', async (req, res, next) => {
  try {
    const filter = { available: true };
    if (req.query.category && ['hot', 'cold'].includes(req.query.category)) {
      filter.category = req.query.category;
    }
    const items = await MenuItem.find(filter).sort({ category: -1, createdAt: 1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
