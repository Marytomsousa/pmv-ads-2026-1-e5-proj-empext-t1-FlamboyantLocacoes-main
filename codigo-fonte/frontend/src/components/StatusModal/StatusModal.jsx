import { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import styles from './StatusModal.module.css';

const STATUS_OPTIONS = [
  { value: 'aguardando_pagamento', label: 'Aguardando Pagamento' },
  { value: 'confirmada',           label: 'Confirmado'           },
  { value: 'cancelada',            label: 'Cancelado'            },
];

export default function StatusModal({ booking, onClose, onConfirm, isUpdating }) {
  const [selected, setSelected] = useState(booking?.status ?? 'pendente');
  const modalRef = useRef(null);

  useEffect(() => {
    if (booking) setSelected(booking.status);
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    modalRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [booking, onClose]);

  if (!booking) return null;

  return ReactDOM.createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={styles.modal}
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Alterar status do agendamento"
      >
        <h2 className={styles.modalTitle}>Alterar Status</h2>
        <p className={styles.modalSub}>
          Agendamento de <strong>{booking.guest_name}</strong>
        </p>

        <div className={styles.optionList}>
          {STATUS_OPTIONS.map(opt => (
            <button
              key={opt.value}
              className={`${styles.optionRow} ${selected === opt.value ? styles.optionRowSelected : ''}`}
              onClick={() => setSelected(opt.value)}
              type="button"
            >
              <span className={styles.optionIndicator} data-selected={selected === opt.value} />
              {opt.label}
            </button>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={isUpdating}
            type="button"
          >
            Cancelar
          </button>
          <button
            className={styles.confirmBtn}
            onClick={() => onConfirm(selected)}
            disabled={isUpdating || selected === booking.status}
            type="button"
          >
            {isUpdating ? 'Salvando…' : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
