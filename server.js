const config = require('./src/config');
const { createApp } = require('./src/app');
const { openDatabase, closeDatabase } = require('./src/database/db');

const app = createApp();

const server = app.listen(config.port, () => {
  console.log('');
  console.log('  ┌──────────────────────────────────────────────┐');
  console.log('  │              PEN STORE — فروشگاه قلم          │');
  console.log('  └──────────────────────────────────────────────┘');
  console.log(`  محیط:      ${config.env}`);
  console.log(`  آدرس:      http://localhost:${config.port}`);
  console.log(`  پنل مدیر:  http://localhost:${config.port}/admin/login.html`);
  console.log(`  پایگاه داده: ${config.dbPath}`);
  console.log('');
});

function shutdown(signal) {
  console.log(`\n[${signal}] در حال بستن سرور...`);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// اطمینان از باز شدن دیتابیس و اعمال شمای اولیه در شروع
openDatabase();

module.exports = server;
