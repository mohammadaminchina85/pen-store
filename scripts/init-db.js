const fs = require('fs');
const path = require('path');
const config = require('../src/config');
const { openDatabase, closeDatabase } = require('../src/database/db');

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
const db = openDatabase();
const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all();
console.log(`پایگاه داده ساخته شد: ${config.dbPath}`);
console.log(`تعداد جدول‌ها: ${tables.length}`);
console.log(tables.map((t) => ` - ${t.name}`).join('\n'));
closeDatabase();
