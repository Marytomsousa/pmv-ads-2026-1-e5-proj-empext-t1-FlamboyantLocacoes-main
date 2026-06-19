import { useCallback, useEffect, useState } from 'react';
import { getSummary } from '../api/dashboard';

export function useDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSummary();
      setSummary(data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Erro ao carregar resumo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { summary, loading, error, refetch: fetch };
}
