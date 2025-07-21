'use client';

import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../lib/store';
import { useEffect } from 'react';
import LoginComponent from './loginPage/LoginComponent';
import { login, logout } from 'common/lib/features/auth/authSlice';

export default function Home() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  useEffect(() => {
    const token = sessionStorage.getItem('auth-token');
    if (token) {
      dispatch(login());
    } else {
      dispatch(logout());
    }
  }, [dispatch]);
  
  if(!isAuthenticated){
    return <LoginComponent/>
  }
}


