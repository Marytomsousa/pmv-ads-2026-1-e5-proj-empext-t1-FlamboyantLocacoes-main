import { useEffect, useRef, useState } from 'react';
import styles from './PropertyPricesSection.module.css';

const MINIMO_OPTIONS = [1, 2, 3, 4, 5, 6, 7];
const MAX_CENTS = 99999999; // R$ 999.999,99

function toCents(val) {
  if (val == null) return 0;
  return Math.round(Number(val) * 100);
}

function formatCents(c) {
  return (c / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  });
}

function CurrencyField({ label, value, field, onChange, required }) {
  const [cents, setCents] = useState(() => toCents(value));
  const [touched, setTouched] = useState(false);
  // Rastreia o último valor vindo de fora para detectar troca de propriedade
  const lastExternalRef = useRef(value);

  useEffect(() => {
    if (lastExternalRef.current !== value) {
      lastExternalRef.current = value;
      setCents(toCents(value));
      setTouched(false);
    }
  }, [value]);

  function handleKeyDown(e) {
    if (e.key >= '0' && e.key <= '9') {
      e.preventDefault();
      const next = Math.min(cents * 10 + parseInt(e.key, 10), MAX_CENTS);
      setCents(next);
      const floatVal = next === 0 ? null : next / 100;
      lastExternalRef.current = floatVal;
      onChange(field, floatVal);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      const next = Math.floor(cents / 10);
      setCents(next);
      const floatVal = next === 0 ? null : next / 100;
      lastExternalRef.current = floatVal;
      onChange(field, floatVal);
    }
  }

  const showError = required && touched && cents === 0;

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>
      <input
        readOnly
        className={`${styles.input}${showError ? ` ${styles.inputError}` : ''}`}
        value={formatCents(cents)}
        onKeyDown={handleKeyDown}
        onBlur={() => setTouched(true)}
      />
      {showError && (
        <span className={styles.errorMsg}>Informe um valor maior que zero.</span>
      )}
    </div>
  );
}

export default function PropertyPricesSection({ data, onChange }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.icon}>$</div>
          <div>
            <h2 className={styles.title}>Preços</h2>
            <p className={styles.sub}>Tarifas por período</p>
          </div>
        </div>
      </div>

      <div className={styles.topRow}>
        <CurrencyField
          label="DIÁRIA (SEG-QUI)"
          field="preco_seg_qui"
          value={data.preco_seg_qui}
          onChange={onChange}
        />
        <CurrencyField
          label="DIÁRIA (SEX-DOM)"
          field="preco_sex_dom"
          value={data.preco_sex_dom}
          onChange={onChange}
          required
        />
        <CurrencyField
          label="FERIADO"
          field="preco_feriado"
          value={data.preco_feriado}
          onChange={onChange}
        />
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.fieldGroup}>
          <label className={styles.label}>MÍNIMO DE DIÁRIAS</label>
          <select
            className={styles.select}
            value={data.minimo_diarias ?? 1}
            onChange={(e) => onChange('minimo_diarias', Number(e.target.value))}
          >
            {MINIMO_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'diária' : 'diárias'}
              </option>
            ))}
          </select>
        </div>

        <CurrencyField
          label="TAXA DE LIMPEZA"
          field="taxa_limpeza"
          value={data.taxa_limpeza}
          onChange={onChange}
        />
      </div>
    </div>
  );
}
