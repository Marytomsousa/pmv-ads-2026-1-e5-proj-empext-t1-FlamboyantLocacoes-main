import styles from './BookingCard.module.css';

export default function BookingCard({ month, day, guestName, property, guests, status }) {
  return (
    <article className={styles.card}>
      <div className={styles.dateBox}>
        <span className={styles.month}>{month}</span>
        <span className={styles.day}>{day}</span>
      </div>

      <div className={styles.info}>
        <p className={styles.guestName}>check-in: {guestName}</p>
        <p className={styles.detail}>Chácara: {property}</p>
        <p className={styles.detail}>Qtd. Pessoas: {guests}</p>
      </div>

      <div className={styles.statusWrapper}>
        <span className={styles.statusBadge}>{status}</span>
      </div>
    </article>
  );
}
