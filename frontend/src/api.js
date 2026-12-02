// src/api.js — Axios client for Saheli backend
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('saheli_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('saheli_token');
      localStorage.removeItem('saheli_user');
      window.location.reload();
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────
export const authAPI = {
  login:   (email, password) => api.post('/auth/login', { email, password }),
  me:      ()                => api.get('/auth/me'),
  users:   ()                => api.get('/auth/users'),
};

// ── Products ─────────────────────────────────────────────────
export const productsAPI = {
  list:   (category) => api.get('/products', { params: { category } }),
  create: (data)     => api.post('/products', data),
};

// ── Orders ───────────────────────────────────────────────────
export const ordersAPI = {
  list:       ()         => api.get('/orders'),
  place:      (data)     => api.post('/orders', data),
  setStatus:  (id, status) => api.patch(`/orders/${id}/status`, { status }),
};

// ── Tasks ────────────────────────────────────────────────────
export const tasksAPI = {
  list:   ()     => api.get('/tasks'),
  post:   (data) => api.post('/tasks', data),
  update: (id, data) => api.patch(`/tasks/${id}`, data),
};

// ── Sahelis ──────────────────────────────────────────────────
export const sahelisAPI = {
  list: () => api.get('/sahelis'),
  me:   () => api.get('/sahelis/me'),
};

// ── Businesses ───────────────────────────────────────────────
export const businessesAPI = {
  list: () => api.get('/businesses'),
};

// ── Deliveries ───────────────────────────────────────────────
export const deliveriesAPI = {
  list:   ()            => api.get('/deliveries'),
  update: (id, status)  => api.patch(`/deliveries/${id}`, { status }),
};

// ── Admin ────────────────────────────────────────────────────
export const adminAPI = {
  stats:   () => api.get('/admin/stats'),
  survey:  () => api.get('/admin/survey'),
  revenue: () => api.get('/admin/revenue'),
};

// ── Activity ─────────────────────────────────────────────────
export const activityAPI = {
  feed: () => api.get('/activity'),
};

export default api;
