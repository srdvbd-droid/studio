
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Download } from 'lucide-react';
import { Customer } from '@/lib/types';
import { useCollection, useMemoFirebase, deleteDocumentNonBlocking, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, getFirestore, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@/components/loader';
import Link from 'next/link';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CreateCustomerForm } from '@/components/create-customer-form';
import { generateWelcomeMessage } from '@/ai/flows/welcome-customer-flow';
import { textToSpeech } from '@/ai/flows/text-to-speech-flow';
import { Howl } from 'howler';


export default function CustomersPage() {
  const firestore = getFirestore();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const customersCollectionRef = useMemoFirebase(() => 
    collection(firestore, `customers`)
  , [firestore]);
  
  const { data: customers, isLoading } = useCollection<Customer>(customersCollectionRef);

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleOpenDialog = () => {
    setEditingCustomer(null);
    setIsFormOpen(true);
  }

  const handleCloseDialog = () => {
    setEditingCustomer(null);
    setIsFormOpen(false);
  };

  const playWelcomeAudio = async (customerName: string) => {
    try {
      toast({
        title: 'Generating welcome message...',
        description: 'Please wait a moment.',
      });

      const { message } = await generateWelcomeMessage({ name: customerName });
      const { audio } = await textToSpeech({ text: message });

      const sound = new Howl({
        src: [audio],
        format: ['wav'],
      });

      sound.play();

      toast({
        title: 'Welcome Message Playing',
        description: message,
      });
    } catch (error) {
      console.error('Failed to play welcome audio:', error);
      toast({
        variant: 'destructive',
        title: 'Audio Error',
        description: 'Could not generate or play the welcome message.',
      });
    }
  };

  const handleFormSubmit = async (customerData: Omit<Customer, 'id' | 'totalRepairs' | 'totalSpent' | 'avatarUrl'>) => {
    if (!customersCollectionRef) return;
    if (editingCustomer) {
      // Update existing customer
      const customerDocRef = doc(firestore, `customers`, editingCustomer.id);
      const updatedData = { ...editingCustomer, ...customerData };
      setDocumentNonBlocking(customerDocRef, updatedData, { merge: true });
       toast({
        title: 'Customer Updated',
        description: 'The customer information has been updated.',
      });
    } else {
      // Add new customer
      const newCustomer = {
        ...customerData,
        totalRepairs: 0,
        totalSpent: 0,
        avatarUrl: `https://picsum.photos/seed/${(customers?.length || 0) + 1}/100/100`,
      };
      await addDocumentNonBlocking(customersCollectionRef, newCustomer);
      toast({
        title: 'Customer Added',
        description: 'The new customer has been added successfully.',
      });
      // Play welcome audio
      playWelcomeAudio(`${newCustomer.firstName} ${newCustomer.lastName}`);
    }
    handleCloseDialog();
  };

  const deleteCustomer = (id: string) => {
    const customerDocRef = doc(firestore, `customers`, id);
    deleteDocumentNonBlocking(customerDocRef);
    toast({
      title: 'Customer Deleted',
      description: 'The customer has been successfully deleted.',
    });
  };

  const downloadCSV = () => {
    if (!customers) return;
    const headers = ['Name', 'Phone', 'Email', 'Repairs', 'Total Spent'];
    const csvRows = [
      headers.join(','),
      ...customers.map(c => [`${c.firstName} ${c.lastName}`, c.phoneNumber, c.email || '', c.totalRepairs, `"${c.totalSpent.toFixed(2)}"`].join(','))
    ];
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
        URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'customers.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Customers">
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenDialog}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
            </DialogHeader>
            <CreateCustomerForm 
              onSuccess={handleFormSubmit}
              onClose={handleCloseDialog}
              initialData={editingCustomer}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Customer Database</CardTitle>
          <CardDescription>
            Manage your customer information and view their repair history.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && customers && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-center">Repairs</TableHead>
                  <TableHead className="text-right">Total Spent</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={customer.avatarUrl} alt={`${customer.firstName} ${customer.lastName}`} data-ai-hint="person avatar" />
                          <AvatarFallback>
                            {customer.firstName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <span className="font-medium">{customer.firstName} {customer.lastName}</span>
                          <div className="text-sm text-muted-foreground">{customer.phoneNumber}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell className="text-center">{customer.totalRepairs}</TableCell>
                    <TableCell className="text-right">৳{customer.totalSpent.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/customers/${customer.id}`} passHref>
                            <DropdownMenuItem asChild><a>View Profile</a></DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem onClick={() => handleEdit(customer)}>Edit</DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive"
                            onClick={() => deleteCustomer(customer.id)}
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
          {!isLoading && !customers?.length && (
            <div className="text-center text-muted-foreground py-12">No customers found.</div>
          )}
        </CardContent>
        {customers && customers.length > 0 && (
          <CardFooter className="justify-end">
            <Button onClick={downloadCSV}>
              <Download className="mr-2 h-4 w-4" />
              Download as CSV
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
