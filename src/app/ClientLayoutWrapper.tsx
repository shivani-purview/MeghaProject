// app/ClientLayoutWrapper.tsx
'use client';
 
import { usePathname } from 'next/navigation';
import SideBar from 'common/components/SideBar';
import { Box } from '@mui/material';
import Header from 'common/components/Header';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from 'common/lib/store';
import { setClientId } from 'common/lib/features/common/commonSlice';
 
const noSidebarRoutes = ['/', '/loginPage'];
 
export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const clientId = useAppSelector((state) => state.common.clientId) || 'MEIL-5345';
  const shouldShowSidebarAndHeader = !noSidebarRoutes.includes(pathname);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const clientId = searchParams.get('clientId');
      if (clientId) {
        dispatch(setClientId(clientId));
      }
    }
  }, [dispatch]);

  useEffect(() => {
    if (!window.location.href.includes('clientId='))
      window.location.href = `${window.location.href}/?clientId=${clientId}`;
  },[clientId]);
  return (
    <Box sx={{display:{xs:'block',md:'flex',minHeight:'100vh',backgroundColor:'#dbe0e3'}}} >
      {shouldShowSidebarAndHeader && <SideBar />}
      <main style={{ flexGrow: 1, backgroundColor:shouldShowSidebarAndHeader ? 'white' : 'unset', borderTopLeftRadius: shouldShowSidebarAndHeader ? "0%" : 'unset', }}>
        <Box>
        {shouldShowSidebarAndHeader && <Header />}
        {children}
        </Box>
      </main>
    </Box>
  );
}