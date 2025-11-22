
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
import { repairs as initialRepairs } from '@/lib/data';
import type { Repair, RepairStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export const statusStyles: Record<RepairStatus, string> = {
  Completed: 'bg-green-100 text-green-800 border-green-200',
  'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
};

export default function RepairsPage() {
  const [repairs, setRepairs] = useState<Repair[]>([]);

  useEffect(() => {
    const storedRepairs = localStorage.getItem('repairs');
    if (storedRepairs) {
      setRepairs(JSON.parse(storedRepairs));
    } else {
      setRepairs(initialRepairs);
    }
  }, []);

  useEffect(() => {
    if (repairs.length > 0 || localStorage.getItem('repairs')) {
      localStorage.setItem('repairs', JSON.stringify(repairs));
    }
  }, [repairs]);

  const deleteRepair = (id: string) => {
    const updatedRepairs = repairs.filter((repair) => repair.id !== id);
    setRepairs(updatedRepairs);
    localStorage.setItem('repairs', JSON.stringify(updatedRepairs));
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
                  <TableCell>{repair.device}</TableCell>
                  <TableCell>{repair.issue}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("border", statusStyles[repair.status])}>
                      {repair.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{repair.createdAt}</TableCell>
                  <TableCell className="text-right">৳{repair.cost.toFixed(2)}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  );
}
