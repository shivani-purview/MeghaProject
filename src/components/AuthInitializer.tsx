// common/components/AuthInitializer.tsx
'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePathname } from 'next/navigation';
import { login, logout } from 'common/lib/features/auth/authSlice';
import { ThemeProvider, CssBaseline } from '@mui/material';
import nunitoTheme from '../themes/nunitoTheme';
import { getAuthToken } from 'common/axios';
import { RootState, useAppSelector } from 'common/lib/store';
import { useCustomRouter } from 'common/custumHooks/useCustomRouter';
import { setClientId } from 'common/lib/features/common/commonSlice';
export const publicPages: Array<string> = ['/loginPage', '/superAdmin'];

export default function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
 const router = useCustomRouter();
  const pathname = usePathname();
  const clientId = useAppSelector((state) => state.common.clientId) || 'MEIL-5345';
  const isAuthenticated = useSelector((state: RootState) => state?.auth.isAuthenticated);
  
  useEffect(() => {
    if (publicPages.includes(pathname)) return;
    if (!isAuthenticated) {
      router.push('/loginPage');
    }
  }, [pathname, isAuthenticated, router]);

  useEffect(() => {
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search);
        const clientId = searchParams.get('clientId');
        if (clientId) {
          dispatch(setClientId(clientId));
        }
      }
    }, [dispatch, isAuthenticated]);
    
  useEffect(() => {
    const token = getAuthToken();
    if (token && isAuthenticated) {
      dispatch(login());
      if (pathname === '/' || pathname === '/loginPage') {
        router.push(`/fuel?&clientId=${clientId}`);
      }
    } else {
      dispatch(logout());
      if (pathname !== '/loginPage') {
        router.push(`/loginPage?&clientId=${clientId ? clientId : 'MEIL-5345'}`);
      }
    }
  }, [dispatch, router, pathname, clientId]);

  return (
    <ThemeProvider theme={nunitoTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
