
'use client';

import { LayoutDashboard, FileText, Wrench, Users, BarChart3, Settings, Package } from 'lucide-react';
import Link from 'next/link';
import {
  Tooltip,
  TooltipProvider,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';


export default function Page() {

  const navItems = [
    { href: '/', label: 'Home', icon: LayoutDashboard, color: 'bg-sky-500' },
    { href: '/invoices', label: 'Invoices', icon: FileText, color: 'bg-emerald-500' },
    { href: '/repairs', label: 'Repairs', icon: Wrench, color: 'bg-orange-500' },
    { href: '/customers', label: 'Customers', icon: Users, color: 'bg-indigo-500' },
    { href: '/products', label: 'Products', icon: Package, color: 'bg-purple-500' },
    { href: '/reports', label: 'Reports', icon: BarChart3, color: 'bg-red-500' },
    { href: '/settings', label: 'Settings', icon: Settings, color: 'bg-gray-500' },
  ];
  
  return (
    <div className="flex flex-col gap-12">
        <div className="flex items-center justify-center pt-4">
            <TooltipProvider>
            <div className="flex flex-wrap justify-center gap-4">
                {navItems.map((item) => (
                <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                        <Link href={item.href} className={cn("h-28 w-28 flex flex-col gap-2 rounded-full text-white items-center justify-center ring-2 ring-transparent hover:ring-primary ring-offset-2 transition-all", item.color)}>
                            <item.icon className="h-10 w-10" />
                            <span className="text-sm">{item.label}</span>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent>
                    <p>{item.label}</p>
                    </TooltipContent>
                </Tooltip>
                ))}
            </div>
            </TooltipProvider>
        </div>
    </div>
  );
}
