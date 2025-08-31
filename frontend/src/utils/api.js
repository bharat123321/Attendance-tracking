// API utility functions for making authenticated requests

export const getAuthHeaders = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (user && user.token) {
      return {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${user.token}`
      };
    }
  } catch (e) {
    console.error('Error getting auth headers:', e);
  }

  // Fallback headers if token missing
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
};


// utils/api.js
export const apiFetch = async (url, options = {}) => {
  const userStr = localStorage.getItem('users');
  let token = null;
  try {
    token = JSON.parse(userStr)?.token;
  } catch {}

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  return fetch(url, { ...options, headers });
};


