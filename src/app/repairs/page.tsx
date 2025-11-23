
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import type { Repair, RepairStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useUser, useAuth, useCollection, useMemoFirebase } from '@/firebase';
import { collection, getFirestore, deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@/components/loader';

export const statusStyles: Record<RepairStatus, string> = {
  Completed: 'bg-green-100 text-green-800 border-green-200',
  'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
};

export default function RepairsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const { toast } = useToast();

  const repairsCollectionRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/repairs`) : null
  , [user, firestore]);
  
  const { data: repairs, isLoading } = useCollection<Repair>(repairsCollectionRef);

  const deleteRepair = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(firestore, `users/${user.uid}/repairs`, id));
      toast({
        title: 'Repair Deleted',
        description: 'The repair has been successfully deleted.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Deleting Repair',
        description: error.message,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Repairs">
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Log New Repair
        </Button>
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
                    <TableCell className="font-medium">{repair.id}</TableCell>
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
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>Update Status</DropdownMenuItem>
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
