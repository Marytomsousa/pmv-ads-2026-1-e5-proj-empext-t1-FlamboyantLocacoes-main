import { useEffect, useState } from 'react';
import './Historia.css';

import casa from '../../img/casa.png';
import img1 from '../../img/1.jpeg';
import img2 from '../../img/2.jpeg';
import img3 from '../../img/3.jpeg';
import img4 from '../../img/4.jpeg';
import img5 from '../../img/5.jpeg';
import img6 from '../../img/6.jpeg';
import img7 from '../../img/7.jpeg';

const carouselImages = [img1, img2, img3, img4, img5, img6, img7];

function Historia() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((currentIndex) => (currentIndex + 1) % carouselImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="historia-page">
      <section className="historia-titulo">
        <h1>Nossa História</h1>
      </section>

      <main className="container">
        <div className="imagens">
          <div className="media-box">
            <div className="carousel-container">
              <div
                className="carousel-track"
                style={{ transform: `translateX(${-index * 100}%)` }}
              >
                {carouselImages.map((image, imageIndex) => (
                  <img
                    key={imageIndex}
                    src={image}
                    alt={`Foto da história ${imageIndex + 1}`}
                    className="carousel-image"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="texto-caixa">
            <h2>As Origens</h2>
            <p className="texto-historia">
              Do alto de uma colina cercada pelo verde, onde o vento sobra suave e o pôr do sol
              colore o céu com tons dourados, nasceu um sonho. Tínhamos um espaço especial, pouco
              utilizado pela família, mas cheio de potencial. Sempre que amigos nos visitavam, os
              elogios eram inevitáveis e junto com eles surgia a mesma pergunta: vocês já pensaram
              em alugar esse lugar?
            </p>
          </div>
        </div>

        <div className="historia-destaque">
          <img src={casa} alt="Nossa jornada" className="historia-destaque-img" />
          <div>
            <h2>Nossa Jornada</h2>
            <p className="texto-historia">
              Em 2017, tudo começou com uma ideia simples: criar um lugar onde as pessoas pudessem
              pausar a correria da vida e viver momentos que realmente importam. Tudo que tínhamos
              era uma piscina, área de churrasqueira e um quarto. E foi assim que começamos. A
              ideia não era apenas sobre construir um espaço, mas sobre criar memórias, acolher
              histórias e ser cenário de encontros inesquecíveis.
              <br />
              <br />
              Recanto Flambyant, um lugar feito para celebrar a vida, criar conexões e transformar
              simples dias em lembranças extraordinárias. Seja muito bem-vindo.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Historia;