import { apiRequest } from './client';

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  requestOtp: (payload) => apiRequest('/auth/otp/request', { method: 'POST', body: payload }),
  verifyOtp: (payload) => apiRequest('/auth/otp/verify', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me')
};
