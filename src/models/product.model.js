const { getDb } = require('../database/db');
const { errors } = require('../utils/errors');
const { slugify, uniqueSlug } = require('../utils/helpers');
const productOptionModel = require('./product-option.model');

const SELECT_BASE = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug,
         (p.stock - p.reserved) AS available
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

function buildPublicWhere(filters) {
  const clauses = ['p.is_active = 1'];
  const params = [];
  if (filters.q) {
    clauses.push('(p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)');
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  if (filters.category) {
    clauses.push('c.slug = ?');
    params.push(filters.category);
  }
  if (Number.isFinite(filters.minPrice)) {
    clauses.push('p.price >= ?');
    params.push(filters.minPrice);
  }
  if (Number.isFinite(filters.maxPrice)) {
    clauses.push('p.price <= ?');
    params.push(filters.maxPrice);
  }
  if (filters.inStock) {
    clauses.push('(p.stock - p.reserved) > 0');
  }
  if (filters.featured) {
    clauses.push('p.is_featured = 1');
  }
  return { where: clauses.join(' AND '), params };
}

function orderClause(sort) {
  switch (sort) {
    case 'price_asc':
      return 'p.price ASC, p.id DESC';
    case 'price_desc':
      return 'p.price DESC, p.id DESC';
    case 'popular':
      return 'p.sold_count DESC, p.id DESC';
    case 'oldest':
      return 'p.created_at ASC';
    default:
      return 'p.created_at DESC, p.id DESC';
  }
}

function list(filters = {}) {
  const db = getDb();
  const { where, params } = buildPublicWhere(filters);
  const page = filters.page || 1;
  const limit = filters.limit || 12;
  const offset = (page - 1) * limit;

  const total = db.prepare(`SELECT COUNT(*) AS count FROM products p JOIN categories c ON c.id = p.category_id WHERE ${where}`).get(...params).count;
  const items = db
    .prepare(
      `${SELECT_BASE} WHERE ${where} ORDER BY ${orderClause(filters.sort)} LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

function adminList(filters = {}) {
  const db = getDb();
  const clauses = [];
  const params = [];
  if (filters.q) {
    clauses.push('(p.name LIKE ? OR p.brand LIKE ? OR c.name LIKE ?)');
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  if (filters.categoryId) {
    clauses.push('p.category_id = ?');
    params.push(filters.categoryId);
  }
  if (filters.lowStock) {
    clauses.push('(p.stock - p.reserved) <= ?');
    params.push(filters.lowStock);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const page = filters.page || 1;
  const limit = filters.limit || 20;
  const offset = (page - 1) * limit;

  const total = db
    .prepare(`SELECT COUNT(*) AS count FROM products p JOIN categories c ON c.id = p.category_id ${where}`)
    .get(...params).count;
  const items = db
    .prepare(`${SELECT_BASE} ${where} ORDER BY p.id DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

function findByIdOrSlug(identifier, { includeInactive = false } = {}) {
  const db = getDb();
  const isNumeric = /^\d+$/.test(String(identifier));
  const clause = isNumeric ? 'p.id = ?' : 'p.slug = ?';
  const product = db
    .prepare(`${SELECT_BASE} WHERE ${clause} ${includeInactive ? '' : 'AND p.is_active = 1'}`)
    .get(identifier);
  if (!product) return null;

  product.images = db
    .prepare('SELECT image, alt FROM product_images WHERE product_id = ? ORDER BY sort_order, id')
    .all(product.id);
  if (product.images.length === 0) {
    product.images = [{ image: product.image, alt: product.name }];
  }
  product.options = productOptionModel.listForProduct(product.id, { includeInactive });

  product.similar = db
    .prepare(
      `${SELECT_BASE}
       WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
       ORDER BY p.sold_count DESC LIMIT 4`
    )
    .all(product.category_id, product.id);

  return product;
}

function findRawById(id) {
  return getDb().prepare('SELECT * FROM products WHERE id = ?').get(id);
}

function categoriesWithCounts() {
  return getDb()
    .prepare(
      `SELECT c.id, c.name, c.slug, c.description,
              COUNT(p.id) AS product_count,
              MIN(p.price) AS min_price
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       GROUP BY c.id
       ORDER BY c.id`
    )
    .all();
}

function listAllCategories() {
  return getDb().prepare('SELECT * FROM categories ORDER BY id').all();
}

function create(data) {
  const db = getDb();
  const baseSlug = slugify(data.slug || data.name);
  const slug = uniqueSlug(db, 'products', baseSlug);
  const run = db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO products
          (category_id, name, slug, description, price, stock, image, brand, material,
           ink_color, tip_size, warranty_months, is_featured, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.categoryId,
        data.name,
        slug,
        data.description,
        data.price,
        data.stock,
        data.image,
        data.brand || '',
        data.material || '',
        data.inkColor || '',
        data.tipSize || '',
        data.warrantyMonths ?? 12,
        data.isFeatured ? 1 : 0,
        data.isActive === false ? 0 : 1
      );
    const id = result.lastInsertRowid;
    const insertImage = db.prepare(
      'INSERT INTO product_images (product_id, image, alt, sort_order) VALUES (?, ?, ?, ?)'
    );
    insertImage.run(id, data.image, data.name, 0);
    (data.images || []).forEach((img, index) => {
      if (img !== data.image) insertImage.run(id, img, data.name, index + 1);
    });
    if (data.options !== undefined) {
      productOptionModel.replaceForProduct(db, id, data.options || []);
    }
    return id;
  });
  return findByIdOrSlug(run(), { includeInactive: true });
}

function update(id, data) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) throw errors.notFound('محصول موردنظر یافت نشد.');
  const baseSlug = slugify(data.slug || data.name);
  const slug = uniqueSlug(db, 'products', baseSlug, id);

  const run = db.transaction(() => {
    if (data.options !== undefined) {
      const existingOptions = productOptionModel.listForProduct(id, { includeInactive: true });
      const changed =
        productOptionModel.signatureFromRows(existingOptions) !==
        productOptionModel.signature(data.options || []);
      if (changed) {
        // وقتی گزینه‌ها عوض می‌شوند، اقلام سبد این محصول را پاک می‌کنم
        // تا انتخاب‌های قدیمی در سبد نمانند. سفارش‌ها دست‌نخورده می‌مانند.
        db.prepare('DELETE FROM cart_items WHERE product_id = ?').run(id);
        productOptionModel.replaceForProduct(db, id, data.options || []);
      }
    }
    db.prepare(
      `UPDATE products SET
        category_id = ?, name = ?, slug = ?, description = ?, price = ?, stock = ?,
        image = ?, brand = ?, material = ?, ink_color = ?, tip_size = ?,
        warranty_months = ?, is_featured = ?, is_active = ?
       WHERE id = ?`
    ).run(
      data.categoryId,
      data.name,
      slug,
      data.description,
      data.price,
      data.stock,
      data.image,
      data.brand || '',
      data.material || '',
      data.inkColor || '',
      data.tipSize || '',
      data.warrantyMonths ?? 12,
      data.isFeatured ? 1 : 0,
      data.isActive === false ? 0 : 1,
      id
    );
    db.prepare('DELETE FROM product_images WHERE product_id = ?').run(id);
    const insertImage = db.prepare(
      'INSERT INTO product_images (product_id, image, alt, sort_order) VALUES (?, ?, ?, ?)'
    );
    insertImage.run(id, data.image, data.name, 0);
    (data.images || []).forEach((img, index) => {
      if (img !== data.image) insertImage.run(id, img, data.name, index + 1);
    });
  });
  run();
  return findByIdOrSlug(id, { includeInactive: true });
}

function remove(id) {
  const db = getDb();
  const product = db.prepare('SELECT id, name FROM products WHERE id = ?').get(id);
  if (!product) throw errors.notFound('محصول موردنظر یافت نشد.');
  const used = db.prepare('SELECT COUNT(*) AS c FROM order_items WHERE product_id = ?').get(id).c;
  if (used > 0) {
    db.prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(id);
    return { softDeleted: true, message: 'این محصول در سفارش‌های قبلی استفاده شده است؛ بنابراین غیرفعال شد و سابقه سفارش‌ها حفظ می‌شود.' };
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return { softDeleted: false, message: 'محصول حذف شد.' };
}

function updateStock(id, stock) {
  const db = getDb();
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!product) throw errors.notFound('محصول موردنظر یافت نشد.');
  if (stock < product.reserved) {
    throw errors.conflict(`موجودی نمی‌تواند کمتر از تعداد رزروشده (${product.reserved}) باشد.`);
  }
  db.prepare('UPDATE products SET stock = ? WHERE id = ?').run(stock, id);
  return findByIdOrSlug(id, { includeInactive: true });
}

function inventory() {
  return getDb().prepare('SELECT * FROM v_product_stock ORDER BY available ASC, id ASC').all();
}

function lowStockCount(threshold = 5) {
  return getDb()
    .prepare('SELECT COUNT(*) AS c FROM products WHERE is_active = 1 AND (stock - reserved) <= ?')
    .get(threshold).c;
}

function priceRange() {
  return getDb()
    .prepare('SELECT MIN(price) AS min, MAX(price) AS max FROM products WHERE is_active = 1')
    .get();
}

module.exports = {
  list,
  adminList,
  findByIdOrSlug,
  findRawById,
  categoriesWithCounts,
  listAllCategories,
  create,
  update,
  remove,
  updateStock,
  inventory,
  lowStockCount,
  priceRange,
};
