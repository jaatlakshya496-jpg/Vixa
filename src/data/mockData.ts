import { Product, Order, Customer, BusinessAccount, AdminUser, SupportTicket, AuditLog } from '../types';

export const initialProducts: Product[] = [
  {
    id: 'p-1',
    name: 'Banarasi Handloom Silk Saree',
    sku: 'BNR-SLK-01',
    category: 'Apparel & Fashion',
    price: 4999,
    stock: 28,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=300&q=80',
    sales: 0
  },
  {
    id: 'p-2',
    name: 'Digital E-Book: Master Indian Small Business GST & Accounting',
    sku: 'DIG-GST-02',
    category: 'Digital Products',
    price: 499,
    stock: 9999,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=300&q=80',
    sales: 0
  }
];

// Completely empty real data arrays (no demo or sample customers/orders)
export const initialOrders: Order[] = [];

export const initialCustomers: Customer[] = [];

export const initialBusinessAccounts: BusinessAccount[] = [
  {
    id: 'bus-1',
    businessName: 'Mumbai Spice & Loom Co.',
    ownerName: 'Lakshya Malik',
    email: 'jaatlakshya496@gmail.com',
    phone: '',
    plan: 'Enterprise',
    status: 'Active',
    verified: true,
    joinedDate: 'Jan 2025',
    revenue: 0
  }
];

export const initialAdminUsers: AdminUser[] = [
  {
    id: 'adm-1',
    name: 'Lakshya Malik',
    email: 'jaatlakshya496@gmail.com',
    role: 'Super Admin',
    status: 'Active',
    lastLogin: 'Just now'
  }
];

export const initialSupportTickets: SupportTicket[] = [];

export const initialAuditLogs: AuditLog[] = [];
