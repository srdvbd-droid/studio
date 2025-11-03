
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DollarSign, Users, Wrench } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InvoicesPage from './invoices/page';
import RepairsPage from './repairs/page';
import CustomersPage from './customers/page';
import ReportsPage from './reports/page';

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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="flex flex-col gap-2">
              <Link href="/invoices" passHref>
                <Button variant="outline" className="w-full justify-between">
                  <span>View Invoices</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/repairs" passHref>
                <Button variant="outline" className="w-full justify-between">
                  <span>Manage Repairs</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/customers" passHref>
                <Button variant="outline" className="w-full justify-between">
                  <span>Customer Database</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/reports" passHref>
                <Button variant="outline" className="w-full justify-between">
                  <span>Generate Reports</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


export default function Page() {
  return (
    <Tabs defaultValue="dashboard" className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
         <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="repairs">Repairs</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>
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
