import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tiny data-fetching hook.
 *   const { data, error, loading, reload } = useFetch(() => getBudgets(), []);
 * Re-fetches whenever `deps` change (compared by value) or `reload()` is called.
 */
export const useFetch = (fetcher, deps = []) => {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const fetcherRef = useRef(fetcher);
  const key = `${JSON.stringify(deps)}:${tick}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let cancelled = false;
    fetcherRef
      .current()
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((error) => !cancelled && setResult({ key, data: null, error }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data: result.data, error: result.error, loading: result.key !== key, reload };
};
