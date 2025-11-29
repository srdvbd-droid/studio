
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
          viewBox="0 0 100 100"
          fill="currentColor"
          className="w-8 h-8 text-primary"
        >
          <path d="M32.33,70.59,20.18,34.41h7.52l8.23,24.3,8.23-24.3h7.52L39.42,70.59H32.33Z" />
          <path d="M68.53,34.41,56,70.59H49.19l5.3-15.54H40.23V34.41h28.3Zm-8.4,14.61H54.41l-2-5.85h8.32Z" />
          <path d="M86.3,21.84a55.5,55.5,0,0,1,13.2,1.33,50,50,0,0,0-23-16.43,54,54,0,0,0-52.1,1.3,50,50,0,0,0-13,9.45,55,55,0,0,1,72.18,45.18,50,50,0,0,0,6.23-23.75A54.3,54.3,0,0,1,86.3,21.84Z"/>
          <path d="M13.7,78.16a55.5,55.5,0,0,1-13.2-1.33,50,50,0,0,0,23,16.43,54,54,0,0,0,52.1-1.3,50,50,0,0,0,13-9.45,55,55,0,0,1-72.18-45.18,50,50,0,0,0-6.23,23.75A54.3,54.3,0,0,1,13.7,78.16Z"/>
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
