import { apiRequest } from './client';

export const shopApi = {
  nearby: ({ latitude, longitude, radiusKm = 10, category }) => {
    const query = new URLSearchParams({
      lat: String(latitude),
      lng: String(longitude),
      radiusKm: String(radiusKm),
      ...(category ? { category } : {})
    });
    return apiRequest(`/shops/nearby?${query.toString()}`);
  },
  mine: () => apiRequest('/shops/mine'),
  dashboard: () => apiRequest('/shops/dashboard/summary'),
  create: (payload) => apiRequest('/shops', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/shops/${id}`, { method: 'PATCH', body: payload }),
  detail: (id) => apiRequest(`/shops/${id}`)
};
