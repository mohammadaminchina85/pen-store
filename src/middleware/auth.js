const { getDb } = require('../database/db');
const { errors } = require('../utils/errors');

function loadUser(req, res, next) {
  try {
    if (req.session && req.session.userId) {
      const user = getDb()
        .prepare('SELECT id, first_name, last_name, phone, email, role, created_at FROM users WHERE id = ?')
        .get(req.session.userId);
      if (user) {
        req.user = user;
      } else {
        delete req.session.userId;
      }
    }
    next();
  } catch (error) {
    next(error);
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return next(errors.unauthorized());
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return next(errors.unauthorized('برای ورود به پنل مدیریت باید با حساب مدیر وارد شوید.', 'ADMIN_LOGIN_REQUIRED'));
  }
  if (req.user.role !== 'admin') {
    return next(errors.forbidden('دسترسی به پنل مدیریت فقط برای مدیر مجاز است.', 'ADMIN_ONLY'));
  }
  return next();
}

/** CSRF ساده: برای درخواست‌های POST/PATCH/DELETE، Origin را با host مقایسه می‌کنم. */
function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (!origin) return next(); // درخواست‌های غیرمرورگری (تست/CLI)
  try {
    const url = new URL(origin);
    if (url.host === req.get('host')) return next();
  } catch {
    /* invalid origin */
  }
  return next(errors.forbidden('درخواست از منبع نامعتبر رد شد.', 'INVALID_ORIGIN'));
}

module.exports = { loadUser, requireAuth, requireAdmin, sameOrigin };
