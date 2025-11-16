
'use client';

import type { Invoice } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Separator } from './ui/separator';
import { Printer, Share2, Phone } from 'lucide-react';
import { useRef } from 'react';

type InvoicePreviewProps = {
  invoice: Invoice;
  onClose: () => void;
};

export function InvoicePreview({ invoice, onClose }: InvoicePreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (printContent) {
      const printWindow = window.open('', '', 'height=800,width=800');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Print Invoice</title>');
        // Basic styling for print
        printWindow.document.write(`
          <style>
            body { font-family: sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .no-print { display: none; }
            .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
            .total { text-align: right; font-weight: bold; margin-top: 20px; font-size: 1.2em; }
          </style>
        `);
        printWindow.document.write('</head><body>');
        printWindow.document.write(printContent.innerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      }
    }
  };

  const handleShare = () => {
    const message = `Dear ${invoice.customerName}, here is your invoice ${invoice.invoiceNumber} for ৳${invoice.amount.toFixed(2)}. Thank you!`;
    let phoneNumber = invoice.customerPhone.replace(/[^0-9]/g, ''); // Remove non-numeric characters
    if (!phoneNumber.startsWith('88')) {
        phoneNumber = '88' + phoneNumber;
    }
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Invoice Details</DialogTitle>
        <DialogDescription>
          A summary of the invoice for {invoice.customerName}.
        </DialogDescription>
      </DialogHeader>

      <div ref={printRef} className="p-6 rounded-lg border bg-card text-card-foreground">
        <div className="header">
          <div>
            <h2 className="text-2xl font-bold text-primary">Maa Telecom</h2>
            <p>Your business address here</p>
          </div>
          <div>
            <h3 className="text-xl font-semibold">Invoice #{invoice.invoiceNumber}</h3>
            <p>Date: {invoice.date}</p>
            <p>Delivery Date: {invoice.deliveryDate}</p>
          </div>
        </div>

        <Separator className="my-4" />

        <div>
          <h4 className="font-semibold mb-2">Bill To:</h4>
          <p className="font-bold">{invoice.customerName}</p>
          <p>{invoice.customerAddress}</p>
          <p>
            <Phone className="inline-block h-4 w-4 mr-1" />
            {invoice.customerPhone}
          </p>
        </div>

        <Separator className="my-4" />
        
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">Item Description</th>
              <th className="text-center p-2">Quantity</th>
              <th className="text-right p-2">Price</th>
              <th className="text-right p-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="p-2">{item.description}</td>
                <td className="text-center p-2">{item.quantity}</td>
                <td className="text-right p-2">৳{item.price.toFixed(2)}</td>
                <td className="text-right p-2">৳{(item.quantity * item.price).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="total">
          Grand Total: ৳{invoice.amount.toFixed(2)}
        </div>
      </div>
      
      <div className="flex justify-end gap-2 mt-4">
        <Button variant="outline" onClick={onClose}>Close</Button>
        <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print</Button>
        <Button onClick={handleShare}><Share2 className="mr-2 h-4 w-4" /> Share on WhatsApp</Button>
      </div>
    </div>
  );
}
