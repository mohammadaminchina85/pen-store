# مستند پایگاه داده PEN STORE

**موتور:** SQLite 3  
**فایل پیش‌فرض:** `D:\pen\data\pen-store.db`  
**اسکیما:** [`database/schema.sql`](../database/schema.sql)  
**پرس‌وجوهای نمونه:** [`database/queries.sql`](../database/queries.sql)  
**نمودار ERD:** [`docs/ERD.md`](ERD.md)

---

## ۱. نگاه کلی

پایگاه داده از **۱۵ جدول** تشکیل شده است:

| # | جدول | نقش |
|---|---|---|
| ۱ | `users` | کاربران فروشگاه و مدیران |
| ۲ | `categories` | دسته‌بندی محصولات |
| ۳ | `products` | محصولات، قیمت، موجودی و رزرو |
| ۴ | `product_images` | گالری تصاویر محصول |
| ۵ | `product_options` | گروه‌های گزینه سفارشی‌سازی هر محصول |
| ۶ | `product_option_values` | مقدارهای هر گروه گزینه و اختلاف قیمت |
| ۷ | `carts` | سبد خرید کاربر یا مهمان |
| ۸ | `cart_items` | اقلام سبد خرید (به تفکیک واریانت) |
| ۹ | `cart_item_options` | گزینه‌های انتخاب‌شده هر قلم سبد |
| ۱۰ | `orders` | سفارش‌ها و اطلاعات ارسال |
| ۱۱ | `order_items` | اقلام سفارش با نام و قیمت تاریخی |
| ۱۲ | `order_item_options` | Snapshot گزینه‌های انتخاب‌شده در سفارش |
| ۱۳ | `payments` | تراکنش‌های درگاه آزمایشی |
| ۱۴ | `order_status_history` | تاریخچه وضعیت سفارش |
| ۱۵ | `sessions` | ذخیره‌سازی نشست‌های Express |

به‌علاوه:

- **ویو** `v_product_stock` برای نمایش موجودی قابل فروش
- **تریگر** `trg_orders_updated_at` برای به‌روزرسانی خودکار `updated_at`
- **۱۹ ایندکس** برای جستجو، فیلتر و اتصال‌ها

---

## ۲. اصول طراحی

1. **یکتایی و صحت:** `UNIQUE` روی ایمیل، موبایل، نامک محصول/دسته، شماره سفارش و `authority` پرداخت.
2. **کلید خارجی واقعی:** `PRAGMA foreign_keys = ON` و تعریف `ON DELETE`/`ON UPDATE` مناسب.
3. **قیود دامنه:** `CHECK` برای قیمت غیرمنفی، موجودی غیرمنفی، `reserved <= stock`، وضعیت‌های مجاز و نقش‌ها.
4. **تاریخ‌مندی:** `order_items` نام و قیمت لحظه خرید را نگه می‌دارد؛ تغییر بعدی محصول روی سفارش قدیمی اثر ندارد.
5. **اتمی بودن:** ثبت سفارش، پرداخت، لغو و تغییر موجودی در `db.transaction()` انجام می‌شود.
6. **نرمال‌سازی:** داده‌های تکراری به جدول‌های مستقل منتقل شده‌اند (دسته، تصاویر، اقلام، پرداخت‌ها، تاریخچه).
7. **عدم ذخیره داده حساس کارت:** هیچ ستونی برای شماره کارت، CVV2، رمز دوم یا تاریخ انقضا وجود ندارد.

---

## ۳. شرح جداول

### ۳.۱ `users`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | شناسه |
| `first_name` | TEXT | NOT NULL | نام |
| `last_name` | TEXT | NOT NULL | نام خانوادگی |
| `phone` | TEXT | NOT NULL, UNIQUE | موبایل ۱۱ رقمی |
| `email` | TEXT | NOT NULL, UNIQUE | ایمیل |
| `password_hash` | TEXT | NOT NULL | هش bcrypt |
| `role` | TEXT | NOT NULL, DEFAULT `customer`, CHECK | `customer` یا `admin` |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان ثبت |

**ایندکس ضمنی:** `UNIQUE` روی `phone` و `email`.

---

### ۳.۲ `categories`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `name` | TEXT | NOT NULL, UNIQUE | نام فارسی |
| `slug` | TEXT | NOT NULL, UNIQUE | نامک لاتین/فارسی برای URL |
| `description` | TEXT | — | توضیح |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان ایجاد |

**رابطه:** هر دسته می‌تواند چند محصول داشته باشد (`1:N`).

---

### ۳.۳ `products`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `category_id` | INTEGER | NOT NULL, FK → categories | دسته |
| `name` | TEXT | NOT NULL | نام محصول |
| `slug` | TEXT | NOT NULL, UNIQUE | نامک |
| `description` | TEXT | NOT NULL | توضیحات |
| `price` | INTEGER | NOT NULL, CHECK ≥ 0 | قیمت به تومان |
| `stock` | INTEGER | NOT NULL, DEFAULT 0, CHECK ≥ 0 | موجودی فیزیکی |
| `reserved` | INTEGER | NOT NULL, DEFAULT 0, CHECK 0 ≤ reserved ≤ stock | رزروشده برای سفارش‌های در انتظار پرداخت |
| `image` | TEXT | NOT NULL | تصویر اصلی |
| `brand` | TEXT | — | برند |
| `material` | TEXT | — | جنس بدنه |
| `ink_color` | TEXT | — | رنگ جوهر |
| `tip_size` | TEXT | — | سایز نوک |
| `warranty_months` | INTEGER | NOT NULL, DEFAULT 12, CHECK ≥ 0 | ضمانت |
| `is_featured` | INTEGER | NOT NULL, DEFAULT 0, CHECK 0/1 | منتخب صفحه اصلی |
| `is_active` | INTEGER | NOT NULL, DEFAULT 1, CHECK 0/1 | قابل فروش |
| `sold_count` | INTEGER | NOT NULL, DEFAULT 0, CHECK ≥ 0 | تعداد فروش موفق |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان ایجاد |

**رابطه:** هر محصول به یک دسته تعلق دارد؛ می‌تواند در چند سبد، چند سفارش و چند تصویر ظاهر شود.

**موجودی قابل فروش:** `stock - reserved` (در ویو `v_product_stock`).

---

### ۳.۴ `product_images`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `product_id` | INTEGER | NOT NULL, FK → products, ON DELETE CASCADE | محصول |
| `image` | TEXT | NOT NULL | مسیر تصویر |
| `alt` | TEXT | — | متن جایگزین |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | ترتیب نمایش |

**رابطه:** هر محصول چند تصویر دارد (`1:N`). حذف محصول، تصاویرش را حذف می‌کند.

---

### ۳.۵ `product_options`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `product_id` | INTEGER | NOT NULL, FK → products, ON DELETE CASCADE | محصول |
| `name` | TEXT | NOT NULL | نام نمایشی گروه؛ مثلاً «رنگ بدنه» |
| `slug` | TEXT | NOT NULL, UNIQUE با محصول | نامک گروه |
| `kind` | TEXT | NOT NULL, CHECK | `body_color` یا `ink_color` |
| `is_required` | INTEGER | NOT NULL, DEFAULT 1, CHECK 0/1 | انتخاب الزامی است؟ |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | ترتیب نمایش |

**قید:** `UNIQUE (product_id, slug)` — نامک گروه در هر محصول یکتاست.  
**رابطه:** هر محصول می‌تواند صفر تا چند گروه گزینه داشته باشد (`1:N`). حذف محصول، گروه‌ها و مقدارهایش را حذف می‌کند.

---

### ۳.۶ `product_option_values`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `option_id` | INTEGER | NOT NULL, FK → product_options, ON DELETE CASCADE | گروه گزینه |
| `label` | TEXT | NOT NULL | برچسب نمایشی؛ مثلاً «سرمه‌ای-طلایی» |
| `value` | TEXT | NOT NULL, UNIQUE با گروه | شناسه پایدار مقدار |
| `color_hex` | TEXT | nullable | کد رنگ برای نمایش سواچ |
| `price_delta` | INTEGER | NOT NULL, DEFAULT 0, CHECK ≥ 0 | اختلاف قیمت نسبت به قیمت پایه |
| `is_active` | INTEGER | NOT NULL, DEFAULT 1, CHECK 0/1 | قابل انتخاب بودن |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | ترتیب نمایش |

**قید:** `UNIQUE (option_id, value)`.  
**نکته:** قیمت نهایی هر قلم برابر `products.price + SUM(price_delta)` است و همیشه در سرور محاسبه می‌شود؛ کلاینت فقط شناسه مقدارها را می‌فرستد.

---

### ۳.۷ `carts`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `user_id` | INTEGER | UNIQUE, FK → users, nullable | سبد کاربر |
| `session_id` | TEXT | UNIQUE, nullable | سبد مهمان |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان ایجاد |
| `updated_at` | TEXT | NOT NULL, DEFAULT | آخرین تغییر |

**قید کلیدی:**
```sql
CHECK (
  (user_id IS NOT NULL AND session_id IS NULL) OR
  (user_id IS NULL AND session_id IS NOT NULL)
)
```
یعنی هر سبد یا متعلق به کاربر است یا به نشست مهمان، نه هر دو.

**رابطه:** هر کاربر حداکثر یک سبد دارد (`1:0..1`). هنگام ورود، سبد مهمان با سبد کاربر ادغام می‌شود.

---

### ۳.۸ `cart_items`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `cart_id` | INTEGER | NOT NULL, FK → carts, ON DELETE CASCADE | سبد |
| `product_id` | INTEGER | NOT NULL, FK → products, ON DELETE CASCADE | محصول |
| `quantity` | INTEGER | NOT NULL, CHECK > 0 | تعداد |
| `variant_key` | TEXT | NOT NULL, DEFAULT '' | کلید ترکیب گزینه‌های انتخاب‌شده |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان افزودن |

**قید:** `UNIQUE (cart_id, product_id, variant_key)` — یک محصول با همان ترکیب گزینه‌ها فقط یک ردیف دارد؛ دو رنگ متفاوت از یک محصول دو ردیف جدا هستند.

**رابطه:** `carts` و `products` رابطه چند‌به‌چند دارند که با این جدول واسط پیاده شده است.

---

### ۳.۹ `cart_item_options`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `cart_item_id` | INTEGER | NOT NULL, FK → cart_items, ON DELETE CASCADE | قلم سبد |
| `option_id` | INTEGER | NOT NULL, FK → product_options, ON DELETE CASCADE | گروه گزینه |
| `option_value_id` | INTEGER | NOT NULL, FK → product_option_values, ON DELETE CASCADE | مقدار انتخاب‌شده |

**قید:** `UNIQUE (cart_item_id, option_id)` — از هر گروه فقط یک مقدار.  
**اعتبارسنجی:** سرور بررسی می‌کند که مقدار انتخاب‌شده متعلق به همان محصول و گروه باشد و گروه‌های الزامی انتخاب شده باشند.

---

### ۳.۱۰ `orders`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `user_id` | INTEGER | NOT NULL, FK → users, ON DELETE RESTRICT | خریدار |
| `order_number` | TEXT | NOT NULL, UNIQUE | شماره یکتا مانند `PEN-20261121-482913` |
| `total_amount` | INTEGER | NOT NULL, CHECK ≥ 0 | جمع اقلام |
| `shipping_cost` | INTEGER | NOT NULL, DEFAULT 0, CHECK ≥ 0 | هزینه ارسال |
| `final_amount` | INTEGER | NOT NULL, CHECK ≥ 0 | مبلغ نهایی |
| `status` | TEXT | NOT NULL, DEFAULT `pending_payment`, CHECK | وضعیت سفارش |
| `payment_status` | TEXT | NOT NULL, DEFAULT `unpaid`, CHECK | وضعیت پرداخت |
| `stock_reserved` | INTEGER | NOT NULL, DEFAULT 0, CHECK 0/1 | آیا رزرو فعال است؟ |
| `recipient_name` | TEXT | NOT NULL | نام گیرنده |
| `phone` | TEXT | NOT NULL | موبایل گیرنده |
| `email` | TEXT | NOT NULL | ایمیل |
| `province` | TEXT | NOT NULL | استان |
| `city` | TEXT | NOT NULL | شهر |
| `address` | TEXT | NOT NULL | آدرس |
| `postal_code` | TEXT | NOT NULL | کد پستی ۱۰ رقمی |
| `description` | TEXT | — | توضیح مشتری |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان ثبت |
| `updated_at` | TEXT | NOT NULL, DEFAULT + Trigger | آخرین تغییر |

**وضعیت‌های مجاز:**
`pending_payment`، `paid`، `processing`، `shipped`، `delivered`، `cancelled`

**وضعیت پرداخت:**
`unpaid`، `paid`، `failed`، `cancelled`

**رابطه:** هر کاربر چند سفارش دارد (`1:N`). هر سفارش چند قلم، چند پرداخت و چند رکورد تاریخچه دارد.

---

### ۳.۱۱ `order_items`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `order_id` | INTEGER | NOT NULL, FK → orders, ON DELETE CASCADE | سفارش |
| `product_id` | INTEGER | NOT NULL, FK → products, ON DELETE RESTRICT | محصول |
| `product_name` | TEXT | NOT NULL | **نام تاریخی** محصول |
| `unit_price` | INTEGER | NOT NULL, CHECK ≥ 0 | **قیمت تاریخی** واحد شامل اختلاف گزینه‌ها |
| `quantity` | INTEGER | NOT NULL, CHECK > 0 | تعداد |
| `subtotal` | INTEGER | NOT NULL, CHECK ≥ 0 | قیمت × تعداد |
| `variant_key` | TEXT | NOT NULL, DEFAULT '' | کلید تاریخی ترکیب گزینه‌ها |

**چرا نام و قیمت تکرار شده‌اند؟**  
برای حفظ سابقه سفارش. اگر مدیر نام یا قیمت محصول را تغییر دهد، سفارش قدیمی باید همان نام و قیمت زمان خرید را نشان دهد. این تکرار عمدی و در راستای صحت تاریخی است، نه نقض نرمال‌سازی.

**قید:** `UNIQUE (order_id, product_id, variant_key)`.

---

### ۳.۱۲ `order_item_options`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `order_item_id` | INTEGER | NOT NULL, FK → order_items, ON DELETE CASCADE | قلم سفارش |
| `option_id` | INTEGER | nullable، بدون FK عمدی | شناسه گروه در زمان خرید |
| `option_value_id` | INTEGER | nullable، بدون FK عمدی | شناسه مقدار در زمان خرید |
| `option_name` | TEXT | NOT NULL | نام گروه؛ Snapshot |
| `value_label` | TEXT | NOT NULL | برچسب مقدار؛ Snapshot |
| `value_hex` | TEXT | nullable | کد رنگ؛ Snapshot |
| `price_delta` | INTEGER | NOT NULL, DEFAULT 0, CHECK ≥ 0 | اختلاف قیمت؛ Snapshot |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | ترتیب نمایش |

**نکته مهم:** `option_id` و `option_value_id` عمداً FK ندارند تا حذف یا تغییر گزینه‌های محصول، سابقه سفارش‌های قدیمی را از بین نبرد. نام، برچسب، رنگ و اختلاف قیمت نیز کپی می‌شوند.

---

### ۳.۱۳ `payments`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `order_id` | INTEGER | NOT NULL, FK → orders, ON DELETE CASCADE | سفارش |
| `amount` | INTEGER | NOT NULL, CHECK > 0 | مبلغ |
| `authority` | TEXT | NOT NULL, UNIQUE | شناسه یکتای درخواست پرداخت |
| `reference_id` | TEXT | UNIQUE, nullable | کد پیگیری پس از تأیید |
| `gateway` | TEXT | NOT NULL, DEFAULT `sandbox` | درگاه |
| `status` | TEXT | NOT NULL, DEFAULT `pending`, CHECK | `pending`، `paid`، `failed`، `cancelled` |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان ایجاد |
| `verified_at` | TEXT | nullable | زمان تأیید/رد |

**نکته امنیتی:** هیچ فیلد کارت بانکی وجود ندارد. `reference_id` فقط پس از تأیید سمت سرور ساخته می‌شود.

---

### ۳.۱۴ `order_status_history`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `id` | INTEGER | PK | شناسه |
| `order_id` | INTEGER | NOT NULL, FK → orders, ON DELETE CASCADE | سفارش |
| `status` | TEXT | NOT NULL | وضعیت ثبت‌شده |
| `note` | TEXT | — | توضیح |
| `created_at` | TEXT | NOT NULL, DEFAULT | زمان |

**کاربرد:** نمایش خط زمانی سفارش در حساب کاربری و پنل مدیریت. وضعیت‌های داخلی مانند `payment_failed` و `payment_cancelled` هم در همین جدول ثبت می‌شوند.

---

### ۳.۱۵ `sessions`

| ستون | نوع | قید | توضیح |
|---|---|---|---|
| `sid` | TEXT | PK | شناسه نشست |
| `sess` | TEXT | NOT NULL | JSON نشست |
| `expires_at` | INTEGER | NOT NULL | زمان انقضا (میلی‌ثانیه) |

**نقش:** Session Store اختصاصی برای `express-session`. این جدول زیرساختی است و به کاربر یا سفارش FK ندارد.

---

## ۴. روابط و کاردینالیتی

```text
users (1) ──── (0..1) carts
users (1) ──── (0..N) orders
categories (1) ──── (0..N) products
products (1) ──── (0..N) product_images
products (1) ──── (0..N) product_options
product_options (1) ──── (1..N) product_option_values
carts (1) ──── (0..N) cart_items
products (1) ──── (0..N) cart_items
cart_items (1) ──── (0..N) cart_item_options
product_options (1) ──── (0..N) cart_item_options
orders (1) ──── (1..N) order_items
products (1) ──── (0..N) order_items
order_items (1) ──── (0..N) order_item_options
orders (1) ──── (0..N) payments
orders (1) ──── (0..N) order_status_history
```

نمودار کامل با جزئیات: [`docs/ERD.md`](ERD.md)

---

## ۵. نرمال‌سازی (3NF)

### ۱NF
- همه ستون‌ها اتمیک هستند؛ هیچ لیست یا آرایه‌ای در یک ستون ذخیره نمی‌شود.
- تصاویر محصول در جدول جدا `product_images` نگهداری می‌شوند، نه به‌صورت رشته چندمقداری.
- گزینه‌های محصول در `product_options` و مقدارهایشان در `product_option_values` جدا هستند.
- اقلام سبد و سفارش در جدول‌های واسط جدا هستند.

### ۲NF
- کلیدهای اصلی ترکیبی در جدول‌های واسط وجود ندارد؛ هر جدول PK تک‌ستونی دارد.
- در `order_items`، `product_name`، `unit_price` و `variant_key` به `order_id` وابسته‌اند، نه به بخشی از کلید؛ کلید اصلی `id` است.
- در `cart_items`، `quantity` به کلید یکتای `(cart_id, product_id, variant_key)` وابسته است.

### ۳NF
- نام و توضیح دسته در `categories` است، نه تکرار در `products`.
- نام و قیمت محصول در `products` است؛ در `order_items` فقط به‌عنوان **Snapshot تاریخی** تکرار می‌شود.
- گزینه‌ها و اختلاف قیمت‌ها در `product_options`/`product_option_values` هستند؛ در `order_item_options` فقط Snapshot تاریخی نگه داشته می‌شود.
- اطلاعات پرداخت در `payments` جدا از سفارش است.
- تاریخچه وضعیت در جدول مستقل است و وضعیت جاری در `orders` نگهداری می‌شود.

**استثنای آگاهانه:** Snapshot نام/قیمت در `order_items` و Snapshot گزینه‌ها در `order_item_options` یک Denormalization عمدی برای حفظ سابقه است و در طراحی پایگاه داده فروشگاهی استاندارد است.

---

## ۶. چرخه رزرو موجودی

| رویداد | `stock` | `reserved` | `stock_reserved` |
|---|---|---|---|
| ثبت سفارش | بدون تغییر | `+qty` | `1` |
| پرداخت موفق | `-qty` | `-qty` | `0` |
| پرداخت ناموفق | بدون تغییر | `-qty` | `0` |
| لغو توسط مشتری | بدون تغییر | `-qty` | `0` |
| تلاش دوباره پرداخت | بدون تغییر | `+qty` | `1` |
| Callback تکراری موفق | بدون تغییر | بدون تغییر | `0` |

**قید کلیدی در UPDATE:**
```sql
UPDATE products
SET reserved = reserved + ?
WHERE id = ? AND (stock - reserved) >= ?
```
اگر `changes = 0` باشد، یعنی موجودی کافی نیست و تراکنش با خطا برمی‌گردد. این کار از فروش بیش از موجودی در شرایط هم‌زمانی جلوگیری می‌کند.

---

## ۷. تراکنش‌های مهم

| عملیات | فایل | ماهیت |
|---|---|---|
| ثبت سفارش | `src/models/order.model.js` → `createForUser` | خواندن سبد، اعتبارسنجی گزینه‌ها، محاسبه قیمت، درج سفارش/اقلام/Snapshot گزینه‌ها، رزرو موجودی، خالی کردن سبد |
| تأیید پرداخت | `src/services/payment.service.js` + `markPaidTx` | تغییر وضعیت پرداخت، کاهش `stock` و `reserved`، افزایش `sold_count`، ثبت تاریخچه |
| پرداخت ناموفق | `payment.service.js` | تغییر وضعیت، آزادسازی رزرو، ثبت تاریخچه |
| لغو سفارش | `order.model.js` → `cancelByUser` | آزادسازی رزرو، لغو پرداخت‌های Pending، ثبت تاریخچه |
| تغییر وضعیت | `order.model.js` → `updateStatus` | بررسی قواعد، ثبت تاریخچه |
| به‌روزرسانی انبار | `product.model.js` → `updateStock` | جلوگیری از `stock < reserved` |

---

## ۸. ایندکس‌ها

| ایندکس | جدول | ستون‌ها | کاربرد |
|---|---|---|---|
| `idx_products_category` | products | category_id | فیلتر دسته |
| `idx_products_active` | products | is_active, created_at DESC | فهرست فعال و تازه‌ها |
| `idx_products_price` | products | price | فیلتر/مرتب‌سازی قیمت |
| `idx_products_featured` | products | is_featured, is_active | منتخب‌ها |
| `idx_product_images_product` | product_images | product_id, sort_order | گالری |
| `idx_product_options_product` | product_options | product_id, sort_order | گزینه‌های محصول |
| `idx_option_values_option` | product_option_values | option_id, sort_order | مقدارهای گزینه |
| `idx_orders_user` | orders | user_id, created_at DESC | سفارش‌های کاربر |
| `idx_orders_status` | orders | status | فیلتر مدیریت |
| `idx_orders_payment_status` | orders | payment_status | آمار پرداخت |
| `idx_order_items_order` | order_items | order_id | اقلام سفارش |
| `idx_order_items_product` | order_items | product_id | گزارش محصول |
| `idx_payments_order` | payments | order_id | پرداخت‌های سفارش |
| `idx_payments_status` | payments | status | گزارش پرداخت |
| `idx_cart_items_cart` | cart_items | cart_id | سبد |
| `idx_cart_item_options_item` | cart_item_options | cart_item_id | گزینه‌های قلم سبد |
| `idx_order_item_options_item` | order_item_options | order_item_id | Snapshot گزینه‌های سفارش |
| `idx_status_history_order` | order_status_history | order_id | تاریخچه |
| `idx_sessions_expires` | sessions | expires_at | پاک‌سازی نشست‌ها |

---

## ۹. تریگر و ویو

### تریگر `trg_orders_updated_at`
```sql
CREATE TRIGGER trg_orders_updated_at
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
  UPDATE orders SET updated_at = datetime('now') WHERE id = NEW.id;
END;
```
هر تغییر در سفارش، `updated_at` را خودکار به‌روز می‌کند.

### ویو `v_product_stock`
```sql
CREATE VIEW v_product_stock AS
SELECT p.id, p.name, c.name AS category_name,
       p.stock, p.reserved, (p.stock - p.reserved) AS available, p.is_active
FROM products p JOIN categories c ON c.id = p.category_id;
```
برای گزارش‌های موجودی و پرس‌وجوی `q12-low-stock` استفاده می‌شود.

---

## ۱۰. داده‌های نمونه

- ۲ کاربر: مدیر و مشتری نمایشی
- ۵ دسته‌بندی: روزمره، لوکس، کلاسیک/قلم، رنگی و فانتزی، تبلیغاتی
- ۲۰ محصول با قیمت ۹۵٬۰۰۰ تا ۱۲٬۵۰۰٬۰۰۰ تومان
- ۱۱ گروه گزینه و ۲۹ مقدار رنگ برای ۸ محصول (رنگ بدنه و/یا رنگ جوهر)
- ۳ سفارش نمایشی برای پر کردن داشبورد مدیریت؛ برخی اقلام دارای Snapshot گزینه هستند

**بازنشانی:**
```bash
npm run db:reset
```

---

## ۱۱. بازرسی پایگاه داده

### با DB Browser for SQLite
فایل `D:\pen\data\pen-store.db` را باز کنید و تب‌های `Database Structure` و `Browse Data` را ببینید.

### با Node.js
```bash
node -e "const db=require('better-sqlite3')('data/pen-store.db'); console.log(db.prepare('SELECT name FROM sqlite_master WHERE type=\'table\'').all())"
```

### با sqlite3 CLI (در صورت نصب)
```bash
sqlite3 data/pen-store.db ".tables"
sqlite3 data/pen-store.db "PRAGMA foreign_key_list(orders);"
```

---

## ۱۲. نکات تولیدی

برای استقرار واقعی پیشنهاد می‌شود:

1. مهاجرت به PostgreSQL یا MySQL برای هم‌زمانی بالاتر.
2. فعال‌سازی WAL و Backup دوره‌ای برای SQLite در صورت باقی ماندن.
3. رمزهای قوی و `SESSION_SECRET` تصادفی حداقل ۳۲ کاراکتری.
4. HTTPS و کوکی `Secure`.
5. صف پردازش برای Callback و Retry.
6. لاگ حسابرسی و مانیتورینگ.
7. سیاست نگهداری داده و حذف اطلاعات قدیمی.
