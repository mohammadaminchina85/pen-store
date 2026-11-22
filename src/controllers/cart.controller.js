const { sendOk, asyncHandler, parseBody } = require('../utils/http');
const { cartItemSchema, cartUpdateSchema } = require('../utils/schemas');
const cartModel = require('../models/cart.model');

function owner(req) {
  return { userId: req.user ? req.user.id : null, sessionId: req.sessionID };
}

const getCart = asyncHandler(async (req, res) => {
  const { userId, sessionId } = owner(req);
  return sendOk(res, { cart: cartModel.getCart(userId, sessionId) });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity, optionValueIds } = parseBody(cartItemSchema, req.body);
  const { userId, sessionId } = owner(req);
  const cart = cartModel.addItem(userId, sessionId, productId, quantity, optionValueIds);
  return sendOk(res, { cart, message: 'محصول به سبد خرید اضافه شد.' }, 201);
});

const updateItem = asyncHandler(async (req, res) => {
  const { quantity } = parseBody(cartUpdateSchema, req.body);
  const { userId, sessionId } = owner(req);
  const cart = cartModel.updateItem(userId, sessionId, req.params.id, quantity);
  return sendOk(res, { cart, message: 'تعداد محصول به‌روزرسانی شد.' });
});

const removeItem = asyncHandler(async (req, res) => {
  const { userId, sessionId } = owner(req);
  const cart = cartModel.removeItem(userId, sessionId, req.params.id);
  return sendOk(res, { cart, message: 'محصول از سبد خرید حذف شد.' });
});

const count = asyncHandler(async (req, res) => {
  const { userId, sessionId } = owner(req);
  return sendOk(res, { count: cartModel.count(userId, sessionId) });
});

module.exports = { getCart, addItem, updateItem, removeItem, count };
