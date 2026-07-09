import axios from 'axios';

// All API calls go through this single configured instance so the base URL
// and auth header logic live in exactly one place.
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Attach the JWT to every outgoing request automatically, so individual
// components never have to remember to set the Authorization header.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('karma_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the backend ever responds 401 (expired/invalid token), force a logout
// so the user isn't stuck seeing broken data with a dead token.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('karma_token');
      localStorage.removeItem('karma_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
