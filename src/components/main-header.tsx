
'use client';
import Link from "next/link";
import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';

export function MainHeader() {
  
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-bold text-lg text-foreground hover:text-accent-foreground transition-colors">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8 text-primary"
        >
          <path d="M4 4h16v2H4zM4 18h16v2H4zM6 8v8h3V8zm5 0v8h2V8zm4 0v8h3V8z" />
        </svg>
        <span className="hidden sm:inline">Maa Telecom</span>
      </Link>
      <div className="flex-1" />
      <Button variant="ghost" onClick={() => window.history.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>
    </header>
  );
}
