import { useEffect, useState } from 'react';

type ApiDataState<T> = {
  data: T | null;
  isLoading: boolean;
  hasError: boolean;
};

type JsonLoader<T> = (path: string) => Promise<T>;

export function useApiData<T>(path: string, loadData: JsonLoader<T>) {
  const [state, setState] = useState<ApiDataState<T>>({
    data: null,
    isLoading: true,
    hasError: false,
  });

  useEffect(() => {
    let active = true;
    loadData(path)
      .then((data) => {
        if (active) setState({ data, isLoading: false, hasError: false });
      })
      .catch(() => {
        if (active) setState({ data: null, isLoading: false, hasError: true });
      });
    return () => {
      active = false;
    };
  }, [path, loadData]);

  return state;
}
