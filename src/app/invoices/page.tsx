
'use client';

import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Download, Search } from 'lucide-react';
import type { Invoice, InvoiceStatus, Customer, Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useState, useMemo, useRef } from 'react';
import { CreateInvoiceForm } from '@/components/create-invoice-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { InvoicePreview } from '@/components/invoice-preview';
import { Input } from '@/components/ui/input';
import { useUser, useAuth, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, getFirestore, addDoc, updateDoc, doc, runTransaction, getDocs, query as firestoreQuery } from 'firebase/firestore';
import { Loader } from '@/components/loader';
import { useToast } from '@/hooks/use-toast';

export const statusStyles: Record<InvoiceStatus, string> = {
  Paid: 'bg-green-100 text-green-800 border-green-200',
  Due: 'bg-orange-100 text-orange-800 border-orange-200',
  Overdue: 'bg-red-100 text-red-800 border-red-200',
};

export default function InvoicesPage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const { toast } = useToast();
  
  const invoicesCollectionRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/invoices`) : null, [user, firestore]);
  const { data: invoices, isLoading: invoicesLoading } = useCollection<Invoice>(invoicesCollectionRef);
  
  const customersCollectionRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/customers`) : null, [user, firestore]);
  const { data: customers } = useCollection<Customer>(customersCollectionRef);
  
  const productsCollectionRef = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/products`) : null, [user, firestore]);
  const { data: products } = useCollection<Product>(productsCollectionRef);


  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const invoicePreviewRef = useRef<{ handlePrint: () => void, handleShare: () => void }>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredInvoices = useMemo(() => {
    if (!invoices) return [];
    if (!searchTerm) return invoices;
    const lowercasedTerm = searchTerm.toLowerCase();
    return invoices.filter(invoice => 
        invoice.customerName.toLowerCase().includes(lowercasedTerm) ||
        invoice.customerPhone.includes(lowercasedTerm) ||
        invoice.invoiceNumber.toLowerCase().includes(lowercasedTerm) ||
        invoice.invoiceDate.includes(lowercasedTerm)
    );
  }, [invoices, searchTerm]);

  const handleAddInvoice = async (newInvoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    if (!user || !invoicesCollectionRef) return null;
    
    const invoiceNumber = `INV${((invoices?.length || 0) + 1).toString().padStart(3, '0')}`;
    const newInvoice: Omit<Invoice, 'id'> = {
      ...newInvoiceData,
      invoiceNumber,
    };
    
    const newInvoiceRef = await addDocumentNonBlocking(invoicesCollectionRef, newInvoice);
    
    try {
      await runTransaction(firestore, async (transaction) => {
        if (!user) throw new Error("User not authenticated for transaction.");
        
        // Fetch customers and products once
        const customerQuery = firestoreQuery(collection(firestore, `users/${user.uid}/customers`));
        const productQuery = firestoreQuery(collection(firestore, `users/${user.uid}/products`));
        const customerDocs = await getDocs(customerQuery);
        const productDocs = await getDocs(productQuery);

        const allCustomers = customerDocs.docs.map(d => ({ ...d.data() as Customer, id: d.id }));
        const allProducts = productDocs.docs.map(d => ({ ...d.data() as Product, id: d.id }));
        
        // Handle Customer Update/Creation
        const existingCustomer = allCustomers.find(c => c.phoneNumber === newInvoice.customerPhone);
            
        if (existingCustomer) {
            const customerRef = doc(firestore, `users/${user.uid}/customers`, existingCustomer.id);
            transaction.update(customerRef, {
                totalRepairs: (existingCustomer.totalRepairs || 0) + 1,
                totalSpent: (existingCustomer.totalSpent || 0) + newInvoice.totalAmount
            });
        } else {
            const newCustomerRef = doc(collection(firestore, `users/${user.uid}/customers`));
            transaction.set(newCustomerRef, {
                firstName: newInvoice.customerName.split(' ')[0],
                lastName: newInvoice.customerName.split(' ').slice(1).join(' ') || ' ',
                phoneNumber: newInvoice.customerPhone,
                address: newInvoice.customerAddress,
                totalRepairs: 1,
                totalSpent: newInvoice.totalAmount,
                avatarUrl: `https://picsum.photos/seed/${allCustomers.length + 1}/100/100`,
            });
        }

        // Handle Product Stock Update/Creation
        newInvoice.items.forEach((item) => {
            const existingProduct = allProducts.find(p => p.name.toLowerCase() === item.description.toLowerCase());

            if (existingProduct) {
                const productRef = doc(firestore, `users/${user.uid}/products`, existingProduct.id);
                transaction.update(productRef, {
                    stock: existingProduct.stock - item.quantity
                });
            } else {
                const newProductRef = doc(collection(firestore, `users/${user.uid}/products`));
                transaction.set(newProductRef, {
                    name: item.description,
                    stock: -item.quantity,
                    purchasePrice: 0, // Assuming 0 as it's not in the form
                    salePrice: item.price,
                });
            }
        });
      });
    } catch (error) {
        console.error("Transaction failed: ", error);
        toast({
            variant: 'destructive',
            title: 'Transaction Failed',
            description: 'Could not update customer and product information.'
        });
        // Optionally, delete the created invoice if the transaction fails
        if (newInvoiceRef) {
            deleteDocumentNonBlocking(doc(invoicesCollectionRef, newInvoiceRef.id));
        }
        return null;
    }
    
    return { ...newInvoice, id: newInvoiceRef.id };
  };
  
  const handleUpdateInvoice = (updatedInvoiceData: Invoice) => {
    if (!user || !editingInvoice) return;
    const invoiceDocRef = doc(firestore, `users/${user.uid}/invoices`, editingInvoice.id);
    setDocumentNonBlocking(invoiceDocRef, updatedInvoiceData, { merge: true });
    toast({
        title: 'Invoice Updated',
        description: 'The invoice has been updated successfully.'
    });
    setEditingInvoice(null);
    setIsEditDialogOpen(false);
  };

  const deleteInvoice = (id: string) => {
    if (!user) return;
    const invoiceDocRef = doc(firestore, `users/${user.uid}/invoices`, id);
    deleteDocumentNonBlocking(invoiceDocRef);
    toast({
      title: 'Invoice Deleted',
      description: 'The invoice has been successfully deleted.',
    });
  };
  
  const handleOpenEditDialog = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsEditDialogOpen(true);
  };
  
  const handleDownloadPdf = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setTimeout(() => {
        invoicePreviewRef.current?.handlePrint();
    }, 100);
  };
  
  const handlePreview = (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'totalAmount'> & {totalAmount: number}) => {
    const tempInvoice: Invoice = {
      id: 'temp-id',
      invoiceNumber: 'PREVIEW',
      customerId: 'temp-customer',
      ...invoiceData,
    };
    setSelectedInvoice(tempInvoice);
  };

  const handleActionAndSave = async (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>, action: 'print' | 'share') => {
      const savedInvoice = await handleAddInvoice(invoiceData);
      
      if (savedInvoice) {
        setSelectedInvoice(savedInvoice);
        setIsCreateDialogOpen(false); // Close the creation dialog
        
        setTimeout(() => {
            if (action === 'print' && invoicePreviewRef.current) {
                invoicePreviewRef.current.handlePrint();
            } else if (action === 'share' && invoicePreviewRef.current) {
                invoicePreviewRef.current.handleShare();
            }
        }, 500); 
      }
  };

  const downloadCSV = () => {
    if (!filteredInvoices) return;
    const headers = ['Invoice #', 'Customer', 'Mobile Number', 'Status', 'Date', 'Delivery Date', 'Amount'];
    const csvRows = [
      headers.join(','),
      ...filteredInvoices.map(i => [i.invoiceNumber, i.customerName, i.customerPhone, i.status, `"${i.invoiceDate}"`, i.deliveryDate, i.totalAmount.toFixed(2)].join(','))
    ];
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'invoices.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const isLoading = invoicesLoading;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Invoices">
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Invoice</DialogTitle>
            </DialogHeader>
            <CreateInvoiceForm
              onSuccess={(data) => {
                handleAddInvoice(data);
                setIsCreateDialogOpen(false);
              }}
              onClose={() => setIsCreateDialogOpen(false)}
              products={products || []}
              onPreview={handlePreview}
              onActionAndSave={handleActionAndSave}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle>Invoice Management</CardTitle>
                <CardDescription>View, create, and manage all your invoices.</CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search by name, phone, date..." 
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && invoices && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Mobile Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Delivery Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{invoice.customerName}</TableCell>
                    <TableCell>{invoice.customerPhone}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("border", statusStyles[invoice.status])}>
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{invoice.invoiceDate.split(',')[0]}</TableCell>
                    <TableCell>{invoice.deliveryDate}</TableCell>
                    <TableCell className="text-right">৳{invoice.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setSelectedInvoice(invoice)}>
                            View Invoice
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleOpenEditDialog(invoice)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownloadPdf(invoice)}>
                            Download Invoice
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => deleteInvoice(invoice.id)}
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
           {!isLoading && !invoices?.length && (
            <div className="text-center text-muted-foreground py-12">No invoices found.</div>
          )}
        </CardContent>
         {filteredInvoices.length > 0 && <CardFooter className="justify-end">
          <Button onClick={downloadCSV}>
            <Download className="mr-2 h-4 w-4" />
            Download as CSV
          </Button>
        </CardFooter>}
      </Card>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Invoice</DialogTitle>
          </DialogHeader>
          {editingInvoice && (
            <CreateInvoiceForm
              onSuccess={(data) => handleUpdateInvoice({ ...editingInvoice, ...data, totalAmount: data.items.reduce((acc, i) => acc + i.price * i.quantity, 0)})}
              onClose={() => setIsEditDialogOpen(false)}
              initialData={editingInvoice}
              products={products || []}
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedInvoice} onOpenChange={(open) => { if (!open) setSelectedInvoice(null)}}>
        <DialogContent className="sm:max-w-3xl">
          {selectedInvoice && (
            <InvoicePreview
              ref={invoicePreviewRef}
              invoice={selectedInvoice}
              onClose={() => setSelectedInvoice(null)}
              showActions={selectedInvoice.id !== 'temp-id'}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

    