
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { MainHeader } from '@/components/main-header';
import { FirebaseClientProvider } from '@/firebase';
import { ThemeProvider } from '@/components/theme-provider';

export const metadata: Metadata = {
  title: 'Maa Telecom',
  description: 'Manage invoices, repairs, and customers for your telecom business.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
            <div className="flex flex-col min-h-screen">
                <MainHeader />
                <main className="flex-1 p-4 sm:p-6">{children}</main>
                <footer className="text-center p-4 text-xs text-muted-foreground">
                  Developed by Abu Bakkar Siddique | Mobile: 01774777100
                </footer>
            </div>
            <Toaster />
            </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
