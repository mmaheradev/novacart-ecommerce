const crypto = require('crypto');
const Razorpay = require('razorpay');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const generateOrderId = require('../utils/generateOrderId');
const { calculateOrderTotals } = require('./orderController');

const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId.includes('your_key_id')) {
    return null;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// @desc    Create a Razorpay order based on server-calculated cart total
// @route   POST /api/payments/razorpay/create-order
// @access  Private
const createRazorpayOrder = async (req, res, next) => {
  try {
    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      res.status(503);
      throw new Error(
        'Razorpay test keys are not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env or use Cash on Delivery.'
      );
    }

    let sourceItems = req.body.items;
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

    const { totalPrice } = await calculateOrderTotals(sourceItems);
    const amountInPaise = Math.round(totalPrice * 100);

    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
      },
    });

    res.json({
      success: true,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

// @desc    Verify Razorpay payment signature & create paid order
// @route   POST /api/payments/razorpay/verify
// @access  Private
const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      shippingAddress,
      items,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400);
      throw new Error('Incomplete Razorpay payment verification payload');
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      res.status(503);
      throw new Error('Razorpay secret is not configured');
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      res.status(400);
      throw new Error('Payment signature verification failed');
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
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 4);

    const order = await Order.create({
      orderId: generateOrderId(),
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod: 'Razorpay',
      paymentInfo: {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'paid',
        paidAt: new Date(),
      },
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      orderStatus: 'Confirmed',
      statusHistory: [
        { status: 'Order Placed', note: 'Order initiated by customer' },
        {
          status: 'Confirmed',
          note: `Razorpay payment verified (${razorpay_payment_id})`,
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

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
};
