'use strict';
/**
 * @file scripts/seed.js
 * Database seeder — creates demo users and products.
 *
 * Usage:
 *   node scripts/seed.js           → seed all
 *   node scripts/seed.js --clear   → wipe and reseed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const config   = require('../config');
const User     = require('../models/User');
const Product  = require('../models/Product');

const users = [
  { name: 'Admin User',   email: 'admin@inventory.com',   password: 'admin123',   role: 'admin'   },
  { name: 'Manager User', email: 'manager@inventory.com', password: 'manager123', role: 'manager' },
  { name: 'Staff User',   email: 'staff@inventory.com',   password: 'staff123',   role: 'staff'   },
];

const products = [
  { productName: 'Laptop Pro 15',      sku: 'LAP-PRO-15',  quantity: 30, price: 1299.99, supplier: 'TechCorp',     category: 'Electronics',  reorderLevel: 10 },
  { productName: 'Mechanical Keyboard',sku: 'KB-MECH-01',  quantity: 20, price: 89.99,  supplier: 'KeyMasters',   category: 'Electronics',  reorderLevel: 5  },
  { productName: '27in Monitor 4K',    sku: 'MON-27-4K',   quantity: 8,  price: 349.99, supplier: 'DisplayTech',  category: 'Electronics',  reorderLevel: 3  },
  { productName: 'Wireless Mouse',     sku: 'MOUSE-WL-01', quantity: 50, price: 39.99,  supplier: 'GadgetWorld',  category: 'Accessories',  reorderLevel: 10 },
  { productName: 'USB Hub 4-Port',     sku: 'USB-HUB-4P',  quantity: 3,  price: 24.99,  supplier: 'GadgetWorld',  category: 'Accessories',  reorderLevel: 15 },
  { productName: 'Webcam HD 1080p',    sku: 'CAM-HD-1080', quantity: 12, price: 79.99,  supplier: 'VisionPro',    category: 'Electronics',  reorderLevel: 5  },
  { productName: 'Desk Lamp LED',      sku: 'LAMP-LED-01', quantity: 2,  price: 34.99,  supplier: 'LightHouse',   category: 'Office',       reorderLevel: 8  },
  { productName: 'Ergonomic Chair',    sku: 'CHAIR-ERG-1', quantity: 5,  price: 449.00, supplier: 'ComfortPlus',  category: 'Furniture',    reorderLevel: 2  },
  { productName: 'Notebook A4 (50pk)', sku: 'NOTE-A4-50',  quantity: 100,price: 12.99,  supplier: 'PaperWorld',   category: 'Stationery',   reorderLevel: 20 },
  { productName: 'HDMI Cable 2m',      sku: 'HDMI-2M-01',  quantity: 4,  price: 14.99,  supplier: 'CableKing',    category: 'Accessories',  reorderLevel: 10 },
];

const seed = async () => {
  await mongoose.connect(config.mongoUri);
  console.log('✅ Connected to MongoDB');

  const clear = process.argv.includes('--clear');
  if (clear) {
    await Promise.all([User.deleteMany({}), Product.deleteMany({})]);
    console.log('🗑️  Cleared existing data');
  }

  // Seed users (skip if already exist)
  let usersCreated = 0;
  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) { await User.create(u); usersCreated++; }
  }

  // Seed products (skip if SKU already exists)
  let prodsCreated = 0;
  for (const p of products) {
    const exists = await Product.findOne({ sku: p.sku });
    if (!exists) { await Product.create({ ...p, sku: p.sku.toUpperCase() }); prodsCreated++; }
  }

  console.log(`👤  Users  created : ${usersCreated}/${users.length}`);
  console.log(`📦  Products created: ${prodsCreated}/${products.length}`);
  console.log('');
  console.log('🔐  Login credentials:');
  console.log('    admin@inventory.com   / admin123');
  console.log('    manager@inventory.com / manager123');
  console.log('    staff@inventory.com   / staff123');
  console.log('');
  console.log('✅  Seeding complete!');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => { console.error('❌ Seed failed:', err.message); process.exit(1); });
