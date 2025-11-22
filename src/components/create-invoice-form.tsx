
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
import { CalendarIcon, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Invoice, Product } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Textarea } from './ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import { cn } from '@/lib/utils';
import { format, parse } from 'date-fns';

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

type CreateInvoiceFormProps = {
  onSuccess: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
  onClose: () => void;
  initialData?: Invoice | null;
  products: Product[];
};

export function CreateInvoiceForm({ onSuccess, onClose, initialData, products }: CreateInvoiceFormProps) {
  const { toast } = useToast();
  const [productSuggestions, setProductSuggestions] = useState<Product[][]>([]);

  const getDefaultValues = () => {
    if (initialData) {
      return {
        ...initialData,
        deliveryDate: parse(initialData.deliveryDate, 'PPP', new Date()),
      };
    }
    return {
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      deliveryDate: new Date(),
      status: 'Due' as 'Due' | 'Paid' | 'Overdue',
      items: [{ description: '', quantity: 1, price: 0 }],
    };
  };

  const form = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: getDefaultValues(),
  });

  const calculateTotal = () => {
    const items = form.getValues('items');
    return items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
  };
  
  const [totalAmount, setTotalAmount] = useState(calculateTotal());

  const itemsWatch = form.watch('items');
  useEffect(() => {
    setTotalAmount(calculateTotal());
    
    const newSuggestions = itemsWatch.map(item => {
      if (item.description) {
        return products.filter(p => p.name.toLowerCase().includes(item.description.toLowerCase()));
      }
      return [];
    });
    setProductSuggestions(newSuggestions);
    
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
    form.setValue('items', [...items, { description: '', quantity: 1, price: 0 }]);
  };

  const removeItem = (index: number) => {
    const items = form.getValues('items');
    form.setValue('items', items.filter((_, i) => i !== index));
  };

  const onSubmit = (values: CreateInvoiceFormValues) => {
    const amount = calculateTotal();
    const newInvoice: Omit<Invoice, 'id' | 'invoiceNumber'> = {
      ...values,
      date: initialData?.date || new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short'}),
      deliveryDate: format(values.deliveryDate, 'PPP'),
      amount,
    };

    onSuccess(newInvoice);
    toast({
      title: initialData ? 'Invoice Updated' : 'Invoice Created',
      description: `Invoice for ${values.customerName} has been ${initialData ? 'updated' : 'created'} successfully.`,
    });
    onClose();
  };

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
                    <Textarea placeholder="Enter customer address" {...field} className="min-h-[60px] h-15" />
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
          <div className="space-y-3">
            {form.watch('items').map((item, index) => (
              <div key={index} className="relative p-3 border rounded-lg space-y-2">
                  <FormField
                      control={form.control}
                      name={`items.${index}.description`}
                      render={({ field }) => (
                          <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                  <Textarea placeholder="Item description" {...field} onBlur={() => setTimeout(() => setProductSuggestions(s => { const ns = [...s]; ns[index] = []; return ns; }), 200)} className="min-h-[40px] h-10"/>
                              </FormControl>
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
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name={`items.${index}.quantity`}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Quantity</FormLabel>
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
                              <FormLabel>Price</FormLabel>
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
                          <Trash2 className="h-4 w-4 mr-1" /> Remove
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

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Update Invoice' : 'Create Invoice'}</Button>
        </div>
      </form>
    </Form>
  );
}

    

    

    