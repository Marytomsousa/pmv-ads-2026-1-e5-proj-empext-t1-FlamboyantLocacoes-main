import { NavLink } from "react-router-dom";

function ClientAreaSidebar() {
  return (
    <aside className="bookings-sidebar">
      <div className="bookings-sidebar__brand">
        <span>Locações</span>
        <span>Flamboyant</span>
      </div>

      <nav className="bookings-sidebar__nav" aria-label="Navegação da área do cliente">
        <NavLink
          to="/editar-dados"
          className={({ isActive }) =>
            `bookings-sidebar__item ${isActive ? "is-active" : ""}`
          }
        >
          Edição de Dados
        </NavLink>

        <NavLink
          to="/agendamentos"
          className={({ isActive }) =>
            `bookings-sidebar__item ${isActive ? "is-active" : ""}`
          }
        >
          Agendamentos
        </NavLink>
      </nav>

      <div className="bookings-sidebar__footer">
        <span className="bookings-sidebar__item is-disabled" aria-disabled="true">
          Sair
        </span>
      </div>
    </aside>
  );
}

export default ClientAreaSidebar;
