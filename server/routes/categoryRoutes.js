const express = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.get('/:idOrSlug', getCategory);

router.post(
  '/',
  protect,
  adminOnly,
  [body('name').trim().notEmpty().withMessage('Category name is required'), validateRequest],
  createCategory
);

router.put('/:id', protect, adminOnly, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;
