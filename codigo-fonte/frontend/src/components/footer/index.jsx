import "./index.css";   
export default function Footer() {
    return (
         <footer className="lp-footer">
        <div className="lp-footer-main">
          <div>
            <div className="footer-brand-logo">Locações<br />Flamboyant</div>
            <p className="footer-brand-desc">
              Local para viver dias incríveis em um lugar onde o conforto, diversão e natureza se encontram.
            </p>
          </div>
          <div className="footer-col">
            <h5>Menu</h5>
            <ul>
              <li><a href="#">Chácaras</a></li>
              <li><a href="#">Histórias</a></li>
              <li><a href="#">Atrações</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Social</h5>
            <div className="footer-social">
              <a href="#" className="footer-social-link">
                <span className="footer-social-icon">
                 
                </span>
                Facebook
              </a>
              <a href="#" className="footer-social-link">
                <span className="footer-social-icon">
                  
                </span>
                Instagram
              </a>
            </div>
          </div>
          <div className="footer-col">
            <h5>Contato</h5>
            <p className="footer-contact-item">contato@contato.com.br</p>
            <p className="footer-contact-item">+55 (31) 99999-8888</p>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <p className="footer-bottom-copy">
            <span className="copy-circle">©</span>
            2026 Puc Minas · Todos direitos reservados.
          </p>
        </div>
      </footer>


    )
}