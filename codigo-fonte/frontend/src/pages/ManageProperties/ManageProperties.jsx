import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar/Sidebar';
import { createProperty, deleteProperty, getMyProperties, updateProperty, uploadPropertyPhoto } from '../../api/properties';
import PropertyPhotoSection from '../../components/PropertyPhotoSection/PropertyPhotoSection';
import PropertyDescriptionSection from '../../components/PropertyDescriptionSection/PropertyDescriptionSection';
import PropertyCharacteristicsSection from '../../components/PropertyCharacteristicsSection/PropertyCharacteristicsSection';
import PropertyPricesSection from '../../components/PropertyPricesSection/PropertyPricesSection';
import styles from './ManageProperties.module.css';

function buildFormDataFromProperty(property) {
  return {
    nome: property.nome ?? '',
    descricao: property.descricao ?? '',
    localizacao_destaque: property.localizacao_destaque ?? '',
    ativo: property.ativo ?? true,
    capacidade: property.capacidade ?? 1,
    quartos: property.quartos ?? 0,
    banheiros: property.banheiros ?? 0,
    vagas: property.vagas ?? 0,
    piscinas: property.piscinas ?? 0,
    churrasqueiras: property.churrasqueiras ?? 0,
    comodidades: property.comodidades ?? '',
    regras: property.regras ?? '',
    // Campos decimais: null quando não preenchidos (evita string vazia)
    preco_diaria: property.preco_diaria ?? null,
    preco_seg_qui: property.preco_seg_qui ?? null,
    preco_sex_dom: property.preco_sex_dom ?? null,
    preco_feriado: property.preco_feriado ?? null,
    minimo_diarias: property.minimo_diarias ?? 1,
    taxa_limpeza: property.taxa_limpeza ?? null,
  };
}

// Converte strings vazias e garante tipos corretos antes de enviar ao backend
function buildApiPayloadFromFormData(formData) {
  const DECIMAL_FIELDS = [
    'preco_diaria', 'preco_seg_qui', 'preco_sex_dom', 'preco_feriado', 'taxa_limpeza',
  ];
  const payload = { ...formData };
  for (const field of DECIMAL_FIELDS) {
    const val = payload[field];
    if (val === '' || val === null || val === undefined) {
      payload[field] = null;
    } else {
      const parsed = Number(val);
      payload[field] = Number.isNaN(parsed) ? null : parsed;
    }
  }
  return payload;
}

export default function ManageProperties() {
  const { logout } = useAuth();

  const [properties, setProperties] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [pageError, setPageError] = useState('');

  // modal nova chácara
  const [showNewPropertyModal, setShowNewPropertyModal] = useState(false);
  const [newPropertyName, setNewPropertyName] = useState('');
  const [newPropertyImage, setNewPropertyImage] = useState(null);
  const [newPropertyImagePreview, setNewPropertyImagePreview] = useState('');
  const [isCreatingProperty, setIsCreatingProperty] = useState(false);
  const [newPropertyModalError, setNewPropertyModalError] = useState('');
  const newPropertyInputRef = useRef(null);
  const newPropertyFileRef = useRef(null);

  // modal excluir chácara
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [isDeletingProperty, setIsDeletingProperty] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    getMyProperties()
      .then((data) => {
        setProperties(data);
        if (data.length > 0) {
          setActiveId(data[0].id);
          setFormData(buildFormDataFromProperty(data[0]));
        }
      })
      .catch(() => setPageError('Não foi possível carregar as propriedades.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (showNewPropertyModal) {
      setNewPropertyName('');
      setNewPropertyImage(null);
      setNewPropertyImagePreview('');
      setNewPropertyModalError('');
      setTimeout(() => newPropertyInputRef.current?.focus(), 50);
    }
  }, [showNewPropertyModal]);

  const activeProperty = properties.find((p) => p.id === activeId) ?? null;

  const hasUnsavedChanges =
    formData !== null &&
    activeProperty !== null &&
    JSON.stringify(formData) !== JSON.stringify(buildFormDataFromProperty(activeProperty));

  function switchToPropertyTab(property) {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm('Há alterações não salvas. Deseja descartá-las?');
      if (!confirmed) return;
    }
    setActiveId(property.id);
    setFormData(buildFormDataFromProperty(property));
    setSaved(false);
  }

  function handlePhotosChange(updatedFotos) {
    setProperties((prev) =>
      prev.map((p) => (p.id === activeId ? { ...p, fotos: updatedFotos } : p))
    );
  }

  function updateFormField(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function discardUnsavedChanges() {
    if (!activeProperty) return;
    setFormData(buildFormDataFromProperty(activeProperty));
    setSaved(false);
    setSaveError('');
  }

  async function savePropertyChanges() {
    if (!activeId || !formData) return;

    if (!(formData.preco_sex_dom > 0)) {
      setSaveError('O valor da diária Sexta–Domingo deve ser maior que zero.');
      return;
    }

    setSaving(true);
    setSaveError('');
    try {
      const payload = buildApiPayloadFromFormData(formData);
      const updated = await updateProperty(activeId, payload);
      setProperties((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setFormData(buildFormDataFromProperty(updated));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setSaveError('Não foi possível salvar. Verifique sua conexão e tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  async function confirmPropertyDeletion() {
    if (!propertyToDelete) return;
    setIsDeletingProperty(true);
    setDeleteError('');
    try {
      await deleteProperty(propertyToDelete.id);
      const remaining = properties.filter((p) => p.id !== propertyToDelete.id);
      setProperties(remaining);
      if (remaining.length > 0) {
        setActiveId(remaining[0].id);
        setFormData(buildFormDataFromProperty(remaining[0]));
      } else {
        setActiveId(null);
        setFormData(null);
      }
      setPropertyToDelete(null);
    } catch (err) {
      const msg = err?.response?.data?.detail;
      setDeleteError(msg || 'Erro ao excluir. Tente novamente.');
    } finally {
      setIsDeletingProperty(false);
    }
  }

  async function submitNewPropertyCreation() {
    if (!newPropertyName.trim()) {
      setNewPropertyModalError('Informe o nome da chácara.');
      return;
    }
    if (!newPropertyImage) {
      setNewPropertyModalError('Selecione uma imagem de capa para a chácara.');
      return;
    }
    setIsCreatingProperty(true);
    setNewPropertyModalError('');
    let created;
    try {
      created = await createProperty({
        nome: newPropertyName.trim(),
        capacidade: 1,
        preco_diaria: 0,
      });
    } catch {
      setNewPropertyModalError('Erro ao criar a chácara. Tente novamente.');
      setIsCreatingProperty(false);
      return;
    }
    let foto = null;
    try {
      foto = await uploadPropertyPhoto(created.id, newPropertyImage);
    } catch {
      // chácara criada, mas upload da foto falhou — prossegue sem foto
    }
    const createdWithPhoto = { ...created, fotos: foto ? [foto] : [] };
    setProperties((prev) => [...prev, createdWithPhoto]);
    setActiveId(createdWithPhoto.id);
    setFormData(buildFormDataFromProperty(createdWithPhoto));
    setSaved(false);
    setShowNewPropertyModal(false);
    setIsCreatingProperty(false);
  }

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} />

      <main className={styles.main}>
        {/* Cabeçalho */}
        <header className={styles.header}>
          <div>
            <h1>Gerenciar Chácaras</h1>
            <p className={styles.subtitle}>
              Edite informações, fotos e disponibilidade de cada propriedade
            </p>
          </div>
          <button className={styles.btnNova} onClick={() => setShowNewPropertyModal(true)}>
            + Nova Chácara
          </button>
        </header>

        {loading && <p className={styles.state}>Carregando...</p>}
        {pageError && <p className={styles.errorState}>{pageError}</p>}

        {!loading && !pageError && properties.length === 0 && (
          <div className={styles.empty}>
            <p>Nenhuma chácara cadastrada ainda.</p>
            <button className={styles.btnNova} onClick={() => setShowNewPropertyModal(true)}>
              + Cadastrar primeira chácara
            </button>
          </div>
        )}

        {!loading && properties.length > 0 && (
          <div className={styles.workspace}>
            {/* Abas por chácara */}
            <div className={styles.tabBar}>
              {properties.map((property) => (
                <button
                  key={property.id}
                  className={`${styles.tab} ${activeId === property.id ? styles.tabActive : ''}`}
                  onClick={() => switchToPropertyTab(property)}
                >
                  {property.nome}
                  <span
                    className={`${styles.badge} ${property.ativo ? styles.badgeAtiva : styles.badgeInativa}`}
                  >
                    {property.ativo ? 'Ativa' : 'Inativa'}
                  </span>
                </button>
              ))}
            </div>

            {/* Seções de edição da chácara ativa */}
            <div className={styles.content}>
              {formData && activeProperty && (
                <>
                  <PropertyPhotoSection
                    chacaraId={activeId}
                    fotos={activeProperty.fotos ?? []}
                    onPhotosChange={handlePhotosChange}
                  />
                  <PropertyDescriptionSection data={formData} onChange={updateFormField} />
                  <PropertyCharacteristicsSection data={formData} onChange={updateFormField} />
                  <PropertyPricesSection data={formData} onChange={updateFormField} />
                </>
              )}
            </div>

            {/* Rodapé com ações de salvar */}
            <footer className={styles.footer}>
              <div className={styles.footerLeft}>
                {activeProperty && (
                  <button
                    className={styles.btnDelete}
                    onClick={() => { setPropertyToDelete(activeProperty); setDeleteError(''); }}
                  >
                    Excluir Chácara
                  </button>
                )}
              </div>
              <div className={styles.footerActions}>
                {saveError && (
                  <span className={styles.saveError}>{saveError}</span>
                )}
                <button
                  className={styles.btnDiscard}
                  onClick={discardUnsavedChanges}
                  disabled={!hasUnsavedChanges || saving}
                >
                  Descartar
                </button>
                <button
                  className={styles.btnSave}
                  onClick={savePropertyChanges}
                  disabled={saving || !hasUnsavedChanges}
                >
                  {saving ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </footer>
          </div>
        )}
      </main>

      {/* Modal — Confirmar exclusão da chácara */}
      {propertyToDelete && (
        <div className={styles.overlay} onClick={() => setPropertyToDelete(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Excluir Chácara</h2>
            <p className={styles.modalSub}>
              Tem certeza que deseja excluir{' '}
              <strong>"{propertyToDelete.nome}"</strong>?
              <br />
              Todas as fotos, disponibilidades e dados serão removidos permanentemente.
            </p>
            {deleteError && <p className={styles.modalError}>{deleteError}</p>}
            <div className={styles.modalActions}>
              <button
                className={styles.btnDiscard}
                onClick={() => setPropertyToDelete(null)}
                disabled={isDeletingProperty}
              >
                Cancelar
              </button>
              <button
                className={styles.btnDelete}
                onClick={confirmPropertyDeletion}
                disabled={isDeletingProperty}
              >
                {isDeletingProperty ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal — Criar nova chácara */}
      {showNewPropertyModal && (
        <div className={styles.overlay} onClick={() => setShowNewPropertyModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Nova Chácara</h2>
            <p className={styles.modalSub}>
              Informe o nome e selecione uma imagem de capa para começar.
            </p>
            <label className={styles.modalLabel}>NOME DA CHÁCARA</label>
            <input
              ref={newPropertyInputRef}
              className={styles.modalInput}
              value={newPropertyName}
              onChange={(e) => setNewPropertyName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitNewPropertyCreation()}
              placeholder="Ex: Chácara do Sol"
              maxLength={150}
            />
            <label className={styles.modalLabel} style={{ marginTop: 16 }}>IMAGEM DE CAPA *</label>
            <input
              ref={newPropertyFileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setNewPropertyImage(file);
                setNewPropertyImagePreview(file ? URL.createObjectURL(file) : '');
              }}
            />
            {newPropertyImagePreview ? (
              <div className={styles.imagePreview}>
                <img src={newPropertyImagePreview} alt="Preview da imagem" />
                <button
                  type="button"
                  className={styles.changeImageBtn}
                  onClick={() => newPropertyFileRef.current?.click()}
                  disabled={isCreatingProperty}
                >
                  Trocar imagem
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={styles.uploadBtn}
                onClick={() => newPropertyFileRef.current?.click()}
                disabled={isCreatingProperty}
              >
                Selecionar imagem
              </button>
            )}
            {newPropertyModalError && (
              <p className={styles.modalError}>{newPropertyModalError}</p>
            )}
            <div className={styles.modalActions}>
              <button
                className={styles.btnDiscard}
                onClick={() => setShowNewPropertyModal(false)}
                disabled={isCreatingProperty}
              >
                Cancelar
              </button>
              <button
                className={styles.btnSave}
                onClick={submitNewPropertyCreation}
                disabled={isCreatingProperty}
              >
                {isCreatingProperty ? 'Criando...' : '+ Criar'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Toast — Alterações salvas com sucesso */}
      <div className={`${styles.toast} ${saved ? styles.toastVisible : ''}`}>
        <span className={styles.toastIcon}>✓</span>
        Alterações salvas com sucesso!
      </div>
    </div>
  );
}
