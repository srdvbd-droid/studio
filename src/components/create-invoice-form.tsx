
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CalendarIcon, Trash2, Eye, Printer, Share2, ScanLine } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Invoice, Product } from '@/lib/types';
import { useState, useEffect, useRef } from 'react';
import { Textarea } from './ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';
import { format, parse } from 'date-fns';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

const formSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required'),
  customerPhone: z.string().min(1, 'Mobile number is required'),
  customerAddress: z.string().min(1, 'Address is required'),
  deliveryDate: z.date({
    required_error: 'A delivery date is required.',
  }),
  status: z.enum(['Due', 'Paid', 'Overdue']),
  items: z.array(z.object({
      description: z.string().min(1, 'Description cannot be empty.'),
      quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
      price: z.coerce.number().min(0, 'Price cannot be negative.'),
  })).min(1, 'At least one item is required.'),
});

type CreateInvoiceFormValues = z.infer<typeof formSchema>;

type OmitInvoice = Omit<Invoice, 'id' | 'invoiceNumber'>;

type CreateInvoiceFormProps = {
  onSuccess: (invoice: OmitInvoice) => void;
  onClose: () => void;
  initialData?: Invoice | null;
  products: Product[];
  onPreview?: (invoiceData: OmitInvoice) => void;
  onActionAndSave?: (invoiceData: OmitInvoice, action: 'print' | 'share') => void;
};

export function CreateInvoiceForm({ 
    onSuccess, 
    onClose, 
    initialData, 
    products, 
    onPreview,
    onActionAndSave 
}: CreateInvoiceFormProps) {
  const { toast } = useToast();
  const [productSuggestions, setProductSuggestions] = useState<Product[][]>([]);
  const [isScanning, setIsScanning] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef(new BrowserMultiFormatReader());

  const getDefaultValues = () => {
    if (initialData) {
      return {
        ...initialData,
        deliveryDate: parse(initialData.deliveryDate, 'PPP', new Date()),
        items: initialData.items.map(item => ({
          ...item,
          price: item.price,
        })),
      };
    }
    return {
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      deliveryDate: new Date(),
      status: 'Due' as 'Due' | 'Paid' | 'Overdue',
      items: [{ description: '', quantity: 1, price: '' as any }],
    };
  };

  const form = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
  });

  const calculateTotal = () => {
    const items = form.getValues('items');
    return items.reduce((acc, item) => acc + (item.quantity * (item.price || 0)), 0);
  };
  
  const [totalAmount, setTotalAmount] = useState(calculateTotal());

  const itemsWatch = form.watch('items');
  useEffect(() => {
    setTotalAmount(calculateTotal());
    
    const newSuggestions = itemsWatch.map(item => {
      if (item.description) {
        return products.filter(p => 
            p.name.toLowerCase().includes(item.description.toLowerCase()) || 
            (p.barcode && p.barcode.toLowerCase().includes(item.description.toLowerCase()))
        );
      }
      return [];
    });
    setProductSuggestions(newSuggestions);
    
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsWatch, products]);

  const handleItemChange = () => {
    setTotalAmount(calculateTotal());
  };
  
  const handleSuggestionClick = (product: Product, index: number) => {
    form.setValue(`items.${index}.description`, product.name);
    form.setValue(`items.${index}.price`, product.salePrice);
    const newSuggestions = [...productSuggestions];
    newSuggestions[index] = [];
    setProductSuggestions(newSuggestions);
    handleItemChange();
  };

  const addItem = () => {
    const items = form.getValues('items');
    form.setValue('items', [...items, { description: '', quantity: 1, price: '' as any }]);
  };

  const removeItem = (index: number) => {
    const items = form.getValues('items');
    form.setValue('items', items.filter((_, i) => i !== index), { shouldDirty: true });
  };
  
  const getInvoiceData = (values: CreateInvoiceFormValues): OmitInvoice => {
    const amount = calculateTotal();
    return {
      ...values,
      date: initialData?.date || new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short'}),
      deliveryDate: format(values.deliveryDate, 'PPP'),
      amount,
      items: values.items.map(item => ({...item, price: Number(item.price)}))
    };
  };

  const onSubmit = (values: CreateInvoiceFormValues) => {
    const newInvoice = getInvoiceData(values);
    onSuccess(newInvoice);
    toast({
      title: initialData ? 'Invoice Updated' : 'Invoice Created',
      description: `Invoice for ${values.customerName} has been ${initialData ? 'updated' : 'created'} successfully.`,
    });
  };
  
  const handlePreview = async () => {
    const isValid = await form.trigger();
    if(isValid && onPreview) {
        onPreview(getInvoiceData(form.getValues()));
    } else {
        toast({ variant: 'destructive', title: 'Invalid Form', description: 'Please fill all required fields before previewing.' });
    }
  }

  const handleAction = async (action: 'print' | 'share') => {
      const isValid = await form.trigger();
      if(isValid && onActionAndSave) {
          onActionAndSave(getInvoiceData(form.getValues()), action);
      } else {
        toast({ variant: 'destructive', title: 'Invalid Form', description: 'Please fill all required fields.' });
      }
  }
  
  const stopScanning = () => {
    codeReaderRef.current.reset();
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(null);
  };


  const startScanning = async (index: number) => {
    setIsScanning(index);
    try {
        const videoElement = videoRef.current;
        if (!videoElement) return;

        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        videoElement.srcObject = stream;
        videoElement.style.display = 'block';

        codeReaderRef.current.decodeFromStream(stream, videoElement, (result, error) => {
            if (result) {
                const scannedText = result.getText();
                const product = products.find(p => p.barcode === scannedText);

                if (product) {
                    form.setValue(`items.${index}.description`, product.name);
                    form.setValue(`items.${index}.price`, product.salePrice);
                    toast({ title: "স্ক্যান সম্পন্ন!", description: `Product: ${product.name}` });
                } else {
                    form.setValue(`items.${index}.description`, scannedText);
                     toast({ title: "বারকোড স্ক্যান হয়েছে", description: `Code: ${scannedText}. Product not found, please enter price manually.` });
                }
                
                handleItemChange();
                stopScanning();
            }
            if (error && !(error instanceof NotFoundException)) {
                console.error('Decode error:', error);
                toast({ variant: "destructive", title: "Scan Error", description: "Could not decode barcode." });
                stopScanning();
            }
        });
    } catch (err) {
        console.error("Camera access error:", err);
        toast({ variant: "destructive", title: "Camera Error", description: "Could not access the camera. Please check permissions." });
        setIsScanning(null);
    }
  };

  useEffect(() => {
    return () => {
      stopScanning();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="customerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter customer name" {...field} />
                  </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="customerPhone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter mobile number" {...field} />
                  </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
            control={form.control}
            name="customerAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Enter customer address" {...field} className="min-h-[40px] h-10" />
                  </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <FormField
            control={form.control}
            name="deliveryDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Delivery Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) =>
                        date < new Date(new Date().setDate(new Date().getDate() - 1)) && !initialData
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Due">Due</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div>
          <FormLabel>Items</FormLabel>
          {isScanning !== null && (
            <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex flex-col items-center justify-center p-4">
              <video ref={videoRef} className="w-full max-w-md h-auto rounded-lg" playsInline />
              <Button onClick={stopScanning} className="mt-4">Cancel Scan</Button>
            </div>
          )}
          <div className="space-y-3">
            {form.watch('items').map((item, index) => (
              <div key={index} className="relative p-3 border rounded-lg space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr] gap-4 items-start">
                    <FormField
                        control={form.control}
                        name={`items.${index}.description`}
                        render={({ field }) => (
                            <FormItem className="sm:col-span-1">
                                {index === 0 && <FormLabel className="hidden sm:inline-block">Description</FormLabel>}
                                <div className="relative">
                                <FormControl>
                                    <Textarea placeholder="Item description or scan barcode" {...field} onBlur={() => setTimeout(() => setProductSuggestions(s => { const ns = [...s]; ns[index] = []; return ns; }), 200)} className="min-h-[40px] h-10 pr-10"/>
                                </FormControl>
                                <Button type="button" size="icon" variant="ghost" className="absolute top-1/2 right-1 -translate-y-1/2 h-8 w-8" onClick={() => startScanning(index)}>
                                    <ScanLine className="h-4 w-4" />
                                </Button>
                                </div>
                                {productSuggestions[index] && productSuggestions[index].length > 0 && (
                                  <div className="absolute z-10 w-full bg-background border border-muted rounded-md shadow-lg mt-1">
                                      {productSuggestions[index].map(p => (
                                          <div key={p.id} onClick={() => handleSuggestionClick(p, index)} className="p-2 cursor-pointer hover:bg-accent">
                                              {p.name}
                                          </div>
                                      ))}
                                  </div>
                                )}
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name={`items.${index}.quantity`}
                        render={({ field }) => (
                            <FormItem>
                                {index === 0 && <FormLabel className="hidden sm:inline-block">Quantity</FormLabel>}
                                <FormControl>
                                    <Input type="number" placeholder="Pcs" {...field} onBlur={handleItemChange} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name={`items.${index}.price`}
                        render={({ field }) => (
                            <FormItem>
                              {index === 0 && <FormLabel className="hidden sm:inline-block">Price</FormLabel>}
                              <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">৳</span>
                                  <FormControl>
                                      <Input type="number" placeholder="Price" className="pl-7" {...field} onBlur={handleItemChange}/>
                                  </FormControl>
                              </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                  </div>
                  {form.getValues('items').length > 1 && (
                      <Button type="button" variant="destructive" size="sm" onClick={() => removeItem(index)} className="absolute top-2 right-2">
                          <Trash2 className="h-3 w-3" />
                      </Button>
                  )}
              </div>
            ))}
          </div>
           <Button type="button" variant="outline" size="sm" onClick={addItem} className="mt-2">
            Add Item
          </Button>
          {form.formState.errors.items && typeof form.formState.errors.items === 'object' && 'message' in form.formState.errors.items && <p className="text-sm font-medium text-destructive">{form.formState.errors.items.message}</p>}
        </div>

        <div className="font-bold text-lg text-right">Total: ৳{totalAmount.toFixed(2)}</div>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
            <div>
              {!initialData && onPreview && (
                <Button type="button" variant="outline" onClick={handlePreview} className="w-full sm:w-auto">
                  <Eye className="mr-2 h-4 w-4" /> Preview Invoice
                </Button>
              )}
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-2 w-full sm:w-auto">
                <Button type="button" variant="ghost" onClick={onClose} className="w-full sm:w-auto">
                    Cancel
                </Button>
                {!initialData && onActionAndSave ? (
                    <div className='flex flex-col sm:flex-row gap-2 w-full sm:w-auto'>
                        <Button type="button" variant="secondary" onClick={() => handleAction('print')} className="w-full sm:w-auto">
                            <Printer className="mr-2 h-4 w-4" /> Print & Save
                        </Button>
                         <Button type="button" className="bg-green-500 hover:bg-green-600 text-white w-full sm:w-auto" onClick={() => handleAction('share')}>
                            <Share2 className="mr-2 h-4 w-4" /> Share & Save
                        </Button>
                    </div>
                ) : (
                    <Button type="submit" className="w-full sm:w-auto">{initialData ? 'Update Invoice' : 'Create Invoice'}</Button>
                )}
            </div>
        </div>
      </form>
    </Form>
  );
}
