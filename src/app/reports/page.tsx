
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
import { useEffect, useState } from 'react';
import { Invoice, Repair, Customer } from '@/lib/types';
import { invoices as initialInvoices, repairs as initialRepairs, customers as initialCustomers } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DateRange } from 'react-day-picker';
import { addDays, format, startOfMonth, endOfMonth, isWithinInterval, parse } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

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
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [reportData, setReportData] = useState<ReportStats | null>(null);
  const [date, setDate] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  });

  useEffect(() => {
    const storedInvoices = localStorage.getItem('invoices');
    setInvoices(storedInvoices ? JSON.parse(storedInvoices) : initialInvoices);

    const storedRepairs = localStorage.getItem('repairs');
    setRepairs(storedRepairs ? JSON.parse(storedRepairs) : initialRepairs);

    const storedCustomers = localStorage.getItem('customers');
    setCustomers(storedCustomers ? JSON.parse(storedCustomers) : initialCustomers);
  }, []);

  const generateReport = (startDate: Date, endDate: Date) => {
    const filteredInvoices = invoices.filter(inv => {
      const invDate = parse(inv.date, 'M/d/yy, h:mm:ss a', new Date());
      return inv.status === 'Paid' && isWithinInterval(invDate, { start: startDate, end: endDate });
    });

    const filteredRepairs = repairs.filter(r => {
       const repairDate = new Date(r.createdAt);
       return isWithinInterval(repairDate, { start: startDate, end: endDate });
    });

    const customerFirstInvoiceDate: Record<string, Date> = {};
    [...invoices].sort((a,b) => parse(a.date, 'M/d/yy, h:mm:ss a', new Date()).getTime() - parse(b.date, 'M/d/yy, h:mm:ss a', new Date()).getTime()).forEach(invoice => {
        if (!customerFirstInvoiceDate[invoice.customerPhone]) {
            customerFirstInvoiceDate[invoice.customerPhone] = parse(invoice.date, 'M/d/yy, h:mm:ss a', new Date());
        }
    });

    const newCustomers = Object.values(customerFirstInvoiceDate).filter(d => isWithinInterval(d, { start: startDate, end: endDate })).length;

    const totalIncome = filteredInvoices.reduce((acc, item) => acc + item.amount, 0);
    const totalExpenses = filteredRepairs.reduce((acc, item) => acc + item.cost, 0);
    const netProfit = totalIncome - totalExpenses;
    const totalCustomers = customers.length;

    const chartData = [
        { month: 'Report', income: totalIncome, expenses: totalExpenses }
    ];

    setReportData({ totalIncome, totalExpenses, netProfit, newCustomers, totalCustomers, chartData });
  };
  
  const handleTabChange = (value: string) => {
    let fromDate, toDate;
    const today = new Date();
    switch(value) {
      case 'daily':
        fromDate = today;
        toDate = today;
        break;
      case 'monthly':
        fromDate = startOfMonth(today);
        toDate = endOfMonth(today);
        break;
      case 'custom':
        if(date?.from && date?.to) {
          fromDate = date.from;
          toDate = date.to;
        }
        break;
      default:
        return;
    }
    if(fromDate && toDate) {
      generateReport(fromDate, toDate);
    }
  }
  
  useEffect(() => {
    if(invoices.length > 0 || repairs.length > 0 || customers.length > 0) {
      const fromDate = date?.from || startOfMonth(new Date());
      const toDate = date?.to || endOfMonth(new Date());
      generateReport(fromDate, toDate);
    }
  }, [invoices, repairs, customers]);

  useEffect(() => {
    if (date?.from && date?.to) {
      generateReport(date.from, date.to);
    }
  }, [date]);


  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Reports" />
      
      <Tabs defaultValue="monthly" className="w-full" onValueChange={handleTabChange}>
        <div className="flex flex-wrap items-center gap-4">
          <TabsList>
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="custom">Custom Range</TabsTrigger>
          </TabsList>
           <TabsContent value="custom" className="mt-0">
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
          </TabsContent>
        </div>

        {reportData ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5 mt-4">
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

          <Card>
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
          <Card className="mt-4">
            <CardContent className="pt-6">
              <p className="text-muted-foreground text-center">Select a date range to generate a report.</p>
            </CardContent>
          </Card>
        )}
      </Tabs>
    </div>
  );
}
