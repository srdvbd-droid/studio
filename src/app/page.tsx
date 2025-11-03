import {
  Card,
  CardContent,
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
import { DollarSign, Users, Wrench, ArrowUpRight } from 'lucide-react';
import { transactions, repairs } from '@/lib/data';
import type { Repair, Transaction } from '@/lib/types';
import { PageHeader } from '@/components/page-header';

type Activity = (Transaction | Repair) & { activityType: 'transaction' | 'repair' };

export default function Dashboard() {
  const recentActivity: Activity[] = [
    ...transactions.slice(0, 3).map(t => ({...t, activityType: 'transaction' as const})),
    ...repairs.slice(0, 2).map(r => ({...r, activityType: 'repair' as const})),
  ].sort((a, b) => new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime());

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Dashboard" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">৳45,231.89</div>
            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Repairs</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12</div>
            <p className="text-xs text-muted-foreground">+180.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+23</div>
            <p className="text-xs text-muted-foreground">+19% from last month</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivity.map((activity) => (
                <TableRow key={`${activity.activityType}-${activity.id}`}>
                  <TableCell className="font-medium">
                    {activity.activityType === 'transaction' ? activity.description : `Repair for ${activity.customerName} (${activity.device})`}
                  </TableCell>
                  <TableCell>
                    {activity.activityType === 'transaction' ? (
                      <Badge variant={activity.type === 'Income' ? 'default' : 'secondary'} className={activity.type === 'Income' ? 'bg-green-500/20 text-green-700' : 'bg-orange-500/20 text-orange-700'}>
                        {activity.type}
                      </Badge>
                    ) : (
                      <Badge variant="outline">Repair</Badge>
                    )}
                  </TableCell>
                  <TableCell>{new Date(activity.date || activity.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    ৳{(activity.amount || activity.cost).toFixed(2)}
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
