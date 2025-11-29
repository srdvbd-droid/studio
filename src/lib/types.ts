
export type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber: string;
  address?: string;
  // Denormalized fields for quick access
  totalRepairs: number;
  totalSpent: number;
  avatarUrl: string;
};

export type RepairStatus = "Pending" | "In Progress" | "Completed" | "Cancelled";

export type Repair = {
  id: string;
  customerId: string;
  customerName: string; // denormalized for easy display
  deviceModel: string;
  issueDescription: string;
  repairNotes?: string;
  partsUsed?: string;
  repairStatus: RepairStatus;
  repairCost: number;
  dateReceived: string;
  dateCompleted?: string;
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
  customerId: string;
  customerName: string; // denormalized for easy display
  customerPhone: string; // denormalized for easy display
  customerAddress: string; // denormalized for easy display
  repairId?: string;
  invoiceDate: string;
  deliveryDate: string;
  totalAmount: number;
  status: InvoiceStatus;
  items: InvoiceItem[];
};

export type TransactionType = 'Income' | 'Expense';

export type Transaction = {
  id: string;
  transactionDate: string;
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
