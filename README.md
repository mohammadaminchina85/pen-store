# PEN STORE — فروشگاه اینترنتی خودکار، قلم و دفتر

این پروژه را برای درس پایگاه داده نوشتم: یک فروشگاه فارسی و راست‌به‌چپ با بک‌اند Express و پایگاه داده SQLite. فروش واقعی ندارد و پرداختش آزمایشی است. تمرکز اصلی‌ام روی مدل داده، کوئری‌نویسی، کنترل موجودی و ساختن یک جریان خرید سرتاسری بود، نه طراحی یک فروشگاه تجاری.

> درگاه پرداخت این پروژه آزمایشی است. هیچ شماره کارت، CVV2 یا رمز دومی دریافت و ذخیره نمی‌شود.

مخزن پروژه: <https://github.com/mohammadaminchina85/pen-store>

---

## ۱. امکانات

### فروشگاه
- صفحه اصلی با بنر، دسته‌بندی، محصولات منتخب، پرفروش‌ها و تازه‌ها
- فهرست محصولات با جستجو، فیلتر دسته، بازه قیمت، موجودی و مرتب‌سازی
- صفحه محصول با گالری دو تصویری، مشخصات فنی و محصولات مشابه
- انتخاب رنگ بدنه، رنگ جوهر و تعداد برگ برای محصولاتی که گزینه دارند
- سبد خرید مهمان و کاربر؛ سبد مهمان بعد از ورود با سبد کاربر ادغام می‌شود
- جدا شدن اقلام سبد بر اساس ترکیب گزینه‌ها و محاسبه قیمت در سرور
- ثبت سفارش با اعتبارسنجی سمت سرور
- پرداخت آزمایشی با `authority`، بازگشت از درگاه و تأیید سمت سرور
- پیگیری سفارش، تاریخچه وضعیت و کد پیگیری پرداخت
- ثبت‌نام، ورود، خروج و حساب کاربری

### پنل مدیریت
- داشبورد درآمد، سفارش‌ها، مشتریان و موجودی کم
- مدیریت محصولات و ویرایشگر گروه‌های رنگ بدنه، رنگ جوهر و تعداد برگ
- مدیریت دسته‌بندی‌ها؛ دسته‌ای که محصول دارد حذف نمی‌شود
- مدیریت سفارش‌ها و تغییر وضعیت طبق قواعد مجاز
- گزارش پرداخت‌ها، بدون هیچ داده کارت
- کنترل موجودی انبار و جلوگیری از کمتر شدن `stock` از `reserved`
- فهرست مشتریان با تعداد سفارش و مجموع خرید

### پایگاه داده
- ۱۵ جدول با کلید خارجی، `NOT NULL`، `UNIQUE`، `CHECK` و `DEFAULT`
- ۱۹ ایندکس، یک تریگر برای `updated_at` و یک ویو برای موجودی قابل فروش
- نگه داشتن نام و قیمت تاریخی محصول در `order_items`
- نگه داشتن Snapshot گزینه‌ها در `order_item_options`
- گزینه‌های محصول در جدول‌های نرمال‌شده `product_options` و `product_option_values`
- کنترل هم‌زمانی موجودی با ستون `reserved` و تراکنش
- ۲۴ کوئری نمونه شامل `SELECT`، `WHERE`، `ORDER BY`، `GROUP BY`، `JOIN`، `LEFT JOIN`، `SUM`، `COUNT`، `AVG`، `UNION`، `LIKE`، `BETWEEN`، `DISTINCT`، `HAVING`، زیرکوئری، `EXISTS` و `GROUP_CONCAT`

---

## ۲. فناوری‌ها

| لایه | فناوری |
|---|---|
| فرانت‌اند | HTML5، CSS3 و JavaScript خالص؛ بدون فریم‌ورک |
| فونت و طراحی | Vazirmatn برای متن، Cormorant Garamond برای تیتر لاتین، RTL و طراحی واکنش‌گرا |
| بک‌اند | Node.js 20+، Express 4 |
| پایگاه داده | SQLite 3 با `better-sqlite3` (prepared statement و transaction) |
| احراز هویت | `express-session`، Session Store اختصاصی SQLite، هش رمز با `bcryptjs` |
| اعتبارسنجی | Zod برای ورودی‌های API |
| امنیت | Helmet، CSP، Rate Limit، کوکی HttpOnly/SameSite و بررسی Origin |
| آپلود تصویر | Multer با محدودیت نوع و حجم |
| تست | `node:test` و Supertest |
| تصاویر | ۵۰ تصویر WebP محصول، ۶ بنر و ۶ تصویر دسته‌بندی؛ بهینه‌شده با Sharp |

---

## ۳. ساختار پروژه

```text
D:\pen
├─ server.js                  نقطه شروع سرور
├─ package.json
├─ .env.example               نمونه متغیرهای محیطی
├─ database/
│  ├─ schema.sql              جدول‌ها، ایندکس‌ها، تریگر و ویو
│  └─ queries.sql             ۲۴ کوئری نمونه
├─ src/
│  ├─ app.js                  ساخت اپ Express و ترتیب میان‌افزارها
│  ├─ config/                 تنظیمات محیطی
│  ├─ database/               اتصال DB، Session Store و Seed
│  ├─ models/                 دسترسی داده (User, Product, ProductOption, Cart, Order, Payment)
│  ├─ services/               منطق احراز هویت و پرداخت
│  ├─ controllers/            کنترلرهای REST
│  ├─ routes/                 مسیرهای API
│  ├─ middleware/             Auth، Error، Rate Limit و Upload
│  └─ utils/                  اسکیماها، خطاها و کمک‌تابع‌ها
├─ public/                    فرانت‌اند استاتیک
│  ├─ assets/css/             styles.css و admin.css
│  ├─ assets/js/              app.js، admin.js و اسکریپت صفحات
│  ├─ assets/images/          تصاویر محصول، بنر و دسته‌بندی
│  └─ admin/                  صفحات پنل مدیریت
├─ scripts/                   init/seed/reset DB، اجرای کوئری‌ها و بهینه‌سازی تصاویر
├─ tests/api.test.js          ۵۸ تست خودکار
├─ docs/                      مستندات فارسی، ERD، DFD، فلوچارت و راهنماها
├─ data/pen-store.db          پایگاه داده SQLite (بعد از اجرا)
├─ IMAGE_SOURCES.md           منبع، عکاس و مجوز تصاویر
├─ RESEARCH.md                بررسی پنج فروشگاه واقعی و تصمیم‌های طراحی
├─ RUN_GUIDE.md               راهنمای اجرا برای تحویل پروژه
└─ README.md
```

---

## ۴. راه‌اندازی

### پیش‌نیاز
- Node.js نسخه ۲۰ یا بالاتر (با Node 24.18.0 تست شده)
- npm

### نصب و اجرا

```bash
cd D:\pen
npm install
copy .env.example .env
npm run db:reset
npm start
```

در لینوکس یا مک، جای `copy` از `cp .env.example .env` استفاده کنید.

بعد از اجرا:

- فروشگاه: <http://localhost:3000>
- پنل مدیریت: <http://localhost:3000/admin/login.html>
- سلامت سرویس: <http://localhost:3000/api/health>

### حساب‌های نمونه

| نقش | ایمیل | رمز عبور |
|---|---|---|
| مدیر | `admin@penstore.ir` | `Admin@1234` |
| مشتری | `demo@penstore.ir` | `Demo@1234` |

این حساب‌ها فقط برای ارائه دانشگاهی هستند. اگر پروژه را جایی عمومی اجرا کردید، رمزها و `SESSION_SECRET` را عوض کنید.

---

## ۵. اسکریپت‌ها

| فرمان | کار |
|---|---|
| `npm start` | اجرای سرور روی پورت ۳۰۰۰ |
| `npm run dev` | اجرا با `--watch` |
| `npm run db:init` | ساخت جدول‌ها از `schema.sql` |
| `npm run db:seed` | درج داده‌های نمونه |
| `npm run db:reset` | پاک کردن و ساختن دوباره پایگاه داده همراه با Seed |
| `npm run db:queries` | اجرای ۲۴ کوئری و نمایش نتیجه |
| `npm run db:queries -- --markdown` | ذخیره خروجی در `docs/SQL-Query-Results.md` |
| `npm test` | اجرای ۵۸ تست خودکار |
| `npm run images` | ساخت دوباره تصاویر WebP و به‌روزرسانی `IMAGE_SOURCES.md` |

---

## ۶. پایگاه داده

- مسیر پیش‌فرض: `D:\pen\data\pen-store.db`
- اسکیما: `database/schema.sql`
- مستند جداول: [`docs/DATABASE.md`](docs/DATABASE.md)
- نمودار ERD: [`docs/ERD.md`](docs/ERD.md)
- جدول‌ها: `users`، `categories`، `products`، `product_images`، `product_options`، `product_option_values`، `carts`، `cart_items`، `cart_item_options`، `orders`، `order_items`، `order_item_options`، `payments`، `order_status_history` و `sessions`
- ۲۵ محصول در ۶ دسته‌بندی؛ ۱۳ محصول گزینه رنگ بدنه، رنگ جوهر و/یا تعداد برگ دارند.

### سفارشی‌سازی محصول
- هر محصول می‌تواند گروه `body_color`، `ink_color` و/یا `page_count` داشته باشد. هر گروه چند مقدار با اختلاف قیمت دارد و گروه‌های رنگی کد رنگ هم دارند.
- کلاینت فقط `optionValueIds` را می‌فرستد. سرور بررسی می‌کند مقدارها به همان محصول تعلق داشته باشند، گروه‌های الزامی انتخاب شده باشند و قیمت را از `products.price + price_delta` می‌سازد.
- هر ترکیب گزینه‌ها یک `variant_key` دارد؛ بنابراین دو رنگ از یک محصول در سبد دو ردیف جدا هستند.
- موقع ثبت سفارش، نام، برچسب، رنگ و اختلاف قیمت گزینه‌ها در `order_item_options` کپی می‌شود. اگر بعداً گزینه‌های محصول تغییر کنند یا حذف شوند، سابقه سفارش خراب نمی‌شود.

### موجودی
1. موقع ثبت سفارش، تعداد در `products.reserved` رزرو می‌شود و `stock` دست نمی‌خورد.
2. بعد از پرداخت موفق، در یک تراکنش `stock` و `reserved` هر دو کم می‌شوند و `sold_count` زیاد می‌شود.
3. پرداخت ناموفق یا لغو سفارش، رزرو را آزاد می‌کند.
4. تلاش دوباره پرداخت، رزرو را دوباره برقرار می‌کند.
5. Callback تکراری به‌خاطر بررسی وضعیت پرداخت، موجودی را دوباره کم نمی‌کند.

---

## ۷. API

پاسخ موفق به شکل `{ "ok": true, "data": ... }` و خطا به شکل `{ "ok": false, "error": { "code", "message", "details?" } }` برمی‌گردد.

| متد | مسیر | توضیح |
|---|---|---|
| GET | `/api/health` | سلامت سرویس |
| POST | `/api/auth/register` | ثبت‌نام |
| POST | `/api/auth/login` | ورود |
| POST | `/api/auth/logout` | خروج |
| GET | `/api/auth/me` | کاربر جاری |
| GET | `/api/products` | فهرست با `q`, `category`, `minPrice`, `maxPrice`, `sort`, `inStock`, `featured`, `page`, `limit` |
| GET | `/api/products/home` | داده‌های صفحه اصلی |
| GET | `/api/products/categories` | دسته‌ها و بازه قیمت |
| GET | `/api/products/:id` | جزئیات با شناسه یا slug |
| GET | `/api/cart` | سبد خرید |
| GET | `/api/cart/count` | تعداد اقلام |
| POST | `/api/cart/items` | افزودن؛ بدنه `{ productId, quantity, optionValueIds }` |
| PATCH | `/api/cart/items/:id` | تغییر تعداد |
| DELETE | `/api/cart/items/:id` | حذف |
| POST | `/api/orders` | ثبت سفارش |
| GET | `/api/orders` | سفارش‌های من |
| GET | `/api/orders/:id` | جزئیات سفارش |
| POST | `/api/orders/:id/cancel` | لغو سفارش در انتظار پرداخت |
| POST | `/api/payments/request` | ایجاد درخواست پرداخت |
| POST | `/api/payments/callback` | Callback درگاه آزمایشی |
| GET | `/api/payments/sandbox/:authority` | اطلاعات تراکنش برای درگاه |
| GET | `/api/payments/:id/status` | وضعیت پرداخت (صاحب یا مدیر) |
| GET | `/api/admin/dashboard` | آمار داشبورد |
| GET/POST | `/api/admin/products` | فهرست/ایجاد محصول؛ فیلد اختیاری `options` برای گروه‌های رنگ و تعداد برگ |
| GET/PUT/DELETE | `/api/admin/products/:id` | جزئیات/ویرایش/حذف محصول؛ `options` گروه‌های قبلی را جایگزین می‌کند |
| GET/POST | `/api/admin/categories` | فهرست/ایجاد دسته |
| PUT/DELETE | `/api/admin/categories/:id` | ویرایش/حذف دسته |
| GET | `/api/admin/orders` | سفارش‌ها با فیلتر |
| GET | `/api/admin/orders/:id` | جزئیات سفارش |
| PATCH | `/api/admin/orders/:id/status` | تغییر وضعیت |
| GET | `/api/admin/payments` | گزارش پرداخت‌ها |
| GET | `/api/admin/inventory` | موجودی انبار |
| PATCH | `/api/admin/inventory/:id` | به‌روزرسانی موجودی |
| GET | `/api/admin/customers` | مشتریان |
| POST | `/api/admin/upload` | آپلود تصویر محصول |

مسیرهای `/api/admin/*` فقط با نقش `admin` باز می‌شوند.

---

## ۸. جریان پرداخت آزمایشی

1. کاربر سفارش را ثبت می‌کند. قیمت‌ها از پایگاه داده خوانده می‌شوند، نه از مرورگر.
2. `POST /api/payments/request` یک رکورد در `payments` با وضعیت `pending` و `authority` یکتا می‌سازد.
3. کاربر به `/sandbox-gateway.html?authority=...` می‌رود. این صفحه صریحاً «درگاه آزمایشی» است.
4. با انتخاب موفقیت، شکست یا لغو، `POST /api/payments/callback` صدا زده می‌شود.
5. سرور در یک تراکنش، وضعیت پرداخت، سفارش و موجودی را نهایی می‌کند.
6. نتیجه در `/payment-result.html` نمایش داده می‌شود.

جزئیات بیشتر: [`docs/Order-Flowchart.md`](docs/Order-Flowchart.md)

---

## ۹. امنیت

- همه ورودی‌ها با Zod در سرور اعتبارسنجی می‌شوند.
- همه کوئری‌ها prepared statement هستند؛ برای جستجو هم تست SQL Injection دارم.
- رمزها با bcrypt (پیاده‌سازی `bcryptjs`) هش می‌شوند و هیچ‌وقت برنمی‌گردند.
- Session در جدول `sessions` ذخیره می‌شود؛ کوکی `pen.sid` با `HttpOnly` و `SameSite=Lax`.
- بعد از ورود، نشست با `regenerate` بازسازی می‌شود.
- مسیرهای مدیریت با `requireAdmin` محافظت می‌شوند.
- Helmet و CSP سخت‌گیرانه (`script-src 'self'`) و Rate Limit روی API، ورود، ثبت‌نام و پرداخت.
- درخواست‌های تغییردهنده Origin را بررسی می‌کنند؛ یک لایه ساده برای CSRF.
- هیچ قیمت یا مبلغی از سمت کلاینت قابل اعتماد نیست.
- هیچ شماره کارت، CVV2 یا رمز دومی ذخیره نمی‌شود.
- خطاهای پایگاه داده به پیام فارسی امن تبدیل می‌شوند و جزئیات داخلی بیرون نمی‌رود.

---

## ۱۰. تست

```bash
npm test
```

نتیجه فعلی: ۵۸ تست موفق از ۵۸ تست. تست‌ها سلامت API، صفحات، هدرهای امنیتی، محصولات، ثبت‌نام/ورود، محافظت از پنل مدیریت، سبد، سفارش، رزرو و آزادسازی موجودی، پرداخت موفق/ناموفق/تکراری، لغو سفارش، CRUD محصول و دسته، تغییر وضعیت سفارش، انبار، گزارش پرداخت، مشتریان، SQL Injection، اعتبارسنجی، انتخاب گزینه‌ها، اختلاف قیمت، واریانت‌ها، Snapshot گزینه‌ها، گزینه تعداد برگ و ویرایش گزینه توسط مدیر را پوشش می‌دهند.

تست‌ها روی پایگاه داده موقت اجرا می‌شوند و به `data/pen-store.db` دست نمی‌زنند.

---

## ۱۱. مستندات

| فایل | محتوا |
|---|---|
| [`RUN_GUIDE.md`](RUN_GUIDE.md) | راهنمای نصب و اجرا برای تحویل |
| [`RESEARCH.md`](RESEARCH.md) | بررسی پنج فروشگاه واقعی و تصمیم‌های طراحی |
| [`IMAGE_SOURCES.md`](IMAGE_SOURCES.md) | منبع، عکاس و مجوز تصاویر |
| [`docs/ERD.md`](docs/ERD.md) | نمودار موجودیت-رابطه و توضیح روابط |
| [`docs/DFD-Level-0.md`](docs/DFD-Level-0.md) | نمودار جریان داده سطح صفر |
| [`docs/DFD-Level-1.md`](docs/DFD-Level-1.md) | نمودار جریان داده سطح یک |
| [`docs/Order-Flowchart.md`](docs/Order-Flowchart.md) | فلوچارت سفارش، پرداخت و موجودی |
| [`docs/SQL-Guide.md`](docs/SQL-Guide.md) | راهنمای ۲۴ کوئری و مفاهیم SQL |
| [`docs/SQL-Query-Results.md`](docs/SQL-Query-Results.md) | خروجی اجرای ۲۴ کوئری |
| [`docs/DATABASE.md`](docs/DATABASE.md) | توضیح جدول‌ها، قیود، ایندکس‌ها و نرمال‌سازی |
| [`docs/University-Demo.md`](docs/University-Demo.md) | سناریوی ارائه و پاسخ به پرسش‌های احتمالی |

---

## ۱۲. محدودیت‌ها

- درگاه پرداخت آزمایشی و داخلی است؛ به درگاه واقعی وصل نیست و پول واقعی جابه‌جا نمی‌شود.
- بازگشت وجه بعد از لغو سفارش پرداخت‌شده پیاده نشده و فقط در تاریخچه ثبت می‌شود.
- ارسال ایمیل یا پیامک واقعی، انبار چندشعبه‌ای، کوپن تخفیف و Wishlist در این نسخه نیستند.
- موجودی برای هر محصول کلی است، نه برای هر ترکیب رنگ. گزینه‌ها فعلاً روی موجودی جداگانه اثر نمی‌گذارند.
- تصاویر از Wikimedia Commons با مجوز آزاد گرفته شده‌اند و نمایندگی رسمی برندها نیستند.
- سه سفارش نمایشی فقط برای پر کردن پنل مدیریت هستند.
- پروژه برای اجرای محلی دانشگاهی نوشته شده. برای استقرار عمومی باید HTTPS، رمز قوی، Backup و پایگاه داده قوی‌تر (مثلاً PostgreSQL) اضافه شود.

---

## ۱۳. مجوز

کد پروژه با مجوز MIT ارائه شده است. تصاویر هر کدام مجوز خودشان را دارند؛ جزئیات در [`IMAGE_SOURCES.md`](IMAGE_SOURCES.md) آمده است.
