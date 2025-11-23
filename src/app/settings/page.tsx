
'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Check, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const themes = [
  { name: 'default', color: 'hsl(220 85% 60%)' },
  { name: 'ruby', color: 'hsl(350 85% 60%)' },
  { name: 'amber', color: 'hsl(45 95% 55%)' },
  { name: 'emerald', color: 'hsl(145 75% 45%)' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  const handleThemeChange = (newTheme: string) => {
    document.body.classList.remove(...themes.map(t => `theme-${t.name}`));
    if (newTheme !== 'default') {
        document.body.classList.add(`theme-${newTheme}`);
    }
    // We use the theme name for the class, but `setTheme` might be for light/dark mode.
    // Let's assume we are just setting a class for color variations.
    // If `next-themes` is used for light/dark, we should call `setTheme` with 'light' or 'dark'.
    // For now, let's keep it simple and just manage the color theme class.
    localStorage.setItem('color-theme', newTheme);
    // Force a re-render to apply class changes if needed, though state should do it.
    window.dispatchEvent(new Event('storage'));
    
    // We call setTheme to let next-themes know about the base theme (light/dark)
    // Here we are only changing color schemes, so we'll just re-apply the current theme
    // to make sure next-themes is happy.
    const currentBaseTheme = theme === 'dark' ? 'dark' : 'light';
    setTheme(currentBaseTheme);
  };
  
  if (!mounted) {
    return null;
  }

  const activeTheme = typeof window !== 'undefined' ? localStorage.getItem('color-theme') || 'default' : 'default';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Appearance
          </CardTitle>
          <CardDescription>
            Customize the look and feel of your application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Theme</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {themes.map((t) => (
                <div key={t.name} className="space-y-2">
                  <button
                    onClick={() => handleThemeChange(t.name)}
                    className={cn(
                      'flex items-center justify-center h-16 w-full rounded-md border-2 transition-colors',
                      activeTheme === t.name ? 'border-primary' : 'border-transparent'
                    )}
                    style={{ backgroundColor: t.color }}
                  >
                    {activeTheme === t.name && (
                      <Check className="h-6 w-6 text-primary-foreground" />
                    )}
                  </button>
                  <p className="text-center text-sm capitalize">{t.name}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
