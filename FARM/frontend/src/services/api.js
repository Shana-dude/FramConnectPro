import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API ERROR:', err.config?.url, err.response?.status, err.response?.data);
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const farmerAPI = {
  addCrop: (formData) => api.post('/farmer/add-crop', formData),
  getCrops: () => api.get('/farmer/my-crops'),
  updateCrop: (id, data) => api.put(`/farmer/update-crop/${id}`, data),
  deleteCrop: (id) => api.delete(`/farmer/delete-crop/${id}`),
  detectDisease: (formData) => api.post('/farmer/detect-disease', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getOrders: () => api.get('/farmer/orders'),
  getAnalytics: () => api.get('/farmer/analytics'),
  getNotifications: () => api.get('/farmer/notifications'),
  confirmDelivery: (data) => api.post('/farmer/confirm-delivery', data),
};

export const customerAPI = {
  getProducts: () => api.get('/customer/products'),
  placeOrder: (data) => api.post('/customer/order', data),
  getOrders: () => api.get('/customer/orders'),
};

export const agentAPI = {
  getDeliveries: () => api.get('/agent/deliveries'),
  updateStatus: (data) => api.post('/agent/delivery/update', data),
  getStats: () => api.get('/agent/stats'),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getFarmers: () => api.get('/admin/farmers'),
  getAgents: () => api.get('/admin/agents'),
  approveAgent: (id, action) => api.post(`/admin/agents/${id}/approve`, { action }),
  getOrders: () => api.get('/admin/orders'),
  getPayments: () => api.get('/admin/payments'),
  distributePayment: (id) => api.post(`/admin/payments/${id}/distribute`),
  assignAgent: (orderId, agentId) => api.post(`/admin/orders/${orderId}/assign`, { agent_id: agentId }),
};

export const aiAPI = {
  getPrice: (data) => api.post('/ai/price', data),
  getRecommendations: (data) => api.post('/ai/recommend', data),
  getAdvice: (data) => api.post('/ai/advice', data),
  voiceQuery: (data) => api.post('/ai/voice-query', data),
};

export default api;
