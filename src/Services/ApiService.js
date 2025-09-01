// src/services/apiService.js

// In dev: set VITE_API_BASE_URL=/api (works with Vite proxy)
// In prod: set VITE_API_BASE_URL=https://api-analytics.castlematic.com/api
const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL ||
  (import.meta.env?.MODE === 'development' ? '/api' : 'https://api-analytics.castlematic.com/api');

const CLIENT_ID = import.meta.env?.VITE_CLIENT_ID || 'MEIL-5345';

class ApiError extends Error {
  constructor(message, { status, url, payload }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
    this.payload = payload; // raw response body (object/string/blob)
  }
}

function deriveErrorMessage(payload) {
  if (!payload) return '';
  if (typeof payload === 'string') return payload;

  // Common patterns from Spring/Express/.NET APIs
  if (typeof payload.message === 'string') return payload.message;
  if (typeof payload.error === 'string') return payload.error;
  if (typeof payload.detail === 'string') return payload.detail;
  if (typeof payload.error_description === 'string') return payload.error_description;

  if (Array.isArray(payload.errors)) {
    return payload.errors
      .map(e => e.defaultMessage || e.message || JSON.stringify(e))
      .join('; ');
  }
  if (payload.fieldErrors && typeof payload.fieldErrors === 'object') {
    return Object.entries(payload.fieldErrors)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
      .join('; ');
  }
  // last resort
  try { return JSON.stringify(payload); } catch { return String(payload); }
}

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

  async getIdleReasonsSummary(date) {
    try {
      const response = await this.request('/v1/util-log/idle-reasons/summary', {
        method: 'POST',
        body: JSON.stringify({
          fromDate: formatDateForAPI(fromDate),
          toDate: formatDateForAPI(toDate),
          ownedOrHired
        }),
      });

      console.log('Idle reasons summary retrieved:', response);
      return response;
    } catch (error) {
      console.error('Failed to get idle reasons summary:', error);
      throw error;
    }
  }

  async updateIdleReason(vehicleData) {
    try {
      const response = await this.request('/v1/util-log', {
        method: 'POST',
        body: JSON.stringify(vehicleData),
      });
      return response;
    } catch (error) {
      console.error('Failed to update idle reason:', error);
      throw error;
    }
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    // allow callers to ask for blobs: { asBlob: true } or set Accept to csv/excel
    const { asBlob, ...fetchOptions } = options;
    const headers = {
      ...this.baseHeaders,
      ...(token && !endpoint.startsWith('/authorize/') ? { Authorization: `Bearer ${token}` } : {}),
      ...fetchOptions.headers,
    };

    try {
      const response = await fetch(url, {
        mode: 'cors',
        ...fetchOptions,
        headers,
      });

      if (response.status === 401 || response.status === 403) {
        this.clearAuthData();
        window.location.href = '/login';
        return;
      }

      const contentType = response.headers.get('content-type') || '';

      // Decide how to read the body
      let payload;
      const wantsBlob =
        asBlob ||
        /application\/octet-stream|text\/csv|application\/vnd|application\/pdf/i.test(contentType);

      if (response.status === 204) {
        payload = null;
      } else if (wantsBlob) {
        payload = await response.blob().catch(() => null);
      } else if (contentType.includes('application/json')) {
        payload = await response.json().catch(() => null);
      } else {
        payload = await response.text().catch(() => '');
        // try to JSON-parse text if it looks like JSON
        if (typeof payload === 'string' && payload.trim().startsWith('{')) {
          try { payload = JSON.parse(payload); } catch {/* keep as text */}
        }
      }

      if (!response.ok) {
        const message = deriveErrorMessage(payload) || `HTTP ${response.status}`;
        // keep the raw payload on the error for UI debugging
        const err = new ApiError(message, { status: response.status, url, payload });
        console.error('API error:', err);
        throw err;
      }

      return payload;
    } catch (err) {
      // Network errors, CORS, etc.
      if (!(err instanceof ApiError)) {
        console.error('API network/error:', { url, err });
      }
      throw err;
    }
  }

  async login(userId, userPassword) {
    const res = await this.request('/authorize/v1/login', {
      method: 'POST',
      body: JSON.stringify({ userId, userPassword }),
    });

    const token = res?.accessToken || res?.access_token || res?.token || null;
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