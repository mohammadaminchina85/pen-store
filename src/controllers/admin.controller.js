const { getDb } = require('../database/db');
const { sendOk, asyncHandler, parseBody, pagination } = require('../utils/http');
const { errors } = require('../utils/errors');
const {
  categorySchema,
  adminProductSchema,
  orderStatusSchema,
  inventorySchema,
} = require('../utils/schemas');
const productModel = require('../models/product.model');
const orderModel = require('../models/order.model');
const paymentModel = require('../models/payment.model');
const userModel = require('../models/user.model');

const dashboard = asyncHandler(async (req, res) => {
  const db = getDb();
  const today = "date('now')";
  const stats = {
    revenue: db
      .prepare("SELECT COALESCE(SUM(final_amount), 0) AS v FROM orders WHERE payment_status = 'paid'")
      .get().v,
    orders: db.prepare('SELECT COUNT(*) AS v FROM orders').get().v,
    paidOrders: db.prepare("SELECT COUNT(*) AS v FROM orders WHERE payment_status = 'paid'").get().v,
    pendingOrders: db.prepare("SELECT COUNT(*) AS v FROM orders WHERE status = 'pending_payment'").get().v,
    customers: userModel.countAll(),
    products: db.prepare('SELECT COUNT(*) AS v FROM products WHERE is_active = 1').get().v,
    lowStock: productModel.lowStockCount(5),
    todayRevenue: db
      .prepare(
        `SELECT COALESCE(SUM(final_amount), 0) AS v FROM orders
         WHERE payment_status = 'paid' AND date(created_at) = ${today}`
      )
      .get().v,
    todayOrders: db
      .prepare(`SELECT COUNT(*) AS v FROM orders WHERE date(created_at) = ${today}`)
      .get().v,
  };

  const latestOrders = db
    .prepare(
      `SELECT o.id, o.order_number, o.final_amount, o.status, o.payment_status,
              o.created_at, o.recipient_name
       FROM orders o ORDER BY o.created_at DESC, o.id DESC LIMIT 6`
    )
    .all();

  const statusBreakdown = db
    .prepare('SELECT status, COUNT(*) AS count FROM orders GROUP BY status ORDER BY count DESC')
    .all();

  const revenueByDay = db
    .prepare(
      `SELECT date(created_at) AS day, COALESCE(SUM(final_amount), 0) AS revenue, COUNT(*) AS orders
       FROM orders
       WHERE payment_status = 'paid' AND created_at >= datetime('now', '-7 days')
       GROUP BY date(created_at) ORDER BY day ASC`
    )
    .all();

  const topProducts = db
    .prepare(
      `SELECT p.name, p.image, p.sold_count, p.price,
              COALESCE(SUM(oi.quantity), 0) AS sold
       FROM products p
       LEFT JOIN order_items oi ON oi.product_id = p.id
       LEFT JOIN orders o ON o.id = oi.order_id AND o.payment_status = 'paid'
       GROUP BY p.id ORDER BY sold DESC, p.sold_count DESC LIMIT 5`
    )
    .all();

  return sendOk(res, { stats, latestOrders, statusBreakdown, revenueByDay, topProducts });
});

const listProducts = asyncHandler(async (req, res) => {
  const result = productModel.adminList({
    q: typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '',
    categoryId: req.query.categoryId ? Number(req.query.categoryId) : null,
    lowStock: req.query.lowStock ? Number(req.query.lowStock) : null,
    ...pagination(req.query, { limit: 20 }),
  });
  return sendOk(res, result);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = productModel.findByIdOrSlug(req.params.id, { includeInactive: true });
  if (!product) throw errors.notFound('محصول موردنظر یافت نشد.');
  return sendOk(res, { product });
});

const createProduct = asyncHandler(async (req, res) => {
  const payload = parseBody(adminProductSchema, req.body);
  const product = productModel.create(payload);
  return sendOk(res, { product, message: 'محصول جدید ایجاد شد.' }, 201);
});

const updateProduct = asyncHandler(async (req, res) => {
  const payload = parseBody(adminProductSchema, req.body);
  const product = productModel.update(req.params.id, payload);
  return sendOk(res, { product, message: 'محصول به‌روزرسانی شد.' });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const result = productModel.remove(req.params.id);
  return sendOk(res, { ...result });
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = productModel.categoriesWithCounts();
  return sendOk(res, { categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const payload = parseBody(categorySchema, req.body);
  const db = getDb();
  const { slugify, uniqueSlug } = require('../utils/helpers');
  const slug = uniqueSlug(db, 'categories', slugify(payload.slug || payload.name));
  const result = db
    .prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)')
    .run(payload.name, slug, payload.description || '');
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
  return sendOk(res, { category, message: 'دسته‌بندی ایجاد شد.' }, 201);
});

const updateCategory = asyncHandler(async (req, res) => {
  const payload = parseBody(categorySchema, req.body);
  const db = getDb();
  const { slugify, uniqueSlug } = require('../utils/helpers');
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
  if (!existing) throw errors.notFound('دسته‌بندی یافت نشد.');
  const slug = uniqueSlug(db, 'categories', slugify(payload.slug || payload.name), existing.id);
  db.prepare('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?').run(
    payload.name,
    slug,
    payload.description || '',
    existing.id
  );
  return sendOk(res, {
    category: db.prepare('SELECT * FROM categories WHERE id = ?').get(existing.id),
    message: 'دسته‌بندی به‌روزرسانی شد.',
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
  if (!existing) throw errors.notFound('دسته‌بندی یافت نشد.');
  const used = db.prepare('SELECT COUNT(*) AS c FROM products WHERE category_id = ?').get(existing.id).c;
  if (used > 0) {
    throw errors.conflict('این دسته‌بندی دارای محصول است و قابل حذف نیست. ابتدا محصولات آن را منتقل یا حذف کنید.');
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(existing.id);
  return sendOk(res, { message: 'دسته‌بندی حذف شد.' });
});

const listOrders = asyncHandler(async (req, res) => {
  const result = orderModel.listAdmin({
    q: typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '',
    status: typeof req.query.status === 'string' ? req.query.status : '',
    paymentStatus: typeof req.query.paymentStatus === 'string' ? req.query.paymentStatus : '',
    ...pagination(req.query, { limit: 15 }),
  });
  return sendOk(res, result);
});

const getOrder = asyncHandler(async (req, res) => {
  const order = orderModel.getById(req.params.id, { isAdmin: true });
  if (!order) throw errors.notFound('سفارش یافت نشد.');
  return sendOk(res, { order });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const payload = parseBody(orderStatusSchema, req.body);
  const order = orderModel.updateStatus(req.params.id, payload.status, payload.note);
  return sendOk(res, { order, message: 'وضعیت سفارش به‌روزرسانی شد.' });
});

const listPayments = asyncHandler(async (req, res) => {
  const result = paymentModel.listAdmin({
    status: typeof req.query.status === 'string' ? req.query.status : '',
    q: typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '',
    ...pagination(req.query, { limit: 20 }),
  });
  return sendOk(res, result);
});

const inventory = asyncHandler(async (req, res) => {
  const items = productModel.inventory();
  const summary = {
    totalStock: items.reduce((sum, p) => sum + p.stock, 0),
    totalReserved: items.reduce((sum, p) => sum + p.reserved, 0),
    lowStock: items.filter((p) => p.available <= 5).length,
    outOfStock: items.filter((p) => p.available <= 0).length,
  };
  return sendOk(res, { items, summary });
});

const updateInventory = asyncHandler(async (req, res) => {
  const { stock } = parseBody(inventorySchema, req.body);
  const product = productModel.updateStock(req.params.id, stock);
  return sendOk(res, { product, message: 'موجودی انبار به‌روزرسانی شد.' });
});

const listCustomers = asyncHandler(async (req, res) => {
  const db = getDb();
  const customers = db
    .prepare(
      `SELECT u.id, u.first_name, u.last_name, u.email, u.phone, u.created_at,
              COUNT(o.id) AS order_count,
              COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.final_amount ELSE 0 END), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all();
  return sendOk(res, { customers });
});

module.exports = {
  dashboard,
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listOrders,
  getOrder,
  updateOrderStatus,
  listPayments,
  inventory,
  updateInventory,
  listCustomers,
};
