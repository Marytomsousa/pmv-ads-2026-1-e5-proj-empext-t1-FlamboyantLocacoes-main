import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProperty } from '../../api/properties';
import { createBooking } from '../../api/bookings';
import Header from '../../components/Header';
import SiteFooter from '../../components/SiteFooter';
import styles from './Contrato.module.css';

const OWNER_WHATSAPP = import.meta.env.VITE_OWNER_WHATSAPP || '5511953472310';
const OWNER_CPF = import.meta.env.VITE_OWNER_CPF || '13911811829';

export default function Contrato() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const chacaraId = searchParams.get('chacara_id');
  const dataInicio = searchParams.get('data_inicio');
  const dataFim = searchParams.get('data_fim');
  const numHospedes = searchParams.get('num_hospedes');
  const observacoes = searchParams.get('observacoes');
  const isViewMode = searchParams.get('visualizar') === '1';

  const [chacara, setChacara] = useState(null);
  const [loading, setLoading] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!chacaraId) {
      navigate('/chacaras');
      return;
    }

    setLoading(true);
    getProperty(chacaraId)
      .then(setChacara)
      .catch(() => navigate('/chacaras'))
      .finally(() => setLoading(false));
  }, [chacaraId, navigate]);

  // Valores derivados usados no texto do WhatsApp
  const dias = dataInicio && dataFim
    ? Math.ceil((new Date(dataFim) - new Date(dataInicio)) / (1000 * 60 * 60 * 24))
    : 0;

  const calcularTotalPorNoites = () => {
    if (!dataInicio || !dataFim || !chacara) return 0;
    const current = new Date(dataInicio + 'T00:00:00');
    const end = new Date(dataFim + 'T00:00:00');
    let totalBase = 0;
    while (current < end) {
      const dow = current.getDay();
      const isWeekend = dow === 0 || dow === 5 || dow === 6;
      if (isWeekend && chacara.preco_sex_dom) {
        totalBase += Number(chacara.preco_sex_dom);
      } else if (!isWeekend && chacara.preco_seg_qui) {
        totalBase += Number(chacara.preco_seg_qui);
      } else {
        totalBase += Number(chacara.preco_diaria || 0);
      }
      current.setDate(current.getDate() + 1);
    }
    return totalBase;
  };

  const total = calcularTotalPorNoites();
  const nomeLocatario =
    user?.nome || user?.name || user?.full_name || user?.email || 'Locatário';
  const dataInicioFormatada = dataInicio
    ? new Date(`${dataInicio}T00:00:00`).toLocaleDateString('pt-BR')
    : '-';
  const dataFimFormatada = dataFim
    ? new Date(`${dataFim}T00:00:00`).toLocaleDateString('pt-BR')
    : '-';
  const dataHoje = new Date().toLocaleDateString('pt-BR');

  const formatCPF = (cpf) => {
    if (!cpf) return '-';
    const digits = String(cpf).replace(/\D/g, '');
    if (digits.length !== 11) return cpf;
    return `${digits.slice(0,3)}.${digits.slice(3,6)}.${digits.slice(6,9)}-${digits.slice(9)}`;
  };

  const formatCurrency = (value) => {
    const numericValue = Number(value);
    const safeValue = Number.isFinite(numericValue) ? numericValue : 0;
    return safeValue.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
    });
  };

  // Preferir dados vindos do backend; fallback para valores conhecidos/ambiente
  const ownerName = chacara?.owner?.nome || chacara?.owner_name || 'William Carlos Ferreira';
  const ownerWhatsApp =
    chacara?.owner?.whatsapp || chacara?.owner_whatsapp || OWNER_WHATSAPP;
  const ownerCPF = chacara?.owner?.cpf || chacara?.owner_cpf || OWNER_CPF || '';
  const capacidadeMaxima = Number(chacara?.capacidade || 0);
  const hospedesInformados = Number(numHospedes || 0);
  const hospedesExcedentes =
    capacidadeMaxima > 0 && hospedesInformados > capacidadeMaxima
      ? hospedesInformados - capacidadeMaxima
      : 0;
  const taxaHospedesExcedentes = hospedesExcedentes * dias * 50;
  const taxaLimpeza = Number(chacara?.taxa_limpeza ?? 250);
  const totalComTaxa = total + taxaHospedesExcedentes + taxaLimpeza;

  const handleConfirm = async () => {
    if (isViewMode) return;

    if (!agreed) {
      setError('Você deve aceitar os termos para continuar');
      return;
    }

    if (!user) {
      navigate('/login');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Criar a reserva primeiro
      await createBooking({
        chacara_id: chacaraId,
        data_inicio: dataInicio,
        data_fim: dataFim,
        ...(numHospedes && { num_hospedes: hospedesInformados }),
        ...(observacoes && { observacoes }),
      });

      // Montar mensagem do WhatsApp
      const texto = [
        'Ola! Acabei de aceitar o contrato e gostaria de solicitar a aprovacao da minha reserva.',
        '',
        `Chacara: ${chacara?.nome || '-'}`,
        `Locatario: ${nomeLocatario}`,
        `Check-in: ${dataInicioFormatada}`,
        `Check-out: ${dataFimFormatada}`,
        `Diarias: ${dias > 0 ? dias : 0}`,
        `Hospedes: ${numHospedes || '-'}`,
        `Capacidade máxima: ${capacidadeMaxima || '-'}`,
        `Hospedes excedentes: ${hospedesExcedentes > 0 ? hospedesExcedentes : 0}`,
        `Taxa adicional de hóspedes por diária: R$ ${taxaHospedesExcedentes.toFixed(2)}`,
        `Taxa de limpeza: R$ ${taxaLimpeza.toFixed(2)}`,
        `Valor estimado: R$ ${Number.isFinite(totalComTaxa) ? totalComTaxa.toFixed(2) : '0.00'}`,
        `Observacoes: ${observacoes || '-'}`,
      ].join('\n');

      // Usar número do proprietário ou fallback
      const numeroWhatsApp = ownerWhatsApp || OWNER_WHATSAPP;
      console.log('Número WhatsApp sendo usado:', numeroWhatsApp);
      
      if (!numeroWhatsApp) {
        throw new Error('Número do WhatsApp não configurado');
      }

      const whatsappUrl = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`;
      console.log('WhatsApp URL:', whatsappUrl);

      const redirectToDashboard = user?.perfil === 'admin' ? '/admin/painel' : '/dashboard';
      window.history.replaceState(window.history.state, '', redirectToDashboard);
      
      // Abrir na mesma aba
      window.location.href = whatsappUrl;

      setSuccess('Reserva registrada como pendente! Abrindo WhatsApp para enviar mensagem à proprietária...');
    } catch (err) {
      console.error('Erro ao processar:', err);
      
      // Detectar erro 409 (conflito de datas)
      if (err.response?.status === 409) {
        setError('Essas datas já possuem uma reserva! Escolha outras datas para esta chácara.');
      } else if (err.response?.status === 404) {
        setError('Chácara não encontrada. Tente novamente.');
      } else if (err.response?.status === 401) {
        navigate('/login');
        setError('Sessão expirada. Faça login novamente.');
      } else {
        setError(`Erro: ${err.response?.data?.detail || err.message || 'Não foi possível registrar a reserva. Tente novamente.'}`);
      }
    } finally {
      setSubmitting(false);
    }
  };
  if (loading) return <div>Carregando...</div>;
  if (!chacara) return <div>Chácara não encontrada</div>;

  return (
    <>
      <Header />
      <main className="app-main page-shell">
        <div className={styles.wrapper}>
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
          <h2 className={styles.pageTitle}>
            {isViewMode ? 'Contrato de Reserva Aceito' : 'Contrato de Licença de Usuário Final'}
          </h2>
          <p className={styles.pageSubtitle}>
            {isViewMode
              ? 'Este é o contrato aceito para a reserva selecionada.'
              : 'Leia atentamente o contrato de licença a seguir'}
          </p>

          <div className={styles.caixa}>
            <h3 className={styles.boxTitle}>Contrato de Locação</h3>

              <div className={styles.conteudo}>
              <p><strong>RECANTO FLAMBOYANT</strong></p>

              <p><strong>LOCADOR:</strong></p>
              <p>
                <strong>Nome:</strong> {ownerName}
                <br />
                <strong>CPF:</strong> {formatCPF(ownerCPF)}
              </p>

              <p><strong>LOCATÁRIO:</strong></p>
              <p>
                <strong>Nome:</strong> {nomeLocatario}
                <br />
                <strong>CPF:</strong> {formatCPF(user?.cpf)}
                <br />
                <strong>Email:</strong> {user?.email || '-'}
              </p>

              <p>
                As partes acima identificadas acordam com o presente contrato...
              </p>

              <p>
                Cláusula 1ª O imóvel localizado na
                {' '}
                <strong>{chacara.nome}</strong>
              </p>

              <p>
                Cláusula 2ª A locação será na data de {dataInicioFormatada} até {dataFimFormatada}
              </p>

              {numHospedes && (
                <p>
                  Cláusula 2ª-A A reserva foi informada para {numHospedes} hóspede(s), com capacidade máxima de {capacidadeMaxima || '-'} pessoa(s).{' '}
                  {hospedesExcedentes > 0
                    ? `Haverá acréscimo de R$ ${taxaHospedesExcedentes.toFixed(2)} referente a ${hospedesExcedentes} hóspede(s) excedente(s) por diária.`
                    : 'Não há acréscimo por hóspedes.'}
                </p>
              )}

              <p>
                DO USO DO IMÓVEL
                <br /><br />
                Cláusula 3ª O LOCATÁRIO deve usar o imóvel objeto deste contrato, somente com a finalidade residencial própria e de sua família.
                <br /><br />
                DAS OBRIGAÇÕES DO LOCATÁRIO
                <br /><br />
                Cláusula 4ª Fica obrigado o LOCATÁRIO, em agir de acordo com o estabelecido nas normas do espaço, responsabilizando-se civil e criminalmente, durante a vigência deste instrumento.
                <br /><br />
                Cláusula 5ª Obriga-se o LOCATÁRIO em cuidar pela conservação do imóvel, bem como todos os bens que nele contém, sendo responsável em entregá-lo ao término do prazo estipulado neste contrato, nas condições em que recebeu. Será feita a vistoria no imóvel ao final da diária.
                <br /><br />
                DO VALOR DO ALUGUEL
                <br /><br />
                Cláusula 6ª Pagará o LOCATÁRIO ao LOCADOR a título de aluguel o valor total estimado de {formatCurrency(totalComTaxa)}, incluindo a taxa de limpeza de {formatCurrency(taxaLimpeza)}. As condições de pagamento serão combinadas com o LOCADOR.
                <br /><br />
                DO PRAZO
                <br /><br />
                Cláusula 7ª A locação terá prazo de {dias > 0 ? dias : 0} dia(s), na data de {dataInicioFormatada} a {dataFimFormatada} vigorando a partir da assinatura de ambas as partes, quando cessará os efeitos deste contrato, independente de notificação judicial ou extrajudicial.
                <br /><br />
                DA MULTA
                <br /><br />
                Cláusula 8ª Caso o LOCATÁRIO não desocupe o imóvel na data e hora estipulada da cláusula 6ª, ficará sujeito ao pagamento de multa diária no valor de R$ 500, enquanto ocupar o imóvel. O limite acordado são 20 pessoas, caso ultrapasse será cobrado um valor extra de R$ 50,00 por pessoa o dia.
                <br /><br />
                CONDIÇÕES GERAIS
                <br /><br />
                Cláusula 9ª O presente contrato passa a valer entre as partes a partir da assinatura do mesmo.
                <br /><br />
                Cláusula 10ª O volume do som precisa ser moderado durante toda permanência no local. Não é permitido som automotivo, caixas de som e músicas de baixo calão. O som da chácara a partir das 18:00hrs deve ser no máximo volume 15. A falta do cumprimento pode acarretar multa no valor de R$500,00 a R$5.000,00
                <br /><br />
                Cláusula 11ª O aquecimento da piscina e hidromassagem é feito através de sistema solar sem custo algum. A hidromassagem pode ser aquecida com sistema a gás tendo o custo de R$ 50,00 reais por cada aquecimento. (Opcional)
                <br /><br />
                Cláusula 12ª Não é permitida entrar com animais na piscina ou jacuzzi.
                <br /><br />
                Cláusula 13ª O check-in será feito das 17:00 às 20:00hrs (sem tolerância), não cumprimento desse horário, será liberado a entrada somente no dia seguinte após as 06:00 da manhã. Check-out é até as 18:00hrs (sem tolerância)
                <br /><br />
                Cláusula 14ª Por estarem assim justos e contratados, firmam o presente instrumento, em duas vias de igual teor, juntamente com 2 (duas) testemunhas. (Local, data e ano).
                <br /><br />
                Cláusula 15ª E de responsabilidade do locatário trazer SACOS DE LIXO (100 litros) e os produtos de limpeza que ele utilize durante sua permanência no local.
                <br /><br />
                Cláusula 16ª Seu pet é muito bem-vindo, mas é de total responsabilidade do locatário qual dano causado por ele e a limpeza das fezes.
                <br /><br />
                Cláusula 17ª A taxa de limpeza do espaço não inclui louças sujas no término da locação, em caso de deixarem a louças sujas será cobrado taxa no valor de R$ 100,00
                <br /><br />
                Cláusula 18ª Em caso de desistência será devolvido apenas 10% do valor pago.
                <br /><br />
                Cláusula 19ª E de responsabilidade do locatário trazer LIQUIDIFICADOR.
                <br /><br />
                Cláusula 20ª Esse contrato só é valido mediante ao pagamento da reserva, do contrário a data fica em aberto.
              </p>

              <p>São Paulo, {dataHoje}</p>
            </div>
          </div>

            <aside className={styles.resumoCard} aria-label="Resumo da reserva">
              <p className={styles.resumoTitulo}>Resumo da reserva</p>
              <div className={styles.resumoGrid}>
                    <div className={styles.resumoInline}>
                    <span className={styles.resumoLabel}>📅 Diárias</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{dias > 0 ? dias : 0} diária(s)</strong>
                    </div>
                  <div className={styles.resumoInline}>
                    <span className={styles.resumoLabel}>👥 Hóspedes</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{numHospedes || '-' } hóspede(s)</strong>
                  </div>
                  <div className={styles.resumoInline}>
                    <span className={styles.resumoLabel}>📥 Check-in</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{dataInicioFormatada}</strong>
                  </div>
                  <div className={styles.resumoInline}>
                    <span className={styles.resumoLabel}>📤 Check-out</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{dataFimFormatada}</strong>
                  </div>
                  <div className={styles.resumoInline}>
                    <span className={styles.resumoLabel}>➕ Taxa hóspede/dia</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{formatCurrency(taxaHospedesExcedentes)}</strong>
                  </div>
                  <div className={styles.resumoInline}>
                    <span className={styles.resumoLabel}>🧼 Taxa de limpeza</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{formatCurrency(taxaLimpeza)}</strong>
                  </div>
                  <div className={`${styles.resumoTotal} ${styles.resumoInline}`}>
                    <span className={styles.resumoLabel}>🧾 Total estimado</span>
                    <strong className={`${styles.resumoValue} ${styles.resumoCenter}`}>{formatCurrency(totalComTaxa)}</strong>
                    </div>
              </div>
            </aside>

            <div className={styles.resumoSeparator} aria-hidden="true">🌿</div>

            {isViewMode && (
              <div className={styles.acceptedNotice}>Contrato aceito para esta reserva.</div>
            )}

            {!isViewMode && (
              <>
            <div className={styles.agreement}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className={styles.checkbox}
                />
                <span>Li e concordo com todos os termos do contrato.</span>
              </label>
            </div>

            {error && <div className={styles.errorMsg}>{error}</div>}
            {success && <div className={styles.successMsg}>{success}</div>}

            <div className={styles.botoes}>
              <button
                className={styles.ok}
                onClick={handleConfirm}
                disabled={!agreed || submitting}
              >
                {submitting ? 'Processando...' : 'Concordo'}
              </button>
              <button
                className={styles.cancelar}
                onClick={() => navigate('/chacaras')}
                disabled={submitting}
              >
                Cancelar
              </button>
            </div>
              </>
            )}

            {isViewMode && (
              <div className={styles.botoes}>
                <button
                  className={styles.cancelar}
                  onClick={() => navigate('/minhas-reservas')}
                >
                  Voltar para minhas reservas
                </button>
              </div>
            )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
