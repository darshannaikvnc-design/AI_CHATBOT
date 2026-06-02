const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Helper to fetch local storage tokens
 */
export const getToken = () => localStorage.getItem('pastelchat_token');
export const setToken = (token) => localStorage.setItem('pastelchat_token', token);
export const clearToken = () => localStorage.removeItem('pastelchat_token');

/**
 * Global fetch wrapper
 */
const request = async (endpoint, options = {}) => {
  const token = getToken();
  
  const headers = {
    ...options.headers,
  };

  // Do not set Content-Type if we're sending FormData (e.g. PDF Uploads)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      // Auto logout if token expires or is invalid
      if (response.status === 401 || response.status === 403) {
        if (token) {
          clearToken();
          window.location.reload();
        }
      }
      throw new Error(data.error || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error(`API Error in ${endpoint}:`, error);
    throw error;
  }
};

const api = {
  auth: {
    login: (username, password) => 
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      }),
    
    register: (username, password) => 
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      }),
    
    me: () => request('/auth/me')
  },

  rooms: {
    getAll: () => request('/rooms'),
    create: (name) => 
      request('/rooms', {
        method: 'POST',
        body: JSON.stringify({ name })
      }),
    delete: (id) => 
      request(`/rooms/${id}`, {
        method: 'DELETE'
      })
  },

  chat: {
    getHistory: (roomId) => request(`/chat/room/${roomId}`),
    sendMessage: (message, roomId, pdfId = null) => 
      request('/chat', {
        method: 'POST',
        body: JSON.stringify({ message, roomId, pdfId })
      }),
    clearHistory: (roomId) => 
      request(`/chat/room/${roomId}/clear`, {
        method: 'DELETE'
      })
  },

  pdf: {
    upload: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      return request('/pdf/upload', {
        method: 'POST',
        body: formData
      });
    },
    getMyPdfs: () => request('/pdf/my-pdfs')
  },

  admin: {
    getStats: () => request('/admin/stats')
  }
};

export default api;
