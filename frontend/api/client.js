import axios from 'axios';
import { getAuth, clearAuth } from '../utils/auth';

// 🔧 CHANGE THIS based on your device:
// Android Emulator: http://10.0.2.2:5000/api
// iOS Simulator:    http://localhost:5000/api
// Physical Device:  http://YOUR_PC_IP:5000/api (run `ipconfig` to find it)
const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
});

// Auto-attach JWT to every request
api.interceptors.request.use(async (config) => {
  const { token } = await getAuth();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle expired/invalid tokens globally
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      await clearAuth(); // Force re-login
    }
    return Promise.reject(error);
  }
);

export default api;