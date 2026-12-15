const Category = require('../models/Category');
const Product = require('../models/Product');
const slugify = require('../utils/slugify');

// @desc    Get all active categories (or all for admin)
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ name: 1 });

    const counts = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', productCount: { $sum: 1 } } },
    ]);

    const countMap = {};
    counts.forEach((c) => {
      countMap[String(c._id)] = c.productCount;
    });

    const enriched = categories.map((cat) => ({
      ...cat.toObject(),
      productCount: countMap[String(cat._id)] || 0,
    }));

    res.json({ success: true, categories: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category by ID or slug
// @route   GET /api/categories/:idOrSlug
// @access  Public
const getCategory = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const category = await Category.findOne(query);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Admin
const createCategory = async (req, res, next) => {
  try {
    const { name, description, image, subcategories, isActive } = req.body;
    const slug = slugify(name);

    const existing = await Category.findOne({ $or: [{ name }, { slug }] });
    if (existing) {
      res.status(409);
      throw new Error('Category with this name already exists');
    }

    const formattedSubcategories = Array.isArray(subcategories)
      ? subcategories
          .filter((s) => (typeof s === 'string' ? s.trim() : s?.name?.trim()))
          .map((s) => {
            const subName = typeof s === 'string' ? s.trim() : s.name.trim();
            return { name: subName, slug: slugify(subName) };
          })
      : [];

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description || '',
      image: image || '',
      subcategories: formattedSubcategories,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Admin
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    if (req.body.name) {
      category.name = req.body.name.trim();
      category.slug = slugify(req.body.name);
    }
    if (req.body.description !== undefined) {
      category.description = req.body.description;
    }
    if (req.body.image !== undefined) {
      category.image = req.body.image;
    }
    if (req.body.isActive !== undefined) {
      category.isActive = Boolean(req.body.isActive);
    }
    if (Array.isArray(req.body.subcategories)) {
      category.subcategories = req.body.subcategories
        .filter((s) => (typeof s === 'string' ? s.trim() : s?.name?.trim()))
        .map((s) => {
          const subName = typeof s === 'string' ? s.trim() : s.name.trim();
          return { name: subName, slug: slugify(subName) };
        });
    }

    await category.save();
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Admin
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    const linkedProducts = await Product.countDocuments({ category: category._id });
    if (linkedProducts > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete category: ${linkedProducts} product(s) are assigned to it.`
      );
    }

    await category.deleteOne();
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
