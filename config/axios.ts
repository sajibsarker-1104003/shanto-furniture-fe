import axios from 'axios';

const API_URL="http://localhost:8080/api/"

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {}
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined') {
      if (error.response && error.response.status === 401) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
