import styles from './PropertyCharacteristicsSection.module.css';

const COUNTERS = [
  { field: 'capacidade',     label: 'Pessoas',         icon: '👥' },
  { field: 'quartos',        label: 'Quartos',          icon: '🛏️' },
  { field: 'banheiros',      label: 'Banheiros',        icon: '🚿' },
  { field: 'vagas',          label: 'Vagas',            icon: '🚗' },
  { field: 'piscinas',       label: 'Piscinas',         icon: '🏊' },
  { field: 'churrasqueiras', label: 'Churrasqueiras',   icon: '🔥' },
];

function CounterField({ icon, label, value, onDecrement, onIncrement }) {
  return (
    <div className={styles.counterCard}>
      <span className={styles.counterIcon}>{icon}</span>
      <div className={styles.counterInfo}>
        <span className={styles.counterLabel}>{label}</span>
        <span className={styles.counterValue}>{value}</span>
      </div>
      <div className={styles.counterControls}>
        <button
          className={styles.counterBtn}
          onClick={onDecrement}
          disabled={value <= 0}
          aria-label={`Diminuir ${label}`}
        >
          −
        </button>
        <button
          className={styles.counterBtn}
          onClick={onIncrement}
          aria-label={`Aumentar ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function PropertyCharacteristicsSection({ data, onChange }) {
  function decrementCounter(field, minValue = 0) {
    const current = Number(data[field]) || 0;
    if (current > minValue) onChange(field, current - 1);
  }

  function incrementCounter(field) {
    const current = Number(data[field]) || 0;
    onChange(field, current + 1);
  }

  return (
    <div className={styles.wrap}>
      {/* Cabeçalho da seção */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.icon}>✅</div>
          <div>
            <h2 className={styles.title}>Características</h2>
            <p className={styles.sub}>Capacidade e comodidades da propriedade</p>
          </div>
        </div>
      </div>

      {/* Grade de contadores */}
      <div className={styles.countersGrid}>
        {COUNTERS.map(({ field, label, icon }) => (
          <CounterField
            key={field}
            icon={icon}
            label={label}
            value={Number(data[field]) || 0}
            onDecrement={() => decrementCounter(field, field === 'capacidade' ? 1 : 0)}
            onIncrement={() => incrementCounter(field)}
          />
        ))}
      </div>

      {/* Campos de texto */}
      <div className={styles.textFields}>
        <div className={styles.fieldGroup}>
          <label className={styles.label}>COMODIDADES EXTRAS (SEPARADAS POR VÍRGULA)</label>
          <input
            className={styles.input}
            value={data.comodidades}
            onChange={(e) => onChange('comodidades', e.target.value)}
            placeholder="Ex: Wi-Fi, TV, Ar-condicionado, Cozinha equipada"
          />
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>REGRAS DA PROPRIEDADE</label>
          <input
            className={styles.input}
            value={data.regras}
            onChange={(e) => onChange('regras', e.target.value)}
            placeholder="Ex: Animais permitidos, Sem fumo interno"
          />
        </div>
      </div>
    </div>
  );
}
