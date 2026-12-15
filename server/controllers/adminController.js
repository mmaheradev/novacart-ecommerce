const Order = require('../models/Order');
const { ORDER_STATUSES } = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/analytics
// @access  Admin
const getDashboardAnalytics = async (req, res, next) => {
  try {
    const [
      revenueAgg,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders,
      bestSellingProducts,
      lowStockProducts,
      ordersByStatus,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
      ]),
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Product.countDocuments(),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
      Product.find({ isActive: true })
        .populate('category', 'name')
        .sort({ soldCount: -1 })
        .limit(5),
      Product.find({ stock: { $lte: 10 }, isActive: true })
        .populate('category', 'name')
        .sort({ stock: 1 })
        .limit(8),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
    ]);

    const totalRevenue =
      revenueAgg.length > 0
        ? Math.round(revenueAgg[0].totalRevenue * 100) / 100
        : 0;

    res.json({
      success: true,
      analytics: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalProducts,
        recentOrders,
        bestSellingProducts,
        lowStockProducts,
        ordersByStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/admin/orders
// @access  Admin
const getAllOrders = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 15 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.orderStatus = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { orderId: regex },
        { 'shippingAddress.fullName': regex },
        { 'shippingAddress.city': regex },
      ];
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(query),
    ]);

    res.json({
      success: true,
      orders,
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

// @desc    Update order status (Admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Allowed: ${ORDER_STATUSES.join(', ')}`);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.orderStatus === 'Cancelled' && status !== 'Cancelled') {
      res.status(400);
      throw new Error('Cancelled orders cannot be reopened');
    }

    if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        });
      }
      order.cancelledAt = new Date();
      order.cancellationReason = note || 'Cancelled by administrator';
      if (order.paymentInfo?.status === 'paid') {
        order.paymentInfo.status = 'refunded';
      }
    }

    if (status === 'Delivered') {
      order.deliveredAt = new Date();
      if (order.paymentMethod === 'COD') {
        order.paymentInfo.status = 'paid';
        order.paymentInfo.paidAt = new Date();
      }
    }

    order.orderStatus = status;
    order.statusHistory.push({
      status,
      note: note || `Status updated to ${status}`,
    });

    await order.save();
    await order.populate('user', 'name email');

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { search, role } = req.query;
    const query = {};

    if (role && ['user', 'admin'].includes(role)) {
      query.role = role;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role or active status (Admin)
// @route   PUT /api/admin/users/:id
// @access  Admin
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (String(user._id) === String(req.user._id)) {
      if (role && role !== 'admin') {
        res.status(400);
        throw new Error('You cannot remove your own admin role');
      }
      if (isActive === false) {
        res.status(400);
        throw new Error('You cannot deactivate your own account');
      }
    }

    if (role && ['user', 'admin'].includes(role)) {
      user.role = role;
    }
    if (isActive !== undefined) {
      user.isActive = Boolean(isActive);
    }

    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardAnalytics,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  updateUser,
};
