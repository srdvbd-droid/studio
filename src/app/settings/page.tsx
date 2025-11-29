
'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Check, Palette, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const themes = [
  { name: 'default', color: 'hsl(220 85% 60%)' },
  { name: 'ruby', color: 'hsl(350 85% 60%)' },
  { name: 'amber', color: 'hsl(45 95% 55%)' },
  { name: 'emerald', color: 'hsl(145 75% 45%)' },
  { name: 'red', color: 'hsl(0 85% 60%)' },
  { name: 'purple', color: 'hsl(260 85% 65%)' },
  { name: 'rose', color: 'hsl(330 85% 60%)' },
  { name: 'magenta', color: 'hsl(300 85% 60%)' },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleThemeChange = (newTheme: string) => {
    // Remove old theme classes
    document.body.classList.remove(...themes.map(t => `theme-${t.name}`));
    if (newTheme !== 'default' && newTheme !== 'light' && newTheme !== 'dark' && newTheme !== 'system') {
        document.body.classList.add(`theme-${newTheme}`);
    }
    setTheme(newTheme);
  };
  
  if (!mounted) {
    return null;
  }

  const activeTheme = theme;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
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
        <Card>
           <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              About App
            </CardTitle>
            <CardDescription>
              Information about this application.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">App Name</span>
                <span className="text-sm font-medium">Maa Telecom</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Version</span>
                <span className="text-sm font-medium">1.0.0</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Developer</span>
                <span className="text-sm font-medium">Abu Bakkar Siddique</span>
             </div>
             <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Contact</span>
                <span className="text-sm font-medium">01774777100</span>
             </div>
             <p className="text-xs text-muted-foreground pt-4">
              This application is designed to manage invoices, repairs, and customers for your telecom business efficiently.
             </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
