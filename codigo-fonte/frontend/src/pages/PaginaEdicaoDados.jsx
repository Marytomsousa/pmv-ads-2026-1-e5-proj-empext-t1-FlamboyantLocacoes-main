import ClientAreaSidebar from "../components/ClientAreaSidebar";

function PaginaEdicaoDados() {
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
              <h2>Edição de Dados do Cliente</h2>
            </div>

            <form className="bookings-form">
              <div className="bookings-form__grid">
                <label className="bookings-form__field">
                  <span>Nome completo</span>
                  <input defaultValue="Cliente Flamboyant" type="text" />
                </label>

                <label className="bookings-form__field">
                  <span>Email</span>
                  <input defaultValue="cliente@email.com" type="email" />
                </label>

                <label className="bookings-form__field">
                  <span>CPF</span>
                  <input defaultValue="123.456.789-00" type="text" />
                </label>

                <label className="bookings-form__field">
                  <span>Telefone</span>
                  <input defaultValue="(31) 99999-8888" type="tel" />
                </label>

                <label className="bookings-form__field">
                  <span>Cidade</span>
                  <input defaultValue="Belo Horizonte" type="text" />
                </label>
              </div>

              <div className="bookings-form__actions">
                <button className="bookings-action bookings-action--primary" type="button">
                  Salvar Alteracoes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PaginaEdicaoDados;
