import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

// ============================================================
// Theme Provider — BUI
// ============================================================

type Theme = 'light' | 'dark' | 'system';
type Direction = 'ltr' | 'rtl';

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  direction: Direction;
  setTheme: (theme: Theme) => void;
  setDirection: (dir: Direction) => void;
  toggleTheme: () => void;
  toggleDirection: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export interface ThemeProviderProps {
  defaultTheme?: Theme;
  defaultDirection?: Direction;
  children: React.ReactNode;
  storageKey?: string;
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') return getSystemTheme();
  return theme;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  defaultTheme = 'light',
  defaultDirection = 'ltr',
  children,
  storageKey = 'b-shop-theme',
}) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === 'undefined') return defaultTheme;
    const stored = localStorage.getItem(storageKey);
    return (stored as Theme) || defaultTheme;
  });

  const [direction, setDirectionState] = useState<Direction>(() => {
    if (typeof window === 'undefined') return defaultDirection;
    const stored = localStorage.getItem(`${storageKey}-dir`);
    return (stored as Direction) || defaultDirection;
  });

  const resolvedTheme = resolveTheme(theme);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem(storageKey, newTheme);
  }, [storageKey]);

  const setDirection = useCallback((dir: Direction) => {
    setDirectionState(dir);
    localStorage.setItem(`${storageKey}-dir`, dir);
  }, [storageKey]);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  }, [resolvedTheme, setTheme]);

  const toggleDirection = useCallback(() => {
    setDirection(direction === 'ltr' ? 'rtl' : 'ltr');
  }, [direction, setDirection]);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolvedTheme);
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  // Apply direction to document
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', direction);
    root.setAttribute('lang', direction === 'rtl' ? 'ar' : 'en');
  }, [direction]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const root = document.documentElement;
      root.setAttribute('data-theme', getSystemTheme());
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        direction,
        setTheme,
        setDirection,
        toggleTheme,
        toggleDirection,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
