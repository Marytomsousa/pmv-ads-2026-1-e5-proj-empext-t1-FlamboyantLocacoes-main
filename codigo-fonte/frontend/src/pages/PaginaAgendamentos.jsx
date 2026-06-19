import ClientAreaSidebar from "../components/ClientAreaSidebar";
import imgRancho from "../img/rancho.png";
import imgRecanto from "../img/recanto.png";

const bookings = [
  {
    id: 1,
    name: "chácara Flamboyant",
    location: "Alfenas, SP",
    period: "15 julho - 18 julho, 2026",
    total: "R$ 5.000,00",
    status: "Finalizado",
    visualTone: "natureza",
    image: imgRancho,
  },
  {
    id: 2,
    name: "chácara Recanto",
    location: "Atibaia, SP",
    period: "23 dezembro - 26 dezembro, 2026",
    total: "R$ 1.300,00",
    status: "Finalizado",
    visualTone: "cultura-alt",
    image: imgRecanto,
  },
  {
    id: 3,
    name: "chácara Flamboyant",
    location: "Atibaia, SP",
    period: "17 junho - 18 julho, 2026",
    total: "R$ 2.520,00",
    status: "Finalizado",
    visualTone: "gastronomia",
    image: imgRancho,
  },
];

function PaginaAgendamentos() {
  return (
    <section className="bookings-page">
      <div className="bookings-shell">
        <ClientAreaSidebar />

        <div className="bookings-content">
          <div className="bookings-content__top">
            <h1>Bem Vindo de volta, Cliente</h1>
          </div>

          <div className="bookings-content__section">
            <div className="bookings-content__section-head">
              <h2>Últimos Agendamentos</h2>
              <button className="bookings-action is-disabled" type="button" disabled>
                Nova Reserva
              </button>
            </div>

            <div className="bookings-table" role="table" aria-label="Reservas realizadas">
              <div className="bookings-table__head" role="row">
                <span role="columnheader">chácara</span>
                <span role="columnheader">Período</span>
                <span role="columnheader">Valor Total</span>
                <span role="columnheader">Status</span>
                <span role="columnheader">Contato</span>
              </div>

              <div className="bookings-table__body">
                {bookings.map((booking) => (
                  <article className="bookings-row" key={booking.id} role="row">
                    <div className="bookings-row__place" role="cell">
                      <div 
                        className={`bookings-row__thumb card-visual--${booking.visualTone}`} 
                        style={{ backgroundImage: `url(${booking.image})` }}
                      />
                      <div>
                        <strong>{booking.name}</strong>
                        <span>{booking.location}</span>
                      </div>
                    </div>

                    <span role="cell">{booking.period}</span>
                    <span role="cell">{booking.total}</span>
                    <span role="cell">
                      <span className="bookings-status">{booking.status}</span>
                    </span>
                    <span role="cell">Contato</span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PaginaAgendamentos;
