import { useLayoutEffect, useState, type ReactNode } from 'react';
import { ThemeContext, themes, type Theme } from './ThemeContext';

const STORAGE_KEY = 'bz-theme';

const apply = (t: Theme) => {
  const root = document.documentElement;
  root.classList.remove('theme-dark', 'theme-light', 'theme-midnight');
  root.classList.add(`theme-${t}`);
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    return saved && themes.includes(saved) ? saved : 'dark';
  });

  useLayoutEffect(() => {
    apply(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setThemeState }}>{children}</ThemeContext.Provider>
  );
}
