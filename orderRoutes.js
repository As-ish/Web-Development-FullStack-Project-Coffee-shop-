const express = require('express');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
const TAX_RATE = 0.08;

function formatOrderForClient(order) {
  return {
    id: order._id,
    orderId: order.orderId,
    username: order.username,
    items: order.items.map((item) => ({
      name: item.name,
      qty: item.qty,
      price: Number(item.price).toFixed(2)
    })),
    subtotal: Number(order.subtotal).toFixed(2),
    tax: Number(order.tax).toFixed(2),
    total: Number(order.total).toFixed(2),
    totalQty: order.totalQty,
    status: order.status,
    date: new Date(order.createdAt).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    timestamp: new Date(order.createdAt).getTime()
  };
}

// POST /api/orders - Place order (logged-in users)
router.post('/', protect, async (req, res, next) => {
  try {
    const { items, orderId } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart cannot be empty.' });
    }

    const sanitizedItems = items.map((item) => ({
      name: String(item.name || '').trim(),
      price: Number(item.price),
      qty: parseInt(item.qty, 10)
    }));

    const hasInvalid = sanitizedItems.some(
      (i) => !i.name || Number.isNaN(i.price) || i.price < 0 || Number.isNaN(i.qty) || i.qty < 1
    );
    if (hasInvalid) {
      return res.status(400).json({ message: 'Invalid order item data.' });
    }

    const subtotal = sanitizedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    const totalQty = sanitizedItems.reduce((sum, i) => sum + i.qty, 0);
    const finalOrderId =
      orderId || `ORD-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const order = await Order.create({
      orderId: finalOrderId,
      user: req.user._id,
      username: req.user.username,
      items: sanitizedItems,
      subtotal,
      tax,
      total,
      totalQty
    });

    res.status(201).json({
      message: 'Order placed successfully!',
      order: formatOrderForClient(order)
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my - Logged-in user's order history
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    const formatted = orders.map(formatOrderForClient);
    const totalCups = orders.reduce((sum, o) => sum + (o.totalQty || 0), 0);
    const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);

    res.json({
      orders: formatted,
      stats: {
        totalCups,
        totalSpent: Number(totalSpent.toFixed(2))
      }
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/sales-report - Admin only sales dashboard
router.get('/sales-report', protect, adminOnly, async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(500);
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;
    const oneMonth = 30 * oneDay;

    const stats = {
      today: { total: 0, count: 0 },
      weekly: { total: 0, count: 0 },
      monthly: { total: 0, count: 0 }
    };

    orders.forEach((order) => {
      const age = now - new Date(order.createdAt).getTime();
      const amount = Number(order.total || 0);
      if (age <= oneDay) {
        stats.today.total += amount;
        stats.today.count += 1;
      }
      if (age <= oneWeek) {
        stats.weekly.total += amount;
        stats.weekly.count += 1;
      }
      if (age <= oneMonth) {
        stats.monthly.total += amount;
        stats.monthly.count += 1;
      }
    });

    res.json({
      stats,
      orders: orders.map(formatOrderForClient)
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
