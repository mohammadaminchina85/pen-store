const fs = require('fs');
const config = require('../src/config');
const { openDatabase, closeDatabase } = require('../src/database/db');
const { seedDatabase } = require('../src/database/seed');

closeDatabase();

for (const suffix of ['', '-wal', '-shm']) {
  const file = `${config.dbPath}${suffix}`;
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

const db = openDatabase();
seedDatabase(db, { withDemoOrders: true });
console.log('پایگاه داده از نو ساخته و مقداردهی شد.');
console.log(`مدیر: ${config.admin.email} / ${config.admin.password}`);
console.log(`مشتری: ${config.demo.email} / ${config.demo.password}`);
closeDatabase();
