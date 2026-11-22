const { sendOk, asyncHandler, parseBody } = require('../utils/http');
const { registerSchema, loginSchema } = require('../utils/schemas');
const authService = require('../services/auth.service');
const { errors } = require('../utils/errors');

const register = asyncHandler(async (req, res) => {
  const payload = parseBody(registerSchema, req.body);
  const user = await authService.register(req, payload);
  return sendOk(res, { user }, 201);
});

const login = asyncHandler(async (req, res) => {
  const payload = parseBody(loginSchema, req.body);
  const user = await authService.login(req, payload);
  return sendOk(res, { user });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req);
  res.clearCookie('pen.sid');
  return sendOk(res, { message: 'با موفقیت از حساب خود خارج شدید.' });
});

const me = asyncHandler(async (req, res) => {
  if (!req.user) throw errors.unauthorized('وارد حساب خود نشده‌اید.');
  return sendOk(res, { user: req.user });
});

module.exports = { register, login, logout, me };
