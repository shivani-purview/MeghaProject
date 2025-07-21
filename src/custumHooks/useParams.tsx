'use client';

import { JsonObject } from 'common/types/JsonObject';
import { formatQueryParam } from 'common/utils';
import { useSearchParams } from 'next/navigation';
import { reduce } from 'ramda';
import { useEffect, useState } from 'react';

export function useParams() {
  const [params, setParams] = useState<JsonObject>({});
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams) {
      const paramKeys = Array.from(searchParams.keys());
      const paramObj = reduce(
        (acc, key) => {
          const value = searchParams.get(key);
          return {
            ...acc,
            [key]: formatQueryParam(value ?? undefined),
          };
        },
        {},
        paramKeys
      );
      setParams(paramObj);
    }
  }, [searchParams]);

  return params;
}
