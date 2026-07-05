import axios from 'axios';
import Cookies from 'js-cookie';

// Use relative URLs in development to leverage Next.js proxy, direct URLs in production
const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? '' // Use relative URLs to leverage Next.js proxy
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log('API Error:', error.response?.status, error.response?.data);
    
    const errorMessage = error.response?.data?.message || '';
    const isClienteInativo = errorMessage.includes('acesso ao sistema foi desativado');
    
    // Handle 401 (Unauthorized) errors for logout
    if (error.response?.status === 401) {
      // Token expired or invalid
      console.log('Token inválido ou expirado, removendo cookie');
      Cookies.remove('token');
      
      // Only redirect if not already on sign in page
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/signin')) {
        console.log('Redirecionando para login');
        window.location.href = '/signin';
      }
    }
    // Handle 403 (Forbidden) when client is inactive - logout and redirect
    else if (error.response?.status === 403 && isClienteInativo) {
      console.log('Cliente inativo detectado, fazendo logout');
      Cookies.remove('token');
      
      // Show error message and redirect to login
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/signin')) {
        // Store error message to show on login page
        sessionStorage.setItem('loginError', errorMessage);
        window.location.href = '/signin';
      }
    }
    // For other 403 (Forbidden) - user authenticated but no permission - don't logout
    // For other errors (400, 500, etc.), just reject without logout
    return Promise.reject(error);
  }
);

export default api;
