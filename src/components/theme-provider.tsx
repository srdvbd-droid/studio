'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes/dist/types';

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  React.useEffect(() => {
    const colorTheme = localStorage.getItem('color-theme');
    if (colorTheme && colorTheme !== 'default') {
      document.body.classList.add(`theme-${colorTheme}`);
    }

    const handleStorageChange = () => {
        const newColorTheme = localStorage.getItem('color-theme');
        document.body.className = document.body.className.replace(/theme-\w+/g, '');
        if (newColorTheme && newColorTheme !== 'default') {
            document.body.classList.add(`theme-${newColorTheme}`);
        }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };

  }, []);
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
