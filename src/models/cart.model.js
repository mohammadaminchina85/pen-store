const { getDb } = require('../database/db');
const config = require('../config');
const { errors } = require('../utils/errors');
const { calculateShipping } = require('../utils/helpers');
const productOptionModel = require('./product-option.model');

const ITEM_SELECT = `
  SELECT ci.id, ci.cart_id, ci.product_id, ci.quantity, ci.variant_key,
         p.name, p.slug, p.price, p.image, p.stock, p.reserved,
         (p.stock - p.reserved) AS available, p.is_active,
         c.name AS category_name
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  JOIN categories c ON c.id = p.category_id
  WHERE ci.cart_id = ?
  ORDER BY ci.id
`;

function decorateRows(rows) {
  if (rows.length === 0) return rows;
  const optionsByItem = productOptionModel.getForCartItems(rows.map((row) => row.id));
  return rows.map((row) => {
    const options = optionsByItem.get(row.id) || [];
    const priceDelta = options.reduce((sum, option) => sum + option.price_delta, 0);
    const unitPrice = row.price + priceDelta;
    return {
      ...row,
      options,
      options_text: options.map((option) => `${option.option_name}: ${option.value_label}`).join('، '),
      price_delta: priceDelta,
      unit_price: unitPrice,
      lineTotal: unitPrice * row.quantity,
      isAvailable: row.is_active === 1 && row.available >= row.quantity,
    };
  });
}

function findCart(userId, sessionId) {
  const db = getDb();
  if (userId) return db.prepare('SELECT * FROM carts WHERE user_id = ?').get(userId);
  if (sessionId) return db.prepare('SELECT * FROM carts WHERE session_id = ?').get(sessionId);
  return null;
}

function getOrCreateCart(userId, sessionId) {
  const db = getDb();
  let cart = findCart(userId, sessionId);
  if (cart) return cart;
  if (userId) {
    const result = db.prepare('INSERT INTO carts (user_id) VALUES (?)').run(userId);
    return db.prepare('SELECT * FROM carts WHERE id = ?').get(result.lastInsertRowid);
  }
  if (!sessionId) throw errors.badRequest('نشست کاربر برای ساخت سبد خرید یافت نشد.');
  const result = db.prepare('INSERT INTO carts (session_id) VALUES (?)').run(sessionId);
  return db.prepare('SELECT * FROM carts WHERE id = ?').get(result.lastInsertRowid);
}

function items(cartId) {
  return decorateRows(getDb().prepare(ITEM_SELECT).all(cartId));
}

function totalsFromRows(rows) {
  const subtotal = rows.reduce((sum, row) => sum + row.unit_price * row.quantity, 0);
  const itemCount = rows.reduce((sum, row) => sum + row.quantity, 0);
  const shippingCost = calculateShipping(subtotal);
  const finalAmount = subtotal + shippingCost;
  const remainingForFreeShipping = Math.max(0, config.freeShippingThreshold - subtotal);
  return {
    subtotal,
    shippingCost,
    finalAmount,
    itemCount,
    remainingForFreeShipping,
    freeShippingThreshold: config.freeShippingThreshold,
    freeShipping: subtotal >= config.freeShippingThreshold && subtotal > 0,
  };
}

function totals(cartId) {
  return totalsFromRows(cartId ? items(cartId) : []);
}

function getCart(userId, sessionId) {
  const cart = findCart(userId, sessionId);
  const rows = cart ? items(cart.id) : [];
  return {
    id: cart ? cart.id : null,
    items: rows,
    ...totalsFromRows(rows),
  };
}

function getCartById(cartId) {
  const rows = items(cartId);
  return {
    id: cartId,
    items: rows,
    ...totalsFromRows(rows),
  };
}

function addItem(userId, sessionId, productId, quantity, optionValueIds = []) {
  const db = getDb();
  const run = db.transaction(() => {
    const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(productId);
    if (!product) throw errors.notFound('محصول موردنظر یافت نشد یا غیرفعال شده است.');
    const selection = productOptionModel.validateSelection(db, productId, optionValueIds);
    const available = product.stock - product.reserved;
    if (available <= 0) throw errors.conflict('این محصول در حال حاضر موجود نیست.');

    const cart = getOrCreateCart(userId, sessionId);
    const existing = db
      .prepare('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND variant_key = ?')
      .get(cart.id, productId, selection.variantKey);
    const nextQuantity = (existing ? existing.quantity : 0) + quantity;
    if (nextQuantity > available) {
      throw errors.conflict(`حداکثر تعداد قابل سفارش از این محصول ${available} عدد است.`);
    }
    if (nextQuantity > 10) {
      throw errors.conflict('حداکثر تعداد هر محصول در سبد خرید ۱۰ عدد است.');
    }
    if (existing) {
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(nextQuantity, existing.id);
    } else {
      const itemId = db
        .prepare('INSERT INTO cart_items (cart_id, product_id, quantity, variant_key) VALUES (?, ?, ?, ?)')
        .run(cart.id, productId, quantity, selection.variantKey).lastInsertRowid;
      const insertOption = db.prepare(
        'INSERT INTO cart_item_options (cart_item_id, option_id, option_value_id) VALUES (?, ?, ?)'
      );
      for (const option of selection.selections) {
        insertOption.run(itemId, option.option_id, option.option_value_id);
      }
    }
    db.prepare("UPDATE carts SET updated_at = datetime('now') WHERE id = ?").run(cart.id);
    return cart.id;
  });
  return getCartById(run());
}

function updateItem(userId, sessionId, itemId, quantity) {
  const db = getDb();
  const run = db.transaction(() => {
    const cart = findCart(userId, sessionId);
    if (!cart) throw errors.notFound('سبد خرید یافت نشد.');
    const item = db
      .prepare('SELECT * FROM cart_items WHERE id = ? AND cart_id = ?')
      .get(itemId, cart.id);
    if (!item) throw errors.notFound('این قلم در سبد خرید شما وجود ندارد.');
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
    const available = product.stock - product.reserved;
    if (!product.is_active) throw errors.conflict('این محصول غیرفعال شده است.');
    if (quantity > available) {
      throw errors.conflict(`حداکثر تعداد قابل سفارش از این محصول ${available} عدد است.`);
    }
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, itemId);
    db.prepare("UPDATE carts SET updated_at = datetime('now') WHERE id = ?").run(cart.id);
    return cart.id;
  });
  return getCartById(run());
}

function removeItem(userId, sessionId, itemId) {
  const db = getDb();
  const cart = findCart(userId, sessionId);
  if (!cart) throw errors.notFound('سبد خرید یافت نشد.');
  const result = db
    .prepare('DELETE FROM cart_items WHERE id = ? AND cart_id = ?')
    .run(itemId, cart.id);
  if (result.changes === 0) throw errors.notFound('این قلم در سبد خرید شما وجود ندارد.');
  return getCartById(cart.id);
}

function clear(cartId) {
  getDb().prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cartId);
}

function count(userId, sessionId) {
  const cart = findCart(userId, sessionId);
  if (!cart) return 0;
  return getDb()
    .prepare('SELECT COALESCE(SUM(quantity), 0) AS count FROM cart_items WHERE cart_id = ?')
    .get(cart.id).count;
}

/** وقتی کاربر لاگین می‌کند، سبد مهمان را به سبد کاربر منتقل می‌کنم. */
function mergeGuestCart(sessionId, userId) {
  const db = getDb();
  if (!sessionId || !userId) return;
  const run = db.transaction(() => {
    const guestCart = db.prepare('SELECT * FROM carts WHERE session_id = ?').get(sessionId);
    if (!guestCart) return;
    const guestItems = db.prepare('SELECT * FROM cart_items WHERE cart_id = ?').all(guestCart.id);
    if (guestItems.length === 0) {
      db.prepare('DELETE FROM carts WHERE id = ?').run(guestCart.id);
      return;
    }
    const userCart = getOrCreateCart(userId, null);
    const insertOption = db.prepare(
      'INSERT INTO cart_item_options (cart_item_id, option_id, option_value_id) VALUES (?, ?, ?)'
    );

    for (const guestItem of guestItems) {
      const product = db
        .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
        .get(guestItem.product_id);
      if (!product) continue;

      const guestOptions = productOptionModel.getForCartItems([guestItem.id]).get(guestItem.id) || [];
      let selection;
      try {
        selection = productOptionModel.validateSelection(
          db,
          guestItem.product_id,
          guestOptions.map((option) => option.option_value_id)
        );
      } catch {
        // اگر گزینه‌های محصول بعد از افزودن به سبد عوض شده باشند، قلم را رد می‌کنم.
        continue;
      }

      const available = product.stock - product.reserved;
      if (available <= 0) continue;
      const existing = db
        .prepare('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND variant_key = ?')
        .get(userCart.id, guestItem.product_id, selection.variantKey);
      const desired = (existing ? existing.quantity : 0) + guestItem.quantity;
      const quantity = Math.min(desired, available, 10);
      if (quantity <= 0) continue;
      if (existing) {
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(quantity, existing.id);
      } else {
        const itemId = db
          .prepare('INSERT INTO cart_items (cart_id, product_id, quantity, variant_key) VALUES (?, ?, ?, ?)')
          .run(userCart.id, guestItem.product_id, quantity, selection.variantKey).lastInsertRowid;
        for (const option of selection.selections) {
          insertOption.run(itemId, option.option_id, option.option_value_id);
        }
      }
    }
    db.prepare('DELETE FROM carts WHERE id = ?').run(guestCart.id);
    db.prepare("UPDATE carts SET updated_at = datetime('now') WHERE id = ?").run(userCart.id);
  });
  run();
}

module.exports = {
  findCart,
  getOrCreateCart,
  getCart,
  getCartById,
  items,
  totals,
  addItem,
  updateItem,
  removeItem,
  clear,
  count,
  mergeGuestCart,
};
