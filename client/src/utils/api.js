import axios from 'axios';

// In dev: VITE_API_BASE_URL=/api  → Vite proxy forwards to http://localhost:5000
// In prod: set VITE_API_BASE_URL=https://your-backend.com/api in deployment env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach token on every request if available
api.interceptors.request.use(config => {
  const token = localStorage.getItem('youth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
