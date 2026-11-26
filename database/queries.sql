-- ============================================================
-- PEN STORE — ۲۴ کوئری نمونه (SQLite)
-- هر کوئری با خط «name:» شروع می‌شود و scripts/run-queries.js
-- آن را اجرا و مستند می‌کند.
-- اجرا: npm run db:queries
-- خروجی مارک‌داون: npm run db:queries -- --markdown
-- ============================================================

-- name: q01-active-products
-- title: محصولات فعال به ترتیب قیمت
-- description: محصولات قابل فروش را با موجودی قابل سفارش نشان می‌دهد؛ ساده‌ترین حالت SELECT و WHERE و ORDER BY.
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
-- description: دنبال بخشی از نام یا برند می‌گردد؛ همان کاری که جستجوی فروشگاه انجام می‌دهد.
SELECT id, name, brand, price
FROM products
WHERE name LIKE '%پارکر%' OR brand LIKE '%پارکر%'
ORDER BY price ASC;

-- name: q03-price-range
-- title: محصولات در بازه قیمتی
-- description: فیلتر بازه قیمت با BETWEEN؛ نتیجه از ارزان به گران مرتب می‌شود.
SELECT name, brand, price
FROM products
WHERE price BETWEEN 100000 AND 600000
ORDER BY price ASC;

-- name: q04-distinct-brands
-- title: برندهای متمایز
-- description: برندهای تکراری را با DISTINCT حذف می‌کند تا فهرست تمیزی از برندها بماند.
SELECT DISTINCT brand
FROM products
WHERE brand IS NOT NULL AND brand <> ''
ORDER BY brand ASC;

-- name: q05-category-stats
-- title: آمار هر دسته‌بندی
-- description: تعداد، میانگین، کمترین و بیشترین قیمت هر دسته را با GROUP BY و HAVING حساب می‌کند.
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
-- description: نام دسته را با JOIN به محصولات می‌چسباند و اول بر اساس دسته، بعد قیمت مرتب می‌کند.
SELECT p.id, p.name, c.name AS category, p.price, p.stock
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.is_active = 1
ORDER BY c.name ASC, p.price DESC;

-- name: q07-categories-left-join
-- title: همه دسته‌ها حتی بدون محصول
-- description: LEFT JOIN باعث می‌شود دسته‌های خالی هم با تعداد صفر در گزارش بیایند.
SELECT c.id,
       c.name AS category,
       COUNT(p.id) AS product_count
FROM categories c
LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
GROUP BY c.id
ORDER BY product_count DESC, c.id ASC;

-- name: q08-paid-revenue
-- title: مجموع درآمد پرداخت‌شده
-- description: فقط سفارش‌های paid را جمع می‌زند و تعداد، مجموع و میانگین مبلغ را می‌دهد.
SELECT COUNT(*) AS paid_orders,
       SUM(final_amount) AS revenue,
       ROUND(AVG(final_amount), 0) AS avg_order_amount
FROM orders
WHERE payment_status = 'paid';

-- name: q09-customer-orders
-- title: سفارش‌ها و مجموع خرید هر مشتری
-- description: با LEFT JOIN مشتری بدون سفارش هم در نتیجه می‌ماند؛ COALESCE هم جمع خالی را صفر می‌کند.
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
-- description: اقلام سفارش را به محصول و سفارش وصل می‌کند و فقط فروش پرداخت‌شده را می‌شمارد.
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
-- description: دو SELECT را با UNION یکی می‌کند تا فهرست تماس یکتا بسازد.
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
-- description: از ویو v_product_stock می‌خواند و محصولاتی را می‌آورد که موجودی قابل فروششان پنج یا کمتر است.
SELECT id, name, category_name, stock, reserved, available
FROM v_product_stock
WHERE available <= 5
ORDER BY available ASC, name ASC;

-- name: q13-pending-orders
-- title: سفارش‌های در انتظار پرداخت
-- description: سفارش‌های pending_payment را از جدید به قدیم نشان می‌دهد؛ برای پیگیری سفارش‌های رها شده.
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
-- description: تاریخ را با date() به روز تبدیل می‌کند و درآمد هر روز را جدا جمع می‌زند.
SELECT date(created_at) AS day,
       COUNT(*) AS order_count,
       SUM(final_amount) AS revenue
FROM orders
WHERE payment_status = 'paid'
GROUP BY date(created_at)
ORDER BY day DESC;

-- name: q15-customers-without-orders
-- title: مشتریان بدون سفارش
-- description: LEFT JOIN و IS NULL دقیقاً همان ردیف‌هایی را پیدا می‌کند که در orders تطابقی ندارند.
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
-- description: تعداد و مبلغ سفارش‌ها را به تفکیک وضعیت گروه می‌کند.
SELECT status,
       COUNT(*) AS order_count,
       SUM(final_amount) AS total_amount
FROM orders
GROUP BY status
HAVING COUNT(*) >= 1
ORDER BY order_count DESC;

-- name: q17-payment-list
-- title: تراکنش‌های نهایی‌شده
-- description: پرداخت‌های paid و failed و cancelled را با سفارششان نشان می‌دهد؛ reference_id خالی با «—» جایگزین می‌شود.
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
-- description: تعداد ردیف و مجموع تعداد اقلام هر سبد را حساب می‌کند و سبدهای خالی را با HAVING کنار می‌گذارد.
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
-- description: نام و قیمت هر قلم را از خود order_items می‌خواند، نه از محصول فعلی؛ همان Snapshot تاریخی.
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
-- description: دو گروه را با UNION ALL کنار هم می‌گذارد تا مقایسه مبلغشان راحت باشد.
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
-- description: قیمت هر محصول را با میانگین کل محصولات مقایسه می‌کند؛ یک زیرکوئری اسکالر ساده.
SELECT name, brand, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;

-- name: q22-orders-with-history
-- title: سفارش‌های دارای تاریخچه وضعیت
-- description: با EXISTS فقط سفارش‌هایی می‌آید که حداقل یک رکورد در order_status_history دارند.
SELECT o.order_number, o.status, o.final_amount
FROM orders o
WHERE EXISTS (
    SELECT 1 FROM order_status_history h WHERE h.order_id = o.id
)
ORDER BY o.id DESC;

-- name: q23-product-options
-- title: گزینه‌های سفارشی‌سازی محصولات
-- description: گروه‌های رنگ هر محصول را با مقدارهایشان جمع می‌کند و بازه اختلاف قیمت را نشان می‌دهد.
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
-- description: گزینه‌هایی را که موقع خرید ثبت شده‌اند نشان می‌دهد؛ حتی اگر محصول بعداً عوض شده باشد.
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
