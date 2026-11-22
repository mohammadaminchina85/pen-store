const { sendOk, asyncHandler, parseBody } = require('../utils/http');
const { orderSchema } = require('../utils/schemas');
const { errors } = require('../utils/errors');
const orderModel = require('../models/order.model');

const create = asyncHandler(async (req, res) => {
  const payload = parseBody(orderSchema, req.body);
  const order = orderModel.createForUser(req.user.id, payload);
  return sendOk(
    res,
    {
      order,
      message: 'سفارش ثبت شد و موجودی برای پرداخت رزرو شد.',
    },
    201
  );
});

const list = asyncHandler(async (req, res) => {
  return sendOk(res, { orders: orderModel.listByUser(req.user.id) });
});

const detail = asyncHandler(async (req, res) => {
  const order = orderModel.getById(req.params.id, { userId: req.user.id });
  if (!order) throw errors.notFound('سفارش موردنظر یافت نشد.');
  return sendOk(res, { order });
});

const cancel = asyncHandler(async (req, res) => {
  const order = orderModel.cancelByUser(req.params.id, req.user.id);
  return sendOk(res, { order, message: 'سفارش لغو شد و موجودی رزرو آزاد شد.' });
});

module.exports = { create, list, detail, cancel };
