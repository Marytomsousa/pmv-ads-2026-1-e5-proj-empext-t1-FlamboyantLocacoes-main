import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar/Sidebar';
import { getAdminReservas } from '../../api/bookings';
import styles from './ManageBookings.module.css';

const TABS = [
  { id: 'this_month', label: 'Este Mês' },
  { id: 'future', label: 'Futuras' },
];

export default function ManageBookings() {
  const { logout } = useAuth();
  const [tab, setTab] = useState('this_month');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getAdminReservas(tab)
      .then(setBookings)
      .catch(() => setError('Não foi possível carregar as reservas.'))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} />

      <main className={styles.main}>
        <header className={styles.header}>
          <h1>Gerenciar Reservas</h1>
        </header>

        <div className={styles.tabs}>
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading && <p className={styles.state}>Carregando reservas...</p>}
        {error && <p className={styles.errorState}>{error}</p>}
        {!loading && bookings.length === 0 && (
          <p className={styles.state}>Nenhuma reserva encontrada.</p>
        )}

        <div className={styles.list}>
          {bookings.map((b) => (
            <div key={b.id} className={styles.card}>
              <div className={styles.dateBlock}>
                <span className={styles.day}>
                  {String(new Date(b.data_inicio + 'T00:00:00').getDate()).padStart(2, '0')}
                </span>
                <span className={styles.month}>
                  {new Date(b.data_inicio + 'T00:00:00').toLocaleString('pt-BR', { month: 'short' }).toUpperCase()}
                </span>
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardProp}>{b.chacara_nome}</div>
                <div className={styles.cardGuest}>Hóspede: {b.guest_name}</div>
                <div className={styles.cardDate}>
                  {new Date(b.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}
                  {' → '}
                  {new Date(b.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}
                  {b.num_hospedes ? ` · ${b.num_hospedes} hóspede(s)` : ''}
                </div>
              </div>
              <div className={styles.cardRight}>
                <span className={`${styles.status} ${styles[b.status]}`}>{b.status}</span>
                <span className={styles.value}>
                  R$ {Number(b.valor_total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
