import api from './api';

export const orderService = {
  createOrder: async (payload) => {
    const { data } = await api.post('/orders', payload);
    return data;
  },
  getMyOrders: async () => {
    const { data } = await api.get('/orders/my-orders');
    return data;
  },
  getOrder: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
  cancelOrder: async (id, reason = '') => {
    const { data } = await api.put(`/orders/${id}/cancel`, { reason });
    return data;
  },
};

export const paymentService = {
  createRazorpayOrder: async (payload = {}) => {
    const { data } = await api.post('/payments/razorpay/create-order', payload);
    return data;
  },
  verifyRazorpayPayment: async (payload) => {
    const { data } = await api.post('/payments/razorpay/verify', payload);
    return data;
  },
};
