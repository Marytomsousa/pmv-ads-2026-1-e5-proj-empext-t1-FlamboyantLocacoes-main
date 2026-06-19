import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCustomerDashboard } from '../../api/dashboard';
import { getMyBookings } from '../../api/bookings';
import { getProperty } from '../../api/properties';
import Sidebar from '../../components/Sidebar/Sidebar';
import { RiDashboardLine, RiCalendarLine, RiUserLine } from 'react-icons/ri';
import styles from './CustomerDashboard.module.css';

const CUSTOMER_NAV = [
  { label: 'Dashboard',       Icon: RiDashboardLine, path: '/dashboard'        },
  { label: 'Minhas Reservas', Icon: RiCalendarLine,  path: '/minhas-reservas' },
  { label: 'Perfil',          Icon: RiUserLine,      path: '/perfil'           },
];

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [propertyNames, setPropertyNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getCustomerDashboard(), getMyBookings()])
      .then(([s, b]) => {
        setSummary(s);
        setBookings(b.filter((booking) => booking.status !== 'cancelada').slice(0, 3));
      })
      .catch(() => setError('Não foi possível carregar os dados.'))
      .finally(() => setLoading(false));
  }, []);

  // Buscar nomes das chácaras para reservas que só tenham o id
  useEffect(() => {
    const ids = Array.from(new Set(bookings
      .filter((b) => !(b.chacara_nome || (b.chacara && b.chacara.nome)) && b.chacara_id)
      .map((b) => b.chacara_id)));
    if (ids.length === 0) return;

    Promise.all(ids.map((id) =>
      getProperty(id)
        .then((p) => ({ id, nome: p.nome }))
        .catch(() => ({ id, nome: null }))
    ))
      .then((res) => {
        const map = res.reduce((acc, cur) => {
          if (cur.nome) acc[cur.id] = cur.nome;
          return acc;
        }, {});
        setPropertyNames((prev) => ({ ...prev, ...map }));
      });
  }, [bookings]);

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} navItems={CUSTOMER_NAV} />

      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.greeting}>Olá, {user?.nome?.split(' ')[0]} 👋</h1>
            <p className={styles.subtitle}>Bem-vindo à sua área de cliente</p>
          </div>
        </header>

        {loading && <p className={styles.state}>Carregando...</p>}
        {error && <p className={styles.errorState}>{error}</p>}

        {summary && (
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Reservas Futuras</span>
              <span className={styles.statValue}>{summary.upcoming_bookings}</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Reservas Passadas</span>
              <span className={styles.statValue}>{summary.past_bookings}</span>
            </div>
          </div>
        )}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Próximas Reservas</h2>
            <Link to="/minhas-reservas" className={styles.seeAll}>Ver todas</Link>
          </div>
          {bookings.length === 0 && !loading ? (
            <div className={styles.empty}>
              <p>Você ainda não tem reservas.</p>
              <Link to="/chacaras" className={styles.ctaBtn}>Explorar propriedades</Link>
            </div>
          ) : (
            <div className={styles.bookingList}>
              {bookings.map((b) => (
                <div key={b.id} className={styles.bookingCard}>
                  <div className={styles.bookingInfo}>
                    <span className={styles.bookingProp}>
                      {b.chacara_nome || b.chacara?.nome || propertyNames[b.chacara_id] || b.chacara_id}
                    </span>
                    <span className={styles.bookingDate}>
                      {new Date(b.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}
                      {' → '}
                      {new Date(b.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <span className={`${styles.status} ${styles[b.status]}`}>{b.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
