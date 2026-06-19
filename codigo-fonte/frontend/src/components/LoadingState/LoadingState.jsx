import styles from './LoadingState.module.css';

export default function LoadingState({ count = 3 }) {
  return (
    <div className={styles.list}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={styles.skeleton} aria-hidden="true" />
      ))}
    </div>
  );
}
