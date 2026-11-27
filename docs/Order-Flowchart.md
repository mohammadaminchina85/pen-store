# فلوچارت سفارش، پرداخت و کنترل موجودی

این سند مسیر «افزودن به سبد → ثبت سفارش → پرداخت آزمایشی → نتیجه» را همراه با خطاها و تغییرات موجودی نشان می‌دهد. اگر فقط یک فایل از مستندات را بخواهید بخوانید، همین است.

---

## ۱. فلوچارت اصلی

```mermaid
flowchart TD
    A["مشتری محصول را انتخاب می‌کند<br/>و در صورت وجود، رنگ بدنه/جوهر یا تعداد برگ را برمی‌گزیند"] --> A1{"گزینه‌های الزامی<br/>کامل و معتبرند؟"}
    A1 -- "خیر" --> A2["خطای 400<br/>انتخاب گزینه نامعتبر"]
    A1 -- "بله" --> B["افزودن به سبد<br/>POST /api/cart/items + optionValueIds"]
    B --> C{"موجودی قابل فروش<br/>stock - reserved کافی است؟"}
    C -- "خیر" --> C1["خطای 409<br/>موجودی کافی نیست"]
    C -- "بله" --> D["سبد به‌روزرسانی می‌شود<br/>variant_key و قیمت واحد با اختلاف گزینه‌ها"]

    D --> E["ورود / ثبت‌نام"]
    E --> F["تکمیل اطلاعات ارسال<br/>و ثبت سفارش"]
    F --> G{"سبد خالی است؟"}
    G -- "بله" --> G1["خطای 400<br/>سبد خرید خالی است"]
    G -- "خیر" --> H{"قیمت، موجودی و گزینه‌ها<br/>در سرور معتبرند؟"}
    H -- "خیر" --> H1["خطای 409<br/>اصلاح سبد لازم است"]
    H -- "بله" --> I["محاسبه subtotal + shipping<br/>ساخت شماره سفارش یکتا"]
    I --> J["درج orders + order_items<br/>نام، قیمت و variant_key به‌صورت Snapshot<br/>درج order_item_options"]
    J --> K["reserved += qty<br/>stock_reserved = 1"]
    K --> L["خالی کردن سبد<br/>ثبت تاریخچه pending_payment"]
    L --> M["نمایش صفحه پرداخت<br/>مبلغ نهایی"]

    M --> N["POST /api/payments/request"]
    N --> O{"سفارش قابل پرداخت است؟"}
    O -- "پرداخت‌شده" --> O1["خطای ALREADY_PAID"]
    O -- "لغو/وضعیت نامعتبر" --> O2["خطای NOT_PAYABLE"]
    O -- "بله" --> P{"تراکنش pending<br/>وجود دارد؟"}
    P -- "بله" --> P1["استفاده مجدد از authority"]
    P -- "خیر" --> P2["رزرو مجدد در صورت نیاز<br/>ایجاد payments(pending)"]
    P1 --> Q["انتقال به درگاه آزمایشی"]
    P2 --> Q

    Q --> R{"نتیجه انتخاب‌شده"}
    R -- "موفق" --> S["Callback success"]
    R -- "ناموفق" --> T["Callback failed"]
    R -- "لغو" --> U["Callback cancel"]

    S --> V{"پرداخت قبلاً paid شده؟"}
    V -- "بله" --> V1["already-paid<br/>موجودی دوباره کم نمی‌شود"]
    V -- "خیر" --> W{"تراکنش هنوز pending است؟"}
    W -- "خیر" --> W1["already-processed"]
    W -- "بله" --> X["UPDATE payment = paid<br/>reference_id"]
    X --> Y{"stock >= qty و<br/>reserved >= qty؟"}
    Y -- "خیر" --> Y1["جبران: payment=failed<br/>آزادسازی رزرو<br/>ثبت تاریخچه"]
    Y -- "بله" --> Z["stock -= qty<br/>reserved -= qty<br/>sold_count += qty"]
    Z --> AA["order = paid<br/>ثبت تاریخچه"]
    AA --> AB["نمایش نتیجه موفق<br/>کد پیگیری"]

    T --> AC["payment = failed<br/>reserved -= qty<br/>order.payment_status = failed"]
    AC --> AD["امکان تلاش دوباره<br/>order در pending_payment"]
    AD --> N

    U --> AE["payment = cancelled<br/>reserved -= qty<br/>order = cancelled"]
    AE --> AF["نمایش نتیجه لغو"]

    AB --> AG["حساب کاربری<br/>پیگیری سفارش"]
    AD --> AG
    AF --> AG
```

---

## ۲. نمودار توالی پرداخت

```mermaid
sequenceDiagram
    autonumber
    participant C as مشتری
    participant B as مرورگر
    participant S as سرور Express
    participant DB as SQLite
    participant G as درگاه آزمایشی

    C->>B: ثبت سفارش
    B->>S: POST /api/orders
    S->>DB: BEGIN + INSERT orders/order_items/order_item_options + رزرو
    DB-->>S: order_number
    S-->>B: سفارش و مبلغ نهایی
    B->>S: POST /api/payments/request
    S->>DB: INSERT payments(pending, authority)
    S-->>B: authority + paymentUrl
    B->>G: باز کردن sandbox-gateway.html
    G->>S: GET /api/payments/sandbox/:authority
    S-->>G: مبلغ و شماره سفارش
    C->>G: انتخاب «پرداخت موفق»
    G->>S: POST /api/payments/callback { authority, result: success }
    S->>DB: BEGIN + payment=paid + کاهش stock/reserved
    DB-->>S: تأیید
    S-->>G: outcome=success + referenceId
    G->>B: انتقال به payment-result.html
    B->>S: GET /api/orders/:id
    S-->>B: وضعیت paid + کد پیگیری
```

---

## ۳. قواعد وضعیت

### وضعیت سفارش
| وضعیت | معنا | قابل پرداخت؟ |
|---|---|---|
| `pending_payment` | ثبت شده، منتظر پرداخت | بله |
| `paid` | پرداخت موفق | خیر |
| `processing` | در حال آماده‌سازی | خیر |
| `shipped` | ارسال شده | خیر |
| `delivered` | تحویل شده | خیر |
| `cancelled` | لغو شده | خیر |

### وضعیت پرداخت
| وضعیت | معنا |
|---|---|
| `pending` | در انتظار نتیجه |
| `paid` | تأییدشده |
| `failed` | ناموفق |
| `cancelled` | لغو شده |

### انتقال‌های مجاز مدیریت
```text
pending_payment → cancelled
paid            → processing | cancelled
processing      → shipped | cancelled
shipped         → delivered
delivered       → (پایان)
cancelled       → (پایان)
```

**قواعد:**
- تا وقتی `payment_status != paid` باشد، تغییر به `processing`، `shipped` یا `delivered` ممنوع است.
- سفارش `cancelled` دیگر تغییر نمی‌کند.
- تغییر به همان وضعیت فعلی، خطای 409 می‌دهد.

---

## ۴. سناریوهای خطا

| سناریو | نتیجه | موجودی |
|---|---|---|
| سبد خالی | 400 `BAD_REQUEST` | بدون تغییر |
| محصول غیرفعال | 409 `CONFLICT` | بدون تغییر |
| گزینه الزامی انتخاب نشده | 400 `BAD_REQUEST` | بدون تغییر |
| گزینه متعلق به محصول دیگر | 400 `BAD_REQUEST` | بدون تغییر |
| موجودی ناکافی هنگام ثبت | 409 `CONFLICT` | بدون تغییر |
| پرداخت ناموفق | `payment_status=failed`، سفارش `pending_payment` | رزرو آزاد |
| لغو توسط مشتری | سفارش `cancelled` | رزرو آزاد |
| لغو توسط مدیر | سفارش `cancelled` | رزرو آزاد (اگر باقی مانده باشد) |
| Callback تکراری موفق | `already-paid` | بدون تغییر |
| Callback برای authority نامعتبر | 404 `NOT_FOUND` | بدون تغییر |
| تلاش پرداخت برای سفارش پرداخت‌شده | 409 `ALREADY_PAID` | بدون تغییر |
| خطای نهایی‌سازی موجودی | `failed` + آزادسازی + تاریخچه | بدون کاهش دوباره |

---

## ۵. محاسبه مبلغ

```text
unit_price = products.price + Σ(product_option_values.price_delta)
subtotal   = Σ (unit_price × cart_items.quantity)
shipping_cost =
    0                     اگر subtotal >= 2,000,000
    49,000                در غیر این صورت
final_amount = subtotal + shipping_cost
```

- قیمت‌ها و اختلاف گزینه‌ها همیشه از پایگاه داده خوانده می‌شوند.
- هر مبلغی که کلاینت بفرستد (`price`، `finalAmount`، `price_delta` و...) نادیده گرفته می‌شود.
- مبلغ در `orders` و `payments` ذخیره می‌شود تا حتی بعد از تغییر قیمت محصول، تراکنش قابل ردیابی باشد.

---

## ۶. Idempotency و هم‌زمانی

### Idempotency
- `payments.authority` یکتاست.
- `paymentModel.markStatus` فقط رکورد `pending` را عوض می‌کند:
  ```sql
  UPDATE payments SET status = 'paid', ...
  WHERE id = ? AND status = 'pending'
  ```
- اگر `changes = 0` باشد، یعنی تراکنش قبلاً پردازش شده و موجودی دوباره کم نمی‌شود.
- Callback تکراری، پاسخ `already-paid` یا `already-processed` می‌دهد.

### هم‌زمانی
- رزرو با شرط `(stock - reserved) >= qty` انجام می‌شود.
- کاهش نهایی با شرط `stock >= qty AND reserved >= qty` انجام می‌شود.
- کل عملیات داخل `db.transaction()` است؛ اگر خطایی بیاید، همه تغییرات برمی‌گردند.

---

## ۷. فایل‌های مرتبط

| فایل | نقش |
|---|---|
| `src/models/order.model.js` | ثبت سفارش، رزرو، لغو، تغییر وضعیت، نهایی‌سازی، Snapshot گزینه‌ها |
| `src/models/product-option.model.js` | اعتبارسنجی گزینه‌ها، ساخت `variant_key`، گزینه‌های سبد و سفارش |
| `src/services/payment.service.js` | درخواست پرداخت، Callback، Idempotency |
| `src/models/payment.model.js` | CRUD پرداخت و تغییر وضعیت |
| `src/controllers/orders.controller.js` | API سفارش |
| `src/controllers/payments.controller.js` | API پرداخت |
| `public/sandbox-gateway.html` | صفحه درگاه آزمایشی |
| `public/payment-result.html` | نمایش نتیجه |
| `public/assets/js/pages/sandbox.js` | ارسال Callback از درگاه |
| `public/assets/js/pages/checkout.js` | ثبت سفارش و انتقال به پرداخت |
