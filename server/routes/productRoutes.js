const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/:idOrSlug', getProduct);

router.post(
  '/',
  protect,
  adminOnly,
  upload.array('images', 5),
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('category').notEmpty().withMessage('Category is required'),
    validateRequest,
  ],
  createProduct
);

router.put(
  '/:id',
  protect,
  adminOnly,
  upload.array('images', 5),
  updateProduct
);

router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
