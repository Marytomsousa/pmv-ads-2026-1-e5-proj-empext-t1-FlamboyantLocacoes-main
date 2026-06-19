// Importe as imagens locais
import img1 from '../img/1.jpeg';
import img2 from '../img/2.jpeg';
import img3 from '../img/3.jpeg';
import img4 from '../img/4.jpeg';
import img5 from '../img/5.jpeg';
import img6 from '../img/6.jpeg';

export const CHACARA_MANUAL_PHOTOS = {
  // Rancho Flamboyant (adicione o ID correto da chácara)
  '123e4567-e89b-12d3-a456-426614174000': [
    img1,
    img2,
    img3,
    img4,
    img5,
    img6,
  ],
};

export function getManualChacaraPhotos(chacaraId) {
  // Retorna as fotos mapeadas ou um conjunto vazio
  return CHACARA_MANUAL_PHOTOS[chacaraId] || [];
}