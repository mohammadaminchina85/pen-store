const { getDb } = require('../database/db');
const config = require('../config');
const { errors } = require('../utils/errors');
const { calculateShipping, generateOrderNumber } = require('../utils/helpers');
const productOptionModel = require('./product-option.model');

const ORDER_SELECT = `
  SELECT o.*, u.first_name AS user_first_name, u.last_name AS user_last_name,
         u.email AS user_email
  FROM orders o
  JOIN users u ON u.id = o.user_id
`;

function addHistory(db, orderId, status, note = '') {
  db.prepare(
    'INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)'
  ).run(orderId, status, note);
}

/** رزرو را آزاد می‌کند؛ فقط اگر stock_reserved = 1 باشد. */
function releaseReservationTx(db, orderId) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order || order.stock_reserved !== 1) return false;
  const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
  const update = db.prepare(
    'UPDATE products SET reserved = MAX(0, reserved - ?) WHERE id = ?'
  );
  for (const item of items) update.run(item.quantity, item.product_id);
  db.prepare('UPDATE orders SET stock_reserved = 0 WHERE id = ?').run(orderId);
  return true;
}

/** برای تلاش دوباره پرداخت، موجودی را دوباره رزرو می‌کنم. */
function reserveStockTx(db, orderId) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) throw errors.notFound('سفارش یافت نشد.');
  if (order.stock_reserved === 1) return true;
  if (order.status !== 'pending_payment') {
    throw errors.conflict('این سفارش در وضعیت قابل پرداخت نیست.');
  }
  const items = db.prepare('SELECT product_id, quantity, product_name FROM order_items WHERE order_id = ?').all(orderId);
  const check = db.prepare('SELECT stock, reserved, is_active FROM products WHERE id = ?');
  const reserve = db.prepare(
    'UPDATE products SET reserved = reserved + ? WHERE id = ? AND (stock - reserved) >= ?'
  );
  for (const item of items) {
    const product = check.get(item.product_id);
    if (!product || product.is_active !== 1) {
      throw errors.conflict(`محصول «${item.product_name}» دیگر قابل فروش نیست.`);
    }
    if (product.stock - product.reserved < item.quantity) {
      throw errors.conflict(`موجودی محصول «${item.product_name}» برای تکمیل سفارش کافی نیست.`);
    }
    const result = reserve.run(item.quantity, item.product_id, item.quantity);
    if (result.changes === 0) {
      throw errors.conflict(`موجودی محصول «${item.product_name}» کافی نیست.`);
    }
  }
  db.prepare('UPDATE orders SET stock_reserved = 1 WHERE id = ?').run(orderId);
  return true;
}

function createForUser(userId, customer) {
  const db = getDb();
  const run = db.transaction(() => {
    const cart = db.prepare('SELECT * FROM carts WHERE user_id = ?').get(userId);
    if (!cart) throw errors.badRequest('سبد خرید شما خالی است.');
    const rows = db
      .prepare(
        `SELECT ci.id AS cart_item_id, ci.product_id, ci.quantity, ci.variant_key,
                p.name, p.price, p.stock, p.reserved, p.is_active
         FROM cart_items ci JOIN products p ON p.id = ci.product_id
         WHERE ci.cart_id = ? ORDER BY ci.id`
      )
      .all(cart.id);
    if (rows.length === 0) throw errors.badRequest('سبد خرید شما خالی است.');

    const selectedOptions = productOptionModel.getForCartItems(rows.map((row) => row.cart_item_id));
    let subtotal = 0;
    for (const row of rows) {
      if (row.is_active !== 1) {
        throw errors.conflict(`محصول «${row.name}» غیرفعال شده است. آن را از سبد حذف کنید.`);
      }
      if (row.stock - row.reserved < row.quantity) {
        throw errors.conflict(
          `موجودی محصول «${row.name}» کافی نیست. موجودی قابل سفارش: ${Math.max(0, row.stock - row.reserved)} عدد.`
        );
      }
      const currentOptions = selectedOptions.get(row.cart_item_id) || [];
      const selection = productOptionModel.validateSelection(
        db,
        row.product_id,
        currentOptions.map((option) => option.option_value_id)
      );
      row.selection = selection;
      row.unit_price = row.price + selection.priceDelta;
      subtotal += row.unit_price * row.quantity;
    }

    const shippingCost = calculateShipping(subtotal);
    const finalAmount = subtotal + shippingCost;
    const orderNumber = generateOrderNumber(db);

    const orderId = db
      .prepare(
        `INSERT INTO orders
          (user_id, order_number, total_amount, shipping_cost, final_amount, status,
           payment_status, stock_reserved, recipient_name, phone, email, province, city,
           address, postal_code, description)
         VALUES (?, ?, ?, ?, ?, 'pending_payment', 'unpaid', 1, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        userId,
        orderNumber,
        subtotal,
        shippingCost,
        finalAmount,
        customer.recipientName,
        customer.phone,
        customer.email,
        customer.province,
        customer.city,
        customer.address,
        customer.postalCode,
        customer.description || ''
      ).lastInsertRowid;

    const insertItem = db.prepare(
      `INSERT INTO order_items
         (order_id, product_id, product_name, unit_price, quantity, subtotal, variant_key)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertItemOption = db.prepare(
      `INSERT INTO order_item_options
         (order_item_id, option_id, option_value_id, option_name, value_label,
          value_hex, price_delta, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const reserve = db.prepare(
      'UPDATE products SET reserved = reserved + ? WHERE id = ? AND (stock - reserved) >= ?'
    );

    for (const row of rows) {
      const orderItemId = insertItem.run(
        orderId,
        row.product_id,
        row.name,
        row.unit_price,
        row.quantity,
        row.unit_price * row.quantity,
        row.selection.variantKey
      ).lastInsertRowid;
      row.selection.selections.forEach((option, index) => {
        insertItemOption.run(
          orderItemId,
          option.option_id,
          option.option_value_id,
          option.option_name,
          option.value_label,
          option.color_hex,
          option.price_delta,
          index
        );
      });
      const result = reserve.run(row.quantity, row.product_id, row.quantity);
      if (result.changes === 0) {
        throw errors.conflict(`موجودی محصول «${row.name}» هم‌زمان توسط کاربر دیگری رزرو شد. دوباره تلاش کنید.`);
      }
    }

    db.prepare('DELETE FROM cart_items WHERE cart_id = ?').run(cart.id);
    addHistory(db, orderId, 'pending_payment', 'سفارش ثبت شد و موجودی برای پرداخت رزرو شد.');
    return orderId;
  });

  return getById(run(), { isAdmin: true });
}

function getById(identifier, { userId = null, isAdmin = false } = {}) {
  const db = getDb();
  const isNumeric = /^\d+$/.test(String(identifier));
  const order = db
    .prepare(`${ORDER_SELECT} WHERE ${isNumeric ? 'o.id = ?' : 'o.order_number = ?'}`)
    .get(identifier);
  if (!order) return null;
  if (!isAdmin && userId && order.user_id !== userId) return null;

  order.items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id')
    .all(order.id);
  const optionsByItem = productOptionModel.getForOrderItems(order.items.map((item) => item.id));
  for (const item of order.items) {
    item.options = optionsByItem.get(item.id) || [];
    item.options_text = item.options
      .map((option) => `${option.option_name}: ${option.value_label}`)
      .join('، ');
  }
  order.payments = db
    .prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC')
    .all(order.id);
  order.history = db
    .prepare('SELECT * FROM order_status_history WHERE order_id = ? ORDER BY id')
    .all(order.id);
  order.item_count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return order;
}

function listByUser(userId) {
  return getDb()
    .prepare(
      `SELECT o.*,
              (SELECT COALESCE(SUM(quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
              (SELECT reference_id FROM payments p WHERE p.order_id = o.id AND p.status = 'paid' ORDER BY p.id DESC LIMIT 1) AS reference_id
       FROM orders o
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC, o.id DESC`
    )
    .all(userId);
}

function listAdmin(filters = {}) {
  const db = getDb();
  const clauses = [];
  const params = [];
  if (filters.q) {
    clauses.push('(o.order_number LIKE ? OR o.recipient_name LIKE ? OR o.phone LIKE ? OR u.email LIKE ?)');
    const term = `%${filters.q}%`;
    params.push(term, term, term, term);
  }
  if (filters.status) {
    clauses.push('o.status = ?');
    params.push(filters.status);
  }
  if (filters.paymentStatus) {
    clauses.push('o.payment_status = ?');
    params.push(filters.paymentStatus);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const page = filters.page || 1;
  const limit = filters.limit || 15;
  const offset = (page - 1) * limit;

  const total = db
    .prepare(`SELECT COUNT(*) AS c FROM orders o JOIN users u ON u.id = o.user_id ${where}`)
    .get(...params).c;
  const items = db
    .prepare(
      `${ORDER_SELECT} ${where}
       ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  for (const order of items) {
    order.item_count = db
      .prepare('SELECT COALESCE(SUM(quantity), 0) AS c FROM order_items WHERE order_id = ?')
      .get(order.id).c;
  }

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

function cancelByUser(orderId, userId) {
  const db = getDb();
  const run = db.transaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(orderId, userId);
    if (!order) throw errors.notFound('سفارش یافت نشد.');
    if (order.status !== 'pending_payment') {
      throw errors.conflict('فقط سفارش‌های در انتظار پرداخت قابل لغو هستند.');
    }
    releaseReservationTx(db, orderId);
    db.prepare(
      "UPDATE orders SET status = 'cancelled', payment_status = 'cancelled' WHERE id = ?"
    ).run(orderId);
    db.prepare(
      "UPDATE payments SET status = 'cancelled' WHERE order_id = ? AND status = 'pending'"
    ).run(orderId);
    addHistory(db, orderId, 'cancelled', 'سفارش توسط مشتری لغو شد و موجودی رزروشده آزاد شد.');
    return orderId;
  });
  return getById(run(), { userId, isAdmin: true });
}

function updateStatus(orderId, status, note = '') {
  const db = getDb();
  const run = db.transaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) throw errors.notFound('سفارش یافت نشد.');
    if (order.status === status) throw errors.conflict('سفارش در همین وضعیت قرار دارد.');
    if (order.status === 'cancelled') throw errors.conflict('سفارش لغوشده قابل تغییر وضعیت نیست.');
    if (['processing', 'shipped', 'delivered'].includes(status) && order.payment_status !== 'paid') {
      throw errors.conflict('تا زمانی که پرداخت سفارش تأیید نشده، نمی‌توان وضعیت آن را به این مرحله تغییر داد.');
    }
    if (status === 'cancelled') {
      releaseReservationTx(db, orderId);
      const paymentStatus = order.payment_status === 'paid' ? 'paid' : 'cancelled';
      db.prepare('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?').run(
        status,
        paymentStatus,
        orderId
      );
      db.prepare(
        "UPDATE payments SET status = 'cancelled' WHERE order_id = ? AND status = 'pending'"
      ).run(orderId);
      addHistory(
        db,
        orderId,
        status,
        note || (order.payment_status === 'paid' ? 'سفارش توسط مدیر لغو شد؛ بازگشت وجه خارج از دامنه این نسخه است.' : 'سفارش توسط مدیر لغو شد.')
      );
    } else {
      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
      addHistory(db, orderId, status, note || '');
    }
    return orderId;
  });
  return getById(run(), { isAdmin: true });
}

function markPaidTx(db, orderId, referenceId) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) throw errors.notFound('سفارش یافت نشد.');
  if (order.payment_status === 'paid') {
    return { alreadyProcessed: true, orderId };
  }

  if (order.stock_reserved === 1) {
    const items = db.prepare('SELECT product_id, product_name, quantity FROM order_items WHERE order_id = ?').all(orderId);
    const productStmt = db.prepare('SELECT stock, reserved FROM products WHERE id = ?');
    const consume = db.prepare(
      `UPDATE products SET stock = stock - ?, reserved = reserved - ?, sold_count = sold_count + ?
       WHERE id = ? AND stock >= ? AND reserved >= ?`
    );
    for (const item of items) {
      const product = productStmt.get(item.product_id);
      if (!product || product.stock < item.quantity || product.reserved < item.quantity) {
        throw errors.conflict(`موجودی محصول «${item.product_name}» برای نهایی‌سازی پرداخت کافی نیست.`);
      }
      const result = consume.run(
        item.quantity,
        item.quantity,
        item.quantity,
        item.product_id,
        item.quantity,
        item.quantity
      );
      if (result.changes === 0) {
        throw errors.conflict(`کاهش موجودی محصول «${item.product_name}» انجام نشد.`);
      }
    }
    db.prepare('UPDATE orders SET stock_reserved = 0 WHERE id = ?').run(orderId);
  }

  db.prepare(
    "UPDATE orders SET payment_status = 'paid', status = 'paid' WHERE id = ?"
  ).run(orderId);
  addHistory(db, orderId, 'paid', `پرداخت با کد پیگیری ${referenceId} تأیید شد.`);
  return { alreadyProcessed: false, orderId };
}

module.exports = {
  createForUser,
  getById,
  listByUser,
  listAdmin,
  cancelByUser,
  updateStatus,
  releaseReservationTx,
  reserveStockTx,
  markPaidTx,
  addHistory,
};
