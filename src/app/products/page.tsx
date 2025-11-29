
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { CreateProductForm } from '@/components/create-product-form';
import { useUser, useAuth, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, getFirestore, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader } from '@/components/loader';

export default function ProductsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = getFirestore(auth.app);
  const { toast } = useToast();

  const productsCollectionRef = useMemoFirebase(() => 
    user ? collection(firestore, `users/${user.uid}/products`) : null
  , [user, firestore]);

  const { data: products, isLoading } = useCollection<Product>(productsCollectionRef);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const handleAddProduct = async (newProductData: Omit<Product, 'id'>) => {
    if (!productsCollectionRef) return;
    await addDocumentNonBlocking(productsCollectionRef, newProductData);
    toast({
      title: 'Product Added',
      description: `Product "${newProductData.name}" has been added.`,
    });
    setIsCreateDialogOpen(false);
  };

  const deleteProduct = async (id: string) => {
    if (!user) return;
    const productDocRef = doc(firestore, `users/${user.uid}/products`, id);
    deleteDocumentNonBlocking(productDocRef);
    toast({
      title: 'Product Deleted',
      description: 'The product has been successfully deleted.',
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Products">
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
            </DialogHeader>
            <CreateProductForm
              onSuccess={handleAddProduct}
              onClose={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Inventory Management</CardTitle>
          <CardDescription>
            Track and manage your product inventory.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && <Loader />}
          {!isLoading && products && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Barcode</TableHead>
                  <TableHead className="text-center">Stock</TableHead>
                  <TableHead className="text-right">Purchase Price</TableHead>
                  <TableHead className="text-right">Sale Price</TableHead>
                  <TableHead className="text-center">Discount</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{product.barcode || '-'}</TableCell>
                    <TableCell className="text-center">{product.stock}</TableCell>
                    <TableCell className="text-right">৳{product.purchasePrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right">৳{product.salePrice.toFixed(2)}</TableCell>
                    <TableCell className="text-center">
                      {product.discount ? <Badge variant="secondary">{product.discount}%</Badge> : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem>Update Stock</DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => deleteProduct(product.id)}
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
           {!isLoading && !products?.length && (
            <div className="text-center text-muted-foreground py-12">No products found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
