import axios from 'axios';
 
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem('auth-token');
};
 
export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem('auth-token', token);
};
 
export const clearAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem('auth-token');
};
 
const instance = axios.create({
  baseURL: 'http://35.154.77.37:8080/api/' //'http://103.211.37.171:1025/',
  //baseURL: "https://efundzz-dev-443836778.eu-west-1.elb.amazonaws.com",
  //baseURL: "http://localhost:3001"
});
 
instance.interceptors.request.use((config) => {
  const token = getAuthToken();
  config.headers['Client-Id'] = 'MEIL-5345'
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${getAuthToken()}`;
  }
  return config;
});
 
 
instance.interceptors.response.use(
  async (response) => {
    if (response.data.accessToken) {
      setAuthToken(response.data.accessToken);
    }
    return response;
  },
  (error) => {
    if (!error.response) {
      return Promise.reject({
        message: 'We are facing some technical difficulty, please try after some time.',
        statusCode: 500,
        name: 'Server Error',
      });
    }
    if (error.response.data.statusCodeValue == 503) {
      return Promise.reject(error.response.data);
    }
    if (error.response.status == 401 || error.response.status == 403) {
      clearAuthToken();
    }
    if (error.response.status == 400 && !error.response.data.error) {
      return Promise.reject(error.response.data);
    }
    if (error.response.status == 422) {
      return Promise.reject(error.response);
    }
    if (error.response.status == 404) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject(error.response.data.error);
  }
);
export default instance;
 
 
 