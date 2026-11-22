class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

const errors = {
  badRequest: (message = 'درخواست نامعتبر است.', code = 'BAD_REQUEST', details = null) =>
    new AppError(message, 400, code, details),
  unauthorized: (message = 'برای انجام این عملیات باید وارد حساب خود شوید.', code = 'UNAUTHORIZED') =>
    new AppError(message, 401, code),
  forbidden: (message = 'شما اجازه دسترسی به این بخش را ندارید.', code = 'FORBIDDEN') =>
    new AppError(message, 403, code),
  notFound: (message = 'موردی یافت نشد.', code = 'NOT_FOUND') =>
    new AppError(message, 404, code),
  conflict: (message = 'این عملیات با وضعیت فعلی سیستم سازگار نیست.', code = 'CONFLICT') =>
    new AppError(message, 409, code),
  validation: (message = 'اطلاعات ارسالی معتبر نیست.', details = null) =>
    new AppError(message, 422, 'VALIDATION_ERROR', details),
  tooMany: (message = 'تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.') =>
    new AppError(message, 429, 'TOO_MANY_REQUESTS'),
};

module.exports = { AppError, errors };
