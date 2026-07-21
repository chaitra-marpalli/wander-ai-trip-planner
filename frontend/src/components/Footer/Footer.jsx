import { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

const FOOTER_LINKS = [
  { label: "Home", path: "/" },
  { label: "My Places", path: "/my-places" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

/*
  Footer.jsx — a minimal, Apple-style footer capping off the Home and
  About pages. Rendered as a child of each page's shared ".ott-landing"
  wrapper, so it shares the same always-dark tokens.

  The newsletter form is intentionally frontend-only: there's no email
  service wired up (adding one would be a backend change), so
  submitting just shows a local "thanks" acknowledgment rather than
  pretending an email was sent anywhere. The social icons are plain
  decorative markup (not real links) since there are no real Wander
  social accounts to point them at — a fabricated URL would be a dead
  or misleading link.
*/
function Footer() {
  const year = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  function handleSubscribe(event) {
    event.preventDefault();
    if (!email.trim()) return;
    setIsSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <div className="site-footer__brand">
          <span className="site-footer__logo">
            Wander
            <svg
              className="site-footer__logo-icon"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
            </svg>
          </span>
          <p className="site-footer__tagline">Your journey, perfectly planned.</p>

          <nav className="site-footer__links" aria-label="Footer">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.path} to={link.path} className="site-footer__link">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="site-footer__newsletter">
          <h3 className="site-footer__heading">Subscribe to our newsletter</h3>
          <p className="site-footer__newsletter-copy">
            Get travel tips, inspiration &amp; exclusive offers.
          </p>

          {isSubscribed ? (
            <p className="site-footer__newsletter-thanks">Thanks — you're on the list!</p>
          ) : (
            <form className="site-footer__newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="site-footer__newsletter-input"
              />
              <button type="submit" className="site-footer__newsletter-btn">
                Subscribe
              </button>
            </form>
          )}
        </div>

        <div className="site-footer__social">
          <h3 className="site-footer__heading">Follow us</h3>
          <div className="site-footer__social-icons">
            <span className="site-footer__social-icon" aria-hidden="true" title="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <span className="site-footer__social-icon" aria-hidden="true" title="Twitter / X">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4l16 16M20 4L4 20"
                />
              </svg>
            </span>
            <span className="site-footer__social-icon" aria-hidden="true" title="Facebook">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H9v3h2v6h3v-6h3l1-3h-4v-2c0-.6.4-1 1-1z"
                />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className="site-footer__bottom container">
        <span>© {year} Wander. All rights reserved.</span>
      </div>
    </footer>
  );
}

export default Footer;
