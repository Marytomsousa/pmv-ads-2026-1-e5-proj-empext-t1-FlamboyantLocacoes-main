import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllProperties } from '../../api/properties';
import styles from './ChacarasList.module.css';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '');
const resolveUrl = (url) => (url?.startsWith('http') ? url : `${API_BASE}${url}`);

export default function ChacarasList() {
  const [chacaras, setChacaras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getAllProperties()
      .then(setChacaras)
      .catch(() => setError('Erro ao carregar chácaras'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className={styles.loading}>Carregando chácaras...</div>;
  if (error) return <div className={styles.error}>{error}</div>;

  return (
    <div className={styles.wrapper}>
      <div className={styles.heroCard}>
        <div className={styles.heroCardImage}>
          <img src={fotoCard} alt="Chácaras Flamboyant" />
          <div className={styles.heroCardOverlay}>
            <h1 className={styles.heroCardTitle}>Nossas Chácaras</h1>
            <p className={styles.heroCardSubtitle}>Escolha sua chácara para uma experiência inesquecível</p>
          </div>
        </div>
      </div>
      <div className={styles.container}>

      {chacaras.length === 0 ? (
        <div className={styles.empty}>Nenhuma chácara disponível no momento</div>
      ) : (
        <div className={styles.grid}>
          {chacaras.map((chacara) => (
            <Link 
              key={chacara.id} 
              to={`/chacaras/${chacara.id}`}
              className={styles.card}
            >
              <div className={styles.cardImage}>
                {(chacara.fotos?.find((f) => f.is_capa) ?? chacara.fotos?.[0])?.url ? (
                  <img
                    src={resolveUrl(
                      (chacara.fotos?.find((f) => f.is_capa) ?? chacara.fotos?.[0]).url
                    )}
                    alt={chacara.nome}
                  />
                ) : (
                  <div className={styles.imgPlaceholder}>Imagem não encontrada</div>
                )}
              </div>
              <div className={styles.cardContent}>
                <h3 className={styles.cardTitle}>{chacara.nome}</h3>
                <p className={styles.cardDesc}>{chacara.descricao}</p>
                <div className={styles.cardFooter}>
                  <span className={styles.price}>
                    {Number(chacara.preco_sex_dom || chacara.preco_diaria || 0).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    })}
                  </span>
                  <span className={styles.capacity}>👥 {chacara.capacidade} hóspedes</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
