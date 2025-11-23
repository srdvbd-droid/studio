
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
import { invoices as initialInvoices, customers as initialCustomers, products as initialProducts } from '@/lib/data';
import type { Invoice, InvoiceStatus, Customer, Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useState, useEffect, useMemo, useRef } from 'react';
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

export const statusStyles: Record<InvoiceStatus, string> = {
  Paid: 'bg-green-100 text-green-800 border-green-200',
  Due: 'bg-orange-100 text-orange-800 border-orange-200',
  Overdue: 'bg-red-100 text-red-800 border-red-200',
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const invoicePreviewRef = useRef<{ handlePrint: () => void, handleShare: () => void }>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const storedInvoices = localStorage.getItem('invoices');
    if (storedInvoices) {
      setInvoices(JSON.parse(storedInvoices));
    } else {
      setInvoices(initialInvoices);
    }

    const storedCustomers = localStorage.getItem('customers');
    if (storedCustomers) {
      setCustomers(JSON.parse(storedCustomers));
    } else {
      setCustomers(initialCustomers);
    }

    const storedProducts = localStorage.getItem('products');
    if (storedProducts) {
      setProducts(JSON.parse(storedProducts));
    } else {
      setProducts(initialProducts);
    }
  }, []);

  const filteredInvoices = useMemo(() => {
    if (!searchTerm) return invoices;
    const lowercasedTerm = searchTerm.toLowerCase();
    return invoices.filter(invoice => 
        invoice.customerName.toLowerCase().includes(lowercasedTerm) ||
        invoice.customerPhone.includes(lowercasedTerm) ||
        invoice.invoiceNumber.toLowerCase().includes(lowercasedTerm) ||
        invoice.date.includes(lowercasedTerm)
    );
  }, [invoices, searchTerm]);

  useEffect(() => {
    if (invoices.length > 0 || localStorage.getItem('invoices')) {
      localStorage.setItem('invoices', JSON.stringify(invoices));
    }
  }, [invoices]);

  useEffect(() => {
    if (customers.length > 0 || localStorage.getItem('customers')) {
      localStorage.setItem('customers', JSON.stringify(customers));
    }
  }, [customers]);

  useEffect(() => {
    if (products.length > 0 || localStorage.getItem('products')) {
      localStorage.setItem('products', JSON.stringify(products));
    }
  }, [products]);

  const handleAddInvoice = (newInvoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const newInvoice: Invoice = {
      id: `INV${(invoices.length + 1).toString().padStart(3, '0')}`,
      invoiceNumber: `INV${(invoices.length + 1).toString().padStart(3, '0')}`,
      ...newInvoiceData,
    };
    const updatedInvoices = [newInvoice, ...invoices];
    setInvoices(updatedInvoices);

    // Create or update customer profile
    const existingCustomer = customers.find(c => c.phone === newInvoice.customerPhone);

    if (existingCustomer) {
      const updatedCustomers = customers.map(c =>
        c.id === existingCustomer.id
          ? { ...c, repairs: c.repairs + 1, spent: c.spent + newInvoice.amount }
          : c
      );
      setCustomers(updatedCustomers);
    } else {
      const newCustomer: Customer = {
        id: `C${(customers.length + 1).toString().padStart(3, '0')}`,
        name: newInvoice.customerName,
        email: '',
        phone: newInvoice.customerPhone,
        repairs: 1,
        spent: newInvoice.amount,
        avatarUrl: `https://picsum.photos/seed/${customers.length + 1}/100/100`,
      };
      const updatedCustomers = [...customers, newCustomer];
      setCustomers(updatedCustomers);
    }
    
    // Update product stock and add new products if needed
    let tempProducts = [...products];
    let newProductsAdded = false;
    newInvoice.items.forEach(item => {
        const existingProduct = tempProducts.find(p => p.name.toLowerCase() === item.description.toLowerCase());
        if (existingProduct) {
            tempProducts = tempProducts.map(p => 
                p.id === existingProduct.id
                ? { ...p, stock: p.stock - item.quantity }
                : p
            );
        } else {
            const newProduct: Product = {
                id: `PROD${(tempProducts.length + 1).toString().padStart(3, '0')}`,
                name: item.description,
                stock: -item.quantity, // Starting with a negative stock as we just 'sold' it.
                purchasePrice: 0, // Should be updated later
                salePrice: item.price,
            };
            tempProducts.push(newProduct);
            newProductsAdded = true;
        }
    });
    setProducts(tempProducts);
    if(newProductsAdded){
        // This is a bit of a hack to force a re-render in the create invoice form
        const storedProducts = localStorage.getItem('products');
        if(storedProducts){
            const parsed = JSON.parse(storedProducts);
            if(Array.isArray(parsed)){
                setProducts([...parsed, ...tempProducts.filter(p => !parsed.find((pp: Product) => pp.id === p.id))]);
            }
        }
    }
    
    return newInvoice;
  };
  
  const handleUpdateInvoice = (updatedInvoiceData: Invoice) => {
    const updatedInvoices = invoices.map(inv => inv.id === updatedInvoiceData.id ? updatedInvoiceData : inv);
    setInvoices(updatedInvoices);
    setEditingInvoice(null);
    setIsEditDialogOpen(false);
  };

  const deleteInvoice = (id: string) => {
    const updatedInvoices = invoices.filter((invoice) => invoice.id !== id);
    setInvoices(updatedInvoices);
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
  
  const handlePreview = (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const tempInvoice: Invoice = {
      id: 'temp-id',
      invoiceNumber: 'PREVIEW',
      ...invoiceData
    };
    setSelectedInvoice(tempInvoice);
  };

  const handleActionAndSave = (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber'>, action: 'print' | 'share') => {
      const existingInvoice = invoices.find(inv => inv.customerPhone === invoiceData.customerPhone && inv.date === invoiceData.date);
      let targetInvoice: Invoice;
      if(existingInvoice) {
        targetInvoice = existingInvoice;
      } else {
        targetInvoice = handleAddInvoice(invoiceData);
      }
      setSelectedInvoice(targetInvoice);
      setIsCreateDialogOpen(false); // Close the creation dialog
      
      // We need a timeout to allow the InvoicePreview component to render with the new invoice data
      // before we try to call the print or share function.
      setTimeout(() => {
          if (action === 'print' && invoicePreviewRef.current) {
              invoicePreviewRef.current.handlePrint();
          } else if (action === 'share' && invoicePreviewRef.current) {
              invoicePreviewRef.current.handleShare();
          }
      }, 500); // Increased timeout to ensure component is rendered
  };

  const downloadCSV = () => {
    const headers = ['Invoice #', 'Customer', 'Mobile Number', 'Status', 'Date', 'Delivery Date', 'Amount'];
    const csvRows = [
      headers.join(','),
      ...filteredInvoices.map(i => [i.invoiceNumber, i.customerName, i.customerPhone, i.status, `"${i.date}"`, i.deliveryDate, i.amount.toFixed(2)].join(','))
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
              products={products}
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
                  <TableCell>{invoice.date}</TableCell>
                  <TableCell>{invoice.deliveryDate}</TableCell>
                  <TableCell className="text-right">৳{invoice.amount.toFixed(2)}</TableCell>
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
        </CardContent>
         <CardFooter className="justify-end">
          <Button onClick={downloadCSV}>
            <Download className="mr-2 h-4 w-4" />
            Download as CSV
          </Button>
        </CardFooter>
      </Card>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Invoice</DialogTitle>
          </DialogHeader>
          {editingInvoice && (
            <CreateInvoiceForm
              onSuccess={(data) => handleUpdateInvoice({ ...editingInvoice, ...data, amount: data.items.reduce((acc, i) => acc + i.price * i.quantity, 0)})}
              onClose={() => setIsEditDialogOpen(false)}
              initialData={editingInvoice}
              products={products}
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

    

    


