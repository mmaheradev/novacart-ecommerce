const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get all reviews for a product
// @route   GET /api/reviews/:productId
// @access  Public
const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update a review for a product
// @route   POST /api/reviews/:productId
// @access  Private
const createOrUpdateReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, title, comment } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const hasPurchased = await Order.exists({
      user: req.user._id,
      orderStatus: { $ne: 'Cancelled' },
      'items.product': productId,
    });

    let review = await Review.findOne({
      product: productId,
      user: req.user._id,
    });

    if (review) {
      review.rating = Number(rating);
      review.title = title?.trim() || '';
      review.comment = comment.trim();
      review.isVerifiedPurchase = Boolean(hasPurchased);
      await review.save();
    } else {
      review = await Review.create({
        product: productId,
        user: req.user._id,
        rating: Number(rating),
        title: title?.trim() || '',
        comment: comment.trim(),
        isVerifiedPurchase: Boolean(hasPurchased),
      });
    }

    await review.populate('user', 'name avatar');

    res.status(201).json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:reviewId
// @access  Private
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      res.status(404);
      throw new Error('Review not found');
    }

    if (
      String(review.user) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to delete this review');
    }

    await Review.findOneAndDelete({ _id: review._id });
    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductReviews,
  createOrUpdateReview,
  deleteReview,
};
