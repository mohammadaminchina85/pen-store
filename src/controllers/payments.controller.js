const { sendOk, asyncHandler, parseBody } = require('../utils/http');
const { paymentRequestSchema, paymentCallbackSchema } = require('../utils/schemas');
const paymentService = require('../services/payment.service');

const request = asyncHandler(async (req, res) => {
  const { orderId } = parseBody(paymentRequestSchema, req.body);
  const result = paymentService.requestPayment(req.user.id, orderId);
  return sendOk(res, {
    ...result,
    message: 'درخواست پرداخت ایجاد شد. به درگاه آزمایشی منتقل می‌شوید.',
  });
});

const callback = asyncHandler(async (req, res) => {
  const { authority, result } = parseBody(paymentCallbackSchema, req.body);
  const outcome = paymentService.processCallback(authority, result);
  return sendOk(res, {
    outcome,
    message:
      outcome.outcome === 'success'
        ? 'پرداخت با موفقیت تأیید شد.'
        : outcome.outcome === 'already-paid' || outcome.outcome === 'already-processed'
          ? 'این تراکنش قبلاً پردازش شده است.'
          : 'پرداخت تأیید نشد.',
  });
});

const sandboxInfo = asyncHandler(async (req, res) => {
  return sendOk(res, { payment: paymentService.sandboxInfo(req.params.authority) });
});

const status = asyncHandler(async (req, res) => {
  const isAdmin = req.user && req.user.role === 'admin';
  const payment = paymentService.getStatus(
    req.params.id,
    req.user ? req.user.id : null,
    isAdmin
  );
  return sendOk(res, { payment });
});

module.exports = { request, callback, sandboxInfo, status };
