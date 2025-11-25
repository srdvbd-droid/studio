
'use client';

import { PageHeader } from '@/components/page-header';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import type { UserProfile } from '@/lib/types';
import { useAuth, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, getFirestore } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@/components/loader';
import { updateUserProfile } from '@/lib/user-actions';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function UsersPage() {
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const { toast } = useToast();
  const { user: currentUser } = useUser();

  const usersCollectionRef = useMemoFirebase(() => 
    collection(firestore, 'users')
  , [firestore]);
  
  const { data: users, isLoading } = useCollection<UserProfile>(usersCollectionRef);

  const handleRoleChange = async (userId: string, newRole: 'admin' | 'salesman') => {
    try {
      await updateUserProfile(userId, { role: newRole });
      toast({
        title: 'Role Updated',
        description: `User role has been changed to ${newRole}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message,
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="User Management" />
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>
            Manage user roles and permissions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && users && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={undefined} alt={user.displayName || user.email} />
                            <AvatarFallback>
                            {user.displayName?.[0] || user.email?.[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                          <span className="font-medium">{user.displayName || 'No Name'}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {user.id !== currentUser?.uid && <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <Link href={`/chat/${user.id}`} passHref>
                            <DropdownMenuItem asChild><a>Chat</a></DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'admin')}>
                            Make Admin
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'salesman')}>
                            Make Salesman
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {!isLoading && !users?.length && (
            <div className="text-center text-muted-foreground py-12">No users found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
