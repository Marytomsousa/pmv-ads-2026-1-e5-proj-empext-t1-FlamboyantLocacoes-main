import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar/Sidebar';
import { getAdminDashboard } from '../../api/dashboard';
import { getAdminReservas } from '../../api/bookings';
import styles from './Reports.module.css';

export default function Reports() {
  const { logout } = useAuth();
  const [summary, setSummary] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAdminDashboard(), getAdminReservas('this_month')])
      .then(([s, b]) => { setSummary(s); setBookings(b); })
      .finally(() => setLoading(false));
  }, []);

  const totalRevenue = bookings
    .filter((b) => b.status !== 'cancelada')
    .reduce((sum, b) => sum + Number(b.valor_total), 0);

  const statusCounts = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} />

      <main className={styles.main}>
        <header className={styles.header}>
          <h1>Relatórios</h1>
          <span className={styles.period}>Mês atual</span>
        </header>

        {loading && <p className={styles.state}>Carregando...</p>}

        {summary && (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Propriedades Ativas</span>
                <span className={styles.statValue}>{summary.properties_count}</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Reservas no Mês</span>
                <span className={styles.statValue}>{summary.bookings_this_month}</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Reservas Futuras</span>
                <span className={styles.statValue}>{summary.future_bookings}</span>
              </div>
              <div className={`${styles.statCard} ${styles.revenue}`}>
                <span className={styles.statLabel}>Receita do Mês</span>
                <span className={styles.statValue}>
                  R$ {summary.monthly_revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {Object.keys(statusCounts).length > 0 && (
              <div className={styles.section}>
                <h2>Reservas por Status</h2>
                <div className={styles.statusGrid}>
                  {Object.entries(statusCounts).map(([status, count]) => (
                    <div key={status} className={`${styles.statusCard} ${styles[status]}`}>
                      <span className={styles.statusCount}>{count}</span>
                      <span className={styles.statusLabel}>{status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.section}>
              <h2>Reservas do Mês</h2>
              {bookings.length === 0 ? (
                <p style={{ color: '#888', fontSize: '0.9rem' }}>Nenhuma reserva este mês.</p>
              ) : (
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Propriedade</th>
                      <th>Hóspede</th>
                      <th>Check-in</th>
                      <th>Check-out</th>
                      <th>Status</th>
                      <th>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td>{b.chacara_nome}</td>
                        <td>{b.guest_name}</td>
                        <td>{new Date(b.data_inicio + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                        <td>{new Date(b.data_fim + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                        <td><span className={`${styles.badge} ${styles[b.status]}`}>{b.status}</span></td>
                        <td>R$ {Number(b.valor_total).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'right', fontWeight: 700 }}>Total:</td>
                      <td style={{ fontWeight: 700, color: '#1b5e20' }}>
                        R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
