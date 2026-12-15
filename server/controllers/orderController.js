const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const generateOrderId = require('../utils/generateOrderId');

const CANCELLABLE_STATUSES = ['Order Placed', 'Confirmed', 'Processing'];

const calculateOrderTotals = async (requestedItems) => {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    const err = new Error('No order items provided');
    err.statusCode = 400;
    throw err;
  }

  const orderItems = [];
  let itemsPrice = 0;

  for (const reqItem of requestedItems) {
    const productId = reqItem.product || reqItem.productId;
    const quantity = Math.max(1, Number(reqItem.quantity) || 1);

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      const err = new Error('One or more products are no longer available');
      err.statusCode = 404;
      throw err;
    }

    if (product.stock < quantity) {
      const err = new Error(
        `Insufficient stock for "${product.name}". Available: ${product.stock}`
      );
      err.statusCode = 400;
      throw err;
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      price: product.price,
      quantity,
    });

    itemsPrice += product.price * quantity;
  }

  itemsPrice = Math.round(itemsPrice * 100) / 100;
  const shippingPrice = itemsPrice >= 999 ? 0 : 79;
  const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
  const totalPrice = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100;

  return { orderItems, itemsPrice, shippingPrice, taxPrice, totalPrice };
};

// @desc    Create a new order (COD)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'COD', items } = req.body;

    if (!['COD', 'Razorpay'].includes(paymentMethod)) {
      res.status(400);
      throw new Error('Invalid payment method');
    }

    let sourceItems = items;
    if (!sourceItems || sourceItems.length === 0) {
      const cart = await Cart.findOne({ user: req.user._id });
      if (!cart || cart.items.length === 0) {
        res.status(400);
        throw new Error('Your cart is empty');
      }
      sourceItems = cart.items.map((i) => ({
        product: i.product,
        quantity: i.quantity,
      }));
    }

    const { orderItems, itemsPrice, shippingPrice, taxPrice, totalPrice } =
      await calculateOrderTotals(sourceItems);

    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } },
        { new: true }
      );
      if (!updated) {
        res.status(400);
        throw new Error(`Insufficient stock for "${item.name}"`);
      }
    }

    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

    const order = await Order.create({
      orderId: generateOrderId(),
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentInfo: {
        status: 'pending',
      },
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      orderStatus: 'Order Placed',
      statusHistory: [
        {
          status: 'Order Placed',
          note:
            paymentMethod === 'COD'
              ? 'Order placed with Cash on Delivery'
              : 'Order placed awaiting payment confirmation',
        },
      ],
      estimatedDelivery,
    });

    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    res.status(201).json({ success: true, order });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by Mongo _id or readable orderId
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = id.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: id }
      : { orderId: id.toUpperCase() };

    const order = await Order.findOne(query).populate('user', 'name email phone');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      String(order.user._id) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an order (user or admin)
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = id.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: id }
      : { orderId: id.toUpperCase() };

    const order = await Order.findOne(query);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      String(order.user) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to cancel this order');
    }

    if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
      res.status(400);
      throw new Error(
        `Order cannot be cancelled once it is "${order.orderStatus}"`
      );
    }

    order.orderStatus = 'Cancelled';
    order.cancellationReason =
      req.body.reason?.trim() || 'Cancelled by customer';
    order.cancelledAt = new Date();
    order.statusHistory.push({
      status: 'Cancelled',
      note: order.cancellationReason,
    });

    if (order.paymentInfo?.status === 'paid') {
      order.paymentInfo.status = 'refunded';
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }

    await order.save();
    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  calculateOrderTotals,
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
};
