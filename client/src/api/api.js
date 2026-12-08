import axios from 'axios';

export const ADMIN_TOKEN_KEY = 'nexora_admin_token';
export const AUTH_EXPIRED_EVENT = 'nexora:auth-expired';

const API = axios.create({
  baseURL: '/api',
  timeout: 20000,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isCredentialCheck =
      requestUrl.includes('/adminAuth/login') ||
      requestUrl.includes('/adminAuth/change-password');

    if (error.response?.status === 401 && !isCredentialCheck && localStorage.getItem(ADMIN_TOKEN_KEY)) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    return Promise.reject(error);
  }
);

// Services
export const getServices = (params) => API.get('/services', { params });
export const getService = (slug) => API.get(`/services/${slug}`);
export const createService = (data) => API.post('/services', data);
export const updateService = (id, data) => API.put(`/services/${id}`, data);
export const deleteService = (id) => API.delete(`/services/${id}`);

// Projects
export const getProjects = (params) => API.get('/projects', { params });
export const getProject = (id) => API.get(`/projects/${id}`);
export const createProject = (data) => API.post('/projects', data);
export const updateProject = (id, data) => API.put(`/projects/${id}`, data);
export const deleteProject = (id) => API.delete(`/projects/${id}`);

// Contact
export const submitContact = (data) => API.post('/contact', data);
export const getMessages = () => API.get('/contact');
export const updateMessage = (id, data) => API.put(`/contact/${id}`, data);
export const deleteMessage = (id) => API.delete(`/contact/${id}`);

// Settings
export const getSettings = () => API.get('/settings');
export const updateSettings = (data) => API.put('/settings', data);

// Admin Auth
export const loginAdmin = (data) => API.post('/adminAuth/login', data);
export const verifyAdminToken = () => API.get('/adminAuth/verify');
export const changeAdminPassword = (data) => API.post('/adminAuth/change-password', data);

export default API;
