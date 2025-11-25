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
  ownerId: string; // The UID of the user who created the invoice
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

export type UserProfile = {
  id: string;
  displayName?: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  role: 'admin' | 'salesman';
};

export type Chat = {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageTimestamp: any;
  lastMessageSenderId: string;
  participantProfiles: { [key: string]: { displayName?: string | null; email?: string | null; } };
};

export type Message = {
  id: string;
  text: string;
  senderId: string;
  timestamp: any;
};
