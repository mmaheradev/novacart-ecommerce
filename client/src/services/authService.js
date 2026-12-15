import api from './api';

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  getProfile: async () => {
    const { data } = await api.get('/auth/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },
  updatePassword: async (payload) => {
    const { data } = await api.put('/auth/password', payload);
    return data;
  },
  forgotPassword: async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },
  resetPassword: async (token, password) => {
    const { data } = await api.put(`/auth/reset-password/${token}`, {
      password,
    });
    return data;
  },
  addAddress: async (address) => {
    const { data } = await api.post('/auth/addresses', address);
    return data;
  },
  deleteAddress: async (addressId) => {
    const { data } = await api.delete(`/auth/addresses/${addressId}`);
    return data;
  },
};
