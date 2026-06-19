import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/auth';
import '../App.css';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  if (!token) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#c62828', marginBottom: 16 }}>Link inválido ou expirado.</p>
          <Link to="/recuperar-senha" style={{ color: '#1b5e20' }}>Solicitar novo link</Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (senha !== confirmar) {
      setError('As senhas não coincidem.');
      return;
    }
    if (senha.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(token, senha);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err.response?.data?.detail || 'Link inválido ou expirado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div
        className="login-image-side"
        style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)' }}
      >
        <div className="overlay"></div>
        <p className="brand-name-image">Locações Flamboyant</p>
        <h1 className="logo-text-image">Nova<br />Senha</h1>
      </div>

      <div className="login-form-side">
        <div className="form-wrapper">
          <p className="brand-name">Locações Flamboyant</p>
          <h2 className="welcome-title">Redefinir Senha</h2>
          <p className="subtitle">Escolha uma nova senha para sua conta.</p>

          {success ? (
            <div style={{
              background: '#e8f5e9', color: '#1b5e20', borderRadius: 8,
              padding: 16, textAlign: 'center', fontSize: '0.9rem',
            }}>
              Senha redefinida com sucesso! Redirecionando para o login...
            </div>
          ) : (
            <>
              {error && (
                <div style={{
                  background: '#fdecea', color: '#c62828', borderRadius: 6,
                  padding: '8px 12px', marginBottom: 12, fontSize: '0.85rem',
                }}>
                  {error}
                </div>
              )}
              <form className="login-form" onSubmit={handleSubmit}>
                <div className="input-group" style={{ position: 'relative' }}>
                  <label>NOVA SENHA</label>
                  <input
                    type={showSenha ? 'text' : 'password'}
                    placeholder="Mínimo 8 caracteres"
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
                <div className="input-group">
                  <label>CONFIRMAR NOVA SENHA</label>
                  <input
                    type={showSenha ? 'text' : 'password'}
                    placeholder="Repita a nova senha"
                    value={confirmar}
                    onChange={(e) => setConfirmar(e.target.value)}
                    required
                  />
                </div>
                <button className="btn-access" type="submit" disabled={loading}>
                  {loading ? 'SALVANDO...' : 'REDEFINIR SENHA'}
                </button>
              </form>
            </>
          )}

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link to="/login" style={{ color: '#1b5e20', fontWeight: 'bold', textDecoration: 'none' }}>
              Voltar para Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
