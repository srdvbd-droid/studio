
'use client';

import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { Customer, Invoice } from '@/lib/types';
import { statusStyles as invoiceStatusStyles } from '@/app/invoices/page';
import { cn } from '@/lib/utils';
import { Mail, Phone, ShoppingBag, DollarSign } from 'lucide-react';
import { useUser, useAuth, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, getFirestore, collection, query, where } from 'firebase/firestore';
import { Loader } from '@/components/loader';

export default function CustomerProfilePage() {
  const params = useParams();
  const customerId = params.id as string;
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);

  const customerDocRef = useMemoFirebase(() => 
    user ? doc(firestore, `users/${user.uid}/customers`, customerId) : null
  , [user, firestore, customerId]);
  const { data: customer, isLoading: customerLoading } = useDoc<Customer>(customerDocRef);

  const customerInvoicesQuery = useMemoFirebase(() =>
    user && customerId ? query(collection(firestore, `users/${user.uid}/invoices`), where("customerId", "==", customerId)) : null
  , [user, firestore, customerId]);
  const { data: customerInvoices, isLoading: invoicesLoading } = useCollection<Invoice>(customerInvoicesQuery);

  if (customerLoading) {
    return <Loader />;
  }

  if (!customer) {
    return (
        <div className="flex items-center justify-center h-full">
            <p>Customer not found.</p>
        </div>
    );
  }

  const customerName = `${customer.firstName} ${customer.lastName}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Customer Profile" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
            <Card>
                <CardHeader className="items-center">
                    <Avatar className="w-24 h-24 mb-4">
                        <AvatarImage src={customer.avatarUrl} alt={customerName} data-ai-hint="person avatar" />
                        <AvatarFallback className="text-3xl">{customer.firstName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <CardTitle className="text-2xl">{customerName}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                   <div className="flex flex-col gap-3">
                        {customer.email && (
                          <div className="flex items-center gap-3">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span>{customer.email}</span>
                          </div>
                        )}
                         <div className="flex items-center gap-3">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{customer.phoneNumber}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                            <span>{customer.totalRepairs} repairs</span>
                        </div>
                         <div className="flex items-center gap-3">
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                            <span>৳{customer.totalSpent.toFixed(2)} total spent</span>
                        </div>
                   </div>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Invoice History</CardTitle>
                    <CardDescription>A list of all invoices for {customerName}.</CardDescription>
                </CardHeader>
                <CardContent>
                    {invoicesLoading ? <Loader /> : (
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
                              {customerInvoices && customerInvoices.length > 0 ? (
                                  customerInvoices.map((invoice) => (
                                      <TableRow key={invoice.id}>
                                          <TableCell>{invoice.invoiceNumber}</TableCell>
                                          <TableCell>{invoice.invoiceDate.split(',')[0]}</TableCell>
                                          <TableCell>
                                               <Badge variant="outline" className={cn("border", invoiceStatusStyles[invoice.status])}>
                                                  {invoice.status}
                                              </Badge>
                                          </TableCell>
                                          <TableCell className="text-right">৳{invoice.totalAmount.toFixed(2)}</TableCell>
                                      </TableRow>
                                  ))
                              ) : (
                                  <TableRow>
                                      <TableCell colSpan={4} className="text-center">No invoices found.</TableCell>
                                  </TableRow>
                              )}
                          </TableBody>
                      </Table>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
