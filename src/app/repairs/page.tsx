
'use client';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import type { Repair, RepairStatus, Customer } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useCollection, useMemoFirebase, deleteDocumentNonBlocking, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, getFirestore, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@/components/loader';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CreateRepairForm } from '@/components/create-repair-form';

export const statusStyles: Record<RepairStatus, string> = {
  Completed: 'bg-green-100 text-green-800 border-green-200',
  'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
};

const repairStatuses: RepairStatus[] = ["Pending", "In Progress", "Completed", "Cancelled"];

export default function RepairsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRepair, setEditingRepair] = useState<Repair | null>(null);

  const repairsCollectionRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/repairs`) : null
  , [user, firestore]);
  const { data: repairs, isLoading } = useCollection<Repair>(repairsCollectionRef);

  const customersCollectionRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/customers`) : null
  , [user, firestore]);
  const { data: customers } = useCollection<Customer>(customersCollectionRef);

  const handleOpenDialog = () => {
    setEditingRepair(null);
    setIsFormOpen(true);
  };
  const handleCloseDialog = () => setIsFormOpen(false);

  const handleFormSubmit = (repairData: Omit<Repair, 'id' | 'dateReceived' | 'customerName'> & { customerName: string }) => {
    if (!user || !repairsCollectionRef) return;
    
    if (editingRepair) {
        const repairDocRef = doc(firestore, `users/${user.uid}/repairs`, editingRepair.id);
        const updatedData = { ...editingRepair, ...repairData };
        setDocumentNonBlocking(repairDocRef, updatedData, { merge: true });
        toast({ title: 'Repair Updated', description: 'The repair has been updated successfully.' });
    } else {
        const newRepair: Omit<Repair, 'id'> = {
            ...repairData,
            dateReceived: new Date().toISOString(),
        };
        addDocumentNonBlocking(repairsCollectionRef, newRepair);
        toast({ title: 'Repair Logged', description: 'The new repair has been logged.' });
    }

    handleCloseDialog();
  };

  const handleUpdateStatus = (id: string, status: RepairStatus) => {
    if (!user) return;
    const repairDocRef = doc(firestore, `users/${user.uid}/repairs`, id);
    setDocumentNonBlocking(repairDocRef, { repairStatus: status }, { merge: true });
    toast({
      title: 'Status Updated',
      description: `The repair status has been updated to ${status}.`,
    });
  };

  const deleteRepair = (id: string) => {
    if (!user) return;
    const repairDocRef = doc(firestore, `users/${user.uid}/repairs`, id);
    deleteDocumentNonBlocking(repairDocRef);
    toast({
      title: 'Repair Deleted',
      description: 'The repair has been successfully deleted.',
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Repairs">
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenDialog}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Log New Repair
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingRepair ? 'Edit Repair' : 'Log New Repair'}</DialogTitle>
            </DialogHeader>
            <CreateRepairForm
              onSuccess={handleFormSubmit}
              onClose={handleCloseDialog}
              initialData={editingRepair}
              customers={customers || []}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Repair Tracking</CardTitle>
          <CardDescription>
            Log, track, and manage all customer repair jobs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && repairs && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Repair ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Device</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date Logged</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {repairs.map((repair) => (
                  <TableRow key={repair.id}>
                    <TableCell className="font-medium">{repair.id.substring(0, 7)}</TableCell>
                    <TableCell>{repair.customerName}</TableCell>
                    <TableCell>{repair.deviceModel}</TableCell>
                    <TableCell>{repair.issueDescription}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("border", statusStyles[repair.repairStatus])}>
                        {repair.repairStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(repair.dateReceived).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">৳{repair.repairCost.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                           <DropdownMenuItem onClick={() => { setEditingRepair(repair); setIsFormOpen(true); }}>Edit Details</DropdownMenuItem>
                           <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Update Status</DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                              <DropdownMenuSubContent>
                                {repairStatuses.map(status => (
                                  <DropdownMenuItem key={status} onClick={() => handleUpdateStatus(repair.id, status)}>
                                    {status}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                          </DropdownMenuSub>
                          <DropdownMenuItem>Generate Invoice</DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive"
                            onClick={() => deleteRepair(repair.id)}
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
           {!isLoading && !repairs?.length && (
            <div className="text-center text-muted-foreground py-12">No repairs found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
