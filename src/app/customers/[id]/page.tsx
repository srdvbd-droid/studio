
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Customer, Invoice } from '@/lib/types';
import { customers as initialCustomers, invoices as initialInvoices } from '@/lib/data';
import { statusStyles as invoiceStatusStyles } from '@/app/invoices/page';
import { cn } from '@/lib/utils';
import { Mail, Phone, ShoppingBag, DollarSign } from 'lucide-react';

export default function CustomerProfilePage() {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerInvoices, setCustomerInvoices] = useState<Invoice[]>([]);
  const params = useParams();
  const customerId = params.id;

  useEffect(() => {
    const allCustomers = JSON.parse(localStorage.getItem('customers') || JSON.stringify(initialCustomers)) as Customer[];
    const allInvoices = JSON.parse(localStorage.getItem('invoices') || JSON.stringify(initialInvoices)) as Invoice[];
    
    const foundCustomer = allCustomers.find((c) => c.id === customerId);
    
    if (foundCustomer) {
      setCustomer(foundCustomer);
      const invoicesForCustomer = allInvoices.filter(
        (invoice) => invoice.customerPhone === foundCustomer.phone
      );
      setCustomerInvoices(invoicesForCustomer);
    }
  }, [customerId]);

  if (!customer) {
    return (
        <div className="flex items-center justify-center h-full">
            <p>Customer not found.</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Customer Profile" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
            <Card>
                <CardHeader className="items-center">
                    <Avatar className="w-24 h-24 mb-4">
                        <AvatarImage src={customer.avatarUrl} alt={customer.name} data-ai-hint="person avatar" />
                        <AvatarFallback className="text-3xl">{customer.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <CardTitle className="text-2xl">{customer.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                   <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span>{customer.email}</span>
                        </div>
                         <div className="flex items-center gap-3">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{customer.phone}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                            <span>{customer.repairs} repairs</span>
                        </div>
                         <div className="flex items-center gap-3">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            <span>৳{customer.spent.toFixed(2)} total spent</span>
                        </div>
                   </div>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Invoice History</CardTitle>
                    <CardDescription>A list of all invoices for {customer.name}.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Invoice #</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {customerInvoices.length > 0 ? (
                                customerInvoices.map((invoice) => (
                                    <TableRow key={invoice.id}>
                                        <TableCell>{invoice.invoiceNumber}</TableCell>
                                        <TableCell>{invoice.date}</TableCell>
                                        <TableCell>
                                             <Badge variant="outline" className={cn("border", invoiceStatusStyles[invoice.status])}>
                                                {invoice.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">৳{invoice.amount.toFixed(2)}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center">No invoices found.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
