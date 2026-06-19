import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllProperties } from '../api/properties';
import './ChacarasPanel.css';

const getRandomImage = (index) => {
  const colors = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  ];
  return colors[index % colors.length];
};

export default function ChacarasPanel() {
  const [chacaras, setChacaras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [selectedChacaraId, setSelectedChacaraId] = useState(null);

  useEffect(() => {
    setLoading(true);
    getAllProperties()
      .then(setChacaras)
      .catch(() => setChacaras([]))
      .finally(() => setLoading(false));
  }, []);

  const handleReserva = (chacaraId) => {
    if (!dataInicio || !dataFim) {
      alert('Selecione as datas de check-in e check-out');
      return;
    }
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    if (fim <= inicio) {
      alert('A data de checkout deve ser após a data de checkin');
      return;
    }
    window.location.href = `/chacaras/${chacaraId}?dataInicio=${dataInicio}&dataFim=${dataFim}`;
  };

  return (
    <div className="chacaras-panel">
      <div className="chacaras-header">
        <h2>Reserve sua Chácara</h2>
        <p>Escolha datas e propriedade para fazer sua reserva</p>
      </div>

      <div className="chacaras-filters">
        <div className="filter-group">
          <label>Check-in</label>
          <input
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            className="filter-input"
          />
        </div>
        <div className="filter-group">
          <label>Check-out</label>
          <input
            type="date"
            value={dataFim}
            onChange={(e) => setDataFim(e.target.value)}
            className="filter-input"
          />
        </div>
      </div>

      {loading && <p className="loading-text">Carregando chácaras...</p>}

      <div className="chacaras-grid">
        {chacaras.map((chacara, index) => (
          <div key={chacara.id} className="chacara-card">
            <div
              className="chacara-image"
              style={{ backgroundImage: getRandomImage(index) }}
            >
              <div className="chacara-price-badge">
                R$ {Number(chacara.preco_diaria).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/noite
              </div>
            </div>

            <div className="chacara-content">
              <h3 className="chacara-title">{chacara.nome}</h3>
              <p className="chacara-description">{chacara.descricao}</p>

              <div className="chacara-info">
                <span className="info-item">
                  <i className="bi bi-people-fill"></i>
                  {chacara.capacidade} pessoa{chacara.capacidade > 1 ? 's' : ''}
                </span>
              </div>

              <div className="chacara-actions">
                <button
                  className="btn-reservar"
                  onClick={() => handleReserva(chacara.id)}
                  disabled={!dataInicio || !dataFim}
                >
                  Reservar Agora
                </button>
                <Link to={`/chacaras/${chacara.id}`} className="btn-detalhes">
                  Ver Mais
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!loading && chacaras.length === 0 && (
        <p className="empty-text">Nenhuma chácara disponível</p>
      )}
    </div>
  );
}
