
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/lib/types';
import { useState } from 'react';
import { ScanLine } from 'lucide-react';
import { BarcodeScannerDialog } from './barcode-scanner-dialog';

const formSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  barcode: z.string().optional(),
  stock: z.coerce.number().min(0, 'Stock cannot be negative'),
  purchasePrice: z.coerce.number().min(0, 'Purchase price cannot be negative'),
  salePrice: z.coerce.number().min(0, 'Sale price cannot be negative'),
  discount: z.coerce.number().min(0, 'Discount cannot be negative').optional(),
});

type CreateProductFormValues = z.infer<typeof formSchema>;

type CreateProductFormProps = {
  onSuccess: (product: Omit<Product, 'id'>) => void;
  onClose: () => void;
  initialData?: Product | null;
};

export function CreateProductForm({ onSuccess, onClose, initialData }: CreateProductFormProps) {
  const { toast } = useToast();
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      name: '',
      barcode: '',
      stock: 0,
      purchasePrice: 0,
      salePrice: 0,
      discount: 0,
    },
  });

  const onSubmit = (values: CreateProductFormValues) => {
    onSuccess(values);
    toast({
      title: initialData ? 'Product Updated' : 'Product Added',
      description: `Product "${values.name}" has been ${initialData ? 'updated' : 'added'}.`,
    });
    onClose();
  };
  
  const handleBarcodeScanned = (barcode: string) => {
    form.setValue('barcode', barcode);
    setIsScannerOpen(false);
    toast({
        title: 'স্ক্যান সম্পন্ন!',
        description: `Barcode: ${barcode}`,
    });
  };

  return (
    <>
      <BarcodeScannerDialog
        open={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onScan={handleBarcodeScanned}
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Product Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter product name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="barcode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Barcode (Optional)</FormLabel>
                <div className="relative">
                  <FormControl>
                    <Input placeholder="Scan or enter barcode" {...field} />
                  </FormControl>
                  <Button type="button" size="icon" variant="ghost" className="absolute top-1/2 right-1 -translate-y-1/2 h-8 w-8" onClick={() => setIsScannerOpen(true)}>
                    <ScanLine className="h-4 w-4" />
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="stock"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stock Quantity</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter stock quantity" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="purchasePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Purchase Price</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter purchase price" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="salePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sale Price</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter sale price" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="discount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Discount (%)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter discount percentage" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{initialData ? 'Update Product' : 'Add Product'}</Button>
          </div>
        </form>
      </Form>
    </>
  );
}
