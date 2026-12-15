import api from './api';

export const productService = {
  getProducts: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
  },
  getProduct: async (idOrSlug) => {
    const { data } = await api.get(`/products/${idOrSlug}`);
    return data;
  },
  createProduct: async (formData) => {
    const { data } = await api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  updateProduct: async (id, formData) => {
    const { data } = await api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  deleteProduct: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },
  getReviews: async (productId) => {
    const { data } = await api.get(`/reviews/${productId}`);
    return data;
  },
  submitReview: async (productId, payload) => {
    const { data } = await api.post(`/reviews/${productId}`, payload);
    return data;
  },
  deleteReview: async (reviewId) => {
    const { data } = await api.delete(`/reviews/item/${reviewId}`);
    return data;
  },
};
