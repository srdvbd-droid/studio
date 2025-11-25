
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { DollarSign, Users, Wrench, LayoutDashboard, FileText, BarChart3, Settings, Package, Eye, UserCog, MessageCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InvoicesPage from './invoices/page';
import RepairsPage from './repairs/page';
import CustomersPage from './customers/page';
import ReportsPage from './reports/page';
import ProductsPage from './products/page';
import SettingsPage from './settings/page';
import UsersPage from './admin/users/page';
import ChatPage from './chat/page';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Invoice, Repair, Customer, UserProfile } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { statusStyles as invoiceStatusStyles } from './invoices/page';
import { statusStyles as repairStatusStyles } from './repairs/page';
import { useUser, useAuth, useCollection, useMemoFirebase, useDoc } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader } from '@/components/loader';
import { collection, getFirestore, query, orderBy, limit, doc } from 'firebase/firestore';
import { useEffect } from 'react';


function DashboardComponent() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userProfile } = useDoc<UserProfile>(userDocRef);
  const isAdmin = userProfile?.role === 'admin';
  
  const invoicesQuery = useMemoFirebase(() => 
    query(collection(firestore, `invoices`), orderBy('invoiceDate', 'desc'), limit(5))
  , [firestore]);
  const { data: recentInvoices, isLoading: invoicesLoading } = useCollection<Invoice>(invoicesQuery);

  const allInvoicesQuery = useMemoFirebase(() => 
    collection(firestore, `invoices`)
  , [firestore]);
  const { data: allInvoices, isLoading: allInvoicesLoading } = useCollection<Invoice>(allInvoicesQuery);

  const repairsQuery = useMemoFirebase(() => 
    user && !isAdmin ? query(collection(firestore, `users/${user.uid}/repairs`), orderBy('dateReceived', 'desc'), limit(5)) : null
  , [user, firestore, isAdmin]);
  const { data: recentRepairs, isLoading: repairsLoading } = useCollection<Repair>(repairsQuery);

  const allRepairsQuery = useMemoFirebase(() => 
    user && !isAdmin ? collection(firestore, `users/${user.uid}/repairs`) : null
  , [user, firestore, isAdmin]);
  const { data: allRepairs, isLoading: allRepairsLoading } = useCollection<Repair>(allRepairsQuery);

  const customersQuery = useMemoFirebase(() => 
    user && !isAdmin ? collection(firestore, `users/${user.uid}/customers`) : null
  , [user, firestore, isAdmin]);
  const { data: customers, isLoading: customersLoading } = useCollection<Customer>(customersQuery);

  const allUsersCollectionRef = useMemoFirebase(() => 
    user ? collection(firestore, `users`) : null
  , [user, firestore]);
  const { data: allUsers, isLoading: usersLoading } = useCollection<UserProfile>(allUsersCollectionRef);
  

  const totalRevenue = allInvoices
    ?.filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.totalAmount, 0) || 0;

  const pendingRepairs = allRepairs?.filter(r => r.repairStatus === 'In Progress' || r.repairStatus === 'Pending').length || 0;

  const isLoading = invoicesLoading || allInvoicesLoading || repairsLoading || allRepairsLoading || customersLoading || usersLoading;

  if (isLoading && !userProfile) {
    return <Loader />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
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
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allUsers?.length || 0}</div>
            <p className="text-xs text-muted-foreground">All registered users</p>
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
        {!isAdmin && <Card className="flex flex-col">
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
        </Card>}
      </div>
    </div>
  );
}


export default function Page() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const navItems = [
    { value: 'home', label: 'Home', icon: LayoutDashboard, color: 'bg-sky-500' },
    { value: 'invoices', label: 'Invoices', icon: FileText, color: 'bg-emerald-500' },
    { value: 'chat', label: 'Chat', icon: MessageCircle, color: 'bg-blue-500' },
    { value: 'repairs', label: 'Repairs', icon: Wrench, color: 'bg-orange-500' },
    { value: 'customers', label: 'Customers', icon: Users, color: 'bg-indigo-500' },
    { value: 'products', label: 'Products', icon: Package, color: 'bg-purple-500' },
    { value: 'reports', label: 'Reports', icon: BarChart3, color: 'bg-red-500' },
    { value: 'users', label: 'Users', icon: UserCog, color: 'bg-slate-500', adminOnly: true },
    { value: 'settings', label: 'Settings', icon: Settings, color: 'bg-gray-500' },
  ];
  
  if (isUserLoading || (user && !userProfile)) {
    return <Loader />;
  }
  
  if (!user) {
    return null;
  }

  const isAdmin = userProfile?.role === 'admin';
  const filteredNavItems = navItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <Tabs defaultValue="home" className="flex flex-col gap-6">
      <div className="flex items-center justify-center">
        <TooltipProvider>
          <TabsList className="h-auto p-2 gap-2 flex-wrap bg-transparent border-none rounded-full">
            {filteredNavItems.map((item) => (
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
      <TabsContent value="chat">
        <ChatPage />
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
      {isAdmin && <TabsContent value="users">
        <UsersPage />
      </TabsContent>}
      <TabsContent value="settings">
        <SettingsPage />
      </TabsContent>
    </Tabs>
  );
}
