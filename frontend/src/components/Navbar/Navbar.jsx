import { useState } from "react";
import { NavLink } from "react-router-dom";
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
      <div className="navbar__inner container">
        {/* Brand / logo */}
        <NavLink to="/" className="navbar__logo" onClick={closeMobileMenu}>
          Wander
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
          {/* Dark mode toggle button */}
          <button
            type="button"
            className="navbar__theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            title="Toggle dark mode"
          >
            {isDark ? (
              // Sun icon (click to go back to light mode)
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                />
              </svg>
            ) : (
              // Moon icon (click to go to dark mode)
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"
                />
              </svg>
            )}
          </button>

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
