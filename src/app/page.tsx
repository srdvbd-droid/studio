
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DollarSign, Users, Wrench, LayoutDashboard, FileText, BarChart3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InvoicesPage from './invoices/page';
import RepairsPage from './repairs/page';
import CustomersPage from './customers/page';
import ReportsPage from './reports/page';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function DashboardComponent() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳45,231.89</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Repairs</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12</div>
            <p className="text-xs text-muted-foreground">+180.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+23</div>
            <p className="text-xs text-muted-foreground">+19% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-sm text-muted-foreground">
              No recent activity to show.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


export default function Page() {
  const navItems = [
    { value: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { value: 'invoices', label: 'Invoices', icon: FileText },
    { value: 'repairs', label: 'Repairs', icon: Wrench },
    { value: 'customers', label: 'Customers', icon: Users },
    { value: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <Tabs defaultValue="dashboard" className="flex flex-col gap-6">
      <div className="flex items-center justify-center">
        <TooltipProvider>
          <TabsList className="h-auto p-2 gap-2">
            {navItems.map((item) => (
              <Tooltip key={item.value}>
                <TooltipTrigger asChild>
                  <TabsTrigger value={item.value} className="h-16 w-16 flex-col gap-1">
                    <item.icon className="h-6 w-6" />
                    <span className="text-xs">{item.label}</span>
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
      <TabsContent value="dashboard">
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
      <TabsContent value="reports">
        <ReportsPage />
      </TabsContent>
    </Tabs>
  );
}
