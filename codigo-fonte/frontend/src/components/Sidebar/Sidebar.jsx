import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  RiArrowLeftLine,
  RiDashboardLine,
  RiCalendarLine,
  RiHome4Line,
  RiFileChartLine,
  RiLogoutBoxLine,
  RiMenuLine,
  RiCloseLine,
} from 'react-icons/ri';
import styles from './Sidebar.module.css';

const ADMIN_NAV_ITEMS = [
  { label: 'Painel',       Icon: RiDashboardLine, path: '/admin/painel'       },
  { label: 'Agendamentos', Icon: RiCalendarLine,  path: '/admin/agendamentos' },
  { label: 'Chácaras',     Icon: RiHome4Line,     path: '/admin/properties'   },
  { label: 'Relatórios',   Icon: RiFileChartLine, path: '/admin/reports'      },
];

export default function Sidebar({ onLogout, navItems = ADMIN_NAV_ITEMS }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const closeDrawer = () => setDrawerOpen(false);

  const handleBack = () => {
    closeDrawer();
    const lastExternal = sessionStorage.getItem('lastExternalPath');
    if (lastExternal && lastExternal !== window.location.pathname) {
      navigate(lastExternal);
      return;
    }

    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/');
  };

  return (
    <>
      <button
        className={styles.hamburger}
        onClick={() => setDrawerOpen(true)}
        aria-label="Abrir menu"
      >
        <RiMenuLine size={24} />
      </button>

      {drawerOpen && (
        <div className={styles.overlay} onClick={closeDrawer} />
      )}

      <aside className={`${styles.sidebar} ${drawerOpen ? styles.drawerOpen : ''}`}>
        <div className={styles.brand}>
          <button
            type="button"
            onClick={handleBack}
            className={styles.backLink}
            aria-label="Voltar para a página anterior"
            title="Voltar"
          >
            <RiArrowLeftLine size={18} />
          </button>
          <span className={styles.brandText}>Locações Flamboyant</span>
          <button
            className={styles.closeBtn}
            onClick={closeDrawer}
            aria-label="Fechar menu"
          >
            <RiCloseLine size={24} color="#C8A951" />
          </button>
        </div>

        <nav className={styles.nav}>
          {navItems.map(({ label, Icon, path }) => (
            <Link
              key={path}
              to={path}
              onClick={closeDrawer}
              className={`${styles.navItem} ${pathname.startsWith(path) ? styles.navItemActive : ''}`}
            >
              <span className={styles.navIcon}>
                <Icon size={20} />
              </span>
              <span className={styles.navLabel}>{label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.bottom}>
          <hr className={styles.divider} />
          <button className={styles.logoutBtn} onClick={onLogout}>
            <RiLogoutBoxLine size={20} />
            <span className={styles.navLabel}>Sair</span>
          </button>
        </div>
      </aside>
    </>
  );
}
