// src/services/apiService.js
//const API_BASE_URL = 'http://3.109.216.230:8080/api';
const API_BASE_URL = 'https://api-analytics.castlematic.com/api';
const CLIENT_ID = 'MEIL-5345';

class ApiService {
  constructor() {
    this.baseHeaders = {
      'Client-Id': CLIENT_ID,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('accessToken');

    const config = {
      mode: 'cors',
      ...options,
      headers: {
        ...this.baseHeaders,
        ...(token && endpoint !== '/authorize/v1/login' && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // Redirect to login for unauthorized
      if (response.status === 401 || response.status === 403) {
        this.clearAuthData();
        window.location.href = '/login';
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok) {
        const payload = contentType.includes('application/json')
          ? await response.json().catch(() => ({}))
          : await response.text().catch(() => '');
        const message = typeof payload === 'string' ? payload : payload.message;
        throw new Error(message || `HTTP ${response.status}`);
      }

      if (contentType.includes('application/json')) return await response.json();
      return await response.blob(); // file responses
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

    const { accessToken, userName, userId: id, clientId } = res || {};
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('userName', userName || '');
      localStorage.setItem('userId', id || '');
      localStorage.setItem('clientId', clientId || '');
    }
    return res;
  }

  isTokenExpired() {
    const token = localStorage.getItem('accessToken');
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return (payload.exp || 0) < Date.now() / 1000;
    } catch {
      return true;
    }
  }

  getTokenExpiryTime() {
    const token = localStorage.getItem('accessToken');
    if (!token) return 0;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const timeLeft = (payload.exp || 0) - Date.now() / 1000;
      return Math.max(0, Math.floor(timeLeft / 60));
    } catch {
      return 0;
    }
  }

  clearAuthData() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    localStorage.removeItem('clientId');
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