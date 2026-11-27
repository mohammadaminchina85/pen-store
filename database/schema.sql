-- ============================================================
-- PEN STORE — اسکیمای پایگاه داده (SQLite)
-- پروژه دانشگاهی درس پایگاه داده
-- این فایل با PRAGMA foreign_keys=ON اجرا می‌شود.
-- ============================================================

PRAGMA foreign_keys = ON;

-- 1) کاربران -------------------------------------------------
-- مشتری و مدیر در همین جدول هستند و با role از هم جدا می‌شوند.
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name    TEXT    NOT NULL,
    last_name     TEXT    NOT NULL,
    phone         TEXT    NOT NULL UNIQUE,
    email         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL DEFAULT 'customer'
                  CHECK (role IN ('customer', 'admin')),
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- 2) دسته‌بندی محصولات --------------------------------------
-- هر محصول دقیقاً یک دسته دارد.
CREATE TABLE IF NOT EXISTS categories (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL UNIQUE,
    slug        TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3) محصولات -------------------------------------------------
-- reserved برای سفارش‌های در انتظار پرداخت رزرو می‌شود و
-- available همیشه stock - reserved است.
CREATE TABLE IF NOT EXISTS products (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id     INTEGER NOT NULL,
    name            TEXT    NOT NULL,
    slug            TEXT    NOT NULL UNIQUE,
    description     TEXT    NOT NULL,
    price           INTEGER NOT NULL CHECK (price >= 0),
    stock           INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    reserved        INTEGER NOT NULL DEFAULT 0
                    CHECK (reserved >= 0 AND reserved <= stock),
    image           TEXT    NOT NULL,
    brand           TEXT,
    material        TEXT,
    ink_color       TEXT,
    tip_size        TEXT,
    warranty_months INTEGER NOT NULL DEFAULT 12 CHECK (warranty_months >= 0),
    is_featured     INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
    is_active       INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    sold_count      INTEGER NOT NULL DEFAULT 0 CHECK (sold_count >= 0),
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 4) تصاویر محصول (گالری) -----------------------------------
-- تصویر اصلی در products.image است و بقیه اینجا.
CREATE TABLE IF NOT EXISTS product_images (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    image      TEXT    NOT NULL,
    alt        TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 5) گزینه‌های سفارشی‌سازی محصول ------------------------------
-- هر محصول می‌تواند چند گروه گزینه داشته باشد؛ مثلاً رنگ بدنه، رنگ جوهر یا تعداد برگ.
CREATE TABLE IF NOT EXISTS product_options (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id  INTEGER NOT NULL,
    name        TEXT    NOT NULL,
    slug        TEXT    NOT NULL,
    kind        TEXT    NOT NULL
                CHECK (kind IN ('body_color', 'ink_color', 'page_count')),
    is_required INTEGER NOT NULL DEFAULT 1 CHECK (is_required IN (0, 1)),
    sort_order  INTEGER NOT NULL DEFAULT 0,
    UNIQUE (product_id, slug),
    FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- هر گروه چند مقدار قابل انتخاب دارد؛ مثلاً مشکی، آبی، سرمه‌ای.
-- price_delta اختلاف قیمت این مقدار با قیمت پایه محصول است.
CREATE TABLE IF NOT EXISTS product_option_values (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    option_id   INTEGER NOT NULL,
    label       TEXT    NOT NULL,
    value       TEXT    NOT NULL,
    color_hex   TEXT,
    price_delta INTEGER NOT NULL DEFAULT 0 CHECK (price_delta >= 0),
    is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    sort_order  INTEGER NOT NULL DEFAULT 0,
    UNIQUE (option_id, value),
    FOREIGN KEY (option_id) REFERENCES product_options(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 6) سبد خرید ------------------------------------------------
-- هر سبد یا مال کاربر است یا مال مهمان؛ CHECK پایین همین را تضمین می‌کند.
CREATE TABLE IF NOT EXISTS carts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER UNIQUE,
    session_id TEXT UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    CHECK (
        (user_id IS NOT NULL AND session_id IS NULL) OR
        (user_id IS NULL AND session_id IS NOT NULL)
    ),
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cart_items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_id     INTEGER NOT NULL,
    product_id  INTEGER NOT NULL,
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    variant_key TEXT    NOT NULL DEFAULT '',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    UNIQUE (cart_id, product_id, variant_key),
    FOREIGN KEY (cart_id) REFERENCES carts(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- انتخاب گزینه‌های هر قلم سبد خرید
-- از هر گروه فقط یک مقدار انتخاب می‌شود.
CREATE TABLE IF NOT EXISTS cart_item_options (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_item_id    INTEGER NOT NULL,
    option_id       INTEGER NOT NULL,
    option_value_id INTEGER NOT NULL,
    UNIQUE (cart_item_id, option_id),
    FOREIGN KEY (cart_item_id) REFERENCES cart_items(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (option_id) REFERENCES product_options(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (option_value_id) REFERENCES product_option_values(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 7) سفارش‌ها -------------------------------------------------
-- وضعیت سفارش و وضعیت پرداخت را جدا نگه می‌دارم تا پرداخت ناموفق
-- سفارش را لغو نکند و کاربر بتواند دوباره تلاش کند.
CREATE TABLE IF NOT EXISTS orders (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL,
    order_number   TEXT    NOT NULL UNIQUE,
    total_amount   INTEGER NOT NULL CHECK (total_amount >= 0),
    shipping_cost  INTEGER NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
    final_amount   INTEGER NOT NULL CHECK (final_amount >= 0),
    status         TEXT    NOT NULL DEFAULT 'pending_payment'
                   CHECK (status IN ('pending_payment','paid','processing','shipped','delivered','cancelled')),
    payment_status TEXT    NOT NULL DEFAULT 'unpaid'
                   CHECK (payment_status IN ('unpaid','paid','failed','cancelled')),
    stock_reserved INTEGER NOT NULL DEFAULT 0 CHECK (stock_reserved IN (0,1)),
    recipient_name TEXT    NOT NULL,
    phone          TEXT    NOT NULL,
    email          TEXT    NOT NULL,
    province       TEXT    NOT NULL,
    city           TEXT    NOT NULL,
    address        TEXT    NOT NULL,
    postal_code    TEXT    NOT NULL,
    description    TEXT,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at     TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 8) اقلام سفارش (واسط چند‌به‌چند سفارش و محصول) -------------
-- نام و قیمت را اینجا کپی می‌کنم تا تغییر بعدی محصول، سفارش قدیمی را عوض نکند.
CREATE TABLE IF NOT EXISTS order_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id     INTEGER NOT NULL,
    product_id   INTEGER NOT NULL,
    product_name TEXT    NOT NULL,
    unit_price   INTEGER NOT NULL CHECK (unit_price >= 0),
    quantity     INTEGER NOT NULL CHECK (quantity > 0),
    subtotal     INTEGER NOT NULL CHECK (subtotal >= 0),
    variant_key  TEXT    NOT NULL DEFAULT '',
    UNIQUE (order_id, product_id, variant_key),
    FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- Snapshot گزینه‌های انتخاب‌شده در لحظه خرید.
-- option_id و option_value_id عمداً FK ندارند تا حذف یا تغییر گزینه‌ها
-- سابقه سفارش‌های قدیمی را از بین نبرد. نام و برچسب و رنگ هم کپی می‌شوند.
CREATE TABLE IF NOT EXISTS order_item_options (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    order_item_id   INTEGER NOT NULL,
    option_id       INTEGER,
    option_value_id INTEGER,
    option_name     TEXT    NOT NULL,
    value_label     TEXT    NOT NULL,
    value_hex       TEXT,
    price_delta     INTEGER NOT NULL DEFAULT 0 CHECK (price_delta >= 0),
    sort_order      INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (order_item_id) REFERENCES order_items(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 9) پرداخت‌ها ------------------------------------------------
-- فقط شناسه تراکنش و مبلغ ذخیره می‌شود؛ هیچ داده کارتی اینجا نیست.
CREATE TABLE IF NOT EXISTS payments (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id     INTEGER NOT NULL,
    amount       INTEGER NOT NULL CHECK (amount > 0),
    authority    TEXT    NOT NULL UNIQUE,
    reference_id TEXT    UNIQUE,
    gateway      TEXT    NOT NULL DEFAULT 'sandbox',
    status       TEXT    NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending','paid','failed','cancelled')),
    created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
    verified_at  TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 10) تاریخچه وضعیت سفارش (برای پیگیری) ----------------------
-- خط زمانی سفارش در حساب کاربری و پنل مدیریت از اینجا خوانده می‌شود.
CREATE TABLE IF NOT EXISTS order_status_history (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id   INTEGER NOT NULL,
    status     TEXT    NOT NULL,
    note       TEXT,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (order_id) REFERENCES orders(id)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 11) نشست‌های امن (Session Store) ----------------------------
-- این جدول زیرساختی است و به کاربر یا سفارش FK ندارد.
CREATE TABLE IF NOT EXISTS sessions (
    sid        TEXT PRIMARY KEY,
    sess       TEXT    NOT NULL,
    expires_at INTEGER NOT NULL
);

-- ایندکس‌ها ---------------------------------------------------
-- برای فیلترها، مرتب‌سازی‌ها و JOINهایی که در کوئری‌ها زیاد استفاده می‌شوند.
CREATE INDEX IF NOT EXISTS idx_products_category      ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_active        ON products(is_active, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_price         ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_featured      ON products(is_featured, is_active);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images(product_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_product_options_product ON product_options(product_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_option_values_option   ON product_option_values(option_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_orders_user            ON orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status          ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status  ON orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_order_items_order      ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product    ON order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_payments_order         ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_status        ON payments(status);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart        ON cart_items(cart_id);
CREATE INDEX IF NOT EXISTS idx_cart_item_options_item ON cart_item_options(cart_item_id);
CREATE INDEX IF NOT EXISTS idx_order_item_options_item ON order_item_options(order_item_id);
CREATE INDEX IF NOT EXISTS idx_status_history_order   ON order_status_history(order_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires       ON sessions(expires_at);

-- تریگر به‌روزرسانی خودکار updated_at --------------------------
-- هر UPDATE روی orders، زمان آخرین تغییر را خودش می‌زند.
CREATE TRIGGER IF NOT EXISTS trg_orders_updated_at
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    UPDATE orders SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ویو موجودی قابل فروش ---------------------------------------
-- available همان stock - reserved است؛ در گزارش‌ها و کوئری q12 استفاده می‌شود.
CREATE VIEW IF NOT EXISTS v_product_stock AS
SELECT
    p.id,
    p.name,
    c.name AS category_name,
    p.stock,
    p.reserved,
    (p.stock - p.reserved) AS available,
    p.is_active
FROM products p
JOIN categories c ON c.id = p.category_id;
