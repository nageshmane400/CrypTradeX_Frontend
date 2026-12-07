
import axios from 'axios';

const LOCALHOST = 'http://localhost:8080';

export const API_BASE_URL = LOCALHOST;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt');
  if (token && token !== 'null' && token !== 'undefined') {
    config.headers = config.headers || {};
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } else if (config.headers?.Authorization === 'Bearer null' || config.headers?.Authorization === 'Bearer undefined') {
    delete config.headers.Authorization;
  }
  return config;
});

export default api;
