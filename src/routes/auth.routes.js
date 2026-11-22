const express = require('express');
const authController = require('../controllers/auth.controller');
const { authLimiter, registerLimiter } = require('../middleware/rate-limit');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

module.exports = router;
