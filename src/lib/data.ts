import type { Customer, Repair, Invoice, Transaction, Product, UserProfile } from './types';

// This file now serves as a source for initial data structure, but not for runtime data.
// All runtime data will be fetched from Firestore.

export const customers: Omit<Customer, 'id'>[] = [
  { firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.sharma@example.com', phoneNumber: '9876543210', totalRepairs: 3, totalSpent: 15000, avatarUrl: 'https://picsum.photos/seed/1/100/100' },
  { firstName: 'Diya', lastName: 'Patel', email: 'diya.patel@example.com', phoneNumber: '9876543211', totalRepairs: 1, totalSpent: 2500, avatarUrl: 'https://picsum.photos/seed/2/100/100' },
];

export const repairs: Omit<Repair, 'id'>[] = [
  { customerId: '1', customerName: 'Aarav Sharma', deviceModel: 'iPhone 13', issueDescription: 'Screen replacement', repairStatus: 'Completed', dateReceived: '2023-10-15T10:00:00Z', repairCost: 7000 },
  { customerId: '2', customerName: 'Diya Patel', deviceModel: 'Samsung S22', issueDescription: 'Battery issue', repairStatus: 'In Progress', dateReceived: '2023-10-28T14:30:00Z', repairCost: 2500 },
];

export const invoices: Omit<Invoice, 'id'>[] = [
  {
    invoiceNumber: 'INV001',
    customerId: '1',
    customerName: 'Aarav Sharma',
    customerPhone: '9876543210',
    customerAddress: '123 Tech Lane, Dhaka',
    invoiceDate: '10/15/23, 12:00:00 AM',
    deliveryDate: 'Oct 18, 2023',
    totalAmount: 7000,
    status: 'Paid',
    items: [{ description: 'iPhone 13 Screen Replacement', quantity: 1, price: 7000 }],
  },
  {
    invoiceNumber: 'INV002',
    customerId: '4',
    customerName: 'Ananya Gupta',
    customerPhone: '9876543213',
    customerAddress: '456 Circuit Street, Chittagong',
    invoiceDate: '10/20/23, 12:00:00 AM',
    deliveryDate: 'Oct 22, 2023',
    totalAmount: 3000,
    status: 'Paid',
    items: [{ description: 'Pixel 6 Charging Port Repair', quantity: 1, price: 3000 }],
  },
];

export const products: Omit<Product, 'id'>[] = [
    { name: 'iPhone 13 Screen', stock: 10, purchasePrice: 5000, salePrice: 7000 },
    { name: 'Samsung S22 Battery', stock: 15, purchasePrice: 1500, salePrice: 2500 },
    { name: 'OnePlus 9 Charging Port', stock: 20, purchasePrice: 800, salePrice: 1500, discount: 10 },
];

export const transactions: Omit<Transaction, 'id'>[] = [
  { transactionDate: '2023-10-25', description: 'Sale of iPhone Case', amount: 1200, type: 'Income' },
  { transactionDate: '2023-10-24', description: 'Purchase of Repair Tools', amount: 8000, type: 'Expense' },
];

export const monthlyReportData = [
  { month: "Jan", income: 4000, expenses: 2400 },
  { month: "Feb", income: 3000, expenses: 1398 },
  { month: "Mar", income: 2000, expenses: 9800 },
  { month: "Apr", income: 2780, expenses: 3908 },
  { month: "May", income: 1890, expenses: 4800 },
  { month: "Jun", income: 2390, expenses: 3800 },
  { month: "Jul", income: 3490, expenses: 4300 },
  { month: "Aug", income: 3250, expenses: 2100 },
  { month: "Sep", income: 4100, expenses: 2800 },
  { month: "Oct", income: 3800, expenses: 1900 },
  { month: "Nov", income: 4500, expenses: 2500 },
  { month: "Dec", income: 4800, expenses: 2900 },
]
