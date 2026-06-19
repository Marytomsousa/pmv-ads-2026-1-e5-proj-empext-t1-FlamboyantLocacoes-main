import styles from './PropertyDescriptionSection.module.css';

export default function PropertyDescriptionSection({ data, onChange }) {
  return (
    <div className={styles.wrap}>
      {/* Cabeçalho da seção */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.icon}>🖊️</div>
          <div>
            <h2 className={styles.title}>Descrição e Informações</h2>
            <p className={styles.sub}>Textos exibidos para os visitantes</p>
          </div>
        </div>

        <div className={styles.visibility}>
          <span
            className={`${styles.dot} ${data.ativo ? styles.dotAtiva : styles.dotInativa}`}
          />
          <span className={styles.visLabel}>
            {data.ativo ? 'Visível ao público' : 'Oculto ao público'}
          </span>
          <button
            className={styles.btnAlternar}
            onClick={() => onChange('ativo', !data.ativo)}
          >
            Alternar
          </button>
        </div>
      </div>

      {/* Campos */}
      <div className={styles.fields}>
        <div className={styles.fieldGroup}>
          <label className={styles.label}>NOME DA CHÁCARA</label>
          <input
            className={styles.input}
            value={data.nome}
            onChange={(e) => onChange('nome', e.target.value)}
            placeholder="Ex: Chácara Recanto"
            maxLength={150}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>DESCRIÇÃO PRINCIPAL</label>
          <textarea
            className={styles.textarea}
            value={data.descricao}
            onChange={(e) => onChange('descricao', e.target.value)}
            placeholder="Descreva o espaço, diferenciais e o que torna esta chácara especial…"
            rows={5}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>INFORMAÇÃO DE LOCALIZAÇÃO / DESTAQUE</label>
          <textarea
            className={styles.textarea}
            value={data.localizacao_destaque}
            onChange={(e) => onChange('localizacao_destaque', e.target.value)}
            placeholder="Ex: Localizada a 5 km do centro de Atibaia, próxima à Pedra Grande…"
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}
