import { useState } from 'react';
import { RiArrowDownSLine } from 'react-icons/ri';
import AdminBookingCard from '../AdminBookingCard/AdminBookingCard';
import EmptyState from '../EmptyState/EmptyState';
import styles from './MonthAccordion.module.css';

export default function MonthAccordion({
  monthName,
  bookings = [],
  defaultOpen = false,
  onAlterarClick,
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={styles.accordion}>
      <button
        className={styles.header}
        onClick={() => setIsOpen(o => !o)}
        aria-expanded={isOpen}
      >
        <span className={styles.monthName}>{monthName}</span>
        <div className={styles.headerRight}>
          {bookings.length > 0 && (
            <span className={styles.counter}>
              {bookings.length} agend.
            </span>
          )}
          <RiArrowDownSLine
            size={22}
            className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
          />
        </div>
      </button>

      <div className={`${styles.accordionBody} ${isOpen ? styles.accordionBodyOpen : ''}`}>
        <div className={`${styles.accordionBodyInner} ${isOpen ? styles.accordionBodyInnerOpen : ''}`}>
          {bookings.length === 0 ? (
            <EmptyState monthName={monthName} />
          ) : (
            bookings.map(booking => (
              <AdminBookingCard
                key={booking.id}
                booking={booking}
                onAlterarClick={onAlterarClick}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
