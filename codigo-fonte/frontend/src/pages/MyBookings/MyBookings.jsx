import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getMyBookings, cancelBooking, deleteBooking } from '../../api/bookings';
import { getProperty } from '../../api/properties';
import Sidebar from '../../components/Sidebar/Sidebar';
import { RiDashboardLine, RiCalendarLine, RiUserLine, RiFileTextLine } from 'react-icons/ri';
import styles from './MyBookings.module.css';

const HIDDEN_CANCELLED_KEY = 'flamboyant.hiddenCancelledBookings';

const CUSTOMER_NAV = [
  { label: 'Dashboard',       Icon: RiDashboardLine, path: '/dashboard'        },
  { label: 'Minhas Reservas', Icon: RiCalendarLine,  path: '/minhas-reservas' },
  { label: 'Perfil',          Icon: RiUserLine,      path: '/perfil'           },
];

const DEFAULT_CLEANING_FEE = 250;
const EXTRA_GUEST_DAILY_FEE = 50;

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatCurrency = (value) => {
  const numericValue = Number(value);
  return currencyFormatter.format(Number.isFinite(numericValue) ? numericValue : 0);
};

const formatDate = (dateISO) =>
  dateISO ? new Date(`${dateISO}T00:00:00`).toLocaleDateString('pt-BR') : '-';

const addDays = (dateISO, days = 1) => {
  const [year, month, day] = String(dateISO).split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const getDaysCount = (startISO, endISO) => {
  if (!startISO || !endISO || endISO <= startISO) return 0;
  let days = 0;
  for (let current = startISO; current < endISO; current = addDays(current)) {
    days += 1;
  }
  return days;
};

const calculateBookingTotal = (booking, property) => {
  const fallback = Number(booking.valor_total ?? 0);
  const fallbackValue = Number.isFinite(fallback) ? fallback : 0;
  const hasPriceData = property?.preco_diaria !== undefined && property?.preco_diaria !== null;
  const days = getDaysCount(booking.data_inicio, booking.data_fim);

  if (!hasPriceData || days <= 0) return fallbackValue;

  let totalBase = 0;
  for (let current = booking.data_inicio; current < booking.data_fim; current = addDays(current)) {
    const day = new Date(`${current}T00:00:00`).getDay();
    const isWeekend = day === 0 || day === 5 || day === 6;

    if (isWeekend && property.preco_sex_dom) {
      totalBase += Number(property.preco_sex_dom);
    } else if (!isWeekend && property.preco_seg_qui) {
      totalBase += Number(property.preco_seg_qui);
    } else {
      totalBase += Number(property.preco_diaria || 0);
    }
  }

  const guests = Number(booking.num_hospedes || 0);
  const capacity = Number(property.capacidade || 0);
  const extraGuests = capacity > 0 && guests > capacity ? guests - capacity : 0;
  const extraGuestsFee = extraGuests * days * EXTRA_GUEST_DAILY_FEE;
  const cleaningFee = Number(property.taxa_limpeza ?? DEFAULT_CLEANING_FEE);
  const total = totalBase + extraGuestsFee + (Number.isFinite(cleaningFee) ? cleaningFee : DEFAULT_CLEANING_FEE);

  return Number.isFinite(total) ? total : fallbackValue;
};

const buildContractPath = (booking) => {
  const params = new URLSearchParams({
    visualizar: '1',
    reserva_id: String(booking.id),
    chacara_id: String(booking.chacara_id),
    data_inicio: booking.data_inicio,
    data_fim: booking.data_fim,
  });

  if (booking.num_hospedes) params.set('num_hospedes', String(booking.num_hospedes));
  if (booking.observacoes) params.set('observacoes', booking.observacoes);

  return `/contrato?${params.toString()}`;
};

export default function MyBookings() {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(null);
  const [hiddenCancelledIds, setHiddenCancelledIds] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(HIDDEN_CANCELLED_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const persistHiddenCancelled = (ids) => {
    setHiddenCancelledIds(ids);
    if (typeof window !== 'undefined') {
      localStorage.setItem(HIDDEN_CANCELLED_KEY, JSON.stringify(ids));
    }
  };

  const fetchBookings = () => {
    setLoading(true);
    getMyBookings()
      .then(setBookings)
      .catch(() => setError('Não foi possível carregar as reservas.'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchBookings, []);

  // Buscar dados das chácaras para nome, contrato e valor atualizado.
  useEffect(() => {
    const ids = Array.from(new Set(bookings.map((b) => b.chacara_id).filter(Boolean)))
      .filter((id) => !Object.prototype.hasOwnProperty.call(properties, id));
    if (ids.length === 0) return;

    Promise.all(ids.map((id) =>
      getProperty(id)
        .then((property) => ({ id, property }))
        .catch(() => ({ id, property: null }))
    ))
      .then((res) => {
        const map = res.reduce((acc, cur) => {
          acc[cur.id] = cur.property;
          return acc;
        }, {});
        setProperties((prev) => ({ ...prev, ...map }));
      });
  }, [bookings, properties]);

  const handleCancel = async (id) => {
    if (!confirm('Deseja cancelar esta reserva?')) return;
    setCancelling(id);
    try {
      await cancelBooking(id);
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status: 'cancelada' } : b));

      if (confirm('Deseja excluir permanentemente esta reserva cancelada?')) {
        try {
          await deleteBooking(id);
          setBookings((prev) => prev.filter((b) => b.id !== id));
        } catch {
          handleHideCancelled(id);
        }
      }
    } catch {
      alert('Não foi possível cancelar. Tente novamente.');
    } finally {
      setCancelling(null);
    }
  };

  const handleHideCancelled = (id) => {
    persistHiddenCancelled(Array.from(new Set([...hiddenCancelledIds, id])));
  };

  const visibleBookings = bookings.filter((b) => !(b.status === 'cancelada' && hiddenCancelledIds.includes(b.id)));

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} navItems={CUSTOMER_NAV} />

      <main className={styles.main}>
        <header className={styles.header}>
          <h1>Minhas Reservas</h1>
          <Link to="/chacaras" className={styles.newBtn}>+ Nova Reserva</Link>
        </header>

        {loading && <p className={styles.state}>Carregando reservas...</p>}
        {error && <p className={styles.errorState}>{error}</p>}

        {!loading && bookings.length === 0 && (
          <div className={styles.empty}>
            <p>Você ainda não tem reservas.</p>
            <Link to="/chacaras" className={styles.ctaBtn}>Explorar propriedades</Link>
          </div>
        )}

        <div className={styles.list}>
          {visibleBookings.map((b) => {
            const property = properties[b.chacara_id] || b.chacara;
            const propertyName = b.chacara_nome || property?.nome || b.chacara_id;
            const totalHospedagem = calculateBookingTotal(b, property);

            return (
            <div key={b.id} className={styles.card}>
              <div className={styles.cardBody}>
                <div className={styles.cardTitle}>
                  {propertyName}
                </div>
                <div className={styles.cardMeta}>
                  <span>
                    {formatDate(b.data_inicio)}
                    {' - '}
                    {formatDate(b.data_fim)}
                  </span>
                  {b.num_hospedes && <span>{b.num_hospedes} hóspede{b.num_hospedes > 1 ? 's' : ''}</span>}
                </div>
                <div className={styles.cardValue}>
                  {formatCurrency(totalHospedagem)}
                </div>
              </div>
              <div className={styles.cardActions}>
                <span className={`${styles.status} ${styles[b.status]}`}>{b.status}</span>
                <Link to={buildContractPath(b)} className={styles.contractBtn}>
                  <RiFileTextLine aria-hidden="true" />
                  Contrato
                </Link>
                {b.status === 'pendente' && (
                  <button
                    className={styles.cancelBtn}
                    onClick={() => handleCancel(b.id)}
                    disabled={cancelling === b.id}
                  >
                    {cancelling === b.id ? 'Cancelando...' : 'Cancelar'}
                  </button>
                )}
                {b.status === 'cancelada' && (
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={async () => {
                      if (!confirm('Excluir reserva cancelada permanentemente?')) return;
                      try {
                        await deleteBooking(b.id);
                        setBookings((prev) => prev.filter((x) => x.id !== b.id));
                      } catch {
                        handleHideCancelled(b.id);
                      }
                    }}
                    aria-label="Remover reserva cancelada do dashboard"
                    title="Remover reserva cancelada"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
