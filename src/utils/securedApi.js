import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import router from '@/router';

const securedApi = axios.create();

securedApi.interceptors.request.use(
  async (config) => {
    const authStore = useAuthStore();

    if (config.url.includes('/login')) {
      return config;
    }

    // ✅ Check user_type before sending request
    if (!authStore.user_type) {
      console.warn('Missing user_type — logging out.');
      await authStore.logout();
      router.push({ name: 'userLogin' });
      // Cancel request to prevent invalid API call
      return Promise.reject(new axios.Cancel('Request canceled: user_type missing'));
    }

    // ✅ Attach Authorization header if token exists
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

securedApi.interceptors.response.use(
  response => response,
  async (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      await authStore.logout();
      router.push({ name: 'userLogin' });
    }
    return Promise.reject(error);
  }
);

export default securedApi;
