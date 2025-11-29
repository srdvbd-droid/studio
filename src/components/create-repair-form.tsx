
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
import { Textarea } from './ui/textarea';
import type { Repair, Customer, RepairStatus } from '@/lib/types';
import { useEffect, useState } from 'react';

const formSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  deviceModel: z.string().min(1, 'Device model is required'),
  issueDescription: z.string().min(1, 'Issue description is required'),
  repairNotes: z.string().optional(),
  partsUsed: z.string().optional(),
  repairStatus: z.enum(["Pending", "In Progress", "Completed", "Cancelled"]),
  repairCost: z.coerce.number().min(0, 'Cost must be a positive number'),
});

type CreateRepairFormValues = z.infer<typeof formSchema>;

type CreateRepairFormProps = {
  onSuccess: (repair: Omit<Repair, 'id' | 'dateReceived' | 'customerName'> & { customerName: string }) => void;
  onClose: () => void;
  initialData?: Repair | null;
  customers: Customer[];
};

export function CreateRepairForm({ onSuccess, onClose, initialData, customers }: CreateRepairFormProps) {
  const [customerName, setCustomerName] = useState('');

  const form = useForm<CreateRepairFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? {
        ...initialData,
        repairCost: initialData.repairCost,
    } : {
      customerId: '',
      deviceModel: '',
      issueDescription: '',
      repairNotes: '',
      partsUsed: '',
      repairStatus: 'Pending',
      repairCost: 0,
    },
  });
  
  useEffect(() => {
    if(initialData) {
        setCustomerName(initialData.customerName);
    }
  }, [initialData]);

  const onSubmit = (values: CreateRepairFormValues) => {
    const selectedCustomer = customers.find(c => c.id === values.customerId);
    onSuccess({
        ...values,
        customerName: selectedCustomer ? `${selectedCustomer.firstName} ${selectedCustomer.lastName}` : 'N/A'
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="customerId"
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
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.firstName} {customer.lastName} ({customer.phoneNumber})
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
          name="deviceModel"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Device Model</FormLabel>
              <FormControl>
                <Input placeholder="e.g., iPhone 14 Pro" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="issueDescription"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Issue Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the issue with the device" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="repairCost"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Repair Cost</FormLabel>
                <FormControl>
                    <Input type="number" placeholder="Enter estimated cost" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="repairStatus"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Repair Status</FormLabel>
                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {(["Pending", "In Progress", "Completed", "Cancelled"] as RepairStatus[]).map(status => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
         <FormField
          control={form.control}
          name="partsUsed"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parts Used (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Screen, Battery" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="repairNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Repair Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Add any notes about the repair" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? 'Update Repair' : 'Log Repair'}</Button>
        </div>
      </form>
    </Form>
  );
}
