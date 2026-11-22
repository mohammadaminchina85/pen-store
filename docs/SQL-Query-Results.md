# خروجی اجرای پرس‌وجوهای SQL

این فایل به‌صورت خودکار با اجرای `npm run db:queries -- --markdown` تولید می‌شود.

- پایگاه داده: `D:\pen\data\pen-store.db`
- تعداد پرس‌وجو: 24
- زمان تولید: ۱۴۰۵ آذر ۱, یکشنبه ساعت ۱۵:۴۴

> خروجی زیر روی داده‌های نمونه پروژه اجرا شده است؛ اعداد ممکن است پس از ثبت سفارش جدید تغییر کنند.

## 1. محصولات فعال به ترتیب قیمت

SELECT، WHERE و ORDER BY — فهرست محصولات قابل فروش همراه با موجودی قابل سفارش.

| id | name | brand | price | stock | reserved | available |
| --- | --- | --- | --- | --- | --- | --- |
| 7 | ست لوکس وَنچر ژاپن | وَنچر | 12500000 | 2 | 0 | 2 |
| 6 | ست هدیه واترمن کنکورد | واترمن | 8900000 | 4 | 0 | 4 |
| 5 | خودکار واترمن پریفِیس مشکی-طلایی | واترمن | 4850000 | 6 | 0 | 6 |
| 12 | قلم وینتیج واترمن | واترمن | 3600000 | 3 | 0 | 3 |
| 3 | ست سه‌گانه لامی سافاری، ویستا و آل‌استار | لامی | 2450000 | 12 | 0 | 12 |
| 15 | ست خودکار رنگی لامی | لامی | 2200000 | 9 | 0 | 9 |
| 11 | قلم پارکر با کارتریج | پارکر | 2150000 | 11 | 0 | 11 |
| 14 | مجموعه قلم‌های رنگی | مجموعه پن استور | 1850000 | 8 | 0 | 8 |
| 4 | خودکار پایلوت اربن مشکی | پایلوت | 1690000 | 18 | 0 | 18 |
| 8 | ست دو نفره پارکر جوتِر | پارکر | 1450000 | 20 | 0 | 20 |
| 10 | قلم جوهر جینهاو ۱۵۹ | جینهاو | 1280000 | 17 | 0 | 17 |
| 9 | ست دو نفره پارکر و شیفر | پارکر / شیفر | 1250000 | 15 | 0 | 15 |
| 13 | قلم جینهاو ۵۰۰ آبی | جینهاو | 980000 | 21 | 0 | 21 |
| 1 | خودکار پارکر جوتِر استیل | پارکر | 685000 | 32 | 0 | 32 |
| 2 | خودکار پارکر وکتور مشکی | پارکر | 520000 | 41 | 0 | 41 |
| 16 | خودکار رنگی روزمره | پن استور | 320000 | 44 | 0 | 44 |
| 18 | ست خودکار تبلیغاتی دو عددی | پن استور | 185000 | 100 | 0 | 100 |
| 17 | خودکار بنفش تبلیغاتی | پن استور | 145000 | 57 | 0 | 57 |
| 20 | خودکار تبلیغاتی مید کنت | مید کنت | 120000 | 80 | 0 | 80 |
| 19 | خودکار تبلیغاتی تسکو | تسکو | 95000 | 120 | 0 | 120 |

_20 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT id,
       name,
       brand,
       price,
       stock,
       reserved,
       (stock - reserved) AS available
FROM products
WHERE is_active = 1
ORDER BY price DESC
```

</details>

## 2. جستجوی محصول با LIKE

جستجوی بخشی از نام یا برند با LIKE و مرتب‌سازی نتیجه.

| id | name | brand | price |
| --- | --- | --- | --- |
| 2 | خودکار پارکر وکتور مشکی | پارکر | 520000 |
| 1 | خودکار پارکر جوتِر استیل | پارکر | 685000 |
| 9 | ست دو نفره پارکر و شیفر | پارکر / شیفر | 1250000 |
| 8 | ست دو نفره پارکر جوتِر | پارکر | 1450000 |
| 11 | قلم پارکر با کارتریج | پارکر | 2150000 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT id, name, brand, price
FROM products
WHERE name LIKE '%پارکر%' OR brand LIKE '%پارکر%'
ORDER BY price ASC
```

</details>

## 3. محصولات در بازه قیمتی

استفاده از BETWEEN برای محدود کردن قیمت و ORDER BY برای مرتب‌سازی.

| name | brand | price |
| --- | --- | --- |
| خودکار تبلیغاتی مید کنت | مید کنت | 120000 |
| خودکار بنفش تبلیغاتی | پن استور | 145000 |
| ست خودکار تبلیغاتی دو عددی | پن استور | 185000 |
| خودکار رنگی روزمره | پن استور | 320000 |
| خودکار پارکر وکتور مشکی | پارکر | 520000 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT name, brand, price
FROM products
WHERE price BETWEEN 100000 AND 600000
ORDER BY price ASC
```

</details>

## 4. برندهای متمایز

استفاده از DISTINCT برای حذف برندهای تکراری.

| brand |
| --- |
| تسکو |
| جینهاو |
| لامی |
| مجموعه پن استور |
| مید کنت |
| واترمن |
| وَنچر |
| پارکر |
| پارکر / شیفر |
| پایلوت |
| پن استور |

_11 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT DISTINCT brand
FROM products
WHERE brand IS NOT NULL AND brand <> ''
ORDER BY brand ASC
```

</details>

## 5. آمار هر دسته‌بندی

GROUP BY همراه با COUNT، AVG، MIN، MAX و HAVING.

| category | product_count | avg_price | min_price | max_price |
| --- | --- | --- | --- | --- |
| خودکار روزمره | 6 | 1340833 | 520000 | 2450000 |
| خودکار رنگی و فانتزی | 4 | 1128750 | 145000 | 2200000 |
| خودکار کلاسیک و قلم | 4 | 2002500 | 980000 | 3600000 |
| خودکار تبلیغاتی | 3 | 133333 | 95000 | 185000 |
| خودکار لوکس و هدیه | 3 | 8750000 | 4850000 | 12500000 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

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
ORDER BY product_count DESC, category ASC
```

</details>

## 6. محصولات همراه با دسته‌بندی

JOIN بین products و categories و مرتب‌سازی دو ستونی.

| id | name | category | price | stock |
| --- | --- | --- | --- | --- |
| 18 | ست خودکار تبلیغاتی دو عددی | خودکار تبلیغاتی | 185000 | 100 |
| 20 | خودکار تبلیغاتی مید کنت | خودکار تبلیغاتی | 120000 | 80 |
| 19 | خودکار تبلیغاتی تسکو | خودکار تبلیغاتی | 95000 | 120 |
| 15 | ست خودکار رنگی لامی | خودکار رنگی و فانتزی | 2200000 | 9 |
| 14 | مجموعه قلم‌های رنگی | خودکار رنگی و فانتزی | 1850000 | 8 |
| 16 | خودکار رنگی روزمره | خودکار رنگی و فانتزی | 320000 | 44 |
| 17 | خودکار بنفش تبلیغاتی | خودکار رنگی و فانتزی | 145000 | 57 |
| 3 | ست سه‌گانه لامی سافاری، ویستا و آل‌استار | خودکار روزمره | 2450000 | 12 |
| 4 | خودکار پایلوت اربن مشکی | خودکار روزمره | 1690000 | 18 |
| 8 | ست دو نفره پارکر جوتِر | خودکار روزمره | 1450000 | 20 |
| 9 | ست دو نفره پارکر و شیفر | خودکار روزمره | 1250000 | 15 |
| 1 | خودکار پارکر جوتِر استیل | خودکار روزمره | 685000 | 32 |
| 2 | خودکار پارکر وکتور مشکی | خودکار روزمره | 520000 | 41 |
| 7 | ست لوکس وَنچر ژاپن | خودکار لوکس و هدیه | 12500000 | 2 |
| 6 | ست هدیه واترمن کنکورد | خودکار لوکس و هدیه | 8900000 | 4 |
| 5 | خودکار واترمن پریفِیس مشکی-طلایی | خودکار لوکس و هدیه | 4850000 | 6 |
| 12 | قلم وینتیج واترمن | خودکار کلاسیک و قلم | 3600000 | 3 |
| 11 | قلم پارکر با کارتریج | خودکار کلاسیک و قلم | 2150000 | 11 |
| 10 | قلم جوهر جینهاو ۱۵۹ | خودکار کلاسیک و قلم | 1280000 | 17 |
| 13 | قلم جینهاو ۵۰۰ آبی | خودکار کلاسیک و قلم | 980000 | 21 |

_20 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT p.id, p.name, c.name AS category, p.price, p.stock
FROM products p
JOIN categories c ON c.id = p.category_id
WHERE p.is_active = 1
ORDER BY c.name ASC, p.price DESC
```

</details>

## 7. همه دسته‌ها حتی بدون محصول

LEFT JOIN برای نمایش دسته‌های بدون محصول با تعداد صفر.

| id | category | product_count |
| --- | --- | --- |
| 1 | خودکار روزمره | 6 |
| 3 | خودکار کلاسیک و قلم | 4 |
| 4 | خودکار رنگی و فانتزی | 4 |
| 2 | خودکار لوکس و هدیه | 3 |
| 5 | خودکار تبلیغاتی | 3 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT c.id,
       c.name AS category,
       COUNT(p.id) AS product_count
FROM categories c
LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
GROUP BY c.id
ORDER BY product_count DESC, c.id ASC
```

</details>

## 8. مجموع درآمد پرداخت‌شده

COUNT و SUM روی سفارش‌های با وضعیت پرداخت paid.

| paid_orders | revenue | avg_order_amount |
| --- | --- | --- |
| 3 | 9454000 | 3151333 |

_1 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT COUNT(*) AS paid_orders,
       SUM(final_amount) AS revenue,
       ROUND(AVG(final_amount), 0) AS avg_order_amount
FROM orders
WHERE payment_status = 'paid'
```

</details>

## 9. سفارش‌ها و مجموع خرید هر مشتری

LEFT JOIN کاربران و سفارش‌ها با COUNT و SUM؛ مشتری بدون سفارش هم نمایش داده می‌شود.

| id | customer | email | order_count | total_amount |
| --- | --- | --- | --- | --- |
| 2 | سارا محمدی | demo@penstore.ir | 3 | 9454000 |

_1 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT u.id,
       u.first_name || ' ' || u.last_name AS customer,
       u.email,
       COUNT(o.id) AS order_count,
       COALESCE(SUM(o.final_amount), 0) AS total_amount
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.role = 'customer'
GROUP BY u.id
ORDER BY total_amount DESC, customer ASC
```

</details>

## 10. پرفروش‌ترین محصولات

JOIN سه‌جدولی و GROUP BY با SUM برای محاسبه تعداد فروش و مبلغ.

| id | name | sold_quantity | sales_amount |
| --- | --- | --- | --- |
| 17 | خودکار بنفش تبلیغاتی | 3 | 435000 |
| 16 | خودکار رنگی روزمره | 2 | 640000 |
| 5 | خودکار واترمن پریفِیس مشکی-طلایی | 1 | 4850000 |
| 15 | ست خودکار رنگی لامی | 1 | 2200000 |
| 10 | قلم جوهر جینهاو ۱۵۹ | 1 | 1280000 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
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
LIMIT 5
```

</details>

## 11. فهرست تماس مشتریان و مدیران

UNION بین دو SELECT برای ساخت یک فهرست تماس یکتا.

| contact | role |
| --- | --- |
| admin@penstore.ir | admin |
| demo@penstore.ir | customer |

_2 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT email AS contact, 'customer' AS role
FROM users
WHERE role = 'customer'
UNION
SELECT email AS contact, 'admin' AS role
FROM users
WHERE role = 'admin'
ORDER BY role ASC, contact ASC
```

</details>

## 12. محصولات کم‌موجود و ناموجود

استفاده از ویو v_product_stock و WHERE روی ستون محاسبه‌شده available.

| id | name | category_name | stock | reserved | available |
| --- | --- | --- | --- | --- | --- |
| 7 | ست لوکس وَنچر ژاپن | خودکار لوکس و هدیه | 2 | 0 | 2 |
| 12 | قلم وینتیج واترمن | خودکار کلاسیک و قلم | 3 | 0 | 3 |
| 6 | ست هدیه واترمن کنکورد | خودکار لوکس و هدیه | 4 | 0 | 4 |

_3 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT id, name, category_name, stock, reserved, available
FROM v_product_stock
WHERE available <= 5
ORDER BY available ASC, name ASC
```

</details>

## 13. سفارش‌های در انتظار پرداخت

WHERE روی وضعیت سفارش و ORDER BY تاریخ نزولی.

_بدون ردیف_

_0 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT order_number,
       recipient_name,
       phone,
       final_amount,
       created_at
FROM orders
WHERE status = 'pending_payment'
ORDER BY created_at DESC, id DESC
```

</details>

## 14. درآمد روزانه

GROUP BY روی date(created_at) همراه با COUNT و SUM.

| day | order_count | revenue |
| --- | --- | --- |
| 2026-11-21 | 1 | 2635000 |
| 2026-11-19 | 1 | 4850000 |
| 2026-11-17 | 1 | 1969000 |

_3 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT date(created_at) AS day,
       COUNT(*) AS order_count,
       SUM(final_amount) AS revenue
FROM orders
WHERE payment_status = 'paid'
GROUP BY date(created_at)
ORDER BY day DESC
```

</details>

## 15. مشتریان بدون سفارش

LEFT JOIN و IS NULL برای یافتن ردیف‌های بدون تطابق.

_بدون ردیف_

_0 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT u.id,
       u.first_name || ' ' || u.last_name AS customer,
       u.email,
       u.created_at
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.role = 'customer' AND o.id IS NULL
ORDER BY u.created_at DESC
```

</details>

## 16. توزیع وضعیت سفارش‌ها

GROUP BY و HAVING برای شمارش سفارش‌ها در هر وضعیت.

| status | order_count | total_amount |
| --- | --- | --- |
| delivered | 1 | 1969000 |
| processing | 1 | 4850000 |
| shipped | 1 | 2635000 |

_3 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT status,
       COUNT(*) AS order_count,
       SUM(final_amount) AS total_amount
FROM orders
GROUP BY status
HAVING COUNT(*) >= 1
ORDER BY order_count DESC
```

</details>

## 17. تراکنش‌های نهایی‌شده

JOIN پرداخت و سفارش و فیلتر با IN؛ نمایش شناسه تراکنش و کد پیگیری.

| id | authority | order_number | amount | status | reference_id | created_at |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | SBX-DEMO-PEN-20261122-944928 | PEN-20261122-944928 | 2635000 | paid | REF-DEMO-944928 | 2026-11-21 12:14:04 |
| 2 | SBX-DEMO-PEN-20261122-887967 | PEN-20261122-887967 | 4850000 | paid | REF-DEMO-887967 | 2026-11-19 12:14:04 |
| 1 | SBX-DEMO-PEN-20261122-497989 | PEN-20261122-497989 | 1969000 | paid | REF-DEMO-497989 | 2026-11-17 12:14:04 |

_3 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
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
ORDER BY p.id DESC
```

</details>

## 18. سبدهای خرید غیرخالی

LEFT JOIN سه‌جدولی، GROUP BY و HAVING برای یافتن سبدهای دارای کالا.

_بدون ردیف_

_0 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT c.id AS cart_id,
       COALESCE(u.email, c.session_id) AS owner,
       COUNT(ci.id) AS item_rows,
       COALESCE(SUM(ci.quantity), 0) AS total_quantity
FROM carts c
LEFT JOIN cart_items ci ON ci.cart_id = c.id
LEFT JOIN users u ON u.id = c.user_id
GROUP BY c.id
HAVING COUNT(ci.id) > 0
ORDER BY total_quantity DESC
```

</details>

## 19. جزئیات اقلام سفارش‌ها

JOIN سفارش و اقلام آن؛ قیمت و نام تاریخی حفظ‌شده در order_items.

| order_number | product_name | unit_price | quantity | subtotal |
| --- | --- | --- | --- | --- |
| PEN-20261122-944928 | ست خودکار رنگی لامی | 2200000 | 1 | 2200000 |
| PEN-20261122-944928 | خودکار بنفش تبلیغاتی | 145000 | 3 | 435000 |
| PEN-20261122-887967 | خودکار واترمن پریفِیس مشکی-طلایی | 4850000 | 1 | 4850000 |
| PEN-20261122-497989 | قلم جوهر جینهاو ۱۵۹ | 1280000 | 1 | 1280000 |
| PEN-20261122-497989 | خودکار رنگی روزمره | 320000 | 2 | 640000 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT o.order_number,
       oi.product_name,
       oi.unit_price,
       oi.quantity,
       oi.subtotal
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
ORDER BY o.id DESC, oi.id ASC
LIMIT 20
```

</details>

## 20. مقایسه سفارش‌های پرداخت‌شده و لغوشده

UNION ALL بین دو گروه سفارش برای گزارش مقایسه‌ای.

| order_number | state | final_amount |
| --- | --- | --- |
| PEN-20261122-887967 | پرداخت‌شده | 4850000 |
| PEN-20261122-944928 | پرداخت‌شده | 2635000 |
| PEN-20261122-497989 | پرداخت‌شده | 1969000 |

_3 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT order_number, 'پرداخت‌شده' AS state, final_amount
FROM orders
WHERE payment_status = 'paid'
UNION ALL
SELECT order_number, 'لغوشده' AS state, final_amount
FROM orders
WHERE status = 'cancelled'
ORDER BY final_amount DESC
```

</details>

## 21. محصولات گران‌تر از میانگین

زیرپرس‌وجوی اسکالر (Subquery) برای مقایسه قیمت با میانگین کل.

| name | brand | price |
| --- | --- | --- |
| ست لوکس وَنچر ژاپن | وَنچر | 12500000 |
| ست هدیه واترمن کنکورد | واترمن | 8900000 |
| خودکار واترمن پریفِیس مشکی-طلایی | واترمن | 4850000 |
| قلم وینتیج واترمن | واترمن | 3600000 |
| ست سه‌گانه لامی سافاری، ویستا و آل‌استار | لامی | 2450000 |

_5 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT name, brand, price
FROM products
WHERE price > (SELECT AVG(price) FROM products)
ORDER BY price DESC
```

</details>

## 22. سفارش‌های دارای تاریخچه وضعیت

EXISTS برای یافتن سفارش‌هایی که حداقل یک رکورد تاریخچه دارند.

| order_number | status | final_amount |
| --- | --- | --- |
| PEN-20261122-944928 | shipped | 2635000 |
| PEN-20261122-887967 | processing | 4850000 |
| PEN-20261122-497989 | delivered | 1969000 |

_3 ردیف_

<details>
<summary>مشاهده SQL</summary>

```sql
SELECT o.order_number, o.status, o.final_amount
FROM orders o
WHERE EXISTS (
    SELECT 1 FROM order_status_history h WHERE h.order_id = o.id
)
ORDER BY o.id DESC
```

</details>

## 23. گزینه‌های سفارشی‌سازی محصولات

JOIN چندجدولی بین محصول، گروه گزینه و مقدارها؛ GROUP_CONCAT و MIN/MAX برای خلاصه اختلاف قیمت.

| product | option_group | kind | value_count | values_list | min_delta | max_delta |
| --- | --- | --- | --- | --- | --- | --- |
| خودکار بنفش تبلیغاتی | رنگ جوهر | ink_color | 3 | بنفش، آبی، مشکی | 0 | 0 |
| خودکار تبلیغاتی تسکو | رنگ بدنه | body_color | 3 | سفید-آبی، سفید-قرمز، مشکی | 0 | 5000 |
| خودکار تبلیغاتی تسکو | رنگ جوهر | ink_color | 2 | آبی، مشکی | 0 | 0 |
| خودکار تبلیغاتی مید کنت | رنگ بدنه | body_color | 3 | نقره‌ای، مشکی مات، سفید صدفی | 0 | 10000 |
| خودکار واترمن پریفِیس مشکی-طلایی | رنگ بدنه | body_color | 3 | مشکی-طلایی، مشکی-کروم، سرمه‌ای-طلایی | 0 | 120000 |
| خودکار واترمن پریفِیس مشکی-طلایی | رنگ جوهر | ink_color | 2 | مشکی، آبی | 0 | 0 |
| ست هدیه واترمن کنکورد | رنگ جوهر | ink_color | 2 | مشکی، آبی | 0 | 0 |
| قلم جوهر جینهاو ۱۵۹ | رنگ بدنه | body_color | 3 | مشکی، آبی نفتی، قرمز شرابی | 0 | 45000 |
| قلم جوهر جینهاو ۱۵۹ | رنگ جوهر | ink_color | 2 | آبی، مشکی | 0 | 0 |
| قلم جینهاو ۵۰۰ آبی | رنگ جوهر | ink_color | 3 | آبی، مشکی، سبز | 0 | 20000 |
| قلم پارکر با کارتریج | رنگ جوهر | ink_color | 3 | آبی، مشکی، قهوه‌ای | 0 | 25000 |

_11 ردیف_

<details>
<summary>مشاهده SQL</summary>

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
ORDER BY p.name, po.sort_order
```

</details>

## 24. Snapshot گزینه‌ها در سفارش‌ها

JOIN سه‌جدولی برای نمایش گزینه‌های ثبت‌شده در اقلام سفارش و اختلاف قیمت تاریخی.

| order_number | product_name | option_name | value_label | price_delta | value_hex |
| --- | --- | --- | --- | --- | --- |
| PEN-20261122-944928 | خودکار بنفش تبلیغاتی | رنگ جوهر | بنفش | 0 | #6d3a8f |
| PEN-20261122-887967 | خودکار واترمن پریفِیس مشکی-طلایی | رنگ بدنه | مشکی-طلایی | 0 | #1c1a17 |
| PEN-20261122-887967 | خودکار واترمن پریفِیس مشکی-طلایی | رنگ جوهر | مشکی | 0 | #1b1b1b |
| PEN-20261122-497989 | قلم جوهر جینهاو ۱۵۹ | رنگ جوهر | آبی | 0 | #1f4e9c |

_4 ردیف_

<details>
<summary>مشاهده SQL</summary>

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
ORDER BY o.id DESC, oi.id ASC, oio.sort_order ASC
```

</details>
