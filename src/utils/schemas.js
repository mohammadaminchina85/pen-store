const { z } = require('zod');

const persianMessage = {
  required: (label) => `${label} الزامی است.`,
  min: (label, n) => `${label} باید حداقل ${n} کاراکتر باشد.`,
  max: (label, n) => `${label} نباید بیشتر از ${n} کاراکتر باشد.`,
};

const phone = z
  .string()
  .trim()
  .regex(/^09\d{9}$/, 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('ایمیل واردشده معتبر نیست.')
  .max(120, persianMessage.max('ایمیل', 120));

const password = z
  .string()
  .min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد.')
  .max(72, 'رمز عبور نباید بیشتر از ۷۲ کاراکتر باشد.')
  .regex(/[A-Za-z]/, 'رمز عبور باید حداقل یک حرف داشته باشد.')
  .regex(/\d/, 'رمز عبور باید حداقل یک رقم داشته باشد.');

const registerSchema = z.object({
  firstName: z.string().trim().min(2, persianMessage.min('نام', 2)).max(50, persianMessage.max('نام', 50)),
  lastName: z.string().trim().min(2, persianMessage.min('نام خانوادگی', 2)).max(50, persianMessage.max('نام خانوادگی', 50)),
  phone,
  email,
  password,
});

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'ایمیل یا شماره موبایل را وارد کنید.').max(120),
  password: z.string().min(1, 'رمز عبور را وارد کنید.').max(72),
});

const cartItemSchema = z.object({
  productId: z.coerce.number().int().positive('شناسه محصول معتبر نیست.'),
  quantity: z.coerce.number().int().min(1, 'تعداد باید حداقل ۱ باشد.').max(10, 'حداکثر تعداد هر محصول ۱۰ عدد است.'),
  optionValueIds: z
    .array(z.coerce.number().int().positive('شناسه گزینه معتبر نیست.'))
    .max(8, 'حداکثر ۸ گزینه برای هر محصول قابل انتخاب است.')
    .optional()
    .default([]),
});

const cartUpdateSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'تعداد باید حداقل ۱ باشد.').max(10, 'حداکثر تعداد هر محصول ۱۰ عدد است.'),
});

const orderSchema = z.object({
  recipientName: z.string().trim().min(3, 'نام گیرنده را کامل وارد کنید.').max(100, persianMessage.max('نام گیرنده', 100)),
  phone,
  email,
  province: z.string().trim().min(2, 'استان را انتخاب کنید.').max(50),
  city: z.string().trim().min(2, 'شهر را وارد کنید.').max(50),
  address: z.string().trim().min(10, 'آدرس کامل باید حداقل ۱۰ کاراکتر باشد.').max(500, persianMessage.max('آدرس', 500)),
  postalCode: z.string().trim().regex(/^\d{10}$/, 'کد پستی باید دقیقاً ۱۰ رقم باشد.'),
  description: z.string().trim().max(500, persianMessage.max('توضیحات', 500)).optional().default(''),
});

const paymentRequestSchema = z.object({
  orderId: z.coerce.number().int().positive('شناسه سفارش معتبر نیست.'),
});

const paymentCallbackSchema = z.object({
  authority: z.string().trim().min(8, 'شناسه پرداخت معتبر نیست.').max(120),
  result: z.enum(['success', 'failed', 'cancel', 'cancelled'], {
    errorMap: () => ({ message: 'نتیجه پرداخت معتبر نیست.' }),
  }),
});

const categorySchema = z.object({
  name: z.string().trim().min(2, persianMessage.min('نام دسته‌بندی', 2)).max(60, persianMessage.max('نام دسته‌بندی', 60)),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[\p{L}\p{N}-]+$/u, 'نامک فقط می‌تواند شامل حروف، اعداد و خط تیره باشد.')
    .optional(),
  description: z.string().trim().max(300, persianMessage.max('توضیحات', 300)).optional().default(''),
});

const optionValueSchema = z.object({
  label: z.string().trim().min(1, 'برچسب گزینه الزامی است.').max(40, persianMessage.max('برچسب گزینه', 40)),
  value: z
    .string()
    .trim()
    .max(60)
    .regex(/^[\p{L}\p{N}-]*$/u, 'شناسه گزینه فقط می‌تواند شامل حروف، اعداد و خط تیره باشد.')
    .optional()
    .default(''),
  colorHex: z
    .string()
    .trim()
    .regex(/^$|^#[0-9a-fA-F]{6}$/, 'کد رنگ باید به شکل #RRGGBB باشد.')
    .optional()
    .default(''),
  priceDelta: z.coerce
    .number()
    .int()
    .min(0, 'اختلاف قیمت نمی‌تواند منفی باشد.')
    .max(100000000)
    .optional()
    .default(0),
});

const productOptionSchema = z.object({
  name: z.string().trim().min(2, persianMessage.min('نام گزینه', 2)).max(40, persianMessage.max('نام گزینه', 40)),
  slug: z
    .string()
    .trim()
    .max(60)
    .regex(/^[\p{L}\p{N}-]*$/u, 'نامک گزینه فقط می‌تواند شامل حروف، اعداد و خط تیره باشد.')
    .optional()
    .default(''),
  kind: z.enum(['body_color', 'ink_color', 'page_count'], {
    errorMap: () => ({ message: 'نوع گزینه باید رنگ بدنه، رنگ جوهر یا تعداد برگ باشد.' }),
  }),
  isRequired: z.boolean().optional().default(true),
  values: z.array(optionValueSchema).min(1, 'هر گروه گزینه باید حداقل یک مقدار داشته باشد.').max(12),
});

const productOptionsSchema = z
  .array(productOptionSchema)
  .max(4, 'حداکثر ۴ گروه گزینه برای هر محصول مجاز است.')
  .refine((items) => new Set(items.map((item) => item.kind)).size === items.length, {
    message: 'هر نوع گزینه (رنگ بدنه / رنگ جوهر / تعداد برگ) فقط یک بار قابل تعریف است.',
  });

const adminProductSchema = z.object({
  name: z.string().trim().min(2, persianMessage.min('نام محصول', 2)).max(120, persianMessage.max('نام محصول', 120)),
  categoryId: z.coerce.number().int().positive('دسته‌بندی را انتخاب کنید.'),
  description: z.string().trim().min(10, 'توضیحات محصول باید حداقل ۱۰ کاراکتر باشد.').max(3000, persianMessage.max('توضیحات', 3000)),
  price: z.coerce.number().int().min(0, 'قیمت نمی‌تواند منفی باشد.').max(1000000000),
  stock: z.coerce.number().int().min(0, 'موجودی نمی‌تواند منفی باشد.').max(1000000),
  image: z.string().trim().min(1, 'تصویر محصول الزامی است.').max(500),
  brand: z.string().trim().max(60).optional().default(''),
  material: z.string().trim().max(60).optional().default(''),
  inkColor: z.string().trim().max(60).optional().default(''),
  tipSize: z.string().trim().max(60).optional().default(''),
  warrantyMonths: z.coerce.number().int().min(0).max(120).optional().default(12),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[\p{L}\p{N}-]*$/u, 'نامک فقط می‌تواند شامل حروف، اعداد و خط تیره باشد.')
    .optional(),
  images: z.array(z.string().trim().min(1).max(500)).max(5).optional().default([]),
  options: productOptionsSchema.optional(),
});

const orderStatusSchema = z.object({
  status: z.enum(['processing', 'shipped', 'delivered', 'cancelled'], {
    errorMap: () => ({ message: 'وضعیت انتخاب‌شده معتبر نیست.' }),
  }),
  note: z.string().trim().max(300).optional().default(''),
});

const inventorySchema = z.object({
  stock: z.coerce.number().int().min(0, 'موجودی نمی‌تواند منفی باشد.').max(1000000),
});

module.exports = {
  registerSchema,
  loginSchema,
  cartItemSchema,
  cartUpdateSchema,
  orderSchema,
  paymentRequestSchema,
  paymentCallbackSchema,
  categorySchema,
  adminProductSchema,
  orderStatusSchema,
  inventorySchema,
};
