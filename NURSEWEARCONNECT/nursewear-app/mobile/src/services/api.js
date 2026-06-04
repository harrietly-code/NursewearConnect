import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Change this to your machine's IP when testing on a physical device
// For Android emulator use 10.0.2.2, for iOS simulator use localhost
export const BASE_URL = 'http://10.0.2.2:3000/api';

const api = axios.create({ baseURL: BASE_URL, timeout: 15000 });

// Attach JWT token to every request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('nwc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('nwc_token');
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  updateMe: (data) => api.patch('/auth/me', data),
};

// ─── Products ────────────────────────────────────────────────────────────────
export const productsAPI = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.patch(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  categories: () => api.get('/products/categories'),
  reviews: (id) => api.get(`/products/${id}/reviews`),
  addReview: (id, data) => api.post(`/products/${id}/reviews`, data),
};

// ─── Orders ──────────────────────────────────────────────────────────────────
export const ordersAPI = {
  create: (data) => api.post('/orders', data),
  myOrders: () => api.get('/orders'),
  allOrders: () => api.get('/orders/all'),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
};

// ─── Messages ────────────────────────────────────────────────────────────────
export const messagesAPI = {
  list: () => api.get('/messages'),
  send: (data) => api.post('/messages', data),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationsAPI = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
};

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentsAPI = {
  initiate: (data) => api.post('/payments/initiate', data),
  confirm: (id) => api.patch(`/payments/${id}/confirm`),
};

// ─── Favorites ───────────────────────────────────────────────────────────────
export const favoritesAPI = {
  list: () => api.get('/favorites'),
  add: (product_id) => api.post('/favorites', { product_id }),
  remove: (productId) => api.delete(`/favorites/${productId}`),
};

// ─── Users (admin) ───────────────────────────────────────────────────────────
export const usersAPI = {
  list: () => api.get('/users'),
  updateStatus: (id, status) => api.patch(`/users/${id}/status`, { status }),
};

export default api;
