import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor to inject Sanctum Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle Unauthorized (401) errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear credentials and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const api = {
  // === AUTHENTICATION ===
  register: async (username, email, password, passwordConfirmation) => {
    const response = await apiClient.post('/register', {
      username,
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
    return response.data; // status, message, data: { user, token }
  },

  login: async (loginIdentifier, password) => {
    const response = await apiClient.post('/login', {
      login: loginIdentifier,
      password,
    });
    return response.data; // status, message, data: { user, token }
  },

  logout: async () => {
    const response = await apiClient.post('/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    return response.data;
  },

  // === PUBLIC PROVINCES ===
  getProvinces: async () => {
    const response = await apiClient.get('/provinces');
    return response.data; // array directly
  },

  searchProvinces: async (query) => {
    const response = await apiClient.get(`/provinces/search`, {
      params: { query },
    });
    return response.data; // array
  },

  getProvinceDetail: async (id) => {
    const response = await apiClient.get(`/provinces/${id}`);
    return response.data; // object containing relation 'foods'
  },

  // === PUBLIC FOODS ===
  getFoods: async () => {
    const response = await apiClient.get('/foods');
    return response.data; // array directly
  },

  getTopFoods: async () => {
    const response = await apiClient.get('/foods/top');
    return response.data; // array directly
  },

  getFoodDetail: async (id, lang = 'id') => {
    const response = await apiClient.get(`/foods/${id}`, {
      params: { lang },
    });
    return response.data; // object directly
  },

  getFoodsByProvince: async (provinceId) => {
    const response = await apiClient.get(`/provinces/${provinceId}/foods`);
    return response.data; // array directly
  },

  searchFoods: async (query) => {
    const response = await apiClient.get(`/foods/search`, {
      params: { query },
    });
    return response.data; // array
  },

  // === PROTECTED FAVORITES (User) ===
  getFavorites: async () => {
    const response = await apiClient.get('/favorites');
    return response.data; // { status, message, data: [ ... ] }
  },

  addFavorite: async (foodId) => {
    const response = await apiClient.post('/favorites', {
      food_id: foodId,
    });
    return response.data; // { status, message, data }
  },

  deleteFavorite: async (id) => {
    const response = await apiClient.delete(`/favorites/${id}`);
    return response.data; // { status, message, data: null }
  },

  // === ADMIN PROVINCE CRUD ===
  adminGetProvinces: async () => {
    const response = await apiClient.get('/admin/provinces');
    return response.data?.data || response.data;
  },

  adminGetProvince: async (id) => {
    const response = await apiClient.get(`/admin/provinces/${id}`);
    return response.data?.data || response.data;
  },

  adminCreateProvince: async (provinceData) => {
    const response = await apiClient.post('/admin/provinces', provinceData);
    return response.data?.data || response.data;
  },

  adminUpdateProvince: async (id, provinceData) => {
    const response = await apiClient.put(`/admin/provinces/${id}`, provinceData);
    return response.data?.data || response.data;
  },

  adminDeleteProvince: async (id) => {
    const response = await apiClient.delete(`/admin/provinces/${id}`);
    return response.data?.data || response.data;
  },

  // === ADMIN FOOD CRUD ===
  adminGetFoods: async () => {
    const response = await apiClient.get('/admin/foods');
    return response.data?.data || response.data;
  },

  adminGetFood: async (id) => {
    const response = await apiClient.get(`/admin/foods/${id}`);
    return response.data?.data || response.data;
  },

  adminCreateFood: async (foodData) => {
    const response = await apiClient.post('/admin/foods', foodData);
    return response.data?.data || response.data;
  },

  adminUpdateFood: async (id, foodData) => {
    const response = await apiClient.put(`/admin/foods/${id}`, foodData);
    return response.data?.data || response.data;
  },

  adminDeleteFood: async (id) => {
    const response = await apiClient.delete(`/admin/foods/${id}`);
    return response.data?.data || response.data;
  },

  adminUploadImage: async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await apiClient.post('/admin/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default apiClient;
