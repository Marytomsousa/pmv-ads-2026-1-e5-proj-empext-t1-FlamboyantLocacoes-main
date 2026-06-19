import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile, deleteAccount } from '../../api/auth';
import Sidebar from '../../components/Sidebar/Sidebar';
import { RiDashboardLine, RiCalendarLine, RiUserLine } from 'react-icons/ri';
import styles from './Profile.module.css';

const CUSTOMER_NAV = [
  { label: 'Dashboard',       Icon: RiDashboardLine, path: '/dashboard'        },
  { label: 'Minhas Reservas', Icon: RiCalendarLine,  path: '/minhas-reservas' },
  { label: 'Perfil',          Icon: RiUserLine,      path: '/perfil'           },
];

const ROLE_LABEL = { cliente: 'Cliente', admin: 'Administrador' };

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const [form, setForm] = useState({ nome: '', telefone: '' });
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) setForm({ nome: user.nome || '', telefone: user.telefone || '' });
  }, [user]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const updatedUser = await updateProfile(form);
      updateUser(updatedUser);
      setForm({ nome: updatedUser.nome || '', telefone: updatedUser.telefone || '' });
      setSuccess('Perfil atualizado com sucesso!');
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao atualizar perfil.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.layout}>
      <Sidebar onLogout={logout} navItems={CUSTOMER_NAV} />

      <main className={styles.main}>
        <header className={styles.header}>
          <h1>Meu Perfil</h1>
        </header>

        <div className={styles.card}>
          <div className={styles.avatar}>
            {user?.nome?.[0]?.toUpperCase() || '?'}
          </div>
          <div className={styles.info}>
            <div className={styles.infoName}>{user?.nome}</div>
            <div className={styles.infoEmail}>{user?.email}</div>
            <span className={styles.badge}>{ROLE_LABEL[user?.perfil] || user?.perfil}</span>
          </div>
        </div>

        <div className={styles.formCard}>
          <h2 className={styles.formTitle}>Editar Dados</h2>

          {success && (
            <div className={styles.successMsg}>{success}</div>
          )}
          {error && (
            <div className={styles.errorMsg}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label>NOME COMPLETO</label>
              <input type="text" value={form.nome} onChange={set('nome')} required />
            </div>
            <div className={styles.field}>
              <label>TELEFONE</label>
              <input type="text" value={form.telefone} onChange={set('telefone')} placeholder="(00) 00000-0000" />
            </div>
            <div className={styles.field}>
              <label>EMAIL</label>
              <input type="email" value={user?.email || ''} disabled style={{ opacity: 0.6 }} />
            </div>
            <button className={styles.saveBtn} type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </form>

          <div style={{ marginTop: 12 }}>
            <button
              className={styles.deleteBtn}
              onClick={async () => {
                const ok = window.confirm('Tem certeza que deseja excluir sua conta? Esta ação é irreversível.');
                if (!ok) return;
                setDeleting(true);
                setError('');
                try {
                  await deleteAccount();
                  await logout();
                } catch (err) {
                  setError(err.response?.data?.detail || 'Erro ao excluir conta. Tente novamente.');
                } finally {
                  setDeleting(false);
                }
              }}
              disabled={deleting}
            >
              {deleting ? 'Excluindo...' : 'Excluir minha conta'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
