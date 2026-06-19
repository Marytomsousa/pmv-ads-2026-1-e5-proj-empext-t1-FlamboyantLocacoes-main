import { useState } from "react";
import "./index.css";
import galeria1 from "../../assets/images/galeria1.jpeg";
import galeria2 from "../../assets/images/galeria2.jpeg";
import galeria3 from "../../assets/images/galeria3.jpeg";
import galeria4 from "../../assets/images/galeria4.jpeg";
import galeria5 from "../../assets/images/galeria5.jpeg";
import galeria6 from "../../assets/images/galeria6.jpeg";
import galeria7 from "../../assets/images/galeria7.jpeg";
import galeria9 from "../../assets/images/galeria9.jpeg";
import galeria8 from "../../assets/images/galeria8.jpeg";
import galeria10 from "../../assets/images/galeria10.jpeg";
import galeria11 from "../../assets/images/galeria11.jpeg";
import galeria12 from "../../assets/images/galeria12.jpeg";
import galeria13 from "../../assets/images/galeria13.jpeg";
import galeria14 from "../../assets/images/galeria14.jpeg";
import galeria15 from "../../assets/images/galeria15.jpeg";
import galeria16 from "../../assets/images/galeria16.jpeg";
import galeria17 from "../../assets/images/galeria17.jpeg";
import galeria18 from "../../assets/images/galeria18.jpeg";

export default function Galeria() {
  const [selectedImage, setSelectedImage] = useState(0);
  const imagens = [
    // linha 1
    { id: 1, src: galeria1, alt: "Imagem 1", span: 2 },
    { id: 2, src: galeria2, alt: "Imagem 2", span: 5 },
    { id: 3, src: galeria3, alt: "Imagem 3", span: 2 },
    //linha 2
    { id: 4, src: galeria4, alt: "Imagem 4", span: 4 },
    { id: 5, src: galeria5, alt: "Imagem 5", span: 2 },
    { id: 6, src: galeria6, alt: "Imagem 6", span: 3 },
    //linha 1
    { id: 7, src: galeria7, alt: "Imagem 7", span: 3 },
    { id: 8, src: galeria8, alt: "Imagem 8", span: 2 },
    { id: 9, src: galeria9, alt: "Imagem 9", span: 4 },
    // linha2
    { id: 10, src: galeria10, alt: "Imagem 10", span: 4 },
    { id: 11, src: galeria11, alt: "Imagem 11", span: 2 },
    { id: 12, src: galeria12, alt: "Imagem 12", span: 3 },
    // linha 1
    { id: 13, src: galeria13, alt: "Imagem 13", span: 2 },
    { id: 14, src: galeria14, alt: "Imagem 14", span: 5 },
    { id: 15, src: galeria15, alt: "Imagem 15", span: 2 },
    //linha 2
    { id: 16, src: galeria16, alt: "Imagem 16", span: 4 },
    { id: 17, src: galeria17, alt: "Imagem 17", span: 2 },
    { id: 18, src: galeria18, alt: "Imagem 18", span: 3 },
  ];

  const totalGrupoImagens = Math.ceil(imagens.length / 6);
  const imagensVisiveis = imagens.slice(selectedImage * 6, (selectedImage * 6) + 6);
 

  return (
  <div className="galeria-wrapper">
    <h2>Nossa Galeria</h2>

    <div className="galeria-container">
      <button
        className="galeria-btn galeria-btn-prev"
        onClick={() => setSelectedImage(g => g - 1)}
        disabled={selectedImage === 0}
      >
        ‹
      </button>

      <div className="galeria">
        {imagensVisiveis.map((imagem) => (
          <div
            key={imagem.id}
            className="galeria-item"
            style={{ gridColumn: `span ${imagem.span}` }}
          >
            <img src={imagem.src} alt={imagem.alt} />
          </div>
        ))}
      </div>

      <button
        className="galeria-btn galeria-btn-next"
        onClick={() => setSelectedImage(g => g + 1)}
        disabled={selectedImage === totalGrupoImagens - 1}
      >
        ›
      </button>
    </div>
  </div>
)}