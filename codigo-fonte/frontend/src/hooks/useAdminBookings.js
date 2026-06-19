import { useState, useEffect, useCallback } from 'react';
import { getAdminBookings, updateBookingStatus } from '../api/bookings';

export function useAdminBookings() {
  const [months, setMonths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminBookings();
      setMonths(data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Erro ao carregar agendamentos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const updateStatus = useCallback(async (id, newStatus) => {
    const prev = months;
    setMonths(current =>
      current.map(group => ({
        ...group,
        bookings: group.bookings.map(b =>
          b.id === id ? { ...b, status: newStatus } : b
        ),
      }))
    );
    try {
      await updateBookingStatus(id, newStatus);
    } catch (err) {
      setMonths(prev);
      throw err;
    }
  }, [months]);

  return { months, loading, error, refetch: fetch, updateStatus };
}
