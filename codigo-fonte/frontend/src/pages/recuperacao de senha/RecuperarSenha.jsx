import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../api/auth';
import '../../App.css';
import imgFundo from '../../img/fundo-recuperar.png';

export default function RecuperarSenha() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      setError('Erro ao enviar o link. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-image-side" style={{ backgroundImage: `url(${imgFundo})` }}>
        <div className="overlay"></div>
        <p className="brand-name-image">Locações Flamboyant</p>
        <h1 className="logo-text-image">Recuperar<br />Acesso</h1>
      </div>
      <div className="login-form-side">
        <div className="form-wrapper">
          <p className="brand-name">Locações Flamboyant</p>
          <h2 className="welcome-title">Recuperar Senha</h2>
          <p className="subtitle">Enviaremos as instruções para o seu e-mail.</p>

          {sent ? (
            <div style={{
              background: '#e8f5e9', color: '#1b5e20', borderRadius: 8,
              padding: '16px', textAlign: 'center', fontSize: '0.9rem',
            }}>
              Se esse e-mail estiver cadastrado, você receberá um link em breve.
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
                <div className="input-group">
                  <label>EMAIL CADASTRADO</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button className="btn-access" type="submit" disabled={loading}>
                  {loading ? 'ENVIANDO...' : 'ENVIAR LINK'}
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
