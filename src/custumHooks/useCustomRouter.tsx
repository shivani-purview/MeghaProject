'use client';

import { usePathname, useRouter } from 'next/navigation';
import { length, split } from 'ramda';
import { useEffect, useState } from 'react';

export function useCustomRouter() {
  const [queryString, setQueryString] = useState('');
  const [pathComponent, setPathComponent] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname) {
      const asPathArray = split('/')(pathname);
      setQueryString(length(asPathArray) > 1 ? asPathArray[1] : '');
      setPathComponent(pathname.replace(/\//g, ''));
    }
  }, [pathname]);

  return {
    queryString,
    pathComponent,
    pathname,
    push: (url: string) => {
      const newUrl =
        url && typeof url === 'string'
          ? url.includes('?')
            ? url
            : `${url}?`
          : '/';
      return router.push(newUrl);
    },
  };
}
