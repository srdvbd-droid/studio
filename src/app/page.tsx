
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { DollarSign, Users, Wrench, LayoutDashboard, FileText, BarChart3, Settings, Package } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InvoicesPage from './invoices/page';
import RepairsPage from './repairs/page';
import CustomersPage from './customers/page';
import ReportsPage from './reports/page';
import ProductsPage from './products/page';
import SettingsPage from './settings/page';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffect, useState } from 'react';
import type { Invoice, Repair, Customer } from '@/lib/types';
import { invoices as initialInvoices, repairs as initialRepairs, customers as initialCustomers } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { statusStyles as invoiceStatusStyles } from './invoices/page';
import { statusStyles as repairStatusStyles } from './repairs/page';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader } from '@/components/loader';


function DashboardComponent() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    const storedInvoices = localStorage.getItem('invoices');
    setInvoices(storedInvoices ? JSON.parse(storedInvoices) : initialInvoices);
    
    const storedRepairs = localStorage.getItem('repairs');
    setRepairs(storedRepairs ? JSON.parse(storedRepairs) : initialRepairs);

    const storedCustomers = localStorage.getItem('customers');
    setCustomers(storedCustomers ? JSON.parse(storedCustomers) : initialCustomers);
  }, []);

  const totalRevenue = invoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const pendingRepairs = repairs.filter(r => r.status === 'In Progress' || r.status === 'Pending').length;

  const recentInvoices = [...invoices].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  const recentRepairs = [...repairs].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);


  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
            <div className="text-2xl font-bold">{customers.length}</div>
            <p className="text-xs text-muted-foreground">Total customers in database</p>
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
            {recentInvoices.length > 0 ? (
               <ul className="space-y-3">
                {recentInvoices.map(invoice => (
                  <li key={invoice.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{invoice.customerName} - {invoice.invoiceNumber}</p>
                      <p className="text-sm text-muted-foreground">{invoice.date}</p>
                    </div>
                    <div className="text-right">
                       <p className="font-medium">৳{invoice.amount.toFixed(2)}</p>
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
             {recentRepairs.length > 0 ? (
               <ul className="space-y-3">
                {recentRepairs.map(repair => (
                  <li key={repair.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{repair.customerName} - <span className="text-muted-foreground">{repair.device}</span></p>
                       <p className="text-sm text-muted-foreground">{repair.createdAt}</p>
                    </div>
                     <div className="text-right">
                       <p className="font-medium">৳{repair.cost.toFixed(2)}</p>
                       <Badge variant="outline" className={cn("border text-xs", repairStatusStyles[repair.status])}>{repair.status}</Badge>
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
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const navItems = [
    { value: 'home', label: 'Home', icon: LayoutDashboard, color: 'bg-sky-500' },
    { value: 'invoices', label: 'Invoices', icon: FileText, color: 'bg-emerald-500' },
    { value: 'repairs', label: 'Repairs', icon: Wrench, color: 'bg-orange-500' },
    { value: 'customers', label: 'Customers', icon: Users, color: 'bg-blue-500' },
    { value: 'products', label: 'Products', icon: Package, color: 'bg-purple-500' },
    { value: 'reports', label: 'Reports', icon: BarChart3, color: 'bg-red-500' },
    { value: 'settings', label: 'Settings', icon: Settings, color: 'bg-gray-500' },
  ];
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <Loader />;
  }

  return (
    <Tabs defaultValue="home" className="flex flex-col gap-6">
      <div className="flex items-center justify-center">
        <TooltipProvider>
          <TabsList className="h-auto p-2 gap-2 flex-wrap bg-transparent border-none rounded-full">
            {navItems.map((item) => (
              <Tooltip key={item.value}>
                <TooltipTrigger asChild>
                  <TabsTrigger value={item.value} className={cn("h-28 w-28 flex-col gap-2 rounded-full text-white data-[state=active]:ring-2 data-[state=active]:ring-primary data-[state=active]:ring-offset-2", item.color)}>
                    <item.icon className="h-10 w-10" />
                    <span className="text-sm">{item.label}</span>
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{item.label}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TabsList>
        </TooltipProvider>
      </div>
      <TabsContent value="home">
        <DashboardComponent />
      </TabsContent>
      <TabsContent value="invoices">
        <InvoicesPage />
      </TabsContent>
      <TabsContent value="repairs">
        <RepairsPage />
      </TabsContent>
      <TabsContent value="customers">
        <CustomersPage />
      </TabsContent>
       <TabsContent value="products">
        <ProductsPage />
      </TabsContent>
      <TabsContent value="reports">
        <ReportsPage />
      </TabsContent>
      <TabsContent value="settings">
        <SettingsPage />
      </TabsContent>
    </Tabs>
  );
}
