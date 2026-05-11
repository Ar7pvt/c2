import { createContext, useContext, useEffect, useMemo, useState } from 'react';

interface ThemeContextValue {
  dark: boolean;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('c6_theme');
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
    return true;
  });

  // `index.css` uses `.light body { ... }`, so we toggle `light` on <html>.
  useEffect(() => {
    document.documentElement.classList.toggle('light', !dark);
    localStorage.setItem('c6_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const value = useMemo(
    () => ({
      dark,
      toggle: () => setDark((prev) => !prev)
    }),
    [dark]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
