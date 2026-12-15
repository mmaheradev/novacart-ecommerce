import api from './api';

export const adminService = {
  getAnalytics: async () => {
    const { data } = await api.get('/admin/analytics');
    return data;
  },
  getOrders: async (params = {}) => {
    const { data } = await api.get('/admin/orders', { params });
    return data;
  },
  updateOrderStatus: async (orderId, status, note = '') => {
    const { data } = await api.put(`/admin/orders/${orderId}/status`, {
      status,
      note,
    });
    return data;
  },
  getUsers: async (params = {}) => {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  updateUser: async (userId, payload) => {
    const { data } = await api.put(`/admin/users/${userId}`, payload);
    return data;
  },
};
