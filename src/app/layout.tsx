'use client';

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { MainHeader } from '@/components/main-header';
import { FirebaseClientProvider } from '@/firebase';
import { ThemeProvider } from '@/components/theme-provider';
import { useState, useEffect } from 'react';
import { PinLockScreen } from '@/components/pin-lock-screen';

/*
export const metadata: Metadata = {
  title: 'Maa Telecom',
  description: 'Manage invoices, repairs, and customers for your telecom business.',
};
*/

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    const unlockTimestamp = localStorage.getItem('unlock-timestamp');
    if (unlockTimestamp) {
      const lastUnlockTime = parseInt(unlockTimestamp, 10);
      const oneHour = 60 * 60 * 1000;
      if (Date.now() - lastUnlockTime < oneHour) {
        setIsUnlocked(true);
      } else {
        localStorage.removeItem('unlock-timestamp');
      }
    }
  }, []);

  const handleUnlock = () => {
    localStorage.setItem('unlock-timestamp', Date.now().toString());
    setIsUnlocked(true);
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Maa Telecom</title>
        <meta name="description" content="Manage invoices, repairs, and customers for your telecom business." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
            themes={['light', 'dark', 'default', 'ruby', 'amber', 'emerald', 'red', 'purple', 'rose', 'magenta']}
        >
            <FirebaseClientProvider>
            {!isUnlocked ? (
              <PinLockScreen onUnlock={handleUnlock} />
            ) : (
              <div className="flex flex-col min-h-screen">
                  <MainHeader />
                  <main className="flex-1 p-4 sm:p-6">{children}</main>
                  <footer className="text-center p-4 space-y-4">
                    <div className="flex justify-center">
                        <a href="" rel="nofollow"><img alt="banner" src="https://landings-cdn.adsterratech.com/referralBanners/gif/468x120_adsterra_reff.gif" /></a>
                    </div>
                    <div className="text-xs text-muted-foreground">
                        Developed by Abu Bakkar Siddique | Mobile: 01774777100
                    </div>
                  </footer>
              </div>
            )}
            <Toaster />
            </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
