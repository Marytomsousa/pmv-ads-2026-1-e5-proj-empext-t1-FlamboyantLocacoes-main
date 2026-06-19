import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import RoleRoute from './components/RoleRoute';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Login from './pages/login/Login';
import Cadastro from './pages/cadastro/cadastro';
import RecuperarSenha from './pages/recuperacao de senha/RecuperarSenha';
import ResetPassword from './pages/ResetPassword';
import LandingPages from './pages/landingPage';
import Historia from './pages/historia/Historia';

// Shared public pages
import PaginaAtracoesTuristicas from './pages/PaginaAtracoesTuristicas';
import ChacarasList from './pages/Chacaras/ChacarasList';
import ChacarasDetail from './pages/Chacaras/ChacarasDetail';
import Contrato from './pages/contrato/Contrato';

// Customer area
import CustomerDashboard from './pages/CustomerDashboard/CustomerDashboard';
import MyBookings from './pages/MyBookings/MyBookings';
import Profile from './pages/Profile/Profile';

// Owner area
import OwnerDashboard from './pages/OwnerDashboard/OwnerDashboard';
import ManageProperties from './pages/ManageProperties/ManageProperties';
import ManageBookings from './pages/ManageBookings/ManageBookings';
import Reports from './pages/Reports/Reports';

// Admin area
import AdminAgendamentos from './pages/AdminAgendamentos/AdminAgendamentos';

// Legacy pages still in use
import PaginaAgendamentos from './pages/PaginaAgendamentos';
import PaginaEdicaoDados from './pages/PaginaEdicaoDados';
import Header from './components/Header';
import SiteFooter from './components/SiteFooter';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

function WithShell({ children }) {
  return (
    <>
      <Header />
      <main className="app-main page-shell">{children}</main>
      <SiteFooter />
    </>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', background: 'transparent',
      fontFamily: 'Inter, sans-serif', color: '#234F32', fontSize: 16,
    }}>
      Carregando...
    </div>
  );
}

function PublicRoute({ children }) {
  const { loading, isAuthenticated, isAdmin } = useAuth();

  if (loading) return <LoadingScreen />;
  if (isAuthenticated && isAdmin) return <Navigate to="/admin/painel" replace />;
  return children;
}

function App() {
  function LocationTracker() {
    const location = useLocation();
    useEffect(() => {
      // Rotas consideradas "internas" da área de perfil/cliente
      const internalPrefixes = ['/perfil', '/dashboard', '/minhas-reservas', '/agendamentos', '/editar-dados', '/admin'];
      const path = location.pathname || '/';
      const isInternal = internalPrefixes.some((p) => path.startsWith(p));
      if (!isInternal) {
        sessionStorage.setItem('lastExternalPath', path);
      }
    }, [location]);
    return null;
  }

  return (
    <AuthProvider>
      <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
        <LocationTracker />
        <Routes>
          {/* Public */}
          <Route path="/" element={<PublicRoute><LandingPages /></PublicRoute>} />
          <Route path="/historia" element={<PublicRoute><WithShell><Historia /></WithShell></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/cadastro" element={<PublicRoute><Cadastro /></PublicRoute>} />
          <Route path="/recuperar-senha" element={<PublicRoute><RecuperarSenha /></PublicRoute>} />
          <Route path="/reset-password" element={<PublicRoute><ResetPassword /></PublicRoute>} />
          <Route path="/atracoes" element={<PublicRoute><PaginaAtracoesTuristicas /></PublicRoute>} />
          <Route path="/chacaras" element={<PublicRoute><WithShell><ChacarasList /></WithShell></PublicRoute>} />
          <Route path="/chacaras/:id" element={<PublicRoute><ChacarasDetail /></PublicRoute>} />
          <Route path="/contrato" element={<ProtectedRoute><Contrato /></ProtectedRoute>} />

          {/* Customer routes */}
          <Route
            path="/dashboard"
            element={
              <RoleRoute roles={['cliente']}>
                <CustomerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/minhas-reservas"
            element={
              <RoleRoute roles={['cliente']}>
                <MyBookings />
              </RoleRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/agendamentos"
            element={
              <ProtectedRoute>
                <WithShell><PaginaAgendamentos /></WithShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/editar-dados"
            element={
              <ProtectedRoute>
                <WithShell><PaginaEdicaoDados /></WithShell>
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/painel"
            element={
              <RoleRoute roles={['admin']}>
                <OwnerDashboard />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/properties"
            element={
              <RoleRoute roles={['admin']}>
                <ManageProperties />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <RoleRoute roles={['admin']}>
                <ManageBookings />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <RoleRoute roles={['admin']}>
                <Reports />
              </RoleRoute>
            }
          />
          <Route
            path="/admin/agendamentos"
            element={
              <RoleRoute roles={['admin']}>
                <AdminAgendamentos />
              </RoleRoute>
            }
          />
          <Route path="/admin/dashboard" element={<Navigate to="/admin/painel" replace />} />
         

        { /* <Route path="*" element={<Navigate to="/atracoes" replace />} /> */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
