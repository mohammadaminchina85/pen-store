const express = require('express');
const ordersController = require('../controllers/orders.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);
router.post('/', ordersController.create);
router.get('/', ordersController.list);
router.get('/:id', ordersController.detail);
router.post('/:id/cancel', ordersController.cancel);

module.exports = router;
