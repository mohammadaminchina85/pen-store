/* ============================================================
   تست‌های PEN STORE
   اجرا: npm test
   دیتابیس: فایل SQLite موقت — دیتای اصلی دست‌نخورده می‌ماند.
   ============================================================ */
const os = require('os');
const path = require('path');
const fs = require('fs');

process.env.NODE_ENV = 'test';
process.env.DB_PATH = path.join(
  os.tmpdir(),
  `pen-store-test-${process.pid}-${Date.now()}.db`
);
process.env.BCRYPT_ROUNDS = '4';
process.env.SESSION_SECRET = 'test-only-session-secret';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { createApp } = require('../src/app');
const { openDatabase, closeDatabase } = require('../src/database/db');
const { seedDatabase } = require('../src/database/seed');

const app = createApp();
const customer = request.agent(app);
const admin = request.agent(app);
const guest = request.agent(app);
const newUser = request.agent(app);
const optionAgent = request.agent(app);
const tempDbFiles = [process.env.DB_PATH, `${process.env.DB_PATH}-wal`, `${process.env.DB_PATH}-shm`];

let productA;
let productB;
let productC;
let order1;
let order2;
let order3;
let order4;
let authority1;
let authority2;
let authority2b;
let createdProductId;
let optionProduct;
let optionOrder;
let bodyOption;
let bodyNavyValue;
let bodyBlackValue;
let inkOption;
let inkBlackValue;

function ok(res, expectedStatus = 200) {
  assert.equal(res.status, expectedStatus, JSON.stringify(res.body));
  assert.equal(res.body.ok, true, JSON.stringify(res.body));
  return res.body.data;
}

function fail(res, status, code) {
  assert.equal(res.status, status, JSON.stringify(res.body));
  assert.equal(res.body.ok, false, JSON.stringify(res.body));
  if (code) assert.equal(res.body.error.code, code, JSON.stringify(res.body));
  return res.body.error;
}

async function productById(id) {
  const res = await request(app).get(`/api/products/${id}`);
  return ok(res).product;
}

before(() => {
  const db = openDatabase();
  seedDatabase(db, { withDemoOrders: false });
  const rows = db.prepare('SELECT id, slug, price, stock FROM products').all();
  productA = rows.find((p) => p.slug === 'parker-jotter-steel');
  productB = rows.find((p) => p.slug === 'parker-vector-black');
  productC = rows.find((p) => p.slug === 'lamy-safari-trio');
  assert.ok(productA && productB && productC, 'محصولات نمونه باید در پایگاه داده وجود داشته باشند.');
});

after(() => {
  closeDatabase();
  for (const file of tempDbFiles) {
    try {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    } catch {
      /* ignore cleanup errors */
    }
  }
});

/* ------------------------------------------------------------
   سلامت سرویس، صفحات استاتیک و هدرهای امنیتی
   ------------------------------------------------------------ */
test('۱. سلامت سرویس API', async () => {
  const res = await request(app).get('/api/health');
  const data = ok(res);
  assert.equal(data.status, 'ok');
  assert.equal(data.store, 'PEN STORE');
});

test('۲. صفحه اصلی فروشگاه سرو می‌شود', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/html/);
  assert.match(res.text, /PEN STORE/);
});

test('۳. مسیر API ناشناخته پاسخ JSON 404 می‌دهد', async () => {
  const res = await request(app).get('/api/does-not-exist');
  const error = fail(res, 404, 'NOT_FOUND');
  assert.match(error.message, /یافت نشد/);
});

test('۴. هدرهای امنیتی Helmet اعمال می‌شوند', async () => {
  const res = await request(app).get('/');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.match(res.headers['content-security-policy'], /script-src 'self'/);
  assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN');
});

/* ------------------------------------------------------------
   محصولات و دسته‌بندی‌ها
   ------------------------------------------------------------ */
test('۵. فهرست محصولات با صفحه‌بندی', async () => {
  const res = await request(app).get('/api/products');
  const data = ok(res);
  assert.equal(data.pagination.total, 25);
  assert.equal(data.items.length, 12);
  assert.equal(data.pagination.page, 1);
  assert.ok(data.pagination.totalPages >= 2);
});

test('۶. جستجوی محصول با LIKE و پارامتر q', async () => {
  const res = await request(app).get('/api/products').query({ q: 'پارکر', limit: 48 });
  const data = ok(res);
  assert.ok(data.pagination.total >= 5);
  for (const item of data.items) {
    assert.ok(
      `${item.name} ${item.brand}`.includes('پارکر'),
      `نتیجه نامرتبط: ${item.name}`
    );
  }
});

test('۷. فیلتر بازه قیمت در سرور', async () => {
  const res = await request(app)
    .get('/api/products')
    .query({ minPrice: 500000, maxPrice: 1500000, limit: 48 });
  const data = ok(res);
  assert.ok(data.items.length > 0);
  for (const item of data.items) {
    assert.ok(item.price >= 500000 && item.price <= 1500000, `قیمت خارج از بازه: ${item.price}`);
  }
});

test('۸. جزئیات محصول شامل گالری و محصولات مشابه', async () => {
  const res = await request(app).get(`/api/products/${productA.id}`);
  const data = ok(res);
  assert.equal(data.product.id, productA.id);
  assert.ok(Array.isArray(data.product.images) && data.product.images.length >= 2);
  assert.ok(Array.isArray(data.product.similar));
  assert.equal(data.product.price, productA.price);
});

test('۹. محصول ناموجود در پایگاه داده 404 می‌دهد', async () => {
  const res = await request(app).get('/api/products/999999');
  fail(res, 404, 'NOT_FOUND');
});

test('۱۰. داده‌های صفحه اصلی (دسته‌ها و محصولات منتخب)', async () => {
  const res = await request(app).get('/api/products/home');
  const data = ok(res);
  assert.equal(data.categories.length, 6);
  assert.ok(data.featured.length > 0);
  assert.ok(data.newest.length > 0);
  assert.ok(data.popular.length > 0);
});

/* ------------------------------------------------------------
   ثبت‌نام، ورود و نشست
   ------------------------------------------------------------ */
test('۱۱. ثبت‌نام با رمز ضعیف رد می‌شود', async () => {
  const res = await newUser.post('/api/auth/register').send({
    firstName: 'علی',
    lastName: 'رضایی',
    phone: '09123334444',
    email: 'ali@example.com',
    password: 'abcdefgh',
  });
  const error = fail(res, 422, 'VALIDATION_ERROR');
  assert.ok(error.details.some((d) => d.field === 'password'));
});

test('۱۲. ثبت‌نام معتبر و عدم افشای هش رمز', async () => {
  const res = await newUser.post('/api/auth/register').send({
    firstName: 'علی',
    lastName: 'رضایی',
    phone: '09123334444',
    email: 'ali@example.com',
    password: 'Test@1234',
  });
  const data = ok(res, 201);
  assert.equal(data.user.email, 'ali@example.com');
  assert.equal(data.user.role, 'customer');
  assert.equal(data.user.password_hash, undefined);
});

test('۱۳. ایمیل تکراری در ثبت‌نام رد می‌شود', async () => {
  const res = await request(app).post('/api/auth/register').send({
    firstName: 'علی',
    lastName: 'دیگری',
    phone: '09123334445',
    email: 'ali@example.com',
    password: 'Test@1234',
  });
  const error = fail(res, 409, 'CONFLICT');
  assert.match(error.message, /ایمیل/);
});

test('۱۴. شماره موبایل تکراری در ثبت‌نام رد می‌شود', async () => {
  const res = await request(app).post('/api/auth/register').send({
    firstName: 'شخص',
    lastName: 'دیگر',
    phone: '09123334444',
    email: 'other@example.com',
    password: 'Test@1234',
  });
  const error = fail(res, 409, 'CONFLICT');
  assert.match(error.message, /موبایل/);
});

test('۱۵. دریافت اطلاعات کاربر واردشده', async () => {
  const res = await newUser.get('/api/auth/me');
  const data = ok(res);
  assert.equal(data.user.email, 'ali@example.com');
});

test('۱۶. ورود با رمز اشتباه رد می‌شود', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ identifier: 'demo@penstore.ir', password: 'Wrong@1234' });
  fail(res, 401, 'INVALID_CREDENTIALS');
});

test('۱۷. ورود مشتری نمونه', async () => {
  const res = await customer
    .post('/api/auth/login')
    .send({ identifier: 'demo@penstore.ir', password: 'Demo@1234' });
  const data = ok(res);
  assert.equal(data.user.role, 'customer');
  assert.equal(data.user.email, 'demo@penstore.ir');
});

test('۱۸. ورود مدیر نمونه', async () => {
  const res = await admin
    .post('/api/auth/login')
    .send({ identifier: 'admin@penstore.ir', password: 'Admin@1234' });
  const data = ok(res);
  assert.equal(data.user.role, 'admin');
});

test('۱۹. خروج از حساب نشست را پایان می‌دهد', async () => {
  const agent = request.agent(app);
  const login = await agent
    .post('/api/auth/login')
    .send({ identifier: 'demo@penstore.ir', password: 'Demo@1234' });
  ok(login);
  const logout = await agent.post('/api/auth/logout');
  ok(logout);
  const me = await agent.get('/api/auth/me');
  fail(me, 401, 'UNAUTHORIZED');
});

/* ------------------------------------------------------------
   محافظت از مسیرهای مدیریت
   ------------------------------------------------------------ */
test('۲۰. مشتری به پنل مدیریت دسترسی ندارد', async () => {
  const res = await customer.get('/api/admin/dashboard');
  fail(res, 403, 'ADMIN_ONLY');
});

test('۲۱. کاربر مهمان به پنل مدیریت دسترسی ندارد', async () => {
  const res = await request(app).get('/api/admin/dashboard');
  fail(res, 401, 'ADMIN_LOGIN_REQUIRED');
});

test('۲۲. مدیر به داشبورد و آمار دسترسی دارد', async () => {
  const res = await admin.get('/api/admin/dashboard');
  const data = ok(res);
  assert.equal(data.stats.products, 25);
  assert.equal(data.stats.revenue, 0);
  assert.ok(Array.isArray(data.latestOrders));
  assert.ok(Array.isArray(data.topProducts));
});

/* ------------------------------------------------------------
   سبد خرید
   ------------------------------------------------------------ */
test('۲۳. سبد خرید مهمان خالی است', async () => {
  const res = await guest.get('/api/cart');
  const data = ok(res);
  assert.equal(data.cart.items.length, 0);
  assert.equal(data.cart.itemCount, 0);
});

test('۲۴. افزودن محصول به سبد مهمان', async () => {
  const res = await guest
    .post('/api/cart/items')
    .send({ productId: productA.id, quantity: 1 });
  const data = ok(res, 201);
  assert.equal(data.cart.items.length, 1);
  assert.equal(data.cart.itemCount, 1);
  assert.equal(data.cart.subtotal, productA.price);
});

test('۲۵. تغییر تعداد در سبد خرید', async () => {
  const cartRes = await guest.get('/api/cart');
  const itemId = ok(cartRes).cart.items[0].id;
  const res = await guest.patch(`/api/cart/items/${itemId}`).send({ quantity: 2 });
  const data = ok(res);
  assert.equal(data.cart.itemCount, 2);
  assert.equal(data.cart.subtotal, productA.price * 2);
});

test('۲۶. حذف محصول از سبد خرید', async () => {
  const cartRes = await guest.get('/api/cart');
  const itemId = ok(cartRes).cart.items[0].id;
  const res = await guest.delete(`/api/cart/items/${itemId}`);
  const data = ok(res);
  assert.equal(data.cart.items.length, 0);
  assert.equal(data.cart.itemCount, 0);
});

test('۲۷. تعداد بیش از ۱۰ در سبد رد می‌شود', async () => {
  const res = await guest
    .post('/api/cart/items')
    .send({ productId: productA.id, quantity: 11 });
  fail(res, 422, 'VALIDATION_ERROR');
});

/* ------------------------------------------------------------
   سفارش و رزرو موجودی
   ------------------------------------------------------------ */
test('۲۸. ثبت سفارش بدون ورود رد می‌شود', async () => {
  const res = await request(app).post('/api/orders').send({});
  fail(res, 401, 'UNAUTHORIZED');
});

test('۲۹. ثبت سفارش با سبد خالی رد می‌شود', async () => {
  const res = await customer.post('/api/orders').send({
    recipientName: 'سارا محمدی',
    phone: '09121111111',
    email: 'demo@penstore.ir',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲',
    postalCode: '1965738492',
  });
  const error = fail(res, 400, 'BAD_REQUEST');
  assert.match(error.message, /سبد خرید/);
});

test('۳۰. قیمت سمت سرور ملاک است و رزرو موجودی انجام می‌شود', async () => {
  const beforeStock = await productById(productA.id);
  await customer.post('/api/cart/items').send({ productId: productA.id, quantity: 2 });
  const res = await customer.post('/api/orders').send({
    recipientName: 'سارا محمدی',
    phone: '09121111111',
    email: 'demo@penstore.ir',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
    postalCode: '1965738492',
    description: 'تست ثبت سفارش',
    price: 1,
    finalAmount: 1,
  });
  const data = ok(res, 201);
  order1 = data.order;
  assert.match(order1.order_number, /^PEN-\d{8}-\d{6,7}$/);
  assert.equal(order1.total_amount, productA.price * 2);
  assert.equal(order1.shipping_cost, 49000);
  assert.equal(order1.final_amount, productA.price * 2 + 49000);
  assert.equal(order1.payment_status, 'unpaid');
  assert.equal(order1.status, 'pending_payment');

  const afterStock = await productById(productA.id);
  assert.equal(afterStock.stock, beforeStock.stock);
  assert.equal(afterStock.reserved, 2);
  assert.equal(afterStock.available, beforeStock.available - 2);
});

/* ------------------------------------------------------------
   پرداخت آزمایشی: موفقیت، تکرار و لغو
   ------------------------------------------------------------ */
test('۳۱. درخواست پرداخت و ساخت authority', async () => {
  const res = await customer.post('/api/payments/request').send({ orderId: order1.id });
  const data = ok(res);
  assert.equal(data.amount, order1.final_amount);
  assert.ok(data.paymentUrl.includes('/sandbox-gateway.html?authority='));
  assert.match(data.payment.authority, /^SBX-/);
  assert.equal(data.payment.status, 'pending');
  authority1 = data.payment.authority;
});

test('۳۲. اطلاعات تراکنش برای درگاه آزمایشی', async () => {
  const res = await request(app).get(`/api/payments/sandbox/${authority1}`);
  const data = ok(res);
  assert.equal(data.payment.amount, order1.final_amount);
  assert.equal(data.payment.status, 'pending');
  assert.equal(data.payment.isSandbox, true);
  assert.equal(data.payment.orderNumber, order1.order_number);
});

test('۳۳. Callback موفق موجودی را یک بار نهایی می‌کند', async () => {
  const res = await request(app)
    .post('/api/payments/callback')
    .send({ authority: authority1, result: 'success' });
  const data = ok(res);
  assert.equal(data.outcome.outcome, 'success');
  assert.match(data.outcome.referenceId, /^REF-/);

  const orderRes = await customer.get(`/api/orders/${order1.id}`);
  const order = ok(orderRes).order;
  assert.equal(order.payment_status, 'paid');
  assert.equal(order.status, 'paid');

  const after = await productById(productA.id);
  assert.equal(after.stock, productA.stock - 2);
  assert.equal(after.reserved, 0);
});

test('۳۴. Callback تکراری موجودی را دوباره کم نمی‌کند', async () => {
  const res = await request(app)
    .post('/api/payments/callback')
    .send({ authority: authority1, result: 'success' });
  const data = ok(res);
  assert.equal(data.outcome.outcome, 'already-paid');
  const after = await productById(productA.id);
  assert.equal(after.stock, productA.stock - 2);
});

test('۳۵. پرداخت ناموفق رزرو را آزاد می‌کند', async () => {
  await customer.post('/api/cart/items').send({ productId: productB.id, quantity: 1 });
  const orderRes = await customer.post('/api/orders').send({
    recipientName: 'سارا محمدی',
    phone: '09121111111',
    email: 'demo@penstore.ir',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
    postalCode: '1965738492',
  });
  order2 = ok(orderRes, 201).order;
  assert.notEqual(order2.order_number, order1.order_number);

  const payRes = await customer.post('/api/payments/request').send({ orderId: order2.id });
  authority2 = ok(payRes).payment.authority;

  const callback = await request(app)
    .post('/api/payments/callback')
    .send({ authority: authority2, result: 'failed' });
  const outcome = ok(callback).outcome;
  assert.equal(outcome.outcome, 'failed');

  const order = ok(await customer.get(`/api/orders/${order2.id}`)).order;
  assert.equal(order.payment_status, 'failed');
  assert.equal(order.status, 'pending_payment');
  const product = await productById(productB.id);
  assert.equal(product.reserved, 0);
  assert.equal(product.stock, productB.stock);
});

test('۳۶. تلاش دوباره پرداخت پس از شکست', async () => {
  const payRes = await customer.post('/api/payments/request').send({ orderId: order2.id });
  const data = ok(payRes);
  authority2b = data.payment.authority;
  assert.notEqual(authority2b, authority2);

  const callback = await request(app)
    .post('/api/payments/callback')
    .send({ authority: authority2b, result: 'success' });
  assert.equal(ok(callback).outcome.outcome, 'success');

  const product = await productById(productB.id);
  assert.equal(product.stock, productB.stock - 1);
  assert.equal(product.reserved, 0);
  const order = ok(await customer.get(`/api/orders/${order2.id}`)).order;
  assert.equal(order.payment_status, 'paid');
});

test('۳۷. لغو سفارش رزرو را آزاد می‌کند و پرداخت بعدی مجاز نیست', async () => {
  await customer.post('/api/cart/items').send({ productId: productC.id, quantity: 1 });
  const orderRes = await customer.post('/api/orders').send({
    recipientName: 'سارا محمدی',
    phone: '09121111111',
    email: 'demo@penstore.ir',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
    postalCode: '1965738492',
  });
  order3 = ok(orderRes, 201).order;
  assert.equal(order3.shipping_cost, 0, 'خرید بالای ۲ میلیون تومان باید ارسال رایگان داشته باشد.');
  assert.equal(order3.final_amount, productC.price);

  const before = await productById(productC.id);
  assert.equal(before.reserved, 1);

  const cancel = await customer.post(`/api/orders/${order3.id}/cancel`);
  const cancelled = ok(cancel).order;
  assert.equal(cancelled.status, 'cancelled');
  const after = await productById(productC.id);
  assert.equal(after.reserved, 0);
  assert.equal(after.stock, productC.stock);

  const pay = await customer.post('/api/payments/request').send({ orderId: order3.id });
  fail(pay, 409, 'NOT_PAYABLE');
});

test('۳۸. کاربر دیگر به سفارش و پرداخت دسترسی ندارد', async () => {
  const orderRes = await newUser.get(`/api/orders/${order1.id}`);
  fail(orderRes, 404, 'NOT_FOUND');
  const payRes = await newUser.post('/api/payments/request').send({ orderId: order1.id });
  fail(payRes, 404, 'NOT_FOUND');
});

test('۳۹. Callback با شناسه تراکنش نامعتبر رد می‌شود', async () => {
  const res = await request(app)
    .post('/api/payments/callback')
    .send({ authority: 'SBX-INVALID-AUTHORITY', result: 'success' });
  fail(res, 404, 'NOT_FOUND');
});

/* ------------------------------------------------------------
   پنل مدیریت: محصولات، دسته‌ها، سفارش‌ها، انبار
   ------------------------------------------------------------ */
test('۴۰. ایجاد، ویرایش و حذف محصول توسط مدیر', async () => {
  const createRes = await admin.post('/api/admin/products').send({
    name: 'خودکار تست مدیریت',
    categoryId: 1,
    description: 'محصولی برای آزمون خودکار عملیات CRUD در پنل مدیریت.',
    price: 123000,
    stock: 5,
    image: '/assets/images/products/parker-jotter-steel.webp',
    brand: 'تست',
    material: 'پلاستیک',
    inkColor: 'مشکی',
    tipSize: '۰.۷',
    warrantyMonths: 6,
    isActive: true,
    isFeatured: false,
  });
  const created = ok(createRes, 201).product;
  createdProductId = created.id;
  assert.equal(created.price, 123000);

  const updateRes = await admin.put(`/api/admin/products/${created.id}`).send({
    name: 'خودکار تست ویرایش‌شده',
    categoryId: 1,
    description: 'توضیحات به‌روزرسانی‌شده برای محصول آزمایشی پنل مدیریت.',
    price: 150000,
    stock: 7,
    image: '/assets/images/products/parker-jotter-steel.webp',
    brand: 'تست',
    material: 'پلاستیک',
    inkColor: 'مشکی',
    tipSize: '۰.۷',
    warrantyMonths: 6,
    isActive: true,
    isFeatured: false,
  });
  const updated = ok(updateRes).product;
  assert.equal(updated.price, 150000);
  assert.equal(updated.stock, 7);

  const deleteRes = await admin.delete(`/api/admin/products/${created.id}`);
  const deleted = ok(deleteRes);
  assert.equal(deleted.softDeleted, false);
  const getRes = await admin.get(`/api/admin/products/${created.id}`);
  fail(getRes, 404, 'NOT_FOUND');
});

test('۴۱. عملیات CRUD دسته‌بندی و جلوگیری از حذف دسته دارای محصول', async () => {
  const createRes = await admin.post('/api/admin/categories').send({
    name: 'دسته آزمایشی',
    slug: 'test-category',
    description: 'دسته‌ای برای تست خودکار',
  });
  const category = ok(createRes, 201).category;
  assert.equal(category.slug, 'test-category');

  const updateRes = await admin.put(`/api/admin/categories/${category.id}`).send({
    name: 'دسته آزمایشی ویرایش‌شده',
    slug: 'test-category-updated',
    description: 'توضیحات جدید',
  });
  assert.equal(ok(updateRes).category.name, 'دسته آزمایشی ویرایش‌شده');

  const deleteRes = await admin.delete(`/api/admin/categories/${category.id}`);
  ok(deleteRes);

  const usedRes = await admin.delete('/api/admin/categories/1');
  fail(usedRes, 409, 'CONFLICT');
});

test('۴۲. فهرست سفارش‌ها و تغییر وضعیت توسط مدیر', async () => {
  const listRes = await admin.get('/api/admin/orders');
  const list = ok(listRes);
  assert.ok(list.total >= 3);
  assert.ok(list.items.every((o) => typeof o.order_number === 'string'));

  const invalid = await admin.patch(`/api/admin/orders/${order1.id}/status`).send({ status: 'paid' });
  fail(invalid, 422, 'VALIDATION_ERROR');

  const processing = await admin
    .patch(`/api/admin/orders/${order1.id}/status`)
    .send({ status: 'processing', note: 'شروع آماده‌سازی' });
  assert.equal(ok(processing).order.status, 'processing');

  const shipped = await admin
    .patch(`/api/admin/orders/${order1.id}/status`)
    .send({ status: 'shipped', note: 'تحویل به پست' });
  assert.equal(ok(shipped).order.status, 'shipped');

  const delivered = await admin
    .patch(`/api/admin/orders/${order1.id}/status`)
    .send({ status: 'delivered', note: 'تحویل به مشتری' });
  assert.equal(ok(delivered).order.status, 'delivered');
});

test('۴۳. کنترل موجودی انبار و رد موجودی کمتر از رزرو', async () => {
  await customer.post('/api/cart/items').send({ productId: productA.id, quantity: 1 });
  const orderRes = await customer.post('/api/orders').send({
    recipientName: 'سارا محمدی',
    phone: '09121111111',
    email: 'demo@penstore.ir',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲، واحد ۳',
    postalCode: '1965738492',
  });
  order4 = ok(orderRes, 201).order;

  const inventoryRes = await admin.get('/api/admin/inventory');
  const inventory = ok(inventoryRes);
  assert.ok(inventory.items.length >= 20);
  assert.ok(inventory.summary.totalStock > 0);

  const tooLow = await admin.patch(`/api/admin/inventory/${productA.id}`).send({ stock: 0 });
  fail(tooLow, 409, 'CONFLICT');

  const update = await admin.patch(`/api/admin/inventory/${productA.id}`).send({ stock: 35 });
  const updated = ok(update).product;
  assert.equal(updated.stock, 35);

  await customer.post(`/api/orders/${order4.id}/cancel`);
});

test('۴۴. گزارش پرداخت‌ها بدون داده کارت بانکی', async () => {
  const res = await admin.get('/api/admin/payments');
  const data = ok(res);
  assert.ok(data.total >= 3);
  const paid = data.items.find((p) => p.status === 'paid');
  assert.ok(paid);
  assert.equal(paid.card_number, undefined);
  assert.equal(paid.cvv2, undefined);
  assert.equal(paid.gateway, 'sandbox');
});

test('۴۵. فهرست مشتریان با تعداد سفارش و مجموع خرید', async () => {
  const res = await admin.get('/api/admin/customers');
  const data = ok(res);
  const demo = data.customers.find((c) => c.email === 'demo@penstore.ir');
  assert.ok(demo);
  assert.ok(demo.order_count >= 2);
  assert.ok(demo.total_spent > 0);
});

/* ------------------------------------------------------------
   امنیت ورودی‌ها
   ------------------------------------------------------------ */
test('۴۶. تلاش SQL Injection در جستجو بی‌اثر است', async () => {
  const res = await request(app)
    .get('/api/products')
    .query({ q: "' OR '1'='1", limit: 48 });
  const data = ok(res);
  assert.equal(data.pagination.total, 0);
  assert.equal(data.items.length, 0);
});

test('۴۷. اعتبارسنجی بدنه سفارش در سرور', async () => {
  const res = await customer.post('/api/orders').send({
    recipientName: 'ا',
    phone: '123',
    email: 'not-an-email',
    province: '',
    city: '',
    address: 'کوتاه',
    postalCode: '12',
  });
  const error = fail(res, 422, 'VALIDATION_ERROR');
  assert.ok(error.details.length >= 4);
});

test('۴۸. پرداخت برای سفارش پرداخت‌شده دوباره ایجاد نمی‌شود', async () => {
  const res = await customer.post('/api/payments/request').send({ orderId: order1.id });
  fail(res, 409, 'ALREADY_PAID');
});

test('۴۹. وضعیت پرداخت فقط برای صاحب تراکنش قابل مشاهده است', async () => {
  const orderRes = await customer.get(`/api/orders/${order2.id}`);
  const payments = ok(orderRes).order.payments;
  assert.ok(payments.length >= 2);
  const paymentId = payments[0].id;
  const res = await newUser.get(`/api/payments/${paymentId}/status`);
  fail(res, 403, 'FORBIDDEN');

  const adminRes = await admin.get('/api/admin/payments');
  const first = ok(adminRes).items[0];
  const statusRes = await admin.get(`/api/payments/${first.id}/status`);
  ok(statusRes);
});

test('۵۰. سبد خرید کاربر مهمان پس از ورود حفظ می‌شود', async () => {
  const agent = request.agent(app);
  await agent.post('/api/cart/items').send({ productId: productB.id, quantity: 1 });
  const login = await agent
    .post('/api/auth/login')
    .send({ identifier: 'demo@penstore.ir', password: 'Demo@1234' });
  ok(login);
  const cartRes = await agent.get('/api/cart');
  const cart = ok(cartRes).cart;
  assert.ok(cart.items.some((item) => item.product_id === productB.id));
});

/* ------------------------------------------------------------
   سفارشی‌سازی محصول: رنگ بدنه، رنگ جوهر و تعداد برگ
   ------------------------------------------------------------ */
test('۵۱. جزئیات محصول گزینه‌های رنگ را برمی‌گرداند', async () => {
  const res = await request(app).get('/api/products/waterman-preface-black');
  const product = ok(res).product;
  assert.equal(product.options.length, 2);
  bodyOption = product.options.find((option) => option.kind === 'body_color');
  inkOption = product.options.find((option) => option.kind === 'ink_color');
  assert.ok(bodyOption && inkOption);
  assert.equal(bodyOption.is_required, 1);
  assert.ok(bodyOption.values.length >= 2);
  bodyNavyValue = bodyOption.values.find((value) => value.value === 'navy-gold');
  bodyBlackValue = bodyOption.values.find((value) => value.value === 'black-gold');
  inkBlackValue = inkOption.values.find((value) => value.value === 'black');
  assert.ok(bodyNavyValue && bodyBlackValue && inkBlackValue);
  assert.equal(bodyNavyValue.price_delta, 120000);
  optionProduct = product;

  const register = await optionAgent.post('/api/auth/register').send({
    firstName: 'مریم',
    lastName: 'کریمی',
    phone: '09127778899',
    email: 'maryam@example.com',
    password: 'Test@1234',
  });
  ok(register, 201);
});

test('۵۲. انتخاب گزینه الزامی و مقدار نامعتبر رد می‌شود', async () => {
  const missing = await optionAgent
    .post('/api/cart/items')
    .send({ productId: optionProduct.id, quantity: 1 });
  const error = fail(missing, 422, 'VALIDATION_ERROR');
  assert.match(error.message, /الزامی/);

  const invalid = await optionAgent.post('/api/cart/items').send({
    productId: optionProduct.id,
    quantity: 1,
    optionValueIds: [999999],
  });
  fail(invalid, 422, 'VALIDATION_ERROR');
});

test('۵۳. قیمت گزینه در سرور اعمال می‌شود و واریانت‌ها جدا می‌مانند', async () => {
  const first = await optionAgent.post('/api/cart/items').send({
    productId: optionProduct.id,
    quantity: 1,
    optionValueIds: [bodyNavyValue.id, inkBlackValue.id],
  });
  let cart = ok(first, 201).cart;
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].unit_price, optionProduct.price + 120000);
  assert.equal(cart.items[0].price_delta, 120000);
  assert.equal(cart.items[0].options.length, 2);
  assert.match(cart.items[0].options_text, /سرمه‌ای-طلایی/);

  const merge = await optionAgent.post('/api/cart/items').send({
    productId: optionProduct.id,
    quantity: 1,
    optionValueIds: [bodyNavyValue.id, inkBlackValue.id],
  });
  cart = ok(merge, 201).cart;
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].quantity, 2);

  const second = await optionAgent.post('/api/cart/items').send({
    productId: optionProduct.id,
    quantity: 1,
    optionValueIds: [bodyBlackValue.id, inkBlackValue.id],
  });
  cart = ok(second, 201).cart;
  assert.equal(cart.items.length, 2);
  assert.equal(cart.subtotal, (optionProduct.price + 120000) * 2 + optionProduct.price);
});

test('۵۴. سفارش، قیمت گزینه و Snapshot انتخاب‌ها را ذخیره می‌کند', async () => {
  const res = await optionAgent.post('/api/orders').send({
    recipientName: 'مریم کریمی',
    phone: '09127778899',
    email: 'maryam@example.com',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۲',
    postalCode: '1965738492',
  });
  optionOrder = ok(res, 201).order;
  assert.equal(optionOrder.items.length, 2);
  assert.equal(optionOrder.total_amount, (optionProduct.price + 120000) * 2 + optionProduct.price);
  assert.equal(optionOrder.shipping_cost, 0);

  const navyItem = optionOrder.items.find((item) => item.options_text.includes('سرمه‌ای-طلایی'));
  assert.ok(navyItem);
  assert.equal(navyItem.unit_price, optionProduct.price + 120000);
  assert.equal(navyItem.options.length, 2);
  assert.equal(navyItem.options[0].option_name, 'رنگ بدنه');
  assert.equal(navyItem.options[0].value_label, 'سرمه‌ای-طلایی');
  assert.ok(navyItem.variant_key.includes(':'));

  const pay = await optionAgent.post('/api/payments/request').send({ orderId: optionOrder.id });
  const authority = ok(pay).payment.authority;
  const callback = await request(app)
    .post('/api/payments/callback')
    .send({ authority, result: 'success' });
  assert.equal(ok(callback).outcome.outcome, 'success');

  const after = await productById(optionProduct.id);
  assert.equal(after.stock, optionProduct.stock - 3);
  assert.equal(after.reserved, 0);
});

test('۵۵. مدیر گزینه‌های محصول را ایجاد و جایگزین می‌کند و سبد کهنه پاک می‌شود', async () => {
  const createRes = await admin.post('/api/admin/products').send({
    name: 'خودکار آزمایشی گزینه‌دار',
    categoryId: 1,
    description: 'محصول آزمایشی برای بررسی گزینه‌های سفارشی‌سازی در پنل مدیریت.',
    price: 200000,
    stock: 8,
    image: '/assets/images/products/parker-jotter-steel.webp',
    brand: 'تست',
    material: 'فلز',
    inkColor: 'مشکی',
    tipSize: 'M',
    warrantyMonths: 12,
    isActive: true,
    isFeatured: false,
    options: [
      {
        name: 'رنگ بدنه',
        slug: 'body-color',
        kind: 'body_color',
        isRequired: true,
        values: [
          { label: 'مشکی', value: 'black', colorHex: '#111111', priceDelta: 0 },
          { label: 'سفید', value: 'white', colorHex: '#f5f1e8', priceDelta: 5000 },
        ],
      },
    ],
  });
  const created = ok(createRes, 201).product;
  assert.equal(created.options.length, 1);
  assert.equal(created.options[0].values.length, 2);
  assert.equal(created.options[0].values[1].price_delta, 5000);

  const add = await optionAgent.post('/api/cart/items').send({
    productId: created.id,
    quantity: 1,
    optionValueIds: [created.options[0].values[0].id],
  });
  ok(add, 201);

  const updateRes = await admin.put(`/api/admin/products/${created.id}`).send({
    name: created.name,
    categoryId: created.category_id,
    description: created.description,
    price: created.price,
    stock: created.stock,
    image: created.image,
    brand: created.brand,
    material: created.material,
    inkColor: created.ink_color,
    tipSize: created.tip_size,
    warrantyMonths: created.warranty_months,
    isActive: true,
    isFeatured: false,
    options: [
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        isRequired: true,
        values: [{ label: 'آبی', value: 'blue', colorHex: '#1f4e9c', priceDelta: 10000 }],
      },
    ],
  });
  const updated = ok(updateRes).product;
  assert.equal(updated.options.length, 1);
  assert.equal(updated.options[0].kind, 'ink_color');
  assert.equal(updated.options[0].values[0].price_delta, 10000);

  const cart = ok(await optionAgent.get('/api/cart')).cart;
  assert.equal(cart.items.some((item) => item.product_id === created.id), false);

  const deleteRes = await admin.delete(`/api/admin/products/${created.id}`);
  assert.equal(ok(deleteRes).softDeleted, false);
});

test('۵۶. Snapshot گزینه‌های سفارش پس از تغییر محصول حفظ می‌شود', async () => {
  const res = await admin.put(`/api/admin/products/${optionProduct.id}`).send({
    name: optionProduct.name,
    categoryId: optionProduct.category_id,
    description: optionProduct.description,
    price: optionProduct.price,
    stock: optionProduct.stock,
    image: optionProduct.image,
    brand: optionProduct.brand,
    material: optionProduct.material,
    inkColor: optionProduct.ink_color,
    tipSize: optionProduct.tip_size,
    warrantyMonths: optionProduct.warranty_months,
    isActive: true,
    isFeatured: optionProduct.is_featured === 1,
    options: [
      {
        name: 'رنگ جوهر',
        slug: 'ink-color',
        kind: 'ink_color',
        isRequired: true,
        values: [{ label: 'مشکی', value: 'black', colorHex: '#111111', priceDelta: 0 }],
      },
    ],
  });
  const updated = ok(res).product;
  assert.equal(updated.options.length, 1);
  assert.equal(updated.options[0].kind, 'ink_color');

  const order = ok(await optionAgent.get(`/api/orders/${optionOrder.id}`)).order;
  const navyItem = order.items.find((item) => item.options_text.includes('سرمه‌ای-طلایی'));
  assert.ok(navyItem, 'گزینه‌های تاریخی سفارش باید حفظ شوند.');
  assert.equal(navyItem.options.length, 2);
  assert.equal(navyItem.options[0].value_label, 'سرمه‌ای-طلایی');
});

test('۵۷. دفتر یادداشت گزینه تعداد برگ ۴۰ تا ۱۰۰ دارد', async () => {
  const res = await request(app).get('/api/products/notebook-hardcover-classic');
  const product = ok(res).product;
  const pageOption = product.options.find((option) => option.kind === 'page_count');
  assert.ok(pageOption, 'گروه گزینه تعداد برگ باید وجود داشته باشد.');
  assert.equal(pageOption.name, 'تعداد برگ');
  assert.equal(pageOption.is_required, 1);
  assert.deepEqual(
    pageOption.values.map((value) => value.label),
    ['۴۰ برگ', '۶۰ برگ', '۸۰ برگ', '۱۰۰ برگ']
  );
  assert.deepEqual(
    pageOption.values.map((value) => value.value),
    ['40', '60', '80', '100']
  );
  assert.equal(pageOption.values[3].price_delta, 120000);
});

test('۵۸. انتخاب تعداد برگ در قیمت و واریانت سبد اعمال می‌شود', async () => {
  const product = ok(await request(app).get('/api/products/notebook-hardcover-classic')).product;
  const pageOption = product.options.find((option) => option.kind === 'page_count');
  const sixty = pageOption.values.find((value) => value.value === '60');
  const hundred = pageOption.values.find((value) => value.value === '100');

  const first = await guest.post('/api/cart/items').send({
    productId: product.id,
    quantity: 1,
    optionValueIds: [sixty.id],
  });
  let cart = ok(first, 201).cart;
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].unit_price, product.price + 45000);
  assert.match(cart.items[0].options_text, /۶۰ برگ/);
  const sixtyVariant = cart.items[0].variant_key;

  const second = await guest.post('/api/cart/items').send({
    productId: product.id,
    quantity: 1,
    optionValueIds: [hundred.id],
  });
  cart = ok(second, 201).cart;
  assert.equal(cart.items.length, 2);
  const hundredItem = cart.items.find((item) => item.options_text.includes('۱۰۰ برگ'));
  assert.ok(hundredItem);
  assert.equal(hundredItem.unit_price, product.price + 120000);
  assert.notEqual(hundredItem.variant_key, sixtyVariant);
});

