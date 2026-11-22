const rateLimit = require('express-rate-limit');
const config = require('../config');

const skip = () => config.isTest;

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip,
  message: { ok: false, error: { code: 'TOO_MANY_REQUESTS', message: 'تعداد درخواست‌ها بیش از حد مجاز است.' } },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip,
  message: { ok: false, error: { code: 'TOO_MANY_REQUESTS', message: 'تلاش‌های ورود بیش از حد مجاز است. ۱۵ دقیقه بعد دوباره تلاش کنید.' } },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip,
  message: { ok: false, error: { code: 'TOO_MANY_REQUESTS', message: 'تعداد ثبت‌نام‌ها از این IP بیش از حد مجاز است.' } },
});

const paymentLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip,
  message: { ok: false, error: { code: 'TOO_MANY_REQUESTS', message: 'تعداد درخواست‌های پرداخت بیش از حد مجاز است.' } },
});

module.exports = { generalLimiter, authLimiter, registerLimiter, paymentLimiter };
