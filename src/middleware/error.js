const { AppError } = require('../utils/errors');

function notFoundHandler(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({
      ok: false,
      error: { code: 'NOT_FOUND', message: 'مسیر API موردنظر یافت نشد.' },
    });
  }
  return res.status(404).sendFile('404.html', { root: 'public' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(error, req, res, next) {
  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'خطای داخلی سرور رخ داد. لطفاً دوباره تلاش کنید.';
  let details = null;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    code = error.code;
    message = error.message;
    details = error.details;
  } else if (error && error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    statusCode = 409;
    code = 'DUPLICATE_VALUE';
    message = 'مقداری تکراری وارد شده است.';
  } else if (error && error.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
    statusCode = 409;
    code = 'FOREIGN_KEY_ERROR';
    message = 'این عملیات با ارتباط بین داده‌ها سازگار نیست.';
  } else if (error && error.code === 'SQLITE_CONSTRAINT_CHECK') {
    statusCode = 422;
    code = 'CONSTRAINT_ERROR';
    message = 'مقدار واردشده با محدودیت‌های پایگاه داده سازگار نیست.';
  } else if (error && error.name === 'MulterError') {
    statusCode = 400;
    code = 'UPLOAD_ERROR';
    message = error.code === 'LIMIT_FILE_SIZE' ? 'حجم تصویر نباید بیشتر از ۳ مگابایت باشد.' : 'آپلود تصویر انجام نشد.';
  }

  if (statusCode >= 500) {
    console.error('[PEN STORE ERROR]', error);
  }

  if (req.path.startsWith('/api/')) {
    return res.status(statusCode).json({
      ok: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    });
  }

  return res.status(statusCode).json({ ok: false, error: { code, message } });
}

module.exports = { notFoundHandler, errorHandler };
