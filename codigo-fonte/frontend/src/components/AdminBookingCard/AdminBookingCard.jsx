import StatusBadge from '../StatusBadge/StatusBadge';
import styles from './AdminBookingCard.module.css';

function parseDateLocal(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const MONTH_ABBRS = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
                     'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

export default function AdminBookingCard({ booking, onAlterarClick }) {
  const dt = parseDateLocal(String(booking.data_inicio));
  const monthAbbr = MONTH_ABBRS[dt.getMonth()];
  const dayNumber = dt.getDate();

  return (
    <div className={styles.card}>
      <div className={styles.dateBox}>
        <span className={styles.monthAbbr}>{monthAbbr}</span>
        <span className={styles.dayNumber}>{dayNumber}</span>
      </div>

      <div className={styles.info}>
        <p className={styles.title}>Check-in: {booking.guest_name}</p>
        <p className={styles.detail}>Chácara: {booking.chacara_nome}</p>
        {booking.num_hospedes != null && (
          <p className={styles.detail}>Qtd. Pessoas: {booking.num_hospedes}</p>
        )}
      </div>

      <div className={styles.rightSection}>
        <StatusBadge status={booking.status} />
        <button
          className={styles.alterarBtn}
          onClick={() => onAlterarClick(booking)}
        >
          Alterar
        </button>
      </div>
    </div>
  );
}
