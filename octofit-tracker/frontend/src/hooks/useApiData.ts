import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type ApiDataState<T> = {
  data: T | null;
  isLoading: boolean;
  hasError: boolean;
};

export function useApiData<T>(path: string) {
  const [state, setState] = useState<ApiDataState<T>>({
    data: null,
    isLoading: true,
    hasError: false,
  });

  useEffect(() => {
    let active = true;
    getJson<T>(path)
      .then((data) => {
        if (active) setState({ data, isLoading: false, hasError: false });
      })
      .catch(() => {
        if (active) setState({ data: null, isLoading: false, hasError: true });
      });
    return () => {
      active = false;
    };
  }, [path]);

  return state;
}
