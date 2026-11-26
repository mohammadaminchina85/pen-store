# راهنمای SQL — PEN STORE

**فایل کوئری‌ها:** [`database/queries.sql`](../database/queries.sql)  
**خروجی اجراشده:** [`docs/SQL-Query-Results.md`](SQL-Query-Results.md)  
**اجرا:** `npm run db:queries`  
**ذخیره خروجی Markdown:** `npm run db:queries -- --markdown`

این فایل را نوشتم تا هنگام تحویل، هم کوئری‌ها و هم مفاهیم پشتشان یک‌جا باشد. ترتیب کوئری‌ها از ساده به سخت است.

---

## ۱. نحوه اجرا

```bash
# روی پایگاه داده پیش‌فرض data/pen-store.db
npm run db:queries

# ذخیره نتیجه در docs/SQL-Query-Results.md
npm run db:queries -- --markdown
```

اسکریپت `scripts/run-queries.js` هر کوئری را با `better-sqlite3` اجرا می‌کند، ستون‌ها و ردیف‌ها را جدول‌بندی می‌کند و آخرش تعداد موفق و ناموفق را می‌گوید.

نتیجه فعلی: ۲۴ کوئری، ۲۴ موفق و صفر ناموفق.

---

## ۲. ساختار فایل کوئری‌ها

هر کوئری با چند خط فراداده شروع می‌شود:

```sql
-- name: q05-category-stats
-- title: آمار هر دسته‌بندی
-- description: GROUP BY همراه با COUNT، AVG، MIN، MAX و HAVING.
SELECT ...
```

`run-queries.js` همین فراداده‌ها را می‌خواند و در خروجی چاپ می‌کند. اگر کوئری جدید اضافه کردید، همین سه خط را بالای آن بگذارید.

---

## ۳. فهرست ۲۴ کوئری

| # | نام | موضوع | مفاهیم |
|---|---|---|---|
| ۱ | `q01-active-products` | محصولات فعال به ترتیب قیمت | `SELECT`, `WHERE`, `ORDER BY` |
| ۲ | `q02-product-search` | جستجوی نام/برند | `LIKE`, `OR`, `ORDER BY` |
| ۳ | `q03-price-range` | بازه قیمتی | `BETWEEN`, `ORDER BY` |
| ۴ | `q04-distinct-brands` | برندهای متمایز | `DISTINCT`, `IS NOT NULL` |
| ۵ | `q05-category-stats` | آمار دسته‌ها | `GROUP BY`, `COUNT`, `AVG`, `MIN`, `MAX`, `HAVING` |
| ۶ | `q06-products-with-category` | محصول + دسته | `JOIN`, ترتیب دوستونی |
| ۷ | `q07-categories-left-join` | دسته‌های بدون محصول | `LEFT JOIN`, `COUNT` |
| ۸ | `q08-paid-revenue` | درآمد پرداخت‌شده | `COUNT`, `SUM`, `AVG`, `WHERE` |
| ۹ | `q09-customer-orders` | سفارش هر مشتری | `LEFT JOIN`, `COUNT`, `SUM`, `COALESCE` |
| ۱۰ | `q10-top-products` | پرفروش‌ترین‌ها | `JOIN` سه‌جدولی, `GROUP BY`, `SUM`, `LIMIT` |
| ۱۱ | `q11-contacts-union` | تماس مشتری/مدیر | `UNION` |
| ۱۲ | `q12-low-stock` | کم‌موجودها | ویو, `WHERE` روی ستون محاسبه‌شده |
| ۱۳ | `q13-pending-orders` | سفارش‌های منتظر پرداخت | `WHERE`, `ORDER BY` |
| ۱۴ | `q14-daily-revenue` | درآمد روزانه | `GROUP BY date()`, `COUNT`, `SUM` |
| ۱۵ | `q15-customers-without-orders` | مشتریان بدون سفارش | `LEFT JOIN`, `IS NULL` |
| ۱۶ | `q16-order-status-breakdown` | توزیع وضعیت | `GROUP BY`, `HAVING`, `SUM` |
| ۱۷ | `q17-payment-list` | تراکنش‌های نهایی | `JOIN`, `IN`, `COALESCE` |
| ۱۸ | `q18-active-carts` | سبدهای غیرخالی | `LEFT JOIN`, `GROUP BY`, `HAVING` |
| ۱۹ | `q19-order-items-detail` | اقلام سفارش | `JOIN`, Snapshot تاریخی |
| ۲۰ | `q20-paid-vs-cancelled` | مقایسه پرداخت/لغو | `UNION ALL` |
| ۲۱ | `q21-above-average-price` | گران‌تر از میانگین | زیرپرس‌وجوی اسکالر |
| ۲۲ | `q22-orders-with-history` | سفارش‌های دارای تاریخچه | `EXISTS` |
| ۲۳ | `q23-product-options` | گزینه‌های سفارشی‌سازی محصولات | `JOIN` سه‌جدولی, `GROUP BY`, `COUNT`, `GROUP_CONCAT`, `MIN`, `MAX` |
| ۲۴ | `q24-order-option-snapshot` | Snapshot گزینه‌ها در سفارش | `JOIN` سه‌جدولی, Snapshot تاریخی |

---

## ۴. هر مفهوم در کدام کوئری است؟

| مفهوم | کوئری‌ها |
|---|---|
| `SELECT` و ستون‌های محاسبه‌شده | ۱، ۸، ۱۲، ۱۴ |
| `WHERE` | ۱، ۲، ۳، ۸، ۱۲، ۱۳، ۱۵، ۱۷ |
| `ORDER BY` | ۱، ۲، ۳، ۶، ۱۰، ۱۳، ۱۴، ۲۱، ۲۲، ۲۳، ۲۴ |
| `GROUP BY` | ۵، ۷، ۹، ۱۰، ۱۴، ۱۶، ۱۸، ۲۳ |
| `JOIN` | ۵، ۶، ۸، ۱۰، ۱۷، ۱۹، ۲۳، ۲۴ |
| `LEFT JOIN` | ۷، ۹، ۱۵، ۱۸ |
| `SUM` / `COUNT` / `AVG` / `MIN` / `MAX` | ۵، ۷، ۸، ۹، ۱۰، ۱۴، ۱۶، ۱۸، ۲۳ |
| `UNION` / `UNION ALL` | ۱۱، ۲۰ |
| `LIKE` | ۲ |
| `BETWEEN` | ۳ |
| `DISTINCT` | ۴ |
| `HAVING` | ۵، ۱۶، ۱۸ |
| زیرکوئری | ۲۱، ۲۲ |
| `EXISTS` | ۲۲ |
| `COALESCE` / `IS NULL` | ۹، ۱۵، ۱۷ |
| `GROUP_CONCAT` | ۲۳ |

---

## ۵. نمونه کوئری‌ها

### ۵.۱ محصولات فعال و موجودی قابل فروش
```sql
SELECT id, name, brand, price, stock, reserved,
       (stock - reserved) AS available
FROM products
WHERE is_active = 1
ORDER BY price DESC;
```

### ۵.۲ آمار دسته‌بندی
```sql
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
```

### ۵.۳ پرفروش‌ترین محصولات
```sql
SELECT p.id, p.name,
       SUM(oi.quantity) AS sold_quantity,
       SUM(oi.subtotal) AS sales_amount
FROM order_items oi
JOIN products p ON p.id = oi.product_id
JOIN orders o ON o.id = oi.order_id
WHERE o.payment_status = 'paid'
GROUP BY p.id
ORDER BY sold_quantity DESC, sales_amount DESC
LIMIT 5;
```

### ۵.۴ مشتریان بدون سفارش
```sql
SELECT u.id,
       u.first_name || ' ' || u.last_name AS customer,
       u.email,
       u.created_at
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.role = 'customer' AND o.id IS NULL
ORDER BY u.created_at DESC;
```

### ۵.۵ محصولات گران‌تر از میانگین
```sql
SELECT name, brand, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC;
```

### ۵.۶ گزینه‌های سفارشی‌سازی محصولات
```sql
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
```

### ۵.۷ Snapshot گزینه‌ها در سفارش
```sql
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
```

---

## ۶. Prepared Statement در برنامه

در بک‌اند هیچ ورودی کاربر با الحاق رشته وارد SQL نمی‌شود. نمونه:

```js
const rows = db
  .prepare(
    `SELECT id, name, price
     FROM products
     WHERE is_active = 1 AND name LIKE ?
     ORDER BY price ASC`
  )
  .all(`%${term}%`);
```

حتی جستجوی `LIKE` هم پارامتری است. تست شماره ۴۶ نشان می‌دهد ورودی `' OR '1'='1` نتیجه‌ای برنمی‌گرداند.

---

## ۷. اجرای کوئری‌های دلخواه

### با اسکریپت پروژه
```bash
node -e "const db=require('better-sqlite3')('data/pen-store.db'); console.table(db.prepare('SELECT * FROM products LIMIT 5').all())"
```

### با DB Browser for SQLite
1. فایل `data/pen-store.db` را باز کنید.
2. تب `Execute SQL`.
3. کوئری را اجرا کنید.

### با sqlite3 CLI
```bash
sqlite3 data/pen-store.db
sqlite> .headers on
sqlite> .mode column
sqlite> SELECT * FROM v_product_stock LIMIT 10;
```

---

## ۸. چند نکته SQLite

- `INTEGER PRIMARY KEY AUTOINCREMENT` همان شناسه افزایشی است.
- تاریخ‌ها به‌صورت `TEXT` با `datetime('now')` ذخیره می‌شوند.
- `PRAGMA foreign_keys = ON` باید در هر اتصال فعال شود؛ در `src/database/db.js` انجام شده است.
- `ROUND(AVG(...), 0)` قیمت میانگین را بدون اعشار نشان می‌دهد.
- `COALESCE` مقدار `NULL` را به صفر یا متن جایگزین تبدیل می‌کند.
- `date(created_at)` برای گروه‌بندی روزانه استفاده می‌شود.

## ۹. اگر استاد کوئری بیشتری خواست

1. محصولاتی که هیچ‌وقت فروخته نشده‌اند را با `LEFT JOIN` و `IS NULL` پیدا کنید.
2. میانگین مبلغ سفارش هر استان را با `GROUP BY province` حساب کنید.
3. مشتریانی که بیش از یک سفارش پرداخت‌شده دارند را با `HAVING COUNT(*) > 1` پیدا کنید.
4. نسبت سفارش‌های لغوشده به کل سفارش‌ها را با زیرکوئری حساب کنید.
5. پرفروش‌ترین برند را بر اساس `SUM(oi.subtotal)` پیدا کنید.
