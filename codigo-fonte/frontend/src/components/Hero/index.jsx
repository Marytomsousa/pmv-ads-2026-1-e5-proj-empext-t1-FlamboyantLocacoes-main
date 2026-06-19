import React from "react";
import "./index.css";
import heroBg from "../../assets/images/img-hero.png";

export default function Hero() {
  return (
    <section className="lp-hero">
        <div className="lp-hero-bg" style={{ backgroundImage: `url(${heroBg})` }} />
        <div className="lp-hero-overlay" />
        <div className="lp-hero-sun" />
        <div className="lp-hero-content">
          <p className="lp-eyebrow">Locações Flamboyant</p>
          <h1>
            Descubra o refúgio perfeito<br />
            para momentos <em>inesquecíveis</em><br />
            em família !
          </h1>
          <a href="#CardChacaras" className="btn-hero">Conhecer Chácaras</a>
        </div>
        <div className="lp-scroll-hint">
          <div className="scroll-line" />
          <span>Explorar</span>
        </div>
      </section>
  );
}