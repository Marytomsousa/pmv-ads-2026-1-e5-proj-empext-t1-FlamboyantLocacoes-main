import styles from './StatusBadge.module.css';

const STATUS_MAP = {
  pendente:             { label: 'PENDENTE',              cls: styles.pendente   },
  aguardando_pagamento: { label: 'AGUARDANDO PAGAMENTO',  cls: styles.aguardando },
  confirmada:           { label: 'CONFIRMADA',            cls: styles.confirmada },
  confirmado:           { label: 'CONFIRMADO',            cls: styles.confirmada },
  cancelada:            { label: 'CANCELADA',             cls: styles.cancelado  },
  cancelado:            { label: 'CANCELADO',             cls: styles.cancelado  },
  concluida:            { label: 'CONCLUÍDA',             cls: styles.concluida  },
  concluido:            { label: 'CONCLUÍDO',             cls: styles.concluida  },
};

export default function StatusBadge({ status }) {
  const key = (status ?? '').toLowerCase();
  const entry = STATUS_MAP[key] ?? { label: (status ?? '').toUpperCase(), cls: styles.pendente };
  return (
    <span className={`${styles.badge} ${entry.cls}`}>
      {entry.label}
    </span>
  );
}
