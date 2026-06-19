import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar/Sidebar';
import MonthAccordion from '../../components/MonthAccordion/MonthAccordion';
import StatusModal from '../../components/StatusModal/StatusModal';
import LoadingState from '../../components/LoadingState/LoadingState';
import { useAdminBookings } from '../../hooks/useAdminBookings';
import { useAuth } from '../../context/AuthContext';
import styles from './AdminAgendamentos.module.css';

const MONTHS_ORDER = [
  { key: '2026-01', name: 'Janeiro',   defaultOpen: false },
  { key: '2026-02', name: 'Fevereiro', defaultOpen: false },
  { key: '2026-03', name: 'Março',     defaultOpen: false },
  { key: '2026-04', name: 'Abril',     defaultOpen: true  },
  { key: '2026-05', name: 'Maio',      defaultOpen: false },
  { key: '2026-06', name: 'Junho',     defaultOpen: false },
  { key: '2026-07', name: 'Julho',     defaultOpen: false },
  { key: '2026-08', name: 'Agosto',    defaultOpen: false },
  { key: '2026-09', name: 'Setembro',  defaultOpen: true  },
  { key: '2026-10', name: 'Outubro',   defaultOpen: false },
  { key: '2026-11', name: 'Novembro',  defaultOpen: false },
  { key: '2026-12', name: 'Dezembro',  defaultOpen: false },
];

export default function AdminAgendamentos() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { months, loading, error, refetch, updateStatus } = useAdminBookings();
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleStatusConfirm = async (newStatus) => {
    setIsUpdating(true);
    setUpdateError(null);
    try {
      await updateStatus(selectedBooking.id, newStatus);
      setSelectedBooking(null);
    } catch {
      setUpdateError('Erro ao atualizar status. Tente novamente.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={handleLogout} />

      <main className={styles.main}>
        <div className={styles.content}>
          <header className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>GESTÃO DE AGENDAMENTOS</h1>
            <p className={styles.pageSubtitle}>
              Acompanhe a situação de cada um dos seus clientes, podendo aprovar ou reprovar.
            </p>
          </header>

          {loading && <LoadingState count={4} />}

          {error && (
            <div className={styles.errorBanner}>
              <span>{error}</span>
              <button className={styles.retryBtn} onClick={refetch}>Tentar novamente</button>
            </div>
          )}

          {updateError && (
            <div className={styles.errorBanner}>
              <span>{updateError}</span>
            </div>
          )}

          {!loading && !error && (
            <div className={styles.accordionList}>
              {MONTHS_ORDER.map(({ key, name, defaultOpen }) => (
                <MonthAccordion
                  key={key}
                  monthName={name}
                  defaultOpen={defaultOpen}
                  bookings={months.find(g => g.month_key === key)?.bookings ?? []}
                  onAlterarClick={setSelectedBooking}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <StatusModal
        booking={selectedBooking}
        onClose={() => { setSelectedBooking(null); setUpdateError(null); }}
        onConfirm={handleStatusConfirm}
        isUpdating={isUpdating}
      />
    </div>
  );
}
