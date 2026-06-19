import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../App.css';
import imgFundo from '../../img/fundo-login.png';

const RESERVATION_DRAFT_KEY = 'flamboyant.reservationDraft';

export default function Login() {
  const [tab, setTab] = useState('usuario');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !senha) {
      setError('Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, senha);
      const reservationReturnTo = getReservationReturnPath();

      if (reservationReturnTo) {
        navigate(reservationReturnTo, { replace: true });
        return;
      }

      if (tab === 'admin' || user.perfil === 'admin') {
        navigate('/admin/painel');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'E-mail ou senha inválidos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-image-side" style={{ backgroundImage: `url(${imgFundo})` }}>
        <div className="overlay"></div>
        <p className="brand-name-image">Locações Flamboyant</p>
        <h1 className="logo-text-image" onClick={() => navigate('/')}>Locações<br />Flamboyant</h1>
      </div>

      <div className="login-form-side">
        <div className="form-wrapper">
          <p className="brand-name">Locações Flamboyant</p>
          <h2 className="welcome-title">Bem Vindo de volta</h2>
          <p className="subtitle">Acesse sua conta para gerenciar ou reservar sua estadia</p>

          <div className="tab-container">
            <button
              type="button"
              className={`tab-button ${tab === 'usuario' ? 'active' : ''}`}
              onClick={() => { setTab('usuario'); setError(''); }}
            >
              LOGIN USUÁRIO
            </button>
            <button
              type="button"
              className={`tab-button ${tab === 'admin' ? 'active' : ''}`}
              onClick={() => { setTab('admin'); setError(''); }}
            >
              LOGIN ADMINISTRADOR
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

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label>EMAIL</label>
              <input
                type="email"
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group" style={{ position: 'relative' }}>
              <label>SENHA</label>
              <input
                type={showSenha ? 'text' : 'password'}
                placeholder="********"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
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

            <button className="btn-access" type="submit" disabled={loading}>
              {loading ? 'ENTRANDO...' : 'ACESSAR'}
            </button>

            <div style={{ textAlign: 'right', marginTop: 10 }}>
              <Link to="/recuperar-senha" style={{ color: '#1b5e20', fontSize: '0.8rem', textDecoration: 'none' }}>
                Esqueceu a senha?
              </Link>
            </div>
          </form>

          <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <p style={{ fontSize: '0.85rem', color: '#666' }}>
              Não tem conta?{' '}
              <Link
                to="/cadastro"
                state={{ reservationReturnTo: getReservationReturnPath() }}
                style={{ color: '#1b5e20', fontWeight: 'bold', textDecoration: 'none' }}
              >
                Cadastre-se
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
