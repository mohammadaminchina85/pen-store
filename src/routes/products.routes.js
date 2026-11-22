const express = require('express');
const productsController = require('../controllers/products.controller');

const router = express.Router();

router.get('/', productsController.list);
router.get('/home', productsController.home);
router.get('/categories', productsController.categories);
router.get('/:id', productsController.detail);

module.exports = router;
