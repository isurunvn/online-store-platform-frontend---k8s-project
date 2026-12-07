import axios from 'axios';
import keycloak from '../keycloak';

// Same origin everywhere: the Gateway (cluster) or the Vite proxy (local) routes /api.
const api = axios.create({ baseURL: '/' });

api.interceptors.request.use(async (config) => {
  if (keycloak.authenticated) {
    try {
      await keycloak.updateToken(30);
    } catch {
      await keycloak.login();
    }
  }
  if (keycloak.token) config.headers.Authorization = `Bearer ${keycloak.token}`;
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) keycloak.login();
  return Promise.reject(error);
});

export default api;
