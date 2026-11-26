const { errors } = require('./errors');

/** پاسخ موفق با قالب { ok: true, data }. */
function sendOk(res, data, statusCode = 200) {
  return res.status(statusCode).json({ ok: true, data });
}

/** کنترلرهای async را می‌بندم تا خطاها به next بروند. */
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/** بدنه را با Zod اعتبارسنجی می‌کنم و خطاها را به پیام فارسی تبدیل می‌کنم. */
function parseBody(schema, body) {
  const result = schema.safeParse(body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
    throw errors.validation('اطلاعات ارسالی معتبر نیست.', details);
  }
  return result.data;
}

function pagination(query, defaults = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || defaults.page || 1);
  const limit = Math.min(
    48,
    Math.max(1, Number.parseInt(query.limit, 10) || defaults.limit || 12)
  );
  return { page, limit, offset: (page - 1) * limit };
}

module.exports = { sendOk, asyncHandler, parseBody, pagination };
