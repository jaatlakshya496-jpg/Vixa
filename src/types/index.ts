export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  image: string;
  sales: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  itemsCount: number;
  totalAmount: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentMethod: 'UPI' | 'Credit Card' | 'COD' | 'NetBanking';
  paymentStatus?: 'Paid' | 'Pending';
  date: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  lastActive: string;
  tier: 'Gold' | 'Silver' | 'Bronze';
}

export interface BusinessAccount {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  plan: 'Growth' | 'Enterprise' | 'Starter';
  status: 'Active' | 'Pending Verification' | 'Suspended';
  verified: boolean;
  joinedDate: string;
  revenue: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Billing Admin' | 'Support Agent' | 'Compliance Officer';
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  businessName: string;
  subject: string;
  category: 'Billing' | 'Technical' | 'Verification' | 'Store Setup';
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  adminName: string;
  action: string;
  target: string;
  timestamp: string;
  ipAddress: string;
}
