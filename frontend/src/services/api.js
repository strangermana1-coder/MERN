// API service - handles all API calls to the backend
import axios from 'axios';

// Base URL for API
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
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
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Profile APIs
export const profileAPI = {
  createProfile: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'resume' || key === 'coverLetter' || key === 'companyLogo') {
        if (data[key]) formData.append(key, data[key]);
      } else if (key === 'skills' || key === 'companyValues') {
        // Handle array fields
        if (Array.isArray(data[key])) {
          data[key].forEach((item) => formData.append(key, item));
        } else {
          formData.append(key, data[key]);
        }
      } else if (typeof data[key] === 'object' && data[key] !== null) {
        // Stringify nested objects (preferences, socialMediaProfiles, etc.)
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    return api.post('/profiles', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getMyProfile: () => api.get('/profiles/me'),
  updateProfile: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'resume' || key === 'coverLetter' || key === 'companyLogo') {
        if (data[key]) formData.append(key, data[key]);
      } else if (key === 'skills' || key === 'companyValues') {
        data[key].forEach((item) => formData.append(key, item));
      } else if (typeof data[key] === 'object' && data[key] !== null) {
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    return api.put('/profiles/me', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getAllProfiles: () => api.get('/profiles'),
};

// Job APIs
export const jobAPI = {
  getJobs: () => api.get('/jobs'),
  getJobById: (jobId) => api.get(`/jobs/${jobId}`),
  createJob: (data) => api.post('/jobs', data),
  applyForJob: (jobId) => api.post(`/jobs/${jobId}/apply`),
  getMyJobs: () => api.get('/jobs/employer/my-jobs'),
};

// Connection APIs
export const connectionAPI = {
  sendConnectionRequest: (userId) => api.post('/connections', { user_id: userId }),
  acceptConnection: (connectionId) => api.put(`/connections/${connectionId}/accept`),
  getMyConnections: () => api.get('/connections/me'),
  getPendingRequests: () => api.get('/connections/pending'),
};

// Message APIs
export const messageAPI = {
  sendMessage: (data) => api.post('/messages', data),
  getMessages: (userId) => api.get(`/messages/${userId}`),
  getConversations: () => api.get('/messages/conversations'),
  markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
};

export default api;

