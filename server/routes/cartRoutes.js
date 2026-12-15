const express = require('express');
const { body } = require('express-validator');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  mergeCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getCart);
router.delete('/', clearCart);
router.post('/merge', mergeCart);

router.post(
  '/items',
  [
    body('productId').notEmpty().withMessage('Product ID is required'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be >= 1'),
    validateRequest,
  ],
  addToCart
);

router.put('/items/:productId', updateCartItem);
router.delete('/items/:productId', removeFromCart);

module.exports = router;
