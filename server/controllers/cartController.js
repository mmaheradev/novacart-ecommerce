const Cart = require('../models/Cart');
const Product = require('../models/Product');

const formatCartResponse = (cart) => {
  const validItems = (cart?.items || []).filter((item) => item.product);
  const subtotal = validItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    _id: cart?._id,
    items: validItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
      lineTotal: Math.round(item.product.price * item.quantity * 100) / 100,
    })),
    subtotal: Math.round(subtotal * 100) / 100,
    totalItems,
  };
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug price compareAtPrice images stock isActive brand',
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    res.json({ success: true, cart: formatCartResponse(cart) });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/items
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error('Product not found or unavailable');
    }

    if (product.stock < 1) {
      res.status(400);
      throw new Error('Product is currently out of stock');
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => String(item.product) === String(productId)
    );

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + qty;
      if (newQty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      cart.items[existingIndex].quantity = newQty;
    } else {
      if (qty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    await cart.populate({
      path: 'items.product',
      select: 'name slug price compareAtPrice images stock isActive brand',
    });

    res.json({ success: true, cart: formatCartResponse(cart) });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/items/:productId
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 0) {
      res.status(400);
      throw new Error('Valid quantity is required');
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    if (quantity === 0) {
      cart.items = cart.items.filter(
        (item) => String(item.product) !== String(productId)
      );
    } else {
      const product = await Product.findById(productId);
      if (!product || !product.isActive) {
        res.status(404);
        throw new Error('Product not found');
      }
      if (quantity > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} unit(s) available in stock`);
      }
      const item = cart.items.find(
        (i) => String(i.product) === String(productId)
      );
      if (!item) {
        res.status(404);
        throw new Error('Item not found in cart');
      }
      item.quantity = quantity;
    }

    await cart.save();
    await cart.populate({
      path: 'items.product',
      select: 'name slug price compareAtPrice images stock isActive brand',
    });

    res.json({ success: true, cart: formatCartResponse(cart) });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/items/:productId
// @access  Private
const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(
      (item) => String(item.product) !== String(req.params.productId)
    );
    await cart.save();
    await cart.populate({
      path: 'items.product',
      select: 'name slug price compareAtPrice images stock isActive brand',
    });

    res.json({ success: true, cart: formatCartResponse(cart) });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({
      success: true,
      cart: { items: [], subtotal: 0, totalItems: 0 },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Merge guest localStorage cart into DB cart on login
// @route   POST /api/cart/merge
// @access  Private
const mergeCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    for (const guestItem of items) {
      const productId = guestItem.productId || guestItem.product?._id;
      const qty = Math.max(1, Number(guestItem.quantity) || 1);
      if (!productId) continue;

      const product = await Product.findById(productId);
      if (!product || !product.isActive || product.stock < 1) continue;

      const existing = cart.items.find(
        (i) => String(i.product) === String(productId)
      );
      if (existing) {
        existing.quantity = Math.min(product.stock, existing.quantity + qty);
      } else {
        cart.items.push({
          product: productId,
          quantity: Math.min(product.stock, qty),
        });
      }
    }

    await cart.save();
    await cart.populate({
      path: 'items.product',
      select: 'name slug price compareAtPrice images stock isActive brand',
    });

    res.json({ success: true, cart: formatCartResponse(cart) });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  mergeCart,
};
