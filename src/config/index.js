const path = require('path');
require('dotenv').config();

const root = path.join(__dirname, '..', '..');

function int(value, fallback) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

const config = {
  root,
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: int(process.env.PORT, 3000),
  sessionSecret: process.env.SESSION_SECRET || 'dev-only-insecure-secret-change-me',
  sessionMaxAge: 7 * 24 * 60 * 60 * 1000,
  dbPath:
    process.env.DB_PATH === ':memory:'
      ? ':memory:'
      : process.env.DB_PATH
        ? path.resolve(root, process.env.DB_PATH)
        : path.join(root, 'data', 'pen-store.db'),
  bcryptRounds: int(process.env.BCRYPT_ROUNDS, 12),
  shippingCost: int(process.env.SHIPPING_COST, 49000),
  freeShippingThreshold: int(process.env.FREE_SHIPPING_THRESHOLD, 2000000),
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@penstore.ir',
    phone: process.env.ADMIN_PHONE || '09120000000',
    password: process.env.ADMIN_PASSWORD || 'Admin@1234',
  },
  demo: {
    email: process.env.DEMO_EMAIL || 'demo@penstore.ir',
    phone: process.env.DEMO_PHONE || '09121111111',
    password: process.env.DEMO_PASSWORD || 'Demo@1234',
  },
};

if (config.isProduction && config.sessionSecret.includes('dev-only')) {
  throw new Error('SESSION_SECRET must be set in production.');
}

module.exports = config;
