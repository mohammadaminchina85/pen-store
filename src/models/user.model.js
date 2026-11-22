const { getDb } = require('../database/db');

const SAFE_FIELDS = 'id, first_name, last_name, phone, email, role, created_at';

function findByIdentifier(identifier) {
  return getDb()
    .prepare(`SELECT * FROM users WHERE email = ? OR phone = ?`)
    .get(String(identifier).trim().toLowerCase(), String(identifier).trim());
}

function findById(id) {
  return getDb().prepare(`SELECT ${SAFE_FIELDS} FROM users WHERE id = ?`).get(id);
}

function findByEmail(email) {
  return getDb().prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function findByPhone(phone) {
  return getDb().prepare('SELECT * FROM users WHERE phone = ?').get(phone);
}

function create({ firstName, lastName, phone, email, passwordHash, role = 'customer' }) {
  const result = getDb()
    .prepare(
      `INSERT INTO users (first_name, last_name, phone, email, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(firstName, lastName, phone, email, passwordHash, role);
  return findById(result.lastInsertRowid);
}

function updateProfile(id, { firstName, lastName, phone, email }) {
  getDb()
    .prepare(
      `UPDATE users SET first_name = ?, last_name = ?, phone = ?, email = ? WHERE id = ?`
    )
    .run(firstName, lastName, phone, email, id);
  return findById(id);
}

function countAll() {
  return getDb().prepare('SELECT COUNT(*) AS count FROM users WHERE role = ?').get('customer').count;
}

module.exports = { findByIdentifier, findById, findByEmail, findByPhone, create, updateProfile, countAll, SAFE_FIELDS };
