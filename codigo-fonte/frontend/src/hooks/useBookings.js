import { useCallback, useEffect, useState } from 'react';
import { getAdminReservas } from '../api/bookings';

export function useBookings(filter = 'this_month') {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminReservas(filter);
      setBookings(data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Erro ao carregar agendamentos.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetch(); }, [fetch]);

  return { bookings, loading, error, refetch: fetch };
}
