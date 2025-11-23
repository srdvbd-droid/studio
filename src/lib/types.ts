export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  repairs: number;
  spent: number;
  avatarUrl: string;
};

export type RepairStatus = "Pending" | "In Progress" | "Completed" | "Cancelled";

export type Repair = {
  id: string;
  customerName: string;
  device: string;
  issue: string;
  status: RepairStatus;
  createdAt: string;
  cost: number;
};

export type InvoiceStatus = "Paid" | "Due" | "Overdue";

export type InvoiceItem = {
  description: string;
  quantity: number;
  price: number;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  date: string;
  deliveryDate: string;
  amount: number;
  status: InvoiceStatus;
  items: InvoiceItem[];
};

export type TransactionType = "Income" | "Expense";

export type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
};

export type Product = {
  id: string;
  name: string;
  barcode?: string;
  stock: number;
  purchasePrice: number;
  salePrice: number;
  discount?: number;
};

export type UserProfile = {
  id: string;
  displayName?: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  role: 'admin' | 'salesman';
};
