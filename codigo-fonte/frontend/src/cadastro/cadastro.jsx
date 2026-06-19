import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../App.css';
import imgFundo from '../../img/fundo-cadastro.png';

const RESERVATION_DRAFT_KEY = 'flamboyant.reservationDraft';

export default function Cadastro() {
  const [perfil, setPerfil] = useState('cliente');
  const [form, setForm] = useState({
    nome: '', sobrenome: '', email: '', cpf: '', telefone: '', senha: '', confirmarSenha: '',
  });
  const [showSenha, setShowSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getReservationReturnPath = () => {
    if (location.state?.reservationReturnTo) return location.state.reservationReturnTo;

    if (typeof window === 'undefined') return null;

    const savedDraft = sessionStorage.getItem(RESERVATION_DRAFT_KEY);
    if (!savedDraft) return null;

    try {
      const draft = JSON.parse(savedDraft);
      return draft?.path || null;
    } catch {
      return null;
    }
  };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.senha !== form.confirmarSenha) {
      setError('As senhas não coincidem.');
      return;
    }
    if (form.senha.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    const cpfDigits = form.cpf.replace(/\D/g, '');
    if (cpfDigits.length !== 11) {
      setError('CPF deve conter 11 dígitos.');
      return;
    }

    setLoading(true);
    try {
      await register({
        nome: `${form.nome} ${form.sobrenome}`,
        email: form.email,
        cpf: cpfDigits,
        telefone: form.telefone || undefined,
        senha: form.senha,
        perfil,
      });
      setSuccess('Cadastro realizado com sucesso! Faça login para continuar.');
      setTimeout(() => {
        const reservationReturnTo = getReservationReturnPath();
        navigate('/login', {
          replace: true,
          state: reservationReturnTo ? { reservationReturnTo } : undefined,
        });
      }, 2000);
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (Array.isArray(detail)) {
        setError(detail.map((d) => d.msg).join(' '));
      } else {
        setError(detail || 'Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-image-side" style={{ backgroundImage: `url(${imgFundo})` }}>
        <div className="overlay"></div>
        <p className="brand-name-image" onClick={() => navigate('/')}>
          Locações Flamboyant
        </p>
        <h1 className="logo-text-image">Realize Seu<br />Cadastro</h1>
      </div>

      <div className="login-form-side">
        <div className="form-wrapper">
          <p className="brand-name">Locações Flamboyant</p>
          <h2 className="welcome-title">Cadastro</h2>

          <div className="tab-container">
            <button
              type="button"
              className={`tab-button ${perfil === 'cliente' ? 'active' : ''}`}
              onClick={() => { setPerfil('cliente'); setError(''); }}
            >
              USUÁRIO COMUM
            </button>
            <button
              type="button"
              className={`tab-button ${perfil === 'admin' ? 'active' : ''}`}
              onClick={() => { setPerfil('admin'); setError(''); }}
            >
              ADMINISTRADOR
            </button>
          </div>

          {error && (
            <div style={{
              background: '#fdecea', color: '#c62828', borderRadius: 6,
              padding: '8px 12px', marginBottom: 12, fontSize: '0.85rem',
            }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{
              background: '#e8f5e9', color: '#1b5e20', borderRadius: 6,
              padding: '8px 12px', marginBottom: 12, fontSize: '0.85rem',
            }}>
              {success}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-row">
              <div className="input-group">
                <label>Nome</label>
                <input type="text" value={form.nome} onChange={set('nome')} required />
              </div>
              <div className="input-group">
                <label>Sobrenome</label>
                <input type="text" value={form.sobrenome} onChange={set('sobrenome')} required />
              </div>
            </div>

            <div className="input-row">
              <div className="input-group">
                <label>CPF</label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={form.cpf}
                  onChange={set('cpf')}
                  required
                />
              </div>
              <div className="input-group">
                <label>TELEFONE</label>
                <input
                  type="text"
                  placeholder="(00) 00000-0000"
                  value={form.telefone}
                  onChange={set('telefone')}
                />
              </div>
            </div>

            <div className="input-group">
              <label>EMAIL</label>
              <input type="email" value={form.email} onChange={set('email')} required />
            </div>

            <div className="input-group" style={{ position: 'relative' }}>
              <label>SENHA</label>
              <input
                type={showSenha ? 'text' : 'password'}
                placeholder="Mínimo 8 caracteres"
                value={form.senha}
                onChange={set('senha')}
                required
              />
              <button
                type="button"
                onClick={() => setShowSenha((v) => !v)}
                style={{
                  position: 'absolute', right: 10, top: 32,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#666', fontSize: '0.8rem',
                }}
              >
                {showSenha ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>

            <div className="input-group">
              <label>CONFIRMAR SENHA</label>
              <input
                type={showSenha ? 'text' : 'password'}
                placeholder="Repita a senha"
                value={form.confirmarSenha}
                onChange={set('confirmarSenha')}
                required
              />
            </div>

            <button className="btn-access" type="submit" disabled={loading}>
              {loading ? 'CADASTRANDO...' : 'FINALIZAR CADASTRO'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 15 }}>
            <Link
              to="/login"
              state={{ reservationReturnTo: getReservationReturnPath() }}
              style={{ color: '#1b5e20', fontSize: '0.9rem', textDecoration: 'none' }}
            >
              Já tem conta? Faça login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
