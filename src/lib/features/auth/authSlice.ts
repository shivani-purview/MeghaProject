// lib/features/auth/authSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import { getAuthToken } from 'common/axios';

const token = getAuthToken();
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: token ? true :false,
  },
  reducers: {
    login: (state) => {
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.isAuthenticated = false;
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
