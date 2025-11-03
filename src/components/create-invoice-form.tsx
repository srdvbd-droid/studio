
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { Customer, Invoice, InvoiceStatus } from '@/lib/types';
import { useState } from 'react';

const formSchema = z.object({
  customerName: z.string().min(1, 'Customer is required'),
  dueDate: z.date({
    required_error: 'A due date is required.',
  }),
  status: z.enum(['Due', 'Paid']),
  items: z.array(z.object({
      description: z.string().min(1, 'Description cannot be empty.'),
      quantity: z.coerce.number().min(1, 'Quantity must be at least 1.'),
      price: z.coerce.number().min(0, 'Price cannot be negative.'),
  })).min(1, 'At least one item is required.'),
});

type CreateInvoiceFormValues = z.infer<typeof formSchema>;

type CreateInvoiceFormProps = {
  customers: Customer[];
  onSuccess: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => void;
  onClose: () => void;
};

export function CreateInvoiceForm({ customers, onSuccess, onClose }: CreateInvoiceFormProps) {
  const { toast } = useToast();
  const form = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customerName: '',
      status: 'Due',
      items: [{ description: '', quantity: 1, price: 0 }],
    },
  });
  const [totalAmount, setTotalAmount] = useState(0);

  const calculateTotal = () => {
    const items = form.getValues('items');
    const total = items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
    setTotalAmount(total);
  }

  const addItem = () => {
    const items = form.getValues('items');
    form.setValue('items', [...items, { description: '', quantity: 1, price: 0 }]);
  }

  const removeItem = (index: number) => {
    const items = form.getValues('items');
    form.setValue('items', items.filter((_, i) => i !== index));
    calculateTotal();
  }

  const onSubmit = (values: CreateInvoiceFormValues) => {
    const amount = values.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
    const newInvoice: Omit<Invoice, 'id' | 'invoiceNumber'> = {
      ...values,
      date: new Date().toLocaleDateString('en-CA'),
      dueDate: format(values.dueDate, 'yyyy-MM-dd'),
      amount,
    };

    onSuccess(newInvoice);
    toast({
      title: 'Invoice Created',
      description: `Invoice for ${values.customerName} has been created successfully.`,
    });
    onClose();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="customerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Customer</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a customer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.name}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Due Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? (
                        format(field.value, 'PPP')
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
                    disabled={(date) => date < new Date()}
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
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div>
          <FormLabel>Items</FormLabel>
          {form.watch('items').map((item, index) => (
            <div key={index} className="flex items-center gap-2 mt-2">
                <FormField
                    control={form.control}
                    name={`items.${index}.description`}
                    render={({ field }) => (
                        <FormItem className="flex-grow">
                            <FormControl>
                                <Input placeholder="Description" {...field} onBlur={calculateTotal}/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name={`items.${index}.quantity`}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input type="number" placeholder="Qty" className="w-16" {...field} onBlur={calculateTotal} />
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
                            <FormControl>
                                <Input type="number" placeholder="Price" className="w-24" {...field} onBlur={calculateTotal}/>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                {form.getValues('items').length > 1 && (
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeItem(index)}>
                        Remove
                    </Button>
                )}
            </div>
          ))}
           <Button type="button" variant="outline" size="sm" onClick={addItem} className="mt-2">
            Add Item
          </Button>
          {form.formState.errors.items && <FormMessage>{form.formState.errors.items.message}</FormMessage>}
        </div>

        <div className="font-bold text-lg">Total: ৳{totalAmount.toFixed(2)}</div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create Invoice</Button>
        </div>
      </form>
    </Form>
  );
}
