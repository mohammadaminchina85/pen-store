# PEN STORE — فروشگاه اینترنتی خودکار و قلم

پروژه کامل و قابل اجرای درس **پایگاه داده** با رابط فارسی راست‌به‌چپ، بک‌اند واقعی **Node.js + Express**، پایگاه داده **SQLite** با کلید خارجی و تراکنش، درگاه پرداخت آزمایشی مستقل، پنل مدیریت و مجموعه تست خودکار.

> این فروشگاه یک پروژه دانشگاهی است؛ فروش واقعی انجام نمی‌شود و هیچ اطلاعات کارت بانکی دریافت یا ذخیره نمی‌کند. پرداخت از طریق «درگاه آزمایشی پن استور» شبیه‌سازی می‌شود.

---

## ۱. امکانات اصلی

### فروشگاه
- صفحه اصلی با بنر، دسته‌بندی‌ها، محصولات منتخب، پرفروش‌ها و تازه‌ها
- فروشگاه با جستجو، فیلتر دسته‌بندی، بازه قیمت، موجودی و مرتب‌سازی
- صفحه جزئیات محصول با گالری دو تصویری، مشخصات فنی، محصولات مشابه و افزودن به سبد
- سفارشی‌سازی محصول برای برخی اقلام: انتخاب رنگ بدنه و/یا رنگ جوهر با نمایش سواچ و اختلاف قیمت
- سبد خرید مهمان و کاربر، ادغام سبد مهمان پس از ورود
- تفکیک اقلام سبد بر اساس ترکیب گزینه‌ها (واریانت) و محاسبه قیمت نهایی در سرور
- ثبت سفارش با اعتبارسنجی کامل سمت سرور و محاسبه قیمت/ارسال در سرور
- پرداخت آزمایشی با ایجاد `authority`، بازگشت از درگاه و تأیید سمت سرور
- پیگیری سفارش، تاریخچه وضعیت و نمایش کد پیگیری پرداخت
- ثبت‌نام، ورود، خروج و حساب کاربری

### پنل مدیریت
- داشبورد آماری (درآمد، سفارش‌ها، مشتریان، موجودی کم)
- مدیریت محصولات (ایجاد، ویرایش، حذف نرم/سخت) و ویرایشگر گروه‌های رنگ بدنه/جوهر
- مدیریت دسته‌بندی‌ها با جلوگیری از حذف دسته دارای محصول
- مدیریت سفارش‌ها و تغییر وضعیت با قواعد مجاز
- گزارش پرداخت‌ها (بدون هیچ داده کارت)
- کنترل موجودی انبار و جلوگیری از کاهش موجودی زیر مقدار رزروشده
- فهرست مشتریان با تعداد سفارش و مجموع خرید

### پایگاه داده
- ۱۵ جدول، کلیدهای خارجی واقعی، `NOT NULL`، `UNIQUE`، `CHECK`، `DEFAULT`
- ۱۹ ایندکس، یک تریگر `updated_at` و یک ویو موجودی قابل فروش
- حفظ نام و قیمت تاریخی محصول در `order_items` و Snapshot گزینه‌های سفارش در `order_item_options`
- گزینه‌های محصول در جدول‌های نرمال‌شده `product_options` و `product_option_values` با اختلاف قیمت و رنگ
- کنترل هم‌زمانی موجودی با ستون `reserved` و تراکنش‌های اتمیک
- ۲۴ پرس‌وجوی نمونه شامل SELECT، WHERE، ORDER BY، GROUP BY، JOIN، LEFT JOIN، SUM، COUNT، AVG، UNION، LIKE، BETWEEN، DISTINCT، HAVING، زیرپرس‌وجو، EXISTS و GROUP_CONCAT

---

## ۲. فناوری‌ها

| لایه | فناوری |
|---|---|
| فرانت‌اند | HTML5، CSS3، JavaScript خالص (بدون فریم‌ورک)، Fetch API |
| فونت و طراحی | Vazirmatn (متن) + Cormorant Garamond (تیتر لاتین)، RTL کامل، طراحی واکنش‌گرا |
| بک‌اند | Node.js 24، Express 4 |
| پایگاه داده | SQLite 3 با `better-sqlite3` (همگام، prepared statement، transaction) |
| احراز هویت | `express-session` + Session Store اختصاصی SQLite، هش رمز با `bcryptjs` |
| اعتبارسنجی | Zod در تمام ورودی‌های API |
| امنیت | Helmet، CSP، Rate Limit، کوکی HttpOnly/SameSite، بررسی Origin |
| آپلود تصویر | Multer با محدودیت نوع و حجم |
| تست | `node:test` + Supertest |
| تصاویر | ۴۰ تصویر WebP محصول + بنر و دسته‌بندی، بهینه‌شده با Sharp |

---

## ۳. ساختار پروژه

```text
D:\pen
├─ server.js                  نقطه شروع سرور
├─ package.json
├─ .env.example               نمونه متغیرهای محیطی
├─ database/
│  ├─ schema.sql              اسکیمای کامل + ایندکس + تریگر + ویو
│  └─ queries.sql             ۲۴ پرس‌وجوی نمونه درس پایگاه داده
├─ src/
│  ├─ app.js                  ساخت اپ Express و ترتیب میان‌افزارها
│  ├─ config/                 تنظیمات محیطی
│  ├─ database/               اتصال DB، Session Store، Seed
│  ├─ models/                 دسترسی داده (User, Product, ProductOption, Cart, Order, Payment)
│  ├─ services/               منطق احراز هویت و پرداخت
│  ├─ controllers/            کنترلرهای REST
│  ├─ routes/                 مسیرهای API
│  ├─ middleware/             Auth، Error، Rate Limit، Upload
│  └─ utils/                  اسکیماها، خطاها، کمک‌تابع‌ها
├─ public/                    فرانت‌اند استاتیک
│  ├─ assets/css/             styles.css و admin.css
│  ├─ assets/js/              app.js، admin.js و صفحات
│  ├─ assets/images/          ۴۰ تصویر محصول، ۶ بنر، ۵ دسته‌بندی
│  └─ admin/                  صفحات پنل مدیریت
├─ scripts/                   init/seed/reset DB، اجرای کوئری‌ها، بهینه‌سازی تصاویر
├─ tests/api.test.js          ۵۶ تست خودکار
├─ docs/                      مستندات فارسی، ERD، DFD، فلوچارت و راهنماها
├─ data/pen-store.db          پایگاه داده SQLite (پس از اجرا)
├─ IMAGE_SOURCES.md           منبع، عکاس و مجوز تمام تصاویر
└─ README.md
```

---

## ۴. راه‌اندازی سریع

### پیش‌نیاز
- Node.js نسخه **20 یا بالاتر** (پروژه با Node 24.18.0 تست شده است)
- npm

### نصب و اجرا

```bash
cd D:\pen
npm install
copy .env.example .env
npm run db:reset
npm start
```

سپس در مرورگر باز کنید:

- فروشگاه: <http://localhost:3000>
- پنل مدیریت: <http://localhost:3000/admin/login.html>
- سلامت سرویس: <http://localhost:3000/api/health>

> در ویندوز می‌توانید از `copy` استفاده کنید؛ در لینوکس/مک `cp .env.example .env`.

### حساب‌های نمونه

| نقش | ایمیل | رمز عبور |
|---|---|---|
| مدیر | `admin@penstore.ir` | `Admin@1234` |
| مشتری | `demo@penstore.ir` | `Demo@1234` |

این حساب‌ها فقط برای ارائه دانشگاهی هستند. در محیط واقعی باید رمزها و `SESSION_SECRET` تغییر کنند.

---

## ۵. اسکریپت‌ها

| فرمان | کار |
|---|---|
| `npm start` | اجرای سرور روی پورت ۳۰۰۰ |
| `npm run dev` | اجرا با `--watch` |
| `npm run db:init` | ساخت جداول از `schema.sql` |
| `npm run db:seed` | درج داده‌های نمونه |
| `npm run db:reset` | پاک‌سازی و ساخت دوباره پایگاه داده + Seed |
| `npm run db:queries` | اجرای ۲۴ پرس‌وجوی نمونه و نمایش نتیجه |
| `npm run db:queries -- --markdown` | ذخیره خروجی در `docs/SQL-Query-Results.md` |
| `npm test` | اجرای ۵۶ تست خودکار |
| `npm run images` | بازسازی تصاویر WebP از فایل‌های منبع و به‌روزرسانی `IMAGE_SOURCES.md` |

---

## ۶. پایگاه داده

- مسیر پیش‌فرض: `D:\pen\data\pen-store.db`
- اسکیما: `database/schema.sql`
- مستند کامل: [`docs/DATABASE.md`](docs/DATABASE.md)
- نمودار ERD: [`docs/ERD.md`](docs/ERD.md)
- ۱۵ جدول: `users`، `categories`، `products`، `product_images`، `product_options`، `product_option_values`، `carts`، `cart_items`، `cart_item_options`، `orders`، `order_items`، `order_item_options`، `payments`، `order_status_history`، `sessions`
- ۲۰ محصول در ۵ دسته‌بندی؛ ۸ محصول دارای گزینه رنگ بدنه و/یا رنگ جوهر

### سفارشی‌سازی محصول
- هر محصول می‌تواند گروه‌های `body_color` و `ink_color` داشته باشد؛ هر گروه چند مقدار با کد رنگ و اختلاف قیمت دارد.
- کلاینت فقط `optionValueIds` را می‌فرستد؛ سرور مقدارها را متعلق به همان محصول بررسی می‌کند، گروه‌های الزامی را کنترل می‌کند و قیمت را از `products.price + price_delta` می‌سازد.
- هر ترکیب گزینه‌ها یک `variant_key` دارد؛ بنابراین دو رنگ از یک محصول در سبد دو ردیف جدا هستند.
- هنگام ثبت سفارش، نام و برچسب و رنگ و اختلاف قیمت گزینه‌ها در `order_item_options` کپی می‌شود تا تغییر یا حذف گزینه‌های محصول، سابقه سفارش را خراب نکند.

### راهبرد موجودی
1. هنگام ثبت سفارش، تعداد در `products.reserved` رزرو می‌شود؛ `stock` تغییر نمی‌کند.
2. پس از پرداخت موفق، در یک تراکنش `stock` و `reserved` هر دو کاهش می‌یابند و `sold_count` افزایش می‌یابد.
3. پرداخت ناموفق یا لغو سفارش، رزرو را آزاد می‌کند.
4. تلاش دوباره پرداخت، رزرو را مجدداً برقرار می‌کند.
5. Callback تکراری به‌خاطر بررسی وضعیت پرداخت، موجودی را دوباره کم نمی‌کند.

---

## ۷. API

همه پاسخ‌های موفق به شکل `{ "ok": true, "data": ... }` و خطاها به شکل `{ "ok": false, "error": { "code", "message", "details?" } }` هستند.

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
| GET/POST | `/api/admin/products` | فهرست/ایجاد محصول؛ فیلد اختیاری `options` برای گروه‌های رنگ |
| GET/PUT/DELETE | `/api/admin/products/:id` | جزئیات/ویرایش/حذف محصول؛ ارسال `options` جایگزین گروه‌های قبلی می‌شود |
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

مسیرهای `/api/admin/*` فقط با نقش `admin` قابل دسترسی هستند.

---

## ۸. جریان پرداخت آزمایشی

1. کاربر سفارش را ثبت می‌کند؛ قیمت‌ها از پایگاه داده خوانده می‌شوند، نه از مرورگر.
2. `POST /api/payments/request` یک رکورد `payments` با وضعیت `pending` و `authority` یکتا می‌سازد.
3. کاربر به `/sandbox-gateway.html?authority=...` می‌رود؛ این صفحه صریحاً «درگاه آزمایشی» است.
4. با انتخاب موفقیت/شکست/لغو، `POST /api/payments/callback` فراخوانی می‌شود.
5. سرور در یک تراکنش، وضعیت پرداخت و سفارش و موجودی را نهایی می‌کند.
6. نتیجه در `/payment-result.html` نمایش داده می‌شود.

جزئیات: [`docs/Order-Flowchart.md`](docs/Order-Flowchart.md)

---

## ۹. امنیت

- تمام ورودی‌ها با Zod در سرور اعتبارسنجی می‌شوند.
- تمام کوئری‌ها با prepared statement اجرا می‌شوند؛ تست SQL Injection در جستجو وجود دارد.
- رمزها با bcrypt (پیاده‌سازی `bcryptjs`) هش می‌شوند و هرگز برنمی‌گردند.
- Session در جدول `sessions` ذخیره می‌شود؛ کوکی `pen.sid` با `HttpOnly` و `SameSite=Lax`.
- نشست پس از ورود با `regenerate` بازسازی می‌شود.
- مسیرهای مدیریت با `requireAdmin` محافظت می‌شوند.
- Helmet + CSP سخت‌گیرانه (`script-src 'self'`) و Rate Limit روی API، ورود، ثبت‌نام و پرداخت.
- بررسی Origin برای درخواست‌های تغییردهنده به‌عنوان لایه ساده CSRF.
- هیچ قیمت، تخفیف یا مبلغی از سمت کلاینت قابل اعتماد نیست.
- هیچ شماره کارت، CVV2 یا رمز دوم دریافت و ذخیره نمی‌شود.
- خطاهای پایگاه داده به پیام فارسی امن تبدیل می‌شوند و جزئیات داخلی افشا نمی‌شود.

---

## ۱۰. تست

```bash
npm test
```

نتیجه فعلی: **۵۶ تست از ۵۶ تست موفق**، شامل سلامت API، صفحات، هدرهای امنیتی، محصولات، ثبت‌نام/ورود، محافظت از پنل مدیریت، سبد خرید، سفارش، رزرو و آزادسازی موجودی، پرداخت موفق/ناموفق/تکراری، لغو سفارش، CRUD محصول و دسته، تغییر وضعیت سفارش، انبار، گزارش پرداخت، مشتریان، SQL Injection، اعتبارسنجی، انتخاب گزینه‌های محصول، اختلاف قیمت، واریانت‌ها، Snapshot گزینه‌ها و ویرایش گزینه‌ها توسط مدیر.

تست‌ها روی پایگاه داده موقت اجرا می‌شوند و به داده‌های `data/pen-store.db` دست نمی‌زنند.

---

## ۱۱. مستندات

| فایل | محتوا |
|---|---|
| [`RESEARCH.md`](RESEARCH.md) | پژوهش ۵ فروشگاه واقعی و تصمیم‌های طراحی |
| [`IMAGE_SOURCES.md`](IMAGE_SOURCES.md) | منبع، عکاس و مجوز تمام تصاویر |
| [`docs/ERD.md`](docs/ERD.md) | نمودار موجودیت-رابطه و توضیح روابط |
| [`docs/DFD-Level-0.md`](docs/DFD-Level-0.md) | نمودار جریان داده سطح صفر |
| [`docs/DFD-Level-1.md`](docs/DFD-Level-1.md) | نمودار جریان داده سطح یک |
| [`docs/Order-Flowchart.md`](docs/Order-Flowchart.md) | فلوچارت سفارش، پرداخت و موجودی |
| [`docs/SQL-Guide.md`](docs/SQL-Guide.md) | راهنمای ۲۴ پرس‌وجو و مفاهیم SQL |
| [`docs/SQL-Query-Results.md`](docs/SQL-Query-Results.md) | خروجی اجرای ۲۴ پرس‌وجو |
| [`docs/DATABASE.md`](docs/DATABASE.md) | مستند کامل جداول، قیود، ایندکس‌ها و نرمال‌سازی |
| [`docs/University-Demo.md`](docs/University-Demo.md) | سناریوی ارائه و پاسخ به پرسش‌های احتمالی |

---

## ۱۲. محدودیت‌ها و شفافیت

- درگاه پرداخت **آزمایشی و داخلی** است؛ به هیچ درگاه واقعی متصل نیست و هیچ پول واقعی جابه‌جا نمی‌شود.
- بازگشت وجه پس از لغو سفارش پرداخت‌شده در دامنه این نسخه پیاده‌سازی نشده و فقط در تاریخچه ثبت می‌شود.
- ارسال ایمیل/پیامک واقعی، انبارداری چند‌انباره، کوپن تخفیف و Wishlist در دامنه این پروژه نیستند.
- موجودی برای هر محصول کلی است، نه به تفکیک هر ترکیب رنگ؛ گزینه‌ها فعلاً روی موجودی جداگانه اثر نمی‌گذارند.
- تصاویر محصولات از Wikimedia Commons با مجوز آزاد گرفته شده‌اند و نمایندگی رسمی برندها نیستند.
- داده‌های نمونه (۳ سفارش نمایشی) فقط برای نمایش پنل مدیریت هستند.
- پروژه برای اجرای محلی دانشگاهی طراحی شده است؛ برای استقرار عمومی باید HTTPS، رمزهای قوی، Backup و پایگاه داده قوی‌تر (مثلاً PostgreSQL) در نظر گرفته شود.

---

## ۱۳. مجوز

کد پروژه با مجوز MIT ارائه شده است. تصاویر هر یک مجوز مستقل خود را دارند و جزئیات آن در [`IMAGE_SOURCES.md`](IMAGE_SOURCES.md) آمده است.
