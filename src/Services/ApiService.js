// src/services/apiService.js

// In dev: set VITE_API_BASE_URL=/api (works with Vite proxy)
// In prod: set VITE_API_BASE_URL=https://api-analytics.castlematic.com/api
const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL ||
  (import.meta.env?.MODE === 'development' ? '/api' : 'https://api-analytics.castlematic.com/api');

const CLIENT_ID = import.meta.env?.VITE_CLIENT_ID || 'MEIL-5345';

class ApiService {
  constructor() {
    this.baseHeaders = {
      'Client-Id': CLIENT_ID,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  getToken() {
    return localStorage.getItem('accessToken');
  }

  clearAuthData() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    localStorage.removeItem('clientId');
  }

  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return (payload.exp || 0) * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  getTokenExpiryTime() {
    const token = this.getToken();
    if (!token) return 0;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const msLeft = (payload.exp || 0) * 1000 - Date.now();
      return Math.max(0, Math.floor(msLeft / 60000));
    } catch {
      return 0;
    }
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    const headers = {
      ...this.baseHeaders,
      ...(token && !endpoint.startsWith('/authorize/')
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        mode: 'cors',
        ...options,
        headers,
      });

      // Kick to login on auth failure
      if (response.status === 401 || response.status === 403) {
        this.clearAuthData();
        window.location.href = '/login';
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

      if (!response.ok) {
        const message =
          (payload && (payload.message || payload.error || payload.detail)) ||
          (typeof payload === 'string' && payload) ||
          `HTTP ${response.status}`;
        throw new Error(message);
      }

      return payload;
    } catch (err) {
      console.error('API error:', err);
      throw err;
    }
  }

  async login(userId, userPassword) {
    const res = await this.request('/authorize/v1/login', {
      method: 'POST',
      body: JSON.stringify({ userId, userPassword }),
    });

    // Accept both shapes: {access_token} or {accessToken}
    const token =
      res?.accessToken ||
      res?.access_token ||
      res?.token ||
      null;

    if (token) localStorage.setItem('accessToken', token);
    if (res?.userName) localStorage.setItem('userName', res.userName);
    if (res?.userId) localStorage.setItem('userId', res.userId);
    if (res?.clientId) localStorage.setItem('clientId', res.clientId);

    return res;
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }
  post(endpoint, data) {
    return this.request(endpoint, { method: 'POST', body: JSON.stringify(data) });
  }
  put(endpoint, data) {
    return this.request(endpoint, { method: 'PUT', body: JSON.stringify(data) });
  }
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export default new ApiService();
