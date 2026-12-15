import api from './api';

export const categoryService = {
  getCategories: async (includeInactive = false) => {
    const { data } = await api.get('/categories', {
      params: { includeInactive },
    });
    return data;
  },
  getCategory: async (idOrSlug) => {
    const { data } = await api.get(`/categories/${idOrSlug}`);
    return data;
  },
  createCategory: async (payload) => {
    const { data } = await api.post('/categories', payload);
    return data;
  },
  updateCategory: async (id, payload) => {
    const { data } = await api.put(`/categories/${id}`, payload);
    return data;
  },
  deleteCategory: async (id) => {
    const { data } = await api.delete(`/categories/${id}`);
    return data;
  },
};
