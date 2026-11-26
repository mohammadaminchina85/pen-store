const crypto = require('crypto');
const config = require('../config');

/** نامک برای URL می‌سازم؛ حروف فارسی نگه داشته می‌شوند. */
function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function uniqueSlug(db, table, base, excludeId = null) {
  const safeBase = base || 'item';
  let slug = safeBase;
  let i = 2;
  const sql = excludeId
    ? `SELECT 1 FROM ${table} WHERE slug = ? AND id != ?`
    : `SELECT 1 FROM ${table} WHERE slug = ?`;
  while (excludeId ? db.prepare(sql).get(slug, excludeId) : db.prepare(sql).get(slug)) {
    slug = `${safeBase}-${i}`;
    i += 1;
  }
  return slug;
}

/** شماره سفارش یکتا می‌سازم، مثل PEN-20261121-482913. */
function generateOrderNumber(db) {
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const random = crypto.randomInt(100000, 999999);
    const candidate = `PEN-${date}-${random}`;
    const exists = db.prepare('SELECT 1 FROM orders WHERE order_number = ?').get(candidate);
    if (!exists) return candidate;
  }
  return `PEN-${date}-${crypto.randomInt(1000000, 9999999)}`;
}

function generateAuthority() {
  return `SBX-${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;
}

function generateReferenceId() {
  return `REF-${Date.now().toString().slice(-10)}-${crypto.randomInt(100000, 999999)}`;
}

/** هزینه ارسال را فقط در سرور محاسبه می‌کنم. */
function calculateShipping(subtotal) {
  if (subtotal <= 0) return 0;
  return subtotal >= config.freeShippingThreshold ? 0 : config.shippingCost;
}

function money(value) {
  return Math.round(Number(value) || 0);
}

module.exports = {
  slugify,
  uniqueSlug,
  generateOrderNumber,
  generateAuthority,
  generateReferenceId,
  calculateShipping,
  money,
};
