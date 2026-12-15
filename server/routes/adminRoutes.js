const express = require('express');
const {
  getDashboardAnalytics,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  updateUser,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/analytics', getDashboardAnalytics);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);

module.exports = router;
