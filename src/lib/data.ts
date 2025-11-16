import type { Customer, Repair, Invoice, Transaction } from './types';

export const customers: Customer[] = [
  { id: '1', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '9876543210', repairs: 3, spent: 15000, avatarUrl: 'https://picsum.photos/seed/1/100/100' },
  { id: '2', name: 'Diya Patel', email: 'diya.patel@example.com', phone: '9876543211', repairs: 1, spent: 2500, avatarUrl: 'https://picsum.photos/seed/2/100/100' },
  { id: '3', name: 'Vihaan Singh', email: 'vihaan.singh@example.com', phone: '9876543212', repairs: 5, spent: 32000, avatarUrl: 'https://picsum.photos/seed/3/100/100' },
  { id: '4', name: 'Ananya Gupta', email: 'ananya.gupta@example.com', phone: '9876543213', repairs: 2, spent: 8000, avatarUrl: 'https://picsum.photos/seed/4/100/100' },
  { id: '5', name: 'Ishaan Kumar', email: 'ishaan.kumar@example.com', phone: '9876543214', repairs: 0, spent: 0, avatarUrl: 'https://picsum.photos/seed/5/100/100' },
  { id: '6', name: 'Saanvi Joshi', email: 'saanvi.joshi@example.com', phone: '9876543215', repairs: 4, spent: 18500, avatarUrl: 'https://picsum.photos/seed/6/100/100' },
];

export const repairs: Repair[] = [
  { id: 'R001', customerName: 'Aarav Sharma', device: 'iPhone 13', issue: 'Screen replacement', status: 'Completed', createdAt: '2023-10-15', cost: 7000 },
  { id: 'R002', customerName: 'Diya Patel', device: 'Samsung S22', issue: 'Battery issue', status: 'In Progress', createdAt: '2023-10-28', cost: 2500 },
  { id: 'R003', customerName: 'Vihaan Singh', device: 'OnePlus 9', issue: 'Water damage', status: 'Pending', createdAt: '2023-11-01', cost: 12000 },
  { id: 'R004', customerName: 'Ananya Gupta', device: 'Pixel 6', issue: 'Charging port repair', status: 'Completed', createdAt: '2023-10-20', cost: 3000 },
  { id: 'R005', customerName: 'Saanvi Joshi', device: 'iPhone X', issue: 'Software issue', status: 'In Progress', createdAt: '2023-10-30', cost: 1500 },
];

export const invoices: Invoice[] = [
  {
    id: 'INV001',
    invoiceNumber: 'INV001',
    customerName: 'Aarav Sharma',
    customerPhone: '9876543210',
    customerAddress: '123 Tech Lane, Dhaka',
    date: '2023-10-15',
    deliveryDate: '2023-10-18',
    amount: 7000,
    status: 'Paid',
    items: [{ id: '1', description: 'iPhone 13 Screen Replacement', quantity: 1, price: 7000 }],
  },
  {
    id: 'INV002',
    invoiceNumber: 'INV002',
    customerName: 'Ananya Gupta',
    customerPhone: '9876543213',
    customerAddress: '456 Circuit Street, Chittagong',
    date: '2023-10-20',
    deliveryDate: '2023-10-22',
    amount: 3000,
    status: 'Paid',
    items: [{ id: '1', description: 'Pixel 6 Charging Port Repair', quantity: 1, price: 3000 }],
  },
  {
    id: 'INV003',
    invoiceNumber: 'INV003',
    customerName: 'Saanvi Joshi',
    customerPhone: '9876543215',
    customerAddress: '789 Gadget Avenue, Sylhet',
    date: '2023-10-25',
    deliveryDate: '2023-10-28',
    amount: 4500,
    status: 'Due',
    items: [{ id: '1', description: 'Data Recovery Service', quantity: 1, price: 4500 }],
  },
  {
    id: 'INV004',
    invoiceNumber: 'INV004',
    customerName: 'Vihaan Singh',
    customerPhone: '9876543212',
    customerAddress: '101 Byte Boulevard, Khulna',
    date: '2023-09-10',
    deliveryDate: '2023-09-15',
    amount: 5500,
    status: 'Overdue',
    items: [{ id: '1', description: 'Motherboard Repair', quantity: 1, price: 5500 }],
  },
];

export const transactions: Transaction[] = [
  { id: 'T001', date: '2023-10-25', description: 'Sale of iPhone Case', amount: 1200, type: 'Income' },
  { id: 'T002', date: '2023-10-24', description: 'Purchase of Repair Tools', amount: 8000, type: 'Expense' },
  { id: 'T003', date: '2023-10-22', description: 'Invoice INV001 Payment', amount: 7000, type: 'Income' },
  { id: 'T004', date: '2023-10-21', description: 'Shop Rent', amount: 25000, type: 'Expense' },
  { id: 'T005', date: '2023-10-20', description: 'Invoice INV002 Payment', amount: 3000, type: 'Income' },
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
