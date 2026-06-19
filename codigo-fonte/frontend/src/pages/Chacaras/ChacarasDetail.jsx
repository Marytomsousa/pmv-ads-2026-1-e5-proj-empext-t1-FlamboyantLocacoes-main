import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getProperty, getUnavailableDates } from "../../api/properties";
import Header from "../../components/Header";
import SiteFooter from "../../components/SiteFooter";
import styles from "./ChacarasDetail.module.css";
import fotoPadrao from "../../img/6.jpeg";

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '');
const resolveUrl = (url) => (url?.startsWith('http') ? url : `${API_BASE}${url}`);
const RESERVATION_DRAFT_KEY = 'flamboyant.reservationDraft';

export default function ChacarasDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [chacara, setChacara] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [indisponibilidades, setIndisponibilidades] = useState([]);

  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [numHospedes, setNumHospedes] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [submitError, setSubmitError] = useState("");

  const todayISO = new Date().toISOString().slice(0, 10);

  const saveReservationDraft = (nextState) => {
    if (typeof window === 'undefined') return;
    sessionStorage.setItem(
      RESERVATION_DRAFT_KEY,
      JSON.stringify({
        path: window.location.pathname,
        ...nextState,
      })
    );
  };

  const clearReservationDraft = () => {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(RESERVATION_DRAFT_KEY);
  };

  const addDays = (dateISO, days) => {
    if (!dateISO) return "";
    const [year, month, day] = dateISO.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  };

  const isDateInRange = (dateISO, startISO, endISO) => {
    if (!dateISO || !startISO || !endISO) return false;
    return dateISO >= startISO && dateISO < endISO;
  };

  useEffect(() => {
    setLoading(true);
    getProperty(id)
      .then((prop) => {
        setChacara(prop);
        // Buscar datas indisponíveis
        return getUnavailableDates(id);
      })
      .then(setIndisponibilidades)
      .catch(() => setError("Chácara não encontrada."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedDraft = sessionStorage.getItem(RESERVATION_DRAFT_KEY);
    if (!savedDraft) return;

    try {
      const draft = JSON.parse(savedDraft);
      if (draft?.path === window.location.pathname) {
        if (draft.dataInicio) setDataInicio(draft.dataInicio);
        if (draft.dataFim) setDataFim(draft.dataFim);
        if (draft.numHospedes) setNumHospedes(String(draft.numHospedes));
        if (draft.observacoes) setObservacoes(draft.observacoes);
        requestAnimationFrame(() => {
          document.getElementById('reserva-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    } catch {
      clearReservationDraft();
    }
  }, [id]);

  // Nota: removido cleanup que limpava o rascunho no unmount
  // para preservar informações quando o usuário for redirecionado para o login.

  const calculateTotal = () => {
    if (!dataInicio || !dataFim || !chacara) return 0;
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    const dias = Math.ceil((fim - inicio) / (1000 * 60 * 60 * 24));
    if (dias <= 0) return 0;
    return dias * Number(chacara.preco_diaria);
  };

  const hospedesSelecionados = Number(numHospedes || 0);
  const capacidadeMaxima = Number(chacara?.capacidade || 0);
  const hospedesExcedentes =
    capacidadeMaxima > 0 && hospedesSelecionados > capacidadeMaxima
      ? hospedesSelecionados - capacidadeMaxima
      : 0;
  const taxaLimpeza = Number(chacara?.taxa_limpeza ?? 250);

  const getDays = () => {
    if (!dataInicio || !dataFim) return 0;
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    return Math.ceil((fim - inicio) / (1000 * 60 * 60 * 24));
  };

  // Calcula total considerando preços diferenciados por dia da semana
  const calculateTotalByNights = () => {
    if (!dataInicio || !dataFim || !chacara) return { totalBase: 0, segQuiNights: 0, sexDomNights: 0 };

    let totalBase = 0;
    let segQuiNights = 0;
    let sexDomNights = 0;

    for (let d = dataInicio; d < dataFim; d = addDays(d, 1)) {
      const day = new Date(d).getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat

      // Segunda a Quinta (1..4)
      if (day >= 1 && day <= 4 && chacara.preco_seg_qui) {
        segQuiNights += 1;
        totalBase += Number(chacara.preco_seg_qui);
      }
      // Sexta a Domingo (5,6,0)
      else if ((day === 5 || day === 6 || day === 0) && chacara.preco_sex_dom) {
        sexDomNights += 1;
        totalBase += Number(chacara.preco_sex_dom);
      }
      // Caso padrão: preço diário
      else {
        totalBase += Number(chacara.preco_diaria || 0);
      }
    }

    return { totalBase, segQuiNights, sexDomNights };
  };

  const taxaHospedesExcedentes = hospedesExcedentes * getDays() * 50;

  // Verifica se uma data está dentro de um período indisponível
  const isDataIndisponivel = (data) => {
    if (!data) return false;
    return indisponibilidades.some((indisp) => {
      return isDateInRange(data, indisp.data_inicio, indisp.data_fim);
    });
  };

  const isPeriodoValido = (inicio, fim) => {
    if (!inicio || !fim) return false;
    if (fim <= inicio) return false;

    for (let data = inicio; data < fim; data = addDays(data, 1)) {
      if (isDataIndisponivel(data)) {
        return false;
      }
    }

    return true;
  };

  // Valida mudança de check-in
  const handleDataInicioChange = (e) => {
    const novaData = e.target.value;

    if (isDataIndisponivel(novaData)) {
      setSubmitError('Esta data não está disponível. Escolha outra data.');
      return;
    }

    setDataInicio(novaData);
    if (dataFim && dataFim <= novaData) {
      setDataFim("");
    }
    setSubmitError('');
    saveReservationDraft({
      dataInicio: novaData,
      dataFim: dataFim && dataFim > novaData ? dataFim : '',
      numHospedes,
      observacoes,
    });
  };

  // Valida mudança de check-out
  const handleDataFimChange = (e) => {
    const novaData = e.target.value;

    if (!dataInicio) {
      setSubmitError('Selecione primeiro a data de check-in.');
      return;
    }

    if (novaData <= dataInicio) {
      setSubmitError('A data de saída deve ser após a data de entrada.');
      return;
    }

    if (isDataIndisponivel(novaData)) {
      setSubmitError('Esta data não está disponível. Escolha outra data.');
      return;
    }

    setDataFim(novaData);
    setSubmitError('');
    saveReservationDraft({
      dataInicio,
      dataFim: novaData,
      numHospedes,
      observacoes,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!user) {
      saveReservationDraft({
        dataInicio,
        dataFim,
        numHospedes,
        observacoes,
      });
      navigate("/login");
      return;
    }

    if (!dataInicio || !dataFim) {
      setSubmitError("Selecione as datas no calendário");
      return;
    }

    if (!numHospedes || Number(numHospedes) < 1) {
      setSubmitError("Informe a quantidade de hóspedes para continuar.");
      return;
    }

    if (!Number.isInteger(Number(numHospedes)) || Number(numHospedes) < 1) {
      setSubmitError("Informe uma quantidade válida de hóspedes.");
      return;
    }

    const dias = getDays();
    if (dias <= 0) {
      setSubmitError("A data de saída deve ser após a data de entrada");
      return;
    }

    const minDiarias = Number(chacara.minimo_diarias || 1);
    if (dias < minDiarias) {
      setSubmitError(`Esta chácara exige no mínimo ${minDiarias} diária(s).`);
      return;
    }

    // Validar se o período escolhido está disponível
    if (!isPeriodoValido(dataInicio, dataFim)) {
      setSubmitError("O período escolhido não está disponível. Verifique as datas destacadas.");
      return;
    }

    const params = new URLSearchParams({
      chacara_id: id,
      data_inicio: dataInicio,
      data_fim: dataFim,
      num_hospedes: String(numHospedes),
      ...(observacoes && { observacoes: observacoes }),
    });

    clearReservationDraft();

    navigate(`/contrato?${params.toString()}`);
  };

  if (loading) return <div className={styles.loading}>Carregando...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!chacara)
    return <div className={styles.error}>Chácara não encontrada</div>;

  const { totalBase, segQuiNights, sexDomNights } = calculateTotalByNights();
  const total = totalBase + taxaHospedesExcedentes + taxaLimpeza;

  const fotoCapa = chacara.fotos?.find((f) => f.is_capa) ?? chacara.fotos?.[0];
  const srcCapa = fotoCapa ? resolveUrl(fotoCapa.url) : fotoPadrao;

  const fotosGaleria = chacara.fotos?.filter((f) => f.id !== fotoCapa?.id) ?? [];

  const caracteristicas = [
    { label: "Hóspedes", icon: "👥", value: chacara.capacidade },
    { label: "Quartos", icon: "🛏️", value: chacara.quartos },
    { label: "Banheiros", icon: "🚿", value: chacara.banheiros },
    { label: "Vagas", icon: "🚗", value: chacara.vagas },
    { label: "Piscinas", icon: "🏊", value: chacara.piscinas },
    { label: "Churrasqueiras", icon: "🍖", value: chacara.churrasqueiras },
  ].filter((c) => c.value > 0);

  return (
    <>
      <Header />

      <main className="app-main page-shell">
        <div className={styles.container}>
          <button 
            onClick={() => navigate(-1)} 
            style={{
              padding: '10px 20px',
              marginBottom: '20px',
              backgroundColor: '#1b5e20',
              color: '#ffffff',
              border: '2px solid #1b5e20',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              letterSpacing: '0.5px',
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 6px rgba(27, 94, 32, 0.2)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontFamily: "'Poppins', sans-serif"
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#145a1a';
              e.target.style.boxShadow = '0 4px 12px rgba(27, 94, 32, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#1b5e20';
              e.target.style.boxShadow = '0 2px 6px rgba(27, 94, 32, 0.2)';
            }}
          >
            ← Voltar
          </button>
          {/* Foto Principal */}
          <div className={styles.mainPhoto}>
            <img src={srcCapa} alt={chacara.nome} />
          </div>

          {/* Título */}
          <h1 className={styles.title}>
            {chacara.nome.toUpperCase()}
          </h1>

          <div className={styles.contentWrapper}>
            {/* Coluna Principal */}
            <div className={styles.mainContent}>
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>CARACTERÍSTICAS</h2>
                {caracteristicas.length > 0 ? (
                  <ul className={styles.caracteristicasList}>
                    {caracteristicas.map((car, idx) => (
                      <li key={idx} className={styles.caracteristicaItem}>
                        <span className={styles.icon}>{car.icon}</span>
                        <span className={styles.label}>{car.label}: </span>
                        <span>{car.value}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Nenhuma característica cadastrada.</p>
                )}
                {chacara.comodidades && (
                  <p className={styles.comodidades}>{chacara.comodidades}</p>
                )}
              </section>

              {fotosGaleria.length > 0 && (
                <section className={styles.section}>
                  <h2 className={styles.sectionTitle}>FOTOS</h2>
                  <div className={styles.fotosGrid}>
                    {fotosGaleria.map((foto, idx) => (
                      <div key={foto.id} className={styles.fotoItem}>
                        <img
                          src={resolveUrl(foto.url)}
                          alt={`Foto ${idx + 1} - ${chacara.nome}`}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>OUTRAS INFORMAÇÕES</h2>
                <button className={styles.localizacaoBtn}>
                  Ver Localização
                </button>
              </section>
            </div>

            {/* Sidebar */}
            <aside className={styles.sidebar}>
              <form id="reserva-form" onSubmit={handleSubmit} className={styles.reservaForm}>
                <h3 className={styles.reservaTitle}>RESERVAR</h3>

                <div className={styles.formGroup}>
                  <label>Check-in</label>
                  <input
                    type="date"
                    value={dataInicio}
                    onChange={handleDataInicioChange}
                    min={todayISO}
                    max={dataFim || undefined}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Check-out</label>
                  <input
                    type="date"
                    value={dataFim}
                    onChange={handleDataFimChange}
                    min={dataInicio ? addDays(dataInicio, 1) : todayISO}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Hóspedes</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={numHospedes}
                    onChange={(e) => {
                      const sanitized = e.target.value.replace(/\D/g, '');
                      setNumHospedes(sanitized);
                      saveReservationDraft({
                        dataInicio,
                        dataFim,
                        numHospedes: sanitized,
                        observacoes,
                      });
                    }}
                    placeholder="Obrigatório"
                    required
                    className={styles.hospedesInput}
                  />
                  {hospedesExcedentes > 0 && (
                    <div className={styles.hospedesWarning} role="status" aria-live="polite">
                      <strong>Atenção:</strong> sua reserva excede a capacidade da chácara em {hospedesExcedentes} hóspede(s). Será cobrada taxa adicional de R$ 50,00 por pessoa, por diária, totalizando R$ {taxaHospedesExcedentes.toFixed(2)}.
                    </div>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label>Observações</label>
                  <textarea
                    value={observacoes}
                    onChange={(e) => {
                      const value = e.target.value;
                      setObservacoes(value);
                      saveReservationDraft({
                        dataInicio,
                        dataFim,
                        numHospedes,
                        observacoes: value,
                      });
                    }}
                    placeholder="Opcional"
                    rows="3"
                  />
                </div>

                {getDays() > 0 && (
                  <div className={styles.priceInfo}>
                    <p>
                      {getDays()} noite(s) × R$ {chacara.preco_diaria}
                    </p>
                    {taxaHospedesExcedentes > 0 && (
                      <p>
                        Taxa adicional de hóspedes por diária: R$ {taxaHospedesExcedentes.toFixed(2)}
                      </p>
                    )}
                    {sexDomNights > 0 && chacara.preco_sex_dom && (
                      <p>{sexDomNights} noite(s) Sex–Dom × R$ {Number(chacara.preco_sex_dom).toFixed(2)}</p>
                    )}
                    {(!chacara.preco_seg_qui && !chacara.preco_sex_dom) && (
                      <p>{getDays()} noite(s) × R$ {Number(chacara.preco_diaria).toFixed(2)}</p>
                    )}
                    {taxaHospedesExcedentes > 0 && (
                      <p>Taxa adicional de hóspedes: R$ {taxaHospedesExcedentes.toFixed(2)}</p>
                    )}
                    {taxaLimpeza > 0 && (
                      <p>Taxa de limpeza: R$ {taxaLimpeza.toFixed(2)}</p>
                    )}
                    <p className={styles.total}>Total: R$ {total.toFixed(2)}</p>
                  </div>
                )}

                {submitError && (
                  <div className={styles.errorMsg}>{submitError}</div>
                )}

                <button type="submit" className={styles.submitBtn}>
                  Ir para Contrato
                </button>
              </form>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
