'use client'; // ✅ Required for using useEffect and navigation

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from 'common/lib/store';

export const publicPages: Array<string> = ['/loginPage'];

export default function Auth(props: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  
  useEffect(() => {
    if (publicPages.includes(pathname)) return;
    if (!isAuthenticated) {
      router.push('/loginPage');
    }
  }, [pathname, isAuthenticated, router]);
  return <>{props.children}</>;
}
