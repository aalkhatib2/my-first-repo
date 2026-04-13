import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { readThemeFromDocument, THEME_STORAGE_KEY } from "./voltiq-theme.js";

const VoltiqThemeContext = createContext(null);

export function VoltiqThemeProvider({ children }) {
  const [theme, setTheme] = useState(readThemeFromDocument);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(t => (t === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme]);

  return <VoltiqThemeContext.Provider value={value}>{children}</VoltiqThemeContext.Provider>;
}

export function useVoltiqTheme() {
  const ctx = useContext(VoltiqThemeContext);
  if (!ctx) {
    throw new Error("useVoltiqTheme must be used within VoltiqThemeProvider");
  }
  return ctx;
}
