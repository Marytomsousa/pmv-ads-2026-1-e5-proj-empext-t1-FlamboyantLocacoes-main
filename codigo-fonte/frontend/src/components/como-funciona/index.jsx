import './index.css'

export default function ComoFunciona() {
    const STEPS = [
        { n: 1, title: "Selecione a Chácara", desc: "Navegue por nossas opções de chácaras em touros." },
        { n: 2, title: "Escolha sua Data", desc: "Verifique a disponibilidade no nosso calendário atualizado em tempo real." },
        { n: 3, title: "Confirme a Reserva", desc: "Pagamento seguro e confirmação direta com o proprietário." },
        { n: 4, title: "Aproveite sua Estadia", desc: "Tudo pronto para você e sua família no mesmo conforto." },
    ];
    return(
      <section className="lp-como">
        <p className="section-tag">Processo Simples</p>
        <h2 className="section-title">Como Funciona</h2>
        <div className="lp-steps">
          {STEPS.map((s) => (
            <div key={s.n} className="lp-step">
              <div className="step-num">{s.n}</div>
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    
    )
}