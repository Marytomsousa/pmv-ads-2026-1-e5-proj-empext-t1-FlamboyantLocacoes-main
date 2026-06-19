import { Link } from "react-router-dom";

const footerMenu = [
  { label: "Home", to: "/" },
  { label: "História",to: "/historia" },
  { label: "Atrações Turísticas", to: "/atracoes" },
  { label: "Contato", href: "#footer-contact" },
];

const socialItems = [
  { label: "Facebook", icon: "f", href: "https://facebook.com" },
  {
    label: "Instagram Recanto",
    icon: "ig",
    href: "https://www.instagram.com/recanto_flamboyant_oficial/",
  },
  {
    label: "Instagram Rancho",
    icon: "ig",
    href: "https://www.instagram.com/rancho_flamboyant.oficial/",
  },
];

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="site-footer__brand">
          <h2>Locacoes Flamboyant</h2>
          <p>
            Local para viver dias incriveis em um lugar onde o conforto, diversao e natureza se
            encontram.
          </p>
        </div>

        <div className="site-footer__column">
          <h3>MENU</h3>
          <ul>
            {footerMenu.map((item) => (
              <li key={item.label}>
                {item.disabled ? (
                  <span className="site-footer__disabled-link" aria-disabled="true">
                    {item.label}
                  </span>
                ) : item.to ? (
                  <Link to={item.to}>{item.label}</Link>
                ) : (
                  <a href={item.href}>{item.label}</a>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__column">
          <h3>SOCIAL</h3>
          <ul>
            {socialItems.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noreferrer">
                  <span className="site-footer__social-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__column" id="footer-contact">
          <h3>CONTATO</h3>
          <ul>
            <li>
              <a href="mailto:williampsl@hotmail.com">williampsl@hotmail.com</a>
            </li>
            <li>
              <a href="https://wa.me/5511953472310" target="_blank" rel="noreferrer">
                (11) 95347-2310
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p>@ 2026 Puc Minas - Todos direitos reservados.</p>
      </div>
    </footer>
  );
}

export default SiteFooter;
