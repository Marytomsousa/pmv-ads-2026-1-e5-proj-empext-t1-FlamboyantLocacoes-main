import styles from './EmptyState.module.css';

export default function EmptyState({ monthName }) {
  return (
    <div className={styles.wrapper}>
      <p className={styles.message}>
        Nenhum agendamento em {monthName}.
      </p>
    </div>
  );
}
