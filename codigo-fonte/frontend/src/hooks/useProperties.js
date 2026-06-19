import { useCallback, useEffect, useState } from 'react';
import { getMyProperties } from '../api/properties';

export function useProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyProperties();
      setProperties(data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Erro ao carregar propriedades.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { properties, loading, error, refetch: fetch };
}
