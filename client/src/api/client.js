import axios from 'axios';
import toast from 'react-hot-toast';

const client = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
  withCredentials: true,
});

let _clearUser = null;
export const registerAuthStore = (clearUser) => { _clearUser = clearUser; };

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.error?.message ?? error.message ?? 'Something went wrong';

    if (status === 401) {
      _clearUser?.();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    if (status !== 404) {
      toast.error(message);
    }
    return Promise.reject(error);
  },
);

export default client;
