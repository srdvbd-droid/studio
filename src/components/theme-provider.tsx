'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes/dist/types';

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props} themes={['light', 'dark', 'default', 'ruby', 'amber', 'emerald', 'red', 'purple', 'rose', 'magenta']}>{children}</NextThemesProvider>;
}
