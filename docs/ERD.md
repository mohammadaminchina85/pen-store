# نمودار موجودیت-رابطه (ERD) — PEN STORE

این نمودار با **Mermaid** نوشته شده و در GitHub، VS Code و بسیاری از نمایشگرهای Markdown رندر می‌شود. برای مشاهده سریع می‌توانید فایل را در <https://mermaid.live> باز کنید.

```mermaid
erDiagram
    USERS ||--o| CARTS : "سبد خرید"
    USERS ||--o{ ORDERS : "ثبت سفارش"
    CATEGORIES ||--o{ PRODUCTS : "شامل محصول"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "گالری تصاویر"
    PRODUCTS ||--o{ PRODUCT_OPTIONS : "گروه‌های گزینه"
    PRODUCT_OPTIONS ||--|{ PRODUCT_OPTION_VALUES : "مقدارهای گزینه"
    CARTS ||--o{ CART_ITEMS : "اقلام سبد"
    PRODUCTS ||--o{ CART_ITEMS : "در سبد"
    CART_ITEMS ||--o{ CART_ITEM_OPTIONS : "گزینه‌های قلم سبد"
    PRODUCT_OPTIONS ||--o{ CART_ITEM_OPTIONS : "گزینه انتخاب‌شده"
    ORDERS ||--|{ ORDER_ITEMS : "اقلام سفارش"
    PRODUCTS ||--o{ ORDER_ITEMS : "در سفارش"
    ORDER_ITEMS ||--o{ ORDER_ITEM_OPTIONS : "Snapshot گزینه‌ها"
    ORDERS ||--o{ PAYMENTS : "تراکنش پرداخت"
    ORDERS ||--o{ ORDER_STATUS_HISTORY : "تاریخچه وضعیت"

    USERS {
        INTEGER id PK
        TEXT first_name
        TEXT last_name
        TEXT phone UK
        TEXT email UK
        TEXT password_hash
        TEXT role "customer | admin"
        TEXT created_at
    }

    CATEGORIES {
        INTEGER id PK
        TEXT name UK
        TEXT slug UK
        TEXT description
        TEXT created_at
    }

    PRODUCTS {
        INTEGER id PK
        INTEGER category_id FK
        TEXT name
        TEXT slug UK
        TEXT description
        INTEGER price
        INTEGER stock
        INTEGER reserved
        TEXT image
        TEXT brand
        TEXT material
        TEXT ink_color
        TEXT tip_size
        INTEGER warranty_months
        INTEGER is_featured
        INTEGER is_active
        INTEGER sold_count
        TEXT created_at
    }

    PRODUCT_IMAGES {
        INTEGER id PK
        INTEGER product_id FK
        TEXT image
        TEXT alt
        INTEGER sort_order
    }

    PRODUCT_OPTIONS {
        INTEGER id PK
        INTEGER product_id FK
        TEXT name
        TEXT slug "UK با product_id"
        TEXT kind "body_color | ink_color"
        INTEGER is_required
        INTEGER sort_order
    }

    PRODUCT_OPTION_VALUES {
        INTEGER id PK
        INTEGER option_id FK
        TEXT label
        TEXT value "UK با option_id"
        TEXT color_hex
        INTEGER price_delta
        INTEGER is_active
        INTEGER sort_order
    }

    CARTS {
        INTEGER id PK
        INTEGER user_id FK
        TEXT session_id UK
        TEXT created_at
        TEXT updated_at
    }

    CART_ITEMS {
        INTEGER id PK
        INTEGER cart_id FK
        INTEGER product_id FK
        INTEGER quantity
        TEXT variant_key "ترکیب گزینه‌ها"
        TEXT created_at
    }

    CART_ITEM_OPTIONS {
        INTEGER id PK
        INTEGER cart_item_id FK
        INTEGER option_id FK
        INTEGER option_value_id FK
    }

    ORDERS {
        INTEGER id PK
        INTEGER user_id FK
        TEXT order_number UK
        INTEGER total_amount
        INTEGER shipping_cost
        INTEGER final_amount
        TEXT status
        TEXT payment_status
        INTEGER stock_reserved
        TEXT recipient_name
        TEXT phone
        TEXT email
        TEXT province
        TEXT city
        TEXT address
        TEXT postal_code
        TEXT description
        TEXT created_at
        TEXT updated_at
    }

    ORDER_ITEMS {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER product_id FK
        TEXT product_name "Snapshot تاریخی"
        INTEGER unit_price "Snapshot تاریخی"
        INTEGER quantity
        INTEGER subtotal
        TEXT variant_key "Snapshot ترکیب گزینه‌ها"
    }

    ORDER_ITEM_OPTIONS {
        INTEGER id PK
        INTEGER order_item_id FK
        INTEGER option_id "بدون FK عمدی"
        INTEGER option_value_id "بدون FK عمدی"
        TEXT option_name "Snapshot"
        TEXT value_label "Snapshot"
        TEXT value_hex "Snapshot"
        INTEGER price_delta "Snapshot"
        INTEGER sort_order
    }

    PAYMENTS {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER amount
        TEXT authority UK
        TEXT reference_id UK
        TEXT gateway
        TEXT status
        TEXT created_at
        TEXT verified_at
    }

    ORDER_STATUS_HISTORY {
        INTEGER id PK
        INTEGER order_id FK
        TEXT status
        TEXT note
        TEXT created_at
    }

    SESSIONS {
        TEXT sid PK
        TEXT sess
        INTEGER expires_at
    }
```

> جدول `sessions` یک جدول زیرساختی برای ذخیره نشست‌های Express است و رابطه تجاری با دیگر جدول‌ها ندارد؛ به همین دلیل در نمودار بدون اتصال نمایش داده شده است.

---

## ۱. کاردینالیتی روابط

| رابطه | نوع | توضیح |
|---|---|---|
| `users` → `carts` | یک‌به‌صفر یا یک | هر کاربر حداکثر یک سبد دارد |
| `users` → `orders` | یک‌به‌چند | هر کاربر می‌تواند چند سفارش ثبت کند |
| `categories` → `products` | یک‌به‌چند | هر محصول دقیقاً یک دسته دارد |
| `products` → `product_images` | یک‌به‌چند | هر محصول چند تصویر گالری دارد |
| `products` → `product_options` | یک‌به‌چند | هر محصول می‌تواند چند گروه گزینه (رنگ بدنه/جوهر) داشته باشد |
| `product_options` → `product_option_values` | یک‌به‌چند اجباری | هر گروه گزینه حداقل یک مقدار دارد |
| `carts` → `cart_items` | یک‌به‌چند | هر سبد چند قلم دارد |
| `products` → `cart_items` | یک‌به‌چند | یک محصول در چند سبد می‌تواند باشد |
| `cart_items` → `cart_item_options` | یک‌به‌چند | هر قلم سبد گزینه‌های انتخاب‌شده خود را دارد |
| `product_options` → `cart_item_options` | یک‌به‌چند | هر گزینه می‌تواند در چند قلم سبد انتخاب شود |
| `orders` → `order_items` | یک‌به‌چند اجباری | هر سفارش حداقل یک قلم دارد |
| `products` → `order_items` | یک‌به‌چند | یک محصول در چند سفارش ظاهر می‌شود |
| `order_items` → `order_item_options` | یک‌به‌چند | هر قلم سفارش Snapshot گزینه‌های خود را دارد |
| `orders` → `payments` | یک‌به‌چند | هر سفارش می‌تواند چند تلاش پرداخت داشته باشد |
| `orders` → `order_status_history` | یک‌به‌چند | هر سفارش چند رکورد تاریخچه دارد |

---

## ۲. کلیدها و قیود مهم

### کلیدهای اصلی
همه جدول‌ها `id INTEGER PRIMARY KEY AUTOINCREMENT` دارند، به‌جز `sessions` که `sid TEXT PRIMARY KEY` است.

### کلیدهای یکتا
- `users.phone`، `users.email`
- `categories.name`، `categories.slug`
- `products.slug`
- `orders.order_number`
- `payments.authority`، `payments.reference_id`
- `carts.user_id`، `carts.session_id`
- ترکیب `product_options(product_id, slug)`
- ترکیب `product_option_values(option_id, value)`
- ترکیب `cart_items(cart_id, product_id, variant_key)`
- ترکیب `cart_item_options(cart_item_id, option_id)`
- ترکیب `order_items(order_id, product_id, variant_key)`

### کلیدهای خارجی و رفتار حذف

| FK | جدول مبدأ | رفتار حذف | دلیل |
|---|---|---|---|
| `category_id` | products | `RESTRICT` | دسته دارای محصول حذف نشود |
| `product_id` | product_images | `CASCADE` | حذف محصول، تصاویرش را پاک کند |
| `product_id` | product_options | `CASCADE` | حذف محصول، گروه‌های گزینه‌اش را پاک کند |
| `option_id` | product_option_values | `CASCADE` | حذف گروه، مقدارهایش را پاک کند |
| `user_id` | carts | `CASCADE` | حذف کاربر، سبدش را پاک کند |
| `cart_id` | cart_items | `CASCADE` | حذف سبد، اقلامش را پاک کند |
| `product_id` | cart_items | `CASCADE` | حذف محصول، از سبدها پاک شود |
| `cart_item_id` | cart_item_options | `CASCADE` | حذف قلم سبد، گزینه‌هایش را پاک کند |
| `option_id` | cart_item_options | `CASCADE` | حذف گزینه، انتخاب‌های سبد را پاک کند |
| `option_value_id` | cart_item_options | `CASCADE` | حذف مقدار، انتخاب‌های سبد را پاک کند |
| `user_id` | orders | `RESTRICT` | سفارش تاریخی کاربر حذف نشود |
| `order_id` | order_items | `CASCADE` | حذف سفارش، اقلامش را پاک کند |
| `product_id` | order_items | `RESTRICT` | محصولی که در سفارش است حذف نشود |
| `order_item_id` | order_item_options | `CASCADE` | حذف قلم سفارش، Snapshot گزینه‌هایش را پاک کند |
| `order_id` | payments | `CASCADE` | حذف سفارش، پرداخت‌هایش را پاک کند |
| `order_id` | order_status_history | `CASCADE` | حذف سفارش، تاریخچه‌اش را پاک کند |

> در عمل، حذف محصول در پنل مدیریت به‌صورت **حذف نرم** (`is_active = 0`) انجام می‌شود اگر در سفارش استفاده شده باشد؛ در غیر این صورت حذف فیزیکی مجاز است.

---

## ۳. چرا `order_items` و `order_item_options` داده را تکرار می‌کنند؟

اگر قیمت محصول بعداً تغییر کند، سفارش قدیمی باید مبلغ زمان خرید را نشان دهد. اگر نام محصول تغییر کند، فاکتور قدیمی باید نام زمان خرید را حفظ کند. به همین ترتیب، اگر گزینه‌های رنگ محصول ویرایش یا حذف شوند، سفارش قدیمی باید رنگ انتخاب‌شده در زمان خرید را نشان دهد. بنابراین:

```text
order_items.product_name       ← نام لحظه خرید
order_items.unit_price         ← قیمت لحظه خرید (پایه + اختلاف گزینه‌ها)
order_items.subtotal           ← unit_price × quantity
order_items.variant_key        ← ترکیب گزینه‌های لحظه خرید
order_item_options.option_name ← نام گروه در لحظه خرید
order_item_options.value_label ← برچسب مقدار در لحظه خرید
order_item_options.value_hex   ← رنگ در لحظه خرید
order_item_options.price_delta ← اختلاف قیمت در لحظه خرید
```

این یک **Snapshot عمدی** است و نقض 3NF محسوب نمی‌شود؛ زیرا وابستگی به سفارش (نه به محصول جاری) دارد. عمداً `option_id` و `option_value_id` در `order_item_options` بدون FK هستند تا حذف گزینه‌های محصول، سابقه سفارش را از بین نبرد.

---

## ۴. مسیرهای اصلی داده

```text
Cart → Order → Order_Item → Order_Item_Option (Snapshot)
  │        │
  │        └── Order_Status_History
  └── Cart_Item → Cart_Item_Option
        │
        └── Product → Category
              ├── Product_Image
              └── Product_Option → Product_Option_Value
```

- سبد خرید موقت است و پس از ثبت سفارش خالی می‌شود.
- سفارش ماندگار است و اقلام و گزینه‌های آن Snapshot دارند.
- هر ترکیب گزینه‌ها با `variant_key` از ترکیب دیگر جدا می‌شود؛ دو رنگ از یک محصول دو قلم مستقل هستند.
- پرداخت‌ها به سفارش متصل‌اند و می‌توانند چند تلاش داشته باشند.
- تاریخچه وضعیت، خط زمانی سفارش را می‌سازد.

---

## ۵. نمودار وضعیت سفارش

```mermaid
stateDiagram-v2
    [*] --> pending_payment : ثبت سفارش + رزرو موجودی
    pending_payment --> paid : پرداخت موفق
    pending_payment --> cancelled : لغو مشتری / لغو پرداخت
    pending_payment --> pending_payment : پرداخت ناموفق (رزرو آزاد، تلاش دوباره)
    paid --> processing : شروع آماده‌سازی
    paid --> cancelled : لغو مدیر
    processing --> shipped : تحویل به پست
    processing --> cancelled : لغو مدیر
    shipped --> delivered : تحویل به مشتری
    delivered --> [*]
    cancelled --> [*]
```

**نکته:** پرداخت ناموفق، وضعیت سفارش را در `pending_payment` نگه می‌دارد تا کاربر بتواند دوباره تلاش کند؛ اما `payment_status` به `failed` تغییر می‌کند و رزرو آزاد می‌شود.
