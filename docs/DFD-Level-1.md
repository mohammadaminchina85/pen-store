# نمودار جریان داده — سطح یک (Level 1)

**سیستم:** PEN STORE  
**سطح:** ۱ — شکستن فرایند ۰ به شش زیرفرایند  
**مرجع سطح صفر:** [`DFD-Level-0.md`](DFD-Level-0.md)

در این سطح، داخل سیستم را باز کردم. شش فرایند و هفت انبار داده داریم. جریان‌های ریز API را نکشیدم تا نمودار خوانا بماند؛ فقط مسیر منطقی داده‌ها مهم بود.

---

## ۱. نمودار

```mermaid
flowchart LR
    C["مشتری"]
    A["مدیر"]
    G["درگاه آزمایشی"]

    subgraph SYS["سامانه پن استور"]
        P1(("۱<br/>احراز هویت<br/>و نشست"))
        P2(("۲<br/>کاتالوگ<br/>و جستجو"))
        P3(("۳<br/>سبد خرید"))
        P4(("۴<br/>ثبت سفارش<br/>و رزرو"))
        P5(("۵<br/>پرداخت<br/>و نهایی‌سازی"))
        P6(("۶<br/>مدیریت<br/>و گزارش"))

        D1[("D1<br/>کاربران")]
        D2[("D2<br/>دسته، محصول،<br/>تصاویر و گزینه‌ها")]
        D3[("D3<br/>سبد، اقلام<br/>و گزینه‌ها")]
        D4[("D4<br/>سفارش، اقلام<br/>و Snapshot گزینه‌ها")]
        D5[("D5<br/>پرداخت‌ها")]
        D6[("D6<br/>تاریخچه وضعیت")]
        D7[("D7<br/>نشست‌ها")]
    end

    C -->|"ثبت‌نام / ورود"| P1
    P1 -->|"اعتبارسنجی و هش"| D1
    P1 -->|"ایجاد / بازسازی نشست"| D7
    P1 -->|"کاربر و نقش"| C

    C -->|"جستجو، فیلتر، صفحه"| P2
    P2 -->|"خواندن محصولات"| D2
    P2 -->|"فهرست و جزئیات"| C

    C -->|"افزودن / تغییر / حذف<br/>+ optionValueIds"| P3
    P3 -->|"خواندن و نوشتن سبد و گزینه‌ها"| D3
    P3 -->|"بررسی موجودی، قیمت و اعتبار گزینه‌ها"| D2
    P3 -->|"سبد به‌روز"| C

    C -->|"اطلاعات ارسال و ثبت"| P4
    P4 -->|"خواندن سبد و گزینه‌های اقلام"| D3
    P4 -->|"رزرو موجودی و اعتبارسنجی گزینه‌ها"| D2
    P4 -->|"درج سفارش، اقلام و Snapshot گزینه‌ها"| D4
    P4 -->|"شماره سفارش"| C

    C -->|"درخواست پرداخت"| P5
    P5 -->|"خواندن سفارش"| D4
    P5 -->|"ایجاد تراکنش"| D5
    P5 -->|"درخواست + authority"| G
    G -->|"Callback نتیجه"| P5
    P5 -->|"کاهش stock / آزادسازی رزرو"| D2
    P5 -->|"به‌روزرسانی وضعیت"| D4
    P5 -->|"ثبت تاریخچه"| D6
    P5 -->|"نتیجه پرداخت"| C

    A -->|"ورود مدیر"| P1
    A -->|"CRUD و تغییر وضعیت"| P6
    P6 -->|"خواندن / نوشتن"| D2
    P6 -->|"مدیریت سفارش"| D4
    P6 -->|"گزارش پرداخت"| D5
    P6 -->|"تاریخچه"| D6
    P6 -->|"مشتریان"| D1
    P6 -->|"داشبورد و گزارش"| A
```

> برای خوانایی، همه جریان‌های جزئی API را رسم نکردم. این نمودار جریان‌های منطقی داده را نشان می‌دهد.

---

## ۲. فرایندها

| # | فرایند | ورودی | خروجی | جداول |
|---|---|---|---|---|
| ۱ | احراز هویت و نشست | نام، موبایل، ایمیل، رمز، شناسه ورود | کاربر، نقش، کوکی نشست | `users`، `sessions`، `carts` |
| ۲ | کاتالوگ و جستجو | `q`، دسته، بازه قیمت، مرتب‌سازی، صفحه | محصولات، دسته‌ها، بازه قیمت، گزینه‌های رنگ | `products`، `categories`، `product_images`، `product_options`، `product_option_values` |
| ۳ | سبد خرید | محصول، تعداد، `optionValueIds`، شناسه قلم | سبد، تعداد، برچسب گزینه‌ها، جمع مبلغ | `carts`، `cart_items`، `cart_item_options`، `products`، `product_options`، `product_option_values` |
| ۴ | ثبت سفارش و رزرو | اطلاعات گیرنده، سبد و گزینه‌های اقلام | سفارش، شماره یکتا، Snapshot گزینه‌ها، رزرو موجودی | `orders`، `order_items`، `order_item_options`، `products`، `carts` |
| ۵ | پرداخت و نهایی‌سازی | `orderId`، `authority`، نتیجه Callback | وضعیت پرداخت، کد پیگیری، موجودی نهایی | `payments`، `orders`، `products`، `order_status_history` |
| ۶ | مدیریت و گزارش | ورود مدیر، CRUD، فیلتر، تغییر وضعیت | داشبورد، محصولات، سفارش‌ها، پرداخت‌ها، انبار | همه جداول تجاری |

---

## ۳. انبارهای داده

| کد | نام | جداول | توضیح |
|---|---|---|---|
| D1 | کاربران | `users` | مشتری و مدیر، هش رمز، نقش |
| D2 | کاتالوگ | `categories`، `products`، `product_images`، `product_options`، `product_option_values` | محصول، قیمت، موجودی، رزرو، گالری، گزینه‌های رنگ و اختلاف قیمت |
| D3 | سبد | `carts`، `cart_items`، `cart_item_options` | سبد کاربر یا مهمان و گزینه‌های انتخاب‌شده هر قلم |
| D4 | سفارش | `orders`، `order_items`، `order_item_options` | سفارش، Snapshot اقلام و Snapshot گزینه‌ها |
| D5 | پرداخت | `payments` | تراکنش‌های درگاه آزمایشی |
| D6 | تاریخچه | `order_status_history` | خط زمانی وضعیت سفارش |
| D7 | نشست | `sessions` | نشست‌های Express |

---

## ۴. جریان‌های کلیدی با جزئیات

### ۴.۱ ثبت سفارش (P4)
```text
مشتری → P4: recipientName, phone, email, province, city, address, postalCode, description
P4 → D3: خواندن cart_items + cart_item_options
P4 → D2: بررسی is_active، (stock - reserved) >= quantity و اعتبار گزینه‌های هر قلم
P4 → D4: INSERT orders + order_items (نام، قیمت واحد، variant_key) + order_item_options (Snapshot)
P4 → D2: UPDATE products SET reserved = reserved + qty
P4 → D3: DELETE cart_items
P4 → D6: INSERT history(pending_payment)
P4 → مشتری: order_number, final_amount, status=pending_payment
```

**کنترل‌ها:** قیمت پایه از `products.price` و اختلاف گزینه‌ها از `product_option_values.price_delta` خوانده می‌شود؛ مبلغی که کلاینت بفرستد نادیده گرفته می‌شود؛ مقدارهای ارسالی باید مال همان محصول باشند و گروه‌های الزامی کامل باشند. همه این کارها در یک تراکنش انجام می‌شوند.

### ۴.۲ پرداخت موفق (P5)
```text
مشتری → P5: orderId
P5 → D4: بررسی مالکیت، status=pending_payment، payment_status≠paid
P5 → D5: INSERT payments(pending, authority)
P5 → درگاه: authority, amount
درگاه → P5: callback(authority, success)
P5 → D5: UPDATE status=paid, reference_id, verified_at
P5 → D4: UPDATE payment_status=paid, status=paid
P5 → D2: stock -= qty, reserved -= qty, sold_count += qty
P5 → D6: INSERT history(paid)
P5 → مشتری: outcome=success, referenceId
```

**کنترل‌ها:** `authority` یکتاست، وضعیت باید `pending` باشد و `UPDATE ... WHERE status='pending'` جلوی دوباره‌کاری را می‌گیرد. کل عملیات داخل تراکنش است و `stock >= qty` و `reserved >= qty` هم بررسی می‌شوند.

### ۴.۳ پرداخت ناموفق یا لغو (P5)
```text
درگاه → P5: callback(authority, failed | cancel)
P5 → D5: UPDATE status=failed | cancelled
P5 → D2: reserved -= qty (آزادسازی)
P5 → D4: payment_status=failed (یا status=cancelled)
P5 → D6: INSERT history(payment_failed | payment_cancelled)
P5 → مشتری: outcome=failed | cancelled
```

**نکته:** سفارش در `pending_payment` می‌ماند تا کاربر بتواند دوباره تلاش کند. در تلاش دوباره، `reserved` دوباره زیاد می‌شود.

---

## ۵. کنترل‌های امنیتی در جریان داده

| جریان | تهدید | کنترل |
|---|---|---|
| ورود | Brute Force | Rate Limit ۳۰ در ۱۵ دقیقه |
| ثبت‌نام | اسپم | Rate Limit ۲۰ در ساعت |
| جستجو | SQL Injection | Prepared Statement + تست خودکار |
| سبد/سفارش | دستکاری قیمت | قیمت فقط از DB؛ اختلاف گزینه‌ها هم از DB خوانده می‌شود |
| سبد/سفارش | انتخاب گزینه نامعتبر | بررسی تعلق مقدار به محصول، گروه و فعال بودن آن |
| سبد/سفارش | حذف گزینه الزامی | بررسی کامل بودن گروه‌های `is_required` در سرور |
| پرداخت | Callback جعلی | بررسی `authority`، وضعیت و تراکنش سمت سرور |
| پرداخت | دوباره‌کاری | Idempotency با وضعیت `paid` و `UPDATE ... WHERE pending` |
| پنل مدیریت | دسترسی غیرمجاز | `requireAdmin` + بررسی نقش در Session |
| آپلود | فایل مخرب | محدودیت MIME/حجم + نام‌گذاری امن |

---

## ۶. هر فرایند در کد کجاست؟

| فرایند DFD | ماژول کد |
|---|---|
| P1 | `src/services/auth.service.js`، `src/controllers/auth.controller.js` |
| P2 | `src/controllers/products.controller.js`، `src/models/product.model.js` |
| P3 | `src/controllers/cart.controller.js`، `src/models/cart.model.js` |
| P4 | `src/controllers/orders.controller.js`، `src/models/order.model.js` |
| P5 | `src/controllers/payments.controller.js`، `src/services/payment.service.js` |
| P6 | `src/controllers/admin.controller.js`، صفحات `public/admin/` |
