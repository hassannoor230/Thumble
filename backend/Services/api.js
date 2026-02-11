import axios from 'axios';

// Base URL - use localhost for best compatibility
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('🔗 API URL:', API_URL);

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 60000 // 60 seconds for AI generation
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('❌ API Error:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      method: error.config?.method
    });
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
};

// Thumbnail APIs
export const thumbnailAPI = {
  generate: (data) => api.post('/thumbnails/generate', data),
  getAll: () => api.get('/thumbnails'),

  getById: async (id) => {
    try {
      // Frontend check for valid MongoDB ObjectId (24 hex chars)
      if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return { data: { success: false, message: 'Invalid thumbnail ID', thumbnail: null } };
      }
      return await api.get(`/thumbnails/${id}`);
    } catch (error) {
      console.error('Error fetching thumbnail by ID:', error);
      return { data: { success: false, message: 'Failed to fetch thumbnail', thumbnail: null } };
    }
  },

  update: (id, data) => api.put(`/thumbnails/${id}`, data),
  delete: (id) => api.delete(`/thumbnails/${id}`),
  togglePublish: (id) => api.patch(`/thumbnails/${id}/publish`)
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getStats: () => api.get('/users/stats')
};

// Payment APIs
export const paymentAPI = {
  processPayment: (data) => api.post('/payment/process', data),
  getStatus: () => api.get('/payment/status'),
  getHistory: () => api.get('/payment/history')
};

// Helper functions
export const isAuthenticated = () => !!localStorage.getItem('token');
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export default api;
