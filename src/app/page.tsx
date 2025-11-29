
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { DollarSign, Users, Wrench, LayoutDashboard, FileText, BarChart3, Settings, Package, Eye } from 'lucide-react';
import Image from 'next/image';
import InvoicesPage from './invoices/page';
import RepairsPage from './repairs/page';
import CustomersPage from './customers/page';
import ReportsPage from './reports/page';
import ProductsPage from './products/page';
import SettingsPage from './settings/page';
import {
  Tooltip,
  TooltipProvider,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Invoice, Repair, Customer } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { statusStyles as invoiceStatusStyles } from './invoices/page';
import { statusStyles as repairStatusStyles } from './repairs/page';
import { useCollection, useMemoFirebase } from '@/firebase';
import { Loader } from '@/components/loader';
import { collection, getFirestore, query, orderBy, limit } from 'firebase/firestore';


function DashboardComponent() {
  const firestore = getFirestore();

  const invoicesQuery = useMemoFirebase(() => 
    query(collection(firestore, `invoices`), orderBy('invoiceDate', 'desc'), limit(5))
  , [firestore]);
  const { data: recentInvoices, isLoading: invoicesLoading } = useCollection<Invoice>(invoicesQuery);

  const allInvoicesQuery = useMemoFirebase(() => 
    collection(firestore, `invoices`)
  , [firestore]);
  const { data: allInvoices, isLoading: allInvoicesLoading } = useCollection<Invoice>(allInvoicesQuery);

  const repairsQuery = useMemoFirebase(() => 
    query(collection(firestore, `repairs`), orderBy('dateReceived', 'desc'), limit(5))
  , [firestore]);
  const { data: recentRepairs, isLoading: repairsLoading } = useCollection<Repair>(repairsQuery);

  const allRepairsQuery = useMemoFirebase(() => 
    collection(firestore, `repairs`)
  , [firestore]);
  const { data: allRepairs, isLoading: allRepairsLoading } = useCollection<Repair>(allRepairsQuery);

  const customersQuery = useMemoFirebase(() => 
    collection(firestore, `customers`)
  , [firestore]);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersQuery);

  const totalRevenue = allInvoices
    ?.filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0) || 0;

  const pendingRepairs = allRepairs?.filter(r => r.repairStatus === 'In Progress' || r.repairStatus === 'Pending').length || 0;

  const isLoading = invoicesLoading || allInvoicesLoading || repairsLoading || allRepairsLoading || customersLoading;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-center">
        <a href="" rel="nofollow"><img alt="banner" src="https://landings-cdn.adsterratech.com/referralBanners/gif/200x200_adsterra_reff.gif" /></a>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳{totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Based on paid invoices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Repairs</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{pendingRepairs}</div>
            <p className="text-xs text-muted-foreground">Pending or in progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Total customers in database</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visitors</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,250</div>
            <p className="text-xs text-muted-foreground">Total site visits (demo)</p>
          </CardContent>
        </Card>
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>Last 5 invoices created.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {recentInvoices && recentInvoices.length > 0 ? (
               <ul className="space-y-3">
                {recentInvoices.map(invoice => (
                  <li key={invoice.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{invoice.customerName} - {invoice.invoiceNumber}</p>
                      <p className="text-sm text-muted-foreground">{invoice.invoiceDate.split(',')[0]}</p>
                    </div>
                    <div className="text-right">
                       <p className="font-medium">৳{invoice.totalAmount.toFixed(2)}</p>
                       <Badge variant="outline" className={cn("border text-xs", invoiceStatusStyles[invoice.status])}>{invoice.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent invoices to show.
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Recent Repairs</CardTitle>
             <CardDescription>Last 5 repairs logged.</CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
             {recentRepairs && recentRepairs.length > 0 ? (
               <ul className="space-y-3">
                {recentRepairs.map(repair => (
                  <li key={repair.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{repair.customerName} - <span className="text-muted-foreground">{repair.deviceModel}</span></p>
                       <p className="text-sm text-muted-foreground">{new Date(repair.dateReceived).toLocaleDateString()}</p>
                    </div>
                     <div className="text-right">
                       <p className="font-medium">৳{repair.repairCost.toFixed(2)}</p>
                       <Badge variant="outline" className={cn("border text-xs", repairStatusStyles[repair.repairStatus])}>{repair.repairStatus}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No recent repairs to show.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


export default function Page() {

  const navItems = [
    { href: '#home', label: 'Home', icon: LayoutDashboard, color: 'bg-sky-500' },
    { href: '#invoices', label: 'Invoices', icon: FileText, color: 'bg-emerald-500' },
    { href: '#repairs', label: 'Repairs', icon: Wrench, color: 'bg-orange-500' },
    { href: '#customers', label: 'Customers', icon: Users, color: 'bg-indigo-500' },
    { href: '#products', label: 'Products', icon: Package, color: 'bg-purple-500' },
    { href: '#reports', label: 'Reports', icon: BarChart3, color: 'bg-red-500' },
    { href: '#settings', label: 'Settings', icon: Settings, color: 'bg-gray-500' },
  ];
  
  return (
    <div className="flex flex-col gap-12">
        <div className="flex items-center justify-center pt-4">
            <TooltipProvider>
            <div className="flex flex-wrap justify-center gap-4">
                {navItems.map((item) => (
                <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                        <a href={item.href} className={cn("h-28 w-28 flex flex-col gap-2 rounded-full text-white items-center justify-center ring-2 ring-transparent hover:ring-primary ring-offset-2 transition-all", item.color)}>
                            <item.icon className="h-10 w-10" />
                            <span className="text-sm">{item.label}</span>
                        </a>
                    </TooltipTrigger>
                    <TooltipContent>
                    <p>{item.label}</p>
                    </TooltipContent>
                </Tooltip>
                ))}
            </div>
            </TooltipProvider>
        </div>

        <section id="home" className="scroll-mt-20">
            <DashboardComponent />
        </section>
        <section id="invoices" className="scroll-mt-20">
            <InvoicesPage />
        </section>
        <section id="repairs" className="scroll-mt-20">
            <RepairsPage />
        </section>
        <section id="customers" className="scroll-mt-20">
            <CustomersPage />
        </section>
        <section id="products" className="scroll-mt-20">
            <ProductsPage />
        </section>
        <section id="reports" className="scroll-mt-20">
            <ReportsPage />
        </section>
        <section id="settings" className="scroll-mt-20">
            <SettingsPage />
        </section>
    </div>
  );
}

    