const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Product = require('../models/Product');
const Category = require('../models/Category');
const slugify = require('../utils/slugify');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadDir = path.join(__dirname, '..', 'uploads');

const uploadToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'novacart/products' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(file.buffer);
  });

const uploadFilesToStorage = async (files = [], req) => {
  const uploaded = [];
  if (process.env.VERCEL && !isCloudinaryConfigured() && files.length > 0) {
    const error = new Error(
      'Product image uploads require Cloudinary on Vercel. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
    error.statusCode = 503;
    throw error;
  }
  for (const file of files) {
    if (isCloudinaryConfigured()) {
      const result = await uploadToCloudinary(file);
      uploaded.push({ url: result.secure_url, public_id: result.public_id });
    } else {
      await fs.promises.mkdir(uploadDir, { recursive: true });
      const filename = `${file.fieldname}-${Date.now()}-${crypto
        .randomBytes(6)
        .toString('hex')}${path.extname(file.originalname).toLowerCase()}`;
      await fs.promises.writeFile(
        path.join(uploadDir, filename),
        file.buffer,
        { flag: 'wx' }
      );
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      uploaded.push({
        url: `${baseUrl}/uploads/${filename}`,
        public_id: filename,
      });
    }
  }
  return uploaded;
};

// @desc    Get all products with filtering, search, sorting, and pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      subcategory,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sort = 'newest',
      page = 1,
      limit = 12,
      includeInactive,
    } = req.query;

    const query = {};
    if (includeInactive !== 'true') {
      query.isActive = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { description: regex },
        { brand: regex },
        { tags: regex },
      ];
    }

    if (category) {
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() });
        if (catDoc) {
          query.category = catDoc._id;
        } else {
          return res.json({
            success: true,
            products: [],
            pagination: { total: 0, page: 1, pages: 1, limit: Number(limit) },
          });
        }
      }
    }

    if (subcategory) {
      query.subcategory = new RegExp(`^${subcategory.trim()}$`, 'i');
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== '' && minPrice !== undefined) {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice !== '' && maxPrice !== undefined) {
        query.price.$lte = Number(maxPrice);
      }
    }

    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    if (featured === 'true') {
      query.isFeatured = true;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      popular: { soldCount: -1, ratingsAverage: -1 },
      rating: { ratingsAverage: -1, ratingsCount: -1 },
    };
    const sortBy = sortOptions[sort] || sortOptions.newest;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name slug')
        .sort(sortBy)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID or slug
// @route   GET /api/products/:idOrSlug
// @access  Public
const getProduct = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const product = await Product.findOne(query).populate(
      'category',
      'name slug subcategories'
    );

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Admin
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      compareAtPrice,
      category,
      subcategory,
      brand,
      stock,
      isFeatured,
      isActive,
      tags,
      imageUrls,
      specifications,
    } = req.body;

    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      res.status(400);
      throw new Error('Valid category is required');
    }

    let baseSlug = slugify(name);
    const existingSlug = await Product.findOne({ slug: baseSlug });
    if (existingSlug) {
      baseSlug = `${baseSlug}-${Date.now().toString().slice(-5)}`;
    }

    let images = [];
    if (req.files && req.files.length > 0) {
      images = await uploadFilesToStorage(req.files, req);
    }

    if (imageUrls) {
      const parsedUrls = Array.isArray(imageUrls)
        ? imageUrls
        : typeof imageUrls === 'string'
        ? imageUrls
            .split(',')
            .map((u) => u.trim())
            .filter(Boolean)
        : [];
      parsedUrls.forEach((url) => images.push({ url, public_id: '' }));
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === 'string'
      ? tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

    let parsedSpecs = {};
    if (specifications) {
      parsedSpecs =
        typeof specifications === 'string'
          ? JSON.parse(specifications)
          : specifications;
    }

    const product = await Product.create({
      name: name.trim(),
      slug: baseSlug,
      description,
      price: Number(price),
      compareAtPrice: Number(compareAtPrice) || 0,
      category: categoryDoc._id,
      subcategory: subcategory || '',
      brand: brand || 'NovaCart',
      images,
      stock: Number(stock) || 0,
      isFeatured: isFeatured === true || isFeatured === 'true',
      isActive: isActive === undefined ? true : isActive === true || isActive === 'true',
      tags: parsedTags,
      specifications: parsedSpecs,
    });

    const populated = await product.populate('category', 'name slug');
    res.status(201).json({ success: true, product: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Admin
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const {
      name,
      description,
      price,
      compareAtPrice,
      category,
      subcategory,
      brand,
      stock,
      isFeatured,
      isActive,
      tags,
      imageUrls,
      replaceImages,
      specifications,
    } = req.body;

    if (name && name.trim() !== product.name) {
      product.name = name.trim();
    }
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (compareAtPrice !== undefined)
      product.compareAtPrice = Number(compareAtPrice) || 0;
    if (category) {
      const cat = await Category.findById(category);
      if (!cat) {
        res.status(400);
        throw new Error('Invalid category');
      }
      product.category = cat._id;
    }
    if (subcategory !== undefined) product.subcategory = subcategory;
    if (brand !== undefined) product.brand = brand;
    if (stock !== undefined) product.stock = Math.max(0, Number(stock));
    if (isFeatured !== undefined)
      product.isFeatured = isFeatured === true || isFeatured === 'true';
    if (isActive !== undefined)
      product.isActive = isActive === true || isActive === 'true';

    if (tags !== undefined) {
      product.tags = Array.isArray(tags)
        ? tags
        : typeof tags === 'string'
        ? tags
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        : [];
    }

    if (specifications !== undefined) {
      product.specifications =
        typeof specifications === 'string'
          ? JSON.parse(specifications)
          : specifications;
    }

    const newImages = [];
    if (req.files && req.files.length > 0) {
      const uploaded = await uploadFilesToStorage(req.files, req);
      newImages.push(...uploaded);
    }

    if (imageUrls !== undefined) {
      const parsedUrls = Array.isArray(imageUrls)
        ? imageUrls
        : typeof imageUrls === 'string'
        ? imageUrls
            .split(',')
            .map((u) => u.trim())
            .filter(Boolean)
        : [];
      parsedUrls.forEach((url) => newImages.push({ url, public_id: '' }));
    }

    if (replaceImages === true || replaceImages === 'true') {
      product.images = newImages;
    } else if (newImages.length > 0) {
      product.images = [...product.images, ...newImages];
    }

    await product.save();
    const populated = await product.populate('category', 'name slug');
    res.json({ success: true, product: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (isCloudinaryConfigured()) {
      for (const img of product.images) {
        if (img.public_id) {
          await cloudinary.uploader.destroy(img.public_id).catch(() => {});
        }
      }
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
