const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');

const DEFAULT_MENU_ITEMS = [
  {
    name: 'Signature Espresso',
    description: 'Double shot of our house blend, rich with dark chocolate and dried cherry notes.',
    price: 3.5,
    category: 'hot',
    emoji: '☕',
    gradient: ''
  },
  {
    name: 'Oat Milk Latte',
    description: 'Silky oat milk steamed with precision, poured over a double ristretto.',
    price: 5.5,
    category: 'hot',
    emoji: '🌿',
    gradient: 'linear-gradient(135deg,#4a2510,#8b5030)'
  },
  {
    name: 'Pour Over',
    description: 'Single-origin Ethiopian Yirgacheffe, brewed to order with floral, citrus notes.',
    price: 6.0,
    category: 'hot',
    emoji: '🍵',
    gradient: 'linear-gradient(135deg,#2d1a08,#5a3510)'
  },
  {
    name: 'Spiced Cortado',
    description: 'Espresso balanced with warm steamed milk, a touch of cardamom and cinnamon.',
    price: 4.75,
    category: 'hot',
    emoji: '🫖',
    gradient: 'linear-gradient(135deg,#3a1505,#703020)'
  },
  {
    name: 'Cold Brew Reserve',
    description: '18-hour steep, Guatemala single-origin. Smooth, low-acid, and dangerously refreshing.',
    price: 5.0,
    category: 'cold',
    emoji: '🧊',
    gradient: ''
  },
  {
    name: 'Iced Vanilla Latte',
    description: 'House-made vanilla syrup, cold whole milk, over ice with a fresh espresso pull.',
    price: 6.25,
    category: 'cold',
    emoji: '🥛',
    gradient: 'linear-gradient(135deg,#1a2a3b,#2a5a8b)'
  },
  {
    name: 'Nitro Foam Flat White',
    description: 'Cold brew on nitro tap, topped with a cascading microfoam cloud. A showstopper.',
    price: 7.0,
    category: 'cold',
    emoji: '✨',
    gradient: 'linear-gradient(135deg,#0a1a2a,#1a3060)'
  },
  {
    name: 'Peach Cold Brew',
    description: 'Cold brew infused with white peach, topped with sparkling water and a peach slice.',
    price: 6.5,
    category: 'cold',
    emoji: '🍑',
    gradient: 'linear-gradient(135deg,#1a0a2a,#3a1a5a)'
  }
];

async function seedInitialData() {
  // Seed default admin account matching existing frontend admin credentials
  const adminExists = await User.findOne({ username: 'ram@gmail.com' });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('ram123', 10);
    await User.create({
      name: 'Ram (Admin)',
      username: 'ram@gmail.com',
      email: 'ram@gmail.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log('Seeded default admin user (ram@gmail.com)');
  }

  // Seed initial menu items if empty
  const menuCount = await MenuItem.countDocuments();
  if (menuCount === 0) {
    await MenuItem.insertMany(DEFAULT_MENU_ITEMS);
    console.log('Seeded default menu items');
  }
}

async function connectDB() {
  const isProd = process.env.NODE_ENV === 'production';
  const mongoUri = process.env.MONGO_URI || (isProd ? '' : 'mongodb://127.0.0.1:27017/ardor_coffee');
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is required in production.');
  }
  await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  await seedInitialData();
}

module.exports = connectDB;
