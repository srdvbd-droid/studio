
'use client';
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';

export function MainHeader() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <Button variant="ghost" size="icon" onClick={() => router.back()}>
        <ArrowLeft className="h-6 w-6" />
        <span className="sr-only">Back</span>
      </Button>
      <Link href="/" className="flex items-center gap-2 font-bold text-lg text-foreground hover:text-accent-foreground transition-colors">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8 text-primary"
        >
            <path d="M12.3,6.36c-0.19,0-0.37,0.02-0.55,0.05c-2.65,0.5-4.57,2.86-4.57,5.59c0,3.15,2.57,5.71,5.73,5.71c2.2,0,4.11-1.25,5.06-3.04l-1.57-0.78c-0.63,1.19-1.85,2-3.24,2c-1.86,0-3.4-1.33-3.67-3.1h7.82c0.03-0.2,0.05-0.4,0.05-0.6c0-2.8-2.07-5.14-4.78-5.61C12.43,6.38,12.37,6.36,12.3,6.36z M9.18,10.84c0.3-1.47,1.59-2.58,3.12-2.58c1.53,0,2.82,1.11,3.12,2.58H9.18z"/>
            <path d="M13.34,6.04c-0.26-0.05-0.54-0.08-0.82-0.08c-3.15,0-5.71,2.57-5.71,5.73c0,3.17,2.56,5.73,5.71,5.73c3.15,0,5.71-2.56,5.71-5.73c0-0.4-0.05-0.79-0.13-1.17l1.75-0.42c0.2,0.83,0.31,1.69,0.31,2.59c0,4.25-3.45,7.71-7.71,7.71c-4.26,0-7.71-3.46-7.71-7.65l0.2-1.02c-4.36,0.5-7.83,4.14-7.83,8.67c0,4.8,3.9,8.7,8.7,8.7c4.8,0,8.7-3.9,8.7-8.7c0-1.1-0.21-2.16-0.6-3.14L13.34,6.04z"/>
        </svg>
        <span className="hidden sm:inline">Maa Telecom</span>
      </Link>
      <div className="flex-1" />
    </header>
  );
}
