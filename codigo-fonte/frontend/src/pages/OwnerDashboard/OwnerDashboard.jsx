import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useDashboard } from '../../hooks/useDashboard';
import { useProperties } from '../../hooks/useProperties';
import { useBookings } from '../../hooks/useBookings';
import Sidebar from '../../components/Sidebar/Sidebar';
import DashboardHeader from '../../components/DashboardHeader/DashboardHeader';
import PropertyCard from '../../components/PropertyCard/PropertyCard';
import BookingCard from '../../components/BookingCard/BookingCard';
import Tabs from '../../components/Tabs/Tabs';
import imgRecantoFallback from '../../img/recanto.png';
import styles from './OwnerDashboard.module.css';

const bookingTabs = [
  { id: 'this_month', label: 'Agendamentos deste mês' },
  { id: 'future', label: 'Agendamentos Futuros' },
];

function formatMonth(dateStr) {
  if (!dateStr) return '—';
  const months = ['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
  const d = new Date(dateStr + 'T00:00:00');
  return Number.isNaN(d.getTime()) ? '—' : months[d.getMonth()];
}

function formatDay(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return Number.isNaN(d.getTime()) ? '—' : String(d.getDate()).padStart(2, '0');
}

function formatCurrency(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0,00';
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
}

function formatStatus(status) {
  if (!status) return '—';
  if (status === 'confirmada') return 'CONFIRMADO';
  return String(status).toUpperCase();
}

function LoadingState() {
  return (
    <div className={styles.stateBox}>
      <div className={styles.spinner} />
      <p>Carregando...</p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className={styles.stateBox}>
      <p className={styles.errorText}>{message}</p>
      {onRetry && (
        <button className={styles.retryBtn} onClick={onRetry}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className={styles.stateBox}>
      <p className={styles.emptyText}>{message}</p>
    </div>
  );
}

export default function OwnerDashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('this_month');

  const { summary, loading: summaryLoading, error: summaryError, refetch: refetchSummary } = useDashboard();
  const { properties, loading: propsLoading, error: propsError, refetch: refetchProps } = useProperties();
  const { bookings, loading: bookingsLoading, error: bookingsError, refetch: refetchBookings } = useBookings(activeTab);

  const ownerName = summary?.owner_name || '...';

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} />

      <main className={styles.main}>
        <div className={styles.content}>
          <DashboardHeader name={ownerName} greeting="Bem-vindo de volta" />

          {summary && (
            <div className={styles.statsRow}>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{summary.properties_count}</span>
                <span className={styles.statLabel}>Propriedades</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{summary.bookings_this_month}</span>
                <span className={styles.statLabel}>Agend. este mês</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{summary.future_bookings}</span>
                <span className={styles.statLabel}>Agend. futuros</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>
                  R$ {formatCurrency(summary.monthly_revenue)}
                </span>
                <span className={styles.statLabel}>Receita do mês</span>
              </div>
            </div>
          )}

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Minhas Chácaras</h2>
            {propsLoading && <LoadingState />}
            {propsError && <ErrorState message={propsError} onRetry={refetchProps} />}
            {!propsLoading && !propsError && properties.length === 0 && (
              <EmptyState message="Nenhuma chácara cadastrada ainda." />
            )}
            {!propsLoading && !propsError && properties.length > 0 && (
              <div className={styles.propertiesGrid}>
                {properties.map((p) => (
                  <PropertyCard
                    key={p.id}
                    image={p.image_url || imgRecantoFallback}
                    title={p.nome}
                    description={p.descricao || ''}
                  />
                ))}
              </div>
            )}
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Agendamentos</h2>
            <Tabs
              tabs={bookingTabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
            {bookingsLoading && <LoadingState />}
            {bookingsError && <ErrorState message={bookingsError} onRetry={refetchBookings} />}
            {!bookingsLoading && !bookingsError && bookings.length === 0 && (
              <EmptyState message="Nenhum agendamento encontrado." />
            )}
            {!bookingsLoading && !bookingsError && bookings.length > 0 && (
              <div className={styles.bookingsList}>
                {bookings.map((b) => (
                  <BookingCard
                    key={b.id}
                    month={formatMonth(b.data_inicio)}
                    day={formatDay(b.data_inicio)}
                    guestName={b.guest_name}
                    property={b.chacara?.nome || b.chacara_id}
                    guests={b.guests ?? '—'}
                    status={formatStatus(b.status)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
