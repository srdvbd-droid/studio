
'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { MonthlySummaryChart } from '@/components/charts/monthly-summary-chart';
import { DollarSign, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import { Invoice, Repair, Customer } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DateRange } from 'react-day-picker';
import { format, startOfMonth, endOfMonth, isWithinInterval, parse, parseISO, startOfDay, endOfDay } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useCollection, useMemoFirebase } from '@/firebase';
import { collection, getFirestore } from 'firebase/firestore';

type ReportData = {
  month: string;
  income: number;
  expenses: number;
};

type ReportStats = {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  newCustomers: number;
  totalCustomers: number;
  chartData: ReportData[];
};

export default function ReportsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  
  const invoicesCollectionRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/invoices`) : null, [user, firestore]);
  const { data: invoices } = useCollection<Invoice>(invoicesCollectionRef);

  const repairsCollectionRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/repairs`) : null, [user, firestore]);
  const { data: repairs } = useCollection<Repair>(repairsCollectionRef);

  const customersCollectionRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/customers`) : null, [user, firestore]);
  const { data: customers } = useCollection<Customer>(customersCollectionRef);

  const [reportData, setReportData] = useState<ReportStats | null>(null);
  const [activeTab, setActiveTab] = useState('monthly');
  const [date, setDate] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  const generateReport = (startDate: Date, endDate: Date) => {
    if (!invoices || !repairs || !customers) {
        setReportData(null);
        return;
    }

    const filteredInvoices = invoices.filter(inv => {
      const invDate = parse(inv.invoiceDate, 'M/d/yy, h:mm:ss a', new Date());
      return inv.status === 'Paid' && isWithinInterval(invDate, { start: startDate, end: endDate });
    });

    const filteredRepairs = repairs.filter(r => {
       const repairDate = parseISO(r.dateReceived);
       return isWithinInterval(repairDate, { start: startDate, end: endDate });
    });
    
    // Create a map to track the first invoice date for each customer phone number
    const customerFirstInvoiceDate = new Map<string, Date>();
    const sortedInvoices = [...invoices].sort((a,b) => parse(a.invoiceDate, 'M/d/yy, h:mm:ss a', new Date()).getTime() - parse(b.invoiceDate, 'M/d/yy, h:mm:ss a', new Date()).getTime());
    
    for (const invoice of sortedInvoices) {
      if (!customerFirstInvoiceDate.has(invoice.customerPhone)) {
        customerFirstInvoiceDate.set(invoice.customerPhone, parse(invoice.invoiceDate, 'M/d/yy, h:mm:ss a', new Date()));
      }
    }
    
    let newCustomersCount = 0;
    for (const firstDate of customerFirstInvoiceDate.values()) {
        if (isWithinInterval(firstDate, { start: startDate, end: endDate })) {
            newCustomersCount++;
        }
    }

    const totalIncome = filteredInvoices.reduce((acc, item) => acc + item.totalAmount, 0);
    const totalExpenses = filteredRepairs.reduce((acc, item) => acc + item.repairCost, 0);
    const netProfit = totalIncome - totalExpenses;
    const totalCustomers = customers.length;

    const chartData = [
        { month: 'Report', income: totalIncome, expenses: totalExpenses }
    ];

    setReportData({ totalIncome, totalExpenses, netProfit, newCustomers: newCustomersCount, totalCustomers, chartData });
  };
  
  useEffect(() => {
    let fromDate, toDate;
    const today = new Date();
    switch(activeTab) {
      case 'daily':
        fromDate = startOfDay(today);
        toDate = endOfDay(today);
        break;
      case 'monthly':
        fromDate = startOfMonth(today);
        toDate = endOfMonth(today);
        break;
      case 'custom':
        if(date?.from && date?.to) {
          fromDate = startOfDay(date.from);
          toDate = endOfDay(date.to);
        }
        break;
      default:
        return;
    }
    if(fromDate && toDate) {
      setDate({ from: fromDate, to: toDate });
      generateReport(fromDate, toDate);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, invoices, repairs, customers]);

  useEffect(() => {
    if (activeTab === 'custom' && date?.from && date?.to) {
      generateReport(startOfDay(date.from), endOfDay(date.to));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, activeTab]);


  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Reports" />
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex flex-wrap items-center gap-4">
          <TabsList>
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="custom">Custom Range</TabsTrigger>
          </TabsList>
           {activeTab === 'custom' && (
             <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-[300px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, "LLL dd, y")} -{" "}
                        {format(date.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(date.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={setDate}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          )}
        </div>

        <div className='mt-4'>
        {reportData ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳{reportData.totalIncome.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">From paid invoices</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">৳{reportData.totalExpenses.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">From repair costs</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">৳{(reportData.netProfit).toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Income - Expenses</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New Customers</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+{reportData.newCustomers}</div>
                <p className="text-xs text-muted-foreground">In selected period</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportData.totalCustomers}</div>
                <p className="text-xs text-muted-foreground">All customers</p>
              </CardContent>
            </Card>
          </div>

          <Card className='mt-4'>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
              <CardDescription>
                An overview of your income vs. expenses for the selected period.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MonthlySummaryChart data={reportData.chartData} />
            </CardContent>
          </Card>
        </>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground text-center">Loading report data...</p>
            </CardContent>
          </Card>
        )}
        </div>
      </Tabs>
    </div>
  );
}
