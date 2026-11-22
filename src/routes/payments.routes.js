const express = require('express');
const paymentsController = require('../controllers/payments.controller');
const { requireAuth } = require('../middleware/auth');
const { paymentLimiter } = require('../middleware/rate-limit');

const router = express.Router();

router.post('/request', requireAuth, paymentLimiter, paymentsController.request);
router.post('/callback', paymentsController.callback);
router.get('/sandbox/:authority', paymentsController.sandboxInfo);
router.get('/:id/status', requireAuth, paymentsController.status);

module.exports = router;
