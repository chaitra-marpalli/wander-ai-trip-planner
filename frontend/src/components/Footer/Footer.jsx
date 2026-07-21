import { Link } from "react-router-dom";
import "./Footer.css";

const FOOTER_LINKS = [
  { label: "Home", path: "/" },
  { label: "My Places", path: "/my-places" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

/*
  Footer.jsx — a minimal, Apple-style footer capping off the Home page's
  landing sections. Rendered as a child of Home.jsx's shared
  ".ott-landing" wrapper, so it shares the same always-dark tokens as
  the rest of the landing (and, like the rest of it, is only shown
  when that landing is — i.e. not during the trip-generation flow).
*/
function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <div className="site-footer__brand">
          <span className="site-footer__logo">Wander</span>
          <p className="site-footer__tagline">AI-powered trip planning, beautifully simple.</p>
        </div>

        <nav className="site-footer__links" aria-label="Footer">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.path} to={link.path} className="site-footer__link">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="site-footer__bottom container">
        <span>© {year} Wander. All rights reserved.</span>
      </div>
    </footer>
  );
}

export default Footer;
