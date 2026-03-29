import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear auth
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

// Dealer API
export const dealerApi = {
  getAll: (params = {}) => api.get('/dealers', { params }),
  getById: (id) => api.get(`/dealers/${id}`),
  create: (data) => api.post('/dealers', data),
  update: (id, data) => api.put(`/dealers/${id}`, data),
  delete: (id) => api.delete(`/dealers/${id}`),
  getLeads: (id, params = {}) => api.get(`/dealers/${id}/leads`, { params }),
  getDashboard: (id) => api.get(`/dealers/dashboard/${id}`),
};

// Lead API
export const leadApi = {
  getAll: (params = {}) => api.get('/leads', { params }),
  getById: (id) => api.get(`/leads/${id}`),
  getByCode: (code) => api.get(`/leads/code/${code}`),
  create: (data) => api.post('/leads', data),
  update: (id, data) => api.put(`/leads/${id}`, data),
  delete: (id) => api.delete(`/leads/${id}`),
  reassign: (id, dealerId, salesId = null) =>
    api.post(`/leads/${id}/reassign`, { dealerId, assignedTo: salesId }),
  addNote: (id, content) => api.post(`/leads/${id}/notes`, { content }),
};

// Order API
export const orderApi = {
  getAll: (params = {}) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  update: (id, data) => api.put(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
  updateStatus: (id, status, notes = null) =>
    api.put(`/orders/${id}/status`, { status, notes }),
};

// Payment API
export const paymentApi = {
  getAll: (params = {}) => api.get('/payments', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),
  getSummary: (dealerId) => api.get(`/payments/dealer/${dealerId}/summary`),
};

// Ticket API
export const ticketApi = {
  getAll: (params = {}) => api.get('/tickets', { params }),
  getById: (id) => api.get(`/tickets/${id}`),
  getMyTickets: () => api.get('/tickets/my-tickets'),
  create: (data) => api.post('/tickets', data),
  update: (id, data) => api.put(`/tickets/${id}`, data),
  delete: (id) => api.delete(`/tickets/${id}`),
  assign: (id, userId) => api.post(`/tickets/${id}/assign`, { assignedTo: userId }),
  addMessage: (id, content) => api.post(`/tickets/${id}/messages`, { content }),
};

// Dashboard API
export const dashboardApi = {
  getAdmin: () => api.get('/dashboard/admin'),
  getDealer: () => api.get('/dashboard/dealer'),
  getSales: (params = {}) => api.get('/dashboard/sales', { params }),
};

export default api;
