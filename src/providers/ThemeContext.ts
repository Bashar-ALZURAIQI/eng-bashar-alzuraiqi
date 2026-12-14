import { createContext, useContext } from 'react';

export type Theme = 'dark' | 'light' | 'midnight';
export const themes: Theme[] = ['dark', 'light', 'midnight'];

export const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: 'dark',
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);
