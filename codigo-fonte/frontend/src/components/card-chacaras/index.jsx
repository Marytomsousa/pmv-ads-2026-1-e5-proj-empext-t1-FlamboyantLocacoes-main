import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProperties } from "../../api/properties";
import "./index.css";

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '');
const resolveUrl = (url) => (url?.startsWith('http') ? url : `${API_BASE}${url}`);

const fmt = (val) =>
  Number(val).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function ChacaraCard({ chacara, navigate }) {
  const fotoCapa = chacara.fotos?.find((f) => f.is_capa) ?? chacara.fotos?.[0];
  const imagem = fotoCapa ? resolveUrl(fotoCapa.url) : null;

  return (
    <article className="card-chacara" key={chacara.id}>
      <div className="card-chacara-img">
        {imagem ? (
          <img className="chacara-img" src={imagem} alt={chacara.nome} />
        ) : (
          <div className="chacara-img-placeholder">Imagem não encontrada</div>
        )}
        <h2 className="chacara-title">{chacara.nome}</h2>
      </div>
      <div className="card-chacara-info">
        <p className="chacara-description">{chacara.descricao}</p>
        <div className="card-chacara-icons">
          <span>
            <i className="bi bi-people-fill" aria-hidden="true"></i>{" "}
            {chacara.capacidade} pessoas
          </span>
          <span>
            <i className="bi bi-door-open-fill" aria-hidden="true"></i>{" "}
            {chacara.quartos} quartos
          </span>
        </div>

        <div className="card-chacara-prices">
          <span className="price-item">
            <span className="price-period">Sab–Dom</span>
            <span className="price-value">
              {fmt(chacara.preco_sex_dom || chacara.preco_diaria || 0)}
            </span>
          </span>
        </div>
      </div>
      <button
        className="btn-detalhes"
        onClick={() => navigate(`/chacaras/${chacara.id}`)}
      >
        Ver Detalhes
      </button>
    </article>
  );
}

export default function CardChacaras() {
  const navigate = useNavigate();
  const [chacaras, setChacaras] = useState([]);
  const [page, setPage] = useState(0);

  useEffect(() => {
    getAllProperties().then(setChacaras).catch(() => {});
  }, []);

  const useCarousel = chacaras.length > 3;
  const PER_PAGE = 2;
  const totalPages = Math.ceil(chacaras.length / PER_PAGE);

  const prev = () => setPage((p) => Math.max(0, p - 1));
  const next = () => setPage((p) => Math.min(totalPages - 1, p + 1));

  if (useCarousel) {
    const slice = chacaras.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
    return (
      <section className="section-chacaras" id="CardChacaras">
        <h1 className="title">Nossas Chácaras</h1>
        <div className="carousel">
          <button
            className="carousel-arrow carousel-arrow--prev"
            onClick={prev}
            disabled={page === 0}
            aria-label="Anterior"
          >
            ‹
          </button>

          <div className="cards">
            {slice.map((chacara) => (
              <ChacaraCard
                key={chacara.id}
                chacara={chacara}
                navigate={navigate}
              />
            ))}
          </div>

          <button
            className="carousel-arrow carousel-arrow--next"
            onClick={next}
            disabled={page === totalPages - 1}
            aria-label="Próximo"
          >
            ›
          </button>
        </div>

        <div className="carousel-dots">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className={`carousel-dot ${i === page ? 'carousel-dot--active' : ''}`}
              onClick={() => setPage(i)}
              aria-label={`Página ${i + 1}`}
            />
          ))}
        </div>
      </section>
    );
  }

  const displayed = chacaras.length === 3 ? chacaras : chacaras.slice(0, 2);
  const gridClass = displayed.length === 3 ? 'cards cards--triple' : 'cards';

  return (
    <section className="section-chacaras" id="CardChacaras">
      <h1 className="title">Nossas Chácaras</h1>
      <div className={gridClass}>
        {displayed.map((chacara) => (
          <ChacaraCard key={chacara.id} chacara={chacara} navigate={navigate} />
        ))}
      </div>
    </section>
  );
}
