import { apiRequest } from './client';

export const productApi = {
  search: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') query.append(key, String(value));
    });
    return apiRequest(`/products/search?${query.toString()}`);
  },
  detail: (id) => apiRequest(`/products/${id}`),
  create: (payload) => apiRequest('/products', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/products/${id}`, { method: 'PATCH', body: payload }),
  remove: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' })
};
