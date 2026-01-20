import api from './api';

const authService = {
  // Register new user
  register: async (userData) => {
    const data = await api.post('/auth/register', userData);
    // Backend returns { data: { user, accessToken, refreshToken } }
    if (data.data?.accessToken) {
      localStorage.setItem('token', data.data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }
    }
    return data.data;
  },

  // Login user
  login: async ({ email, password, rememberMe = false }) => {
    const data = await api.post('/auth/login', { email, password, rememberMe });
    // Backend returns { data: { user, accessToken, refreshToken } }
    if (data.data?.accessToken) {
      localStorage.setItem('token', data.data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.data.user));
      if (data.data.refreshToken) {
        localStorage.setItem('refreshToken', data.data.refreshToken);
      }
    }
    return data.data;
  },

  // Logout user
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Get user role
  getUserRole: () => {
    const user = authService.getCurrentUser();
    return user?.role || null;
  }
};

export default authService;