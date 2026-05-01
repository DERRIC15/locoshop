import { apiRequest } from './client';

export const reviewApi = {
  create: (payload) => apiRequest('/reviews', { method: 'POST', body: payload }),
  forShop: (shopId) => apiRequest(`/reviews/shop/${shopId}`)
};
