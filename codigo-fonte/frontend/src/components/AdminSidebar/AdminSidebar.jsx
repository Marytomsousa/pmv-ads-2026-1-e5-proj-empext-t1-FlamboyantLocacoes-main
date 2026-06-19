import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  RiDashboardLine,
  RiCalendarLine,
  RiHome4Line,
  RiFileChartLine,
  RiLogoutBoxLine,
  RiMenuLine,
  RiCloseLine,
} from 'react-icons/ri';
import styles from './AdminSidebar.module.css';

const NAV_ITEMS = [
  { label: 'Dashboard',    Icon: RiDashboardLine,  path: '/admin/painel'       },
  { label: 'Agendamentos', Icon: RiCalendarLine,   path: '/admin/agendamentos' },
  { label: 'Chácaras',     Icon: RiHome4Line,      path: '/admin/properties'   },
  { label: 'Relatórios',   Icon: RiFileChartLine,  path: '/admin/reports'      },
];

export default function AdminSidebar({ onLogout }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  const closeDrawer = () => setDrawerOpen(false);

  const isActive = (path) => pathname.startsWith(path);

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
          {NAV_ITEMS.map(({ label, Icon, path }) => (
            <Link
              key={path}
              to={path}
              onClick={closeDrawer}
              className={`${styles.navItem} ${isActive(path) ? styles.navItemActive : ''}`}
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
