const bcrypt = require('bcryptjs');
const config = require('../config');
const userModel = require('../models/user.model');
const cartModel = require('../models/cart.model');
const { errors } = require('../utils/errors');

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((error) => (error ? reject(error) : resolve()));
  });
}

async function establishSession(req, user) {
  const previousSessionId = req.sessionID;
  await regenerateSession(req);
  req.session.userId = user.id;
  req.session.role = user.role;
  await saveSession(req);
  cartModel.mergeGuestCart(previousSessionId, user.id);
}

async function register(req, payload) {
  const email = payload.email.toLowerCase().trim();
  const phone = payload.phone.trim();
  if (userModel.findByEmail(email)) {
    throw errors.conflict('این ایمیل قبلاً در فروشگاه ثبت شده است.');
  }
  if (userModel.findByPhone(phone)) {
    throw errors.conflict('این شماره موبایل قبلاً ثبت شده است.');
  }
  const passwordHash = await bcrypt.hash(payload.password, config.bcryptRounds);
  const user = userModel.create({
    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),
    phone,
    email,
    passwordHash,
  });
  await establishSession(req, user);
  return user;
}

async function login(req, payload) {
  const user = userModel.findByIdentifier(payload.identifier);
  if (!user) {
    // پیام یکسان بدهیم تا مهاجم نفهمد کاربر وجود دارد یا نه
    throw errors.unauthorized('ایمیل/شماره موبایل یا رمز عبور نادرست است.', 'INVALID_CREDENTIALS');
  }
  const valid = await bcrypt.compare(payload.password, user.password_hash);
  if (!valid) {
    throw errors.unauthorized('ایمیل/شماره موبایل یا رمز عبور نادرست است.', 'INVALID_CREDENTIALS');
  }
  await establishSession(req, user);
  return userModel.findById(user.id);
}

function logout(req) {
  return new Promise((resolve, reject) => {
    req.session.destroy((error) => (error ? reject(error) : resolve()));
  });
}

module.exports = { register, login, logout, establishSession };
