const express = require('express');
const { body } = require('express-validator');
const {
  getProductReviews,
  createOrUpdateReview,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/:productId', getProductReviews);

router.post(
  '/:productId',
  protect,
  [
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('comment').trim().notEmpty().withMessage('Review comment is required'),
    validateRequest,
  ],
  createOrUpdateReview
);

router.delete('/item/:reviewId', protect, deleteReview);

module.exports = router;
