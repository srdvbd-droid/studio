
'use client';

import type { Invoice } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Printer, Phone } from 'lucide-react';
import { useRef, forwardRef, useImperativeHandle } from 'react';

type InvoicePreviewProps = {
  invoice: Omit<Invoice, "ownerId">;
  onClose: () => void;
  showActions?: boolean;
};

export const InvoicePreview = forwardRef(({ invoice, onClose, showActions = true }: InvoicePreviewProps, ref) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '', 'height=800,width=800');

    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Invoice</title>');
      
      // Add Tailwind styles via a link. A bit of a hack, but works for modern browsers.
      // A more robust solution might involve fetching and embedding, but this is simpler.
      printWindow.document.write('<link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">');

      // Custom print styles
      printWindow.document.write(`
        <style>
          @import url('https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap');
          body {
            font-family: 'PT Sans', sans-serif;
            color: #333;
            margin: 20px;
          }
          .print-container {
            border: 1px solid #e5e7eb;
            border-radius: 0.5rem;
            padding: 1.5rem;
          }
          .header {
             display: flex;
             justify-content: space-between;
             align-items: flex-start;
             margin-bottom: 1.5rem;
             padding-bottom: 1rem;
             border-bottom: 1px solid #e5e7eb;
          }
          .header .shop-title {
            font-size: 1.5rem;
            font-weight: bold;
            color: #3B82F6; /* text-primary */
          }
           .header .shop-address {
            color: #6B7280; /* text-muted-foreground */
           }
          .invoice-details { text-align: right; }
          .invoice-details h3 { font-size: 1.25rem; font-weight: 600; }
          .bill-to { margin-top: 1.5rem; margin-bottom: 1.5rem; }
          .bill-to h4 { font-weight: 600; margin-bottom: 0.5rem; }
          .bill-to p { margin: 0; }
          table { width: 100%; font-size: 0.875rem; border-collapse: collapse; }
          thead tr { border-bottom: 1px solid #e5e7eb; background-color: #f9fafb; }
          th { text-align: left; padding: 0.5rem; font-weight: 500; }
          th.text-center { text-align: center; }
          th.text-right { text-align: right; }
          tbody tr { border-bottom: 1px solid #e5e7eb; }
          td { padding: 0.5rem; }
          td.text-center { text-align: center; }
          td.text-right { text-align: right; }
          .total { 
            margin-top: 1rem;
            text-align: right;
            font-weight: bold;
            font-size: 1.125rem;
            padding: 0.75rem;
            background-color: #f9fafb;
            border-radius: 0.375rem;
           }
          @media print {
            body {
              margin: 0;
            }
            .print-container {
              border: none;
              box-shadow: none;
            }
          }
        </style>
      `);
      printWindow.document.write('</head><body>');
      printWindow.document.write('<div class="print-container">');
      printWindow.document.write(printContent.innerHTML);
      printWindow.document.write('</div>');

      const footerHTML = `
        <div style="text-align: center; font-size: 10px; color: #888; margin-top: 30px; padding-top: 10px; border-top: 1px solid #ddd;">
            Developed by Abu Bakkar Siddique | Mobile: 01774777100
        </div>`;
      printWindow.document.write(footerHTML);

      printWindow.document.write('</body></html>');
      
      printWindow.document.close();
      printWindow.focus();
      
      // Use a timeout to ensure styles are loaded
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };


  const handleShare = () => {
    const message = `Dear ${invoice.customerName}, here is your invoice ${invoice.invoiceNumber} for ৳${invoice.totalAmount.toFixed(2)}. Thank you for your business!`;
    let phoneNumber = invoice.customerPhone.replace(/[^0-9]/g, ''); // Remove non-numeric characters
    if (!phoneNumber.startsWith('88')) {
        phoneNumber = '88' + phoneNumber;
    }
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  useImperativeHandle(ref, () => ({
    handlePrint,
    handleShare,
  }));

  return (
    <div className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Invoice Details</DialogTitle>
        <DialogDescription>
          A summary of the invoice for {invoice.customerName}.
        </DialogDescription>
      </DialogHeader>

      <div>
        <div ref={printRef} className="p-6 rounded-lg border bg-card text-card-foreground">
          <div className="header flex justify-between items-start mb-6 pb-4 border-b">
            <div>
              <h2 className="text-2xl font-bold text-primary shop-title">Maa Telecom</h2>
              <p className="text-muted-foreground shop-address">Shop no 12, lift 5th, runner Plaza, Bogura</p>
            </div>
            <div className="text-right invoice-details">
              <h3 className="text-xl font-semibold">Invoice #{invoice.invoiceNumber}</h3>
              <p>Date: {invoice.invoiceDate}</p>
              <p>Delivery Date: {invoice.deliveryDate}</p>
            </div>
          </div>

          <div className="bill-to my-6">
            <h4 className="font-semibold mb-2">Bill To:</h4>
            <p className="font-bold">{invoice.customerName}</p>
            <p>{invoice.customerAddress}</p>
            <p className="flex items-center">
              <Phone className="inline-block h-4 w-4 mr-2" />
              {invoice.customerPhone}
            </p>
          </div>
          
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-2 font-medium">Item Description</th>
                <th className="text-center p-2 font-medium">Quantity</th>
                <th className="text-right p-2 font-medium">Price</th>
                <th className="text-right p-2 font-medium">Total</th>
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

          <div className="total mt-4 text-right font-bold text-lg p-3 bg-muted/50 rounded-md">
            Grand Total: ৳{invoice.totalAmount.toFixed(2)}
          </div>
        </div>
        
        {showActions && (
            <div className="flex justify-end gap-2 mt-4 no-print-section">
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button onClick={handlePrint}><Printer className="mr-2 h-4 w-4" /> Print / Save PDF</Button>
            <Button onClick={handleShare} className="bg-green-500 hover:bg-green-600 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-whatsapp mr-2" viewBox="0 0 16 16">
                <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.068-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.1-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-0.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232"/>
                </svg>
                Send on WhatsApp
            </Button>
            </div>
        )}
      </div>
    </div>
  );
});

InvoicePreview.displayName = "InvoicePreview";
