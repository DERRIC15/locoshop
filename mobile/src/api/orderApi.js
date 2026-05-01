import { apiRequest } from './client';

export const orderApi = {
  checkout: (payload) => apiRequest('/cart/checkout', { method: 'POST', body: payload }),
  mine: () => apiRequest('/orders/my'),
  detail: (id) => apiRequest(`/orders/${id}`),
  updateStatus: (id, payload) => apiRequest(`/orders/${id}/status`, { method: 'PATCH', body: payload }),
  tracking: (id) => apiRequest(`/orders/${id}/tracking`),
  updateTracking: (id, payload) => apiRequest(`/orders/${id}/tracking`, { method: 'PATCH', body: payload })
};
