import axios from 'axios';

// Backend: app.setGlobalPrefix('api/v1') → http://localhost:3000/api/v1
// @ts-ignore
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const API_URL = `${BASE}/api/v1`;

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request: JWT token qo'shish
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: 401 bo'lsa tokenni yangilash
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        // Faqat body orqali yuborish, Authorization headerisiz (backend talab qilmaydi)
        const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        // Backend: { success, data: { accessToken, refreshToken } }
        const d = res.data?.data || res.data;
        const newAccess = d.accessToken;
        localStorage.setItem('accessToken', newAccess);
        if (d.refreshToken) localStorage.setItem('refreshToken', d.refreshToken);
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
