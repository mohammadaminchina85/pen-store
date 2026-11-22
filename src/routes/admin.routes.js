const express = require('express');
const adminController = require('../controllers/admin.controller');
const { requireAdmin } = require('../middleware/auth');
const { singleImage } = require('../middleware/upload');
const { sendOk } = require('../utils/http');

const router = express.Router();

router.use(requireAdmin);

router.get('/dashboard', adminController.dashboard);

router.get('/products', adminController.listProducts);
router.get('/products/:id', adminController.getProduct);
router.post('/products', adminController.createProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/orders', adminController.listOrders);
router.get('/orders/:id', adminController.getOrder);
router.patch('/orders/:id/status', adminController.updateOrderStatus);

router.get('/payments', adminController.listPayments);

router.get('/inventory', adminController.inventory);
router.patch('/inventory/:id', adminController.updateInventory);

router.get('/customers', adminController.listCustomers);

router.post('/upload', singleImage, (req, res) =>
  sendOk(res, { url: `/uploads/products/${req.file.filename}`, message: 'تصویر بارگذاری شد.' }, 201)
);

module.exports = router;
