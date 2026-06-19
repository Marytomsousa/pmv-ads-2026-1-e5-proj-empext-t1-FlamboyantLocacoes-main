import styles from './DashboardHeader.module.css';

export default function DashboardHeader({ name = 'William', greeting = 'Bem-vindo de volta' }) {
  return (
    <header className={styles.header}>
      <h1 className={styles.welcome}>{greeting}, {name}</h1>
      <hr className={styles.divider} />
    </header>
  );
}
