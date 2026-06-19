import { useRef, useState } from 'react';
import { deletePropertyPhoto, setPhotoCapa, uploadPropertyPhoto } from '../../api/properties';
import styles from './PropertyPhotoSection.module.css';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '');
const resolveUrl = (url) => (url?.startsWith('http') ? url : `${API_BASE}${url}`);

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function PropertyPhotoSection({ chacaraId, fotos = [], onPhotosChange }) {
  const [isUploading, setIsUploading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState('');
  const [showCannotDeleteModal, setShowCannotDeleteModal] = useState(false);
  const fileInputRef = useRef(null);

  async function handleFileSelected(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Formato não suportado. Use JPG, PNG ou WEBP.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('O arquivo excede o limite de 5 MB.');
      return;
    }

    setIsUploading(true);
    setError('');
    try {
      const novaFoto = await uploadPropertyPhoto(chacaraId, file);
      onPhotosChange([...fotos, novaFoto]);
    } catch {
      setError('Erro ao fazer upload. Tente novamente.');
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDefinirCapa(fotoId) {
    setActionLoadingId(fotoId);
    setError('');
    try {
      await setPhotoCapa(chacaraId, fotoId);
      onPhotosChange(fotos.map((f) => ({ ...f, is_capa: f.id === fotoId })));
    } catch {
      setError('Erro ao definir foto de capa.');
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleExcluirFoto(fotoId) {
    if (fotos.length === 1) {
      setShowCannotDeleteModal(true);
      return;
    }
    setActionLoadingId(fotoId);
    setError('');
    try {
      await deletePropertyPhoto(chacaraId, fotoId);
      onPhotosChange(fotos.filter((f) => f.id !== fotoId));
    } catch {
      setError('Erro ao excluir foto.');
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className={styles.wrap}>
      {/* Cabeçalho */}
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.icon}>📷</div>
          <div>
            <h2 className={styles.title}>Galeria de Fotos</h2>
            <p className={styles.sub}>Passe o mouse sobre a foto para ver as ações</p>
          </div>
        </div>
        <button
          className={styles.btnAdicionar}
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? 'Enviando…' : '+ Adicionar foto'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          className={styles.hiddenInput}
          onChange={handleFileSelected}
        />
      </div>

      {/* Grade de fotos */}
      <div className={styles.grid}>
        {fotos.map((foto) => {
          const isLoadingThisPhoto = actionLoadingId === foto.id;
          return (
            <div key={foto.id} className={styles.photoCard}>
              <img
                src={resolveUrl(foto.url)}
                alt="Foto da chácara"
                className={styles.photoImg}
              />

              {foto.is_capa && (
                <span className={styles.capaBadge}>CAPA</span>
              )}

              {/* Overlay com ações — aparece no hover */}
              <div className={styles.overlay}>
                {isLoadingThisPhoto ? (
                  <span className={styles.overlayLoading}>…</span>
                ) : (
                  <>
                    {!foto.is_capa && (
                      <button
                        className={styles.overlayBtn}
                        onClick={() => handleDefinirCapa(foto.id)}
                        title="Definir como foto de capa"
                      >
                        ⭐ Definir capa
                      </button>
                    )}
                    <button
                      className={`${styles.overlayBtn} ${styles.overlayBtnDelete}`}
                      onClick={() => handleExcluirFoto(foto.id)}
                      title="Excluir foto"
                    >
                      Excluir
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {/* Card para adicionar nova foto */}
        <button
          className={styles.addCard}
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? (
            <span className={styles.uploadingSpinner}>⏳</span>
          ) : (
            <>
              <span className={styles.addIcon}>🖼️</span>
              <span className={styles.addLabel}>Adicionar foto</span>
            </>
          )}
        </button>
      </div>

      {/* Mensagem de erro */}
      {error && <p className={styles.error}>{error}</p>}

      {/* Informações de upload */}
      <p className={styles.hint}>
        Formatos aceitos: JPG, PNG, WEBP · Tamanho máximo: 5 MB por foto · Recomendado: 1200×800px
      </p>

      {/* Modal — Não é possível excluir a única foto */}
      {showCannotDeleteModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCannotDeleteModal(false)}>
          <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalIconWrap}>⚠️</div>
            <h3 className={styles.modalTitle}>Exclusão não permitida</h3>
            <p className={styles.modalText}>
              A chácara precisa ter ao menos uma imagem. Adicione outra foto antes de excluir esta.
            </p>
            <button
              className={styles.modalBtn}
              onClick={() => setShowCannotDeleteModal(false)}
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
