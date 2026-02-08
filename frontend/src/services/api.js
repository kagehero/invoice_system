import axios from 'axios';

const raw = import.meta.env.VITE_API_URL || '';
const origin = (() => {
  const url = raw.trim() || 'http://localhost:5000';
  return /^https?:\/\//i.test(url) ? url : `http://${url.replace(/^\/*/, '')}`;
})();
const baseURL = origin.replace(/\/$/, '') + '/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

const token = localStorage.getItem('token');
if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** GET /api/health - test backend connectivity */
export const getHealth = () => api.get('/health');

export default api;
