import "./index.css";
import atracao from "../../assets/images/atracao.jpg";

export default function Atracoes() {
  const ATRATIVOS = [
    {
      icon: "⛰️",
      title: "Pedra Grande",
      desc: "Principal ponto turístico da cidade, com uma vista panorâmica capaz de ver várias cidades.",
    },
    {
      icon: "🚡",
      title: "Teleférico",
      desc: "Localizado em um dos pontos mais aconchegantes e belos de Atibaia, ligando o Lago do Major, no parque das Águas, à parte alta, próximo ao centro histórico.",
    },
    {
      icon: "🌸",
      title: "Festa das Flores & Morangos",
      desc: "Evento celebra a primavera com exposição de flores, morangos frescos, culinária japonesa/brasileira e outras atrações.",
    },
  ];

  return (
    <section className="lp-atrativos" id="atracoes">
        <div className="lp-atrativos-inner">
            <div className="lp-atrativos-img">
            <div
                className="lp-atrativos-img-inner"
                style={{backgroundImage: `url(${atracao})` }}
            />
            </div>
            <div className="lp-atrativos-content">
                <h2 className="atr-main-title">Atrativos Próximos</h2>
                <p className="atr-lead">
                    Nossas chácaras estão localizadas próximas a diversos pontos
                    turísticos da região, permitindo que você explore juntamente com sua
                    família.
                </p>
                {ATRATIVOS.map((a) => (
                <div key={a.title} className="lp-atrativo-item">
                    <div className="lp-atrativo-icon">{a.icon}</div>
                    <div className="lp-atrativo-text">
                        <h4>{a.title}</h4>
                        <p>{a.desc}</p>
                    </div>
                </div>
                ))}
            </div>
        </div>
    </section>
  );
}
