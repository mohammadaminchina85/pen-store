-- ============================================================
-- PEN STORE — مجموعه پرس‌وجوهای نمونه (SQLite)
-- هر پرس‌وجو با یک خط «name:» شروع می‌شود و توسط
-- scripts/run-queries.js اجرا و مستند می‌شود.
-- اجرا: npm run db:queries
-- خروجی مارک‌داون: npm run db:queries -- --markdown
-- ============================================================

-- name: q01-active-products
-- title: محصولات فعال به ترتیب قیمت
-- description: SELECT، WHERE و ORDER BY — فهرست محصولات قابل فروش همراه با موجودی قابل سفارش.
SELECT id,
       name,
       brand,
       price,
       stock,
       reserved,
       (stock - reserved) AS available
FROM products
WHERE is_active = 1
ORDER BY price DESC;

-- name: q02-product-search
-- title: جستجوی محصول با LIKE
-- description: جستجوی بخشی از نام یا برند با LIKE و مرتب‌سازی نتیجه.
SELECT id, name, brand, price
FROM products
WHERE name LIKE '%پارکر%' OR brand LIKE '%پارکر%'
ORDER BY price ASC;

-- name: q03-price-range
-- title: محصولات در بازه قیمتی
-- description: استفاده از BETWEEN برای محدود کردن قیمت و ORDER BY برای مرتب‌سازی.
SELECT name, brand, price
FROM products
WHERE price BETWEEN 100000 AND 600000
ORDER BY price ASC;

-- name: q04-distinct-brands
-- title: برندهای متمایز
-- description: استفاده از DISTINCT برای حذف برندهای تکراری.
SELECT DISTINCT brand
FROM products
WHERE brand IS NOT NULL AND brand <> ''
ORDER BY brand ASC;

-- name: q05-category-stats
-- title: آمار هر دسته‌بندی
-- description: GROUP BY همراه با COUNT، AVG، MIN، MAX و HAVING.
SELECT c.name AS category,
       COUNT(p.id) AS product_count,
       ROUND(AVG(p.price), 0) AS avg_price,
       MIN(p.price) AS min_price,
       MAX(p.price) AS max_price
FROM categories c
JOIN products p ON p.category_id = c.id
GROUP BY c.id
HAVING COUNT(p.id) >= 1
ORDER BY product_count DESC, category ASC;

-- name: q06-products-with-category
-- title: محصولات همراه با دسته‌بندی
-- description: JOIN بین products و categories و مرتب‌سازی دو ستونی.
SELECT p.id, p.name, c.name AS category, p.price, p.stock
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.is_active = 1
ORDER BY c.name ASC, p.price DESC;

-- name: q07-categories-left-join
-- title: همه دسته‌ها حتی بدون محصول
-- description: LEFT JOIN برای نمایش دسته‌های بدون محصول با تعداد صفر.
SELECT c.id,
       c.name AS category,
       COUNT(p.id) AS product_count
FROM categories c
LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
GROUP BY c.id
ORDER BY product_count DESC, c.id ASC;

-- name: q08-paid-revenue
-- title: مجموع درآمد پرداخت‌شده
-- description: COUNT و SUM روی سفارش‌های با وضعیت پرداخت paid.
SELECT COUNT(*) AS paid_orders,
       SUM(final_amount) AS revenue,
       ROUND(AVG(final_amount), 0) AS avg_order_amount
FROM orders
WHERE payment_status = 'paid';

-- name: q09-customer-orders
-- title: سفارش‌ها و مجموع خرید هر مشتری
-- description: LEFT JOIN کاربران و سفارش‌ها با COUNT و SUM؛ مشتری بدون سفارش هم نمایش داده می‌شود.
SELECT u.id,
       u.first_name || ' ' || u.last_name AS customer,
       u.email,
       COUNT(o.id) AS order_count,
       COALESCE(SUM(o.final_amount), 0) AS total_amount
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.role = 'customer'
GROUP BY u.id
ORDER BY total_amount DESC, customer ASC;

-- name: q10-top-products
-- title: پرفروش‌ترین محصولات
-- description: JOIN سه‌جدولی و GROUP BY با SUM برای محاسبه تعداد فروش و مبلغ.
SELECT p.id,
       p.name,
       SUM(oi.quantity) AS sold_quantity,
       SUM(oi.subtotal) AS sales_amount
FROM order_items oi
JOIN products p ON p.id = oi.product_id
JOIN orders o ON o.id = oi.order_id
WHERE o.payment_status = 'paid'
GROUP BY p.id
ORDER BY sold_quantity DESC, sales_amount DESC
LIMIT 5;

-- name: q11-contacts-union
-- title: فهرست تماس مشتریان و مدیران
-- description: UNION بین دو SELECT برای ساخت یک فهرست تماس یکتا.
SELECT email AS contact, 'customer' AS role
FROM users
WHERE role = 'customer'
UNION
SELECT email AS contact, 'admin' AS role
FROM users
WHERE role = 'admin'
ORDER BY role ASC, contact ASC;

-- name: q12-low-stock
-- title: محصولات کم‌موجود و ناموجود
-- description: استفاده از ویو v_product_stock و WHERE روی ستون محاسبه‌شده available.
SELECT id, name, category_name, stock, reserved, available
FROM v_product_stock
WHERE available <= 5
ORDER BY available ASC, name ASC;

-- name: q13-pending-orders
-- title: سفارش‌های در انتظار پرداخت
-- description: WHERE روی وضعیت سفارش و ORDER BY تاریخ نزولی.
SELECT order_number,
       recipient_name,
       phone,
       final_amount,
       created_at
FROM orders
WHERE status = 'pending_payment'
ORDER BY created_at DESC, id DESC;

-- name: q14-daily-revenue
-- title: درآمد روزانه
-- description: GROUP BY روی date(created_at) همراه با COUNT و SUM.
SELECT date(created_at) AS day,
       COUNT(*) AS order_count,
       SUM(final_amount) AS revenue
FROM orders
WHERE payment_status = 'paid'
GROUP BY date(created_at)
ORDER BY day DESC;

-- name: q15-customers-without-orders
-- title: مشتریان بدون سفارش
-- description: LEFT JOIN و IS NULL برای یافتن ردیف‌های بدون تطابق.
SELECT u.id,
       u.first_name || ' ' || u.last_name AS customer,
       u.email,
       u.created_at
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.role = 'customer' AND o.id IS NULL
ORDER BY u.created_at DESC;

-- name: q16-order-status-breakdown
-- title: توزیع وضعیت سفارش‌ها
-- description: GROUP BY و HAVING برای شمارش سفارش‌ها در هر وضعیت.
SELECT status,
       COUNT(*) AS order_count,
       SUM(final_amount) AS total_amount
FROM orders
GROUP BY status
HAVING COUNT(*) >= 1
ORDER BY order_count DESC;

-- name: q17-payment-list
-- title: تراکنش‌های نهایی‌شده
-- description: JOIN پرداخت و سفارش و فیلتر با IN؛ نمایش شناسه تراکنش و کد پیگیری.
SELECT p.id,
       p.authority,
       o.order_number,
       p.amount,
       p.status,
       COALESCE(p.reference_id, '—') AS reference_id,
       p.created_at
FROM payments p
JOIN orders o ON o.id = p.order_id
WHERE p.status IN ('paid', 'failed', 'cancelled')
ORDER BY p.id DESC;

-- name: q18-active-carts
-- title: سبدهای خرید غیرخالی
-- description: LEFT JOIN سه‌جدولی، GROUP BY و HAVING برای یافتن سبدهای دارای کالا.
SELECT c.id AS cart_id,
       COALESCE(u.email, c.session_id) AS owner,
       COUNT(ci.id) AS item_rows,
       COALESCE(SUM(ci.quantity), 0) AS total_quantity
FROM carts c
LEFT JOIN cart_items ci ON ci.cart_id = c.id
LEFT JOIN users u ON u.id = c.user_id
GROUP BY c.id
HAVING COUNT(ci.id) > 0
ORDER BY total_quantity DESC;

-- name: q19-order-items-detail
-- title: جزئیات اقلام سفارش‌ها
-- description: JOIN سفارش و اقلام آن؛ قیمت و نام تاریخی حفظ‌شده در order_items.
SELECT o.order_number,
       oi.product_name,
       oi.unit_price,
       oi.quantity,
       oi.subtotal
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
ORDER BY o.id DESC, oi.id ASC
LIMIT 20;

-- name: q20-paid-vs-cancelled
-- title: مقایسه سفارش‌های پرداخت‌شده و لغوشده
-- description: UNION ALL بین دو گروه سفارش برای گزارش مقایسه‌ای.
SELECT order_number, 'پرداخت‌شده' AS state, final_amount
FROM orders
WHERE payment_status = 'paid'
UNION ALL
SELECT order_number, 'لغوشده' AS state, final_amount
FROM orders
WHERE status = 'cancelled'
ORDER BY final_amount DESC;

-- name: q21-above-average-price
-- title: محصولات گران‌تر از میانگین
-- description: زیرپرس‌وجوی اسکالر (Subquery) برای مقایسه قیمت با میانگین کل.
SELECT name, brand, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;

-- name: q22-orders-with-history
-- title: سفارش‌های دارای تاریخچه وضعیت
-- description: EXISTS برای یافتن سفارش‌هایی که حداقل یک رکورد تاریخچه دارند.
SELECT o.order_number, o.status, o.final_amount
FROM orders o
WHERE EXISTS (
    SELECT 1 FROM order_status_history h WHERE h.order_id = o.id
)
ORDER BY o.id DESC;

-- name: q23-product-options
-- title: گزینه‌های سفارشی‌سازی محصولات
-- description: JOIN چندجدولی بین محصول، گروه گزینه و مقدارها؛ GROUP_CONCAT و MIN/MAX برای خلاصه اختلاف قیمت.
SELECT p.name AS product,
       po.name AS option_group,
       po.kind,
       COUNT(pov.id) AS value_count,
       GROUP_CONCAT(pov.label, '، ') AS values_list,
       MIN(pov.price_delta) AS min_delta,
       MAX(pov.price_delta) AS max_delta
FROM products p
JOIN product_options po ON po.product_id = p.id
JOIN product_option_values pov ON pov.option_id = po.id
WHERE pov.is_active = 1
GROUP BY po.id
ORDER BY p.name, po.sort_order;

-- name: q24-order-option-snapshot
-- title: Snapshot گزینه‌ها در سفارش‌ها
-- description: JOIN سه‌جدولی برای نمایش گزینه‌های ثبت‌شده در اقلام سفارش و اختلاف قیمت تاریخی.
SELECT o.order_number,
       oi.product_name,
       oio.option_name,
       oio.value_label,
       oio.price_delta,
       oio.value_hex
FROM order_item_options oio
JOIN order_items oi ON oi.id = oio.order_item_id
JOIN orders o ON o.id = oi.order_id
ORDER BY o.id DESC, oi.id ASC, oio.sort_order ASC;
