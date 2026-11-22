const config = require('../src/config');
const { openDatabase, closeDatabase } = require('../src/database/db');
const { seedDatabase } = require('../src/database/seed');

const db = openDatabase();
const result = seedDatabase(db, { withDemoOrders: true });

if (!result.seeded) {
  console.log('داده‌ها از قبل وجود دارند؛ برای بازسازی از npm run db:reset استفاده کنید.');
} else {
  console.log('داده‌های نمونه با موفقیت درج شد.');
  console.log(`مدیر: ${config.admin.email} / ${config.admin.password}`);
  console.log(`مشتری: ${config.demo.email} / ${config.demo.password}`);
}
closeDatabase();
