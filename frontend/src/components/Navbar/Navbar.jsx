import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import "./Navbar.css";

// The links shown in the navbar. Keeping them in an array means we
// render them with .map() instead of writing the same <NavLink> 4 times.
const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "My Places", path: "/my-places" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  // Below ~640px, the logo + 4 links + toggle no longer fit on one
  // row (see Navbar.css) — this state swaps the inline link row for a
  // hamburger button that reveals the links in a dropdown instead.
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <div className="navbar__content container">
          {/* Brand / logo */}
          <NavLink to="/" className="navbar__logo" onClick={closeMobileMenu}>
            Wander
            <svg
              className="navbar__logo-icon"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
            </svg>
          </NavLink>

          {/* Page links. NavLink automatically adds the "active" class
              to whichever link matches the current URL. Also used inside
              the mobile dropdown further down — same list, same markup. */}
          <nav className="navbar__links navbar__links--desktop">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={({ isActive }) =>
                  isActive ? "navbar__link navbar__link--active" : "navbar__link"
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="navbar__actions">
            {/* Dark mode toggle — a sliding pill switch. Same
                toggleTheme()/isDark logic as before, just restyled as
                a track+thumb instead of a single icon button. */}
            <button
              type="button"
              className={`navbar__theme-toggle ${isDark ? "navbar__theme-toggle--dark" : ""}`}
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              <span className="navbar__theme-toggle-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="4" />
                  <path
                    strokeLinecap="round"
                    d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                  />
                </svg>
              </span>
              <span className="navbar__theme-toggle-thumb" />
            </button>

            {/* Global "Plan a Trip" CTA — reuses ordinary router
                navigation (no new global state/context): it always
                navigates home, and passes navigation state that
                Home.jsx checks on mount to open the wizard. Already on
                Home, this still works because state on a Link to the
                current route still updates location.state. */}
            <Link
              to="/"
              state={{ openWizard: true }}
              className="navbar__cta"
              onClick={closeMobileMenu}
            >
              Plan a Trip
            </Link>

            {/* Hamburger — only visible below the mobile breakpoint (see CSS) */}
            <button
              type="button"
              className="navbar__menu-toggle"
              onClick={() => setIsMobileMenuOpen((previous) => !previous)}
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown — same NAV_LINKS, stacked vertically. Only
          rendered (and only visible via CSS) below the mobile breakpoint. */}
      {isMobileMenuOpen && (
        <nav className="navbar__mobile-menu container">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                isActive ? "navbar__link navbar__link--active" : "navbar__link"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Navbar;
