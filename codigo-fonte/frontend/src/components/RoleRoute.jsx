import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LOADING_STYLE = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  height: '100vh', background: 'transparent',
  fontFamily: 'Inter, sans-serif', color: '#234F32', fontSize: 16,
};

export default function RoleRoute({ children, roles }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) return <div style={LOADING_STYLE}>Carregando...</div>;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user?.perfil)) {
    if (user?.perfil === 'admin') return <Navigate to="/admin/painel" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
