const { getDb } = require('../database/db');
const { generateAuthority, generateReferenceId } = require('../utils/helpers');

function create(orderId, amount, authority = generateAuthority()) {
  const result = getDb()
    .prepare(
      `INSERT INTO payments (order_id, amount, authority, gateway, status)
       VALUES (?, ?, ?, 'sandbox', 'pending')`
    )
    .run(orderId, amount, authority);
  return findById(result.lastInsertRowid);
}

function findById(id) {
  return getDb()
    .prepare(
      `SELECT p.*, o.order_number, o.user_id
       FROM payments p JOIN orders o ON o.id = p.order_id
       WHERE p.id = ?`
    )
    .get(id);
}

function findByAuthority(authority) {
  return getDb()
    .prepare(
      `SELECT p.*, o.order_number, o.user_id, o.status AS order_status, o.payment_status
       FROM payments p JOIN orders o ON o.id = p.order_id
       WHERE p.authority = ?`
    )
    .get(authority);
}

function findPendingByOrder(orderId) {
  return getDb()
    .prepare("SELECT * FROM payments WHERE order_id = ? AND status = 'pending' ORDER BY id DESC LIMIT 1")
    .get(orderId);
}

function listByOrder(orderId) {
  return getDb().prepare('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC').all(orderId);
}

function listAdmin(filters = {}) {
  const db = getDb();
  const clauses = [];
  const params = [];
  if (filters.status) {
    clauses.push('p.status = ?');
    params.push(filters.status);
  }
  if (filters.q) {
    clauses.push('(p.authority LIKE ? OR p.reference_id LIKE ? OR o.order_number LIKE ?)');
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const offset = (page - 1) * limit;
  const total = db
    .prepare(`SELECT COUNT(*) AS c FROM payments p JOIN orders o ON o.id = p.order_id ${where}`)
    .get(...params).c;
  const items = db
    .prepare(
      `SELECT p.*, o.order_number, o.recipient_name, u.email AS user_email
       FROM payments p
       JOIN orders o ON o.id = p.order_id
       JOIN users u ON u.id = o.user_id
       ${where}
       ORDER BY p.id DESC LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);
  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

function markStatus(id, status, referenceId = null) {
  const now = "datetime('now')";
  if (referenceId) {
    return getDb()
      .prepare(
        `UPDATE payments SET status = ?, reference_id = ?, verified_at = ${now}
         WHERE id = ? AND status = 'pending'`
      )
      .run(status, referenceId, id);
  }
  return getDb()
    .prepare(
      `UPDATE payments SET status = ?, verified_at = ${now} WHERE id = ? AND status = 'pending'`
    )
    .run(status, id);
}

function newReferenceId() {
  return generateReferenceId();
}

module.exports = {
  create,
  findById,
  findByAuthority,
  findPendingByOrder,
  listByOrder,
  listAdmin,
  markStatus,
  newReferenceId,
};
