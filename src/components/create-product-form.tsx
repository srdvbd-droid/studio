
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
import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import { ScanLine } from 'lucide-react';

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
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef(new BrowserMultiFormatReader());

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

  const stopScanning = () => {
    codeReaderRef.current.reset();
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };
  
  const startScanning = async () => {
      setIsScanning(true);
      try {
          const videoElement = videoRef.current;
          if (!videoElement) return;

          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          videoElement.srcObject = stream;
          videoElement.style.display = 'block';

          codeReaderRef.current.decodeFromStream(stream, videoElement, (result, error) => {
              if (result) {
                  const scannedText = result.getText();
                  form.setValue('barcode', scannedText);
                  toast({ title: 'স্ক্যান সম্পন্ন!', description: `Barcode: ${scannedText}` });
                  stopScanning();
              }
              if (error && !(error instanceof NotFoundException)) {
                  console.error('Decode error:', error);
                  toast({ variant: 'destructive', title: 'Scan Error', description: 'Could not decode barcode.' });
                  stopScanning();
              }
          });
      } catch (err) {
          console.error('Camera access error:', err);
          toast({ variant: 'destructive', title: 'Camera Error', description: 'Could not access the camera. Please check permissions.' });
          setIsScanning(false);
      }
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {isScanning && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex flex-col items-center justify-center p-4">
          <video ref={videoRef} className="w-full max-w-md h-auto rounded-lg" playsInline />
          <Button onClick={stopScanning} className="mt-4">Cancel Scan</Button>
        </div>
      )}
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
                  <Button type="button" size="icon" variant="ghost" className="absolute top-1/2 right-1 -translate-y-1/2 h-8 w-8" onClick={startScanning}>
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
