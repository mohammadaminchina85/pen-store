const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const config = require('../config');

let db;

function openDatabase() {
  if (db) return db;

  const dbPath = config.dbPath;
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  if (dbPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  const schema = fs.readFileSync(path.join(config.root, 'database', 'schema.sql'), 'utf8');
  db.exec(schema);

  return db;
}

function getDb() {
  return db || openDatabase();
}

function closeDatabase() {
  if (db) {
    db.close();
    db = undefined;
  }
}

module.exports = { openDatabase, getDb, closeDatabase };
