import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const setAccessToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const shouldRefresh =
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes('/auth/login') &&
      !originalRequest?.url?.includes('/auth/register') &&
      !originalRequest?.url?.includes('/auth/refresh');

    if (!shouldRefresh) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const refreshResponse = await api.post('/auth/refresh');
    setAccessToken(refreshResponse.data.accessToken);
    originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.accessToken}`;
    return api(originalRequest);
  },
);
