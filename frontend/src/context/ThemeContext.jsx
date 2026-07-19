import { createContext, useContext, useEffect, useState } from "react";

// Key we use to remember the user's theme choice in the browser.
const STORAGE_KEY = "wander-theme";

// Create the context object. Any component wrapped in <ThemeProvider>
// can read/update the theme without passing props down manually
// (this avoids "prop drilling" through Navbar -> Home -> etc).
const ThemeContext = createContext(null);

// Figure out the starting theme:
// 1. If the user already picked one before, reuse it from localStorage.
// 2. Otherwise, default to light — this app's design is a warm,
//    light beige/off-white palette; dark mode is an alternate look a
//    user opts into via the toggle, not the primary experience.
function getInitialTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }
  return "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // Whenever `theme` changes, update the <html data-theme="..."> attribute
  // (our CSS variables in theme.css react to this) and save the choice.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  }

  const value = { theme, toggleTheme };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Custom hook so components just call useTheme() instead of
// importing useContext + ThemeContext everywhere.
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used inside a <ThemeProvider>");
  }
  return context;
}
