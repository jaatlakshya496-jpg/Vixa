import { Product, Order, Customer, BusinessAccount, AdminUser, SupportTicket, AuditLog } from '../types';

export const initialProducts: Product[] = [];

// Completely empty real data arrays (no demo or sample customers/orders/products)
export const initialOrders: Order[] = [];

export const initialCustomers: Customer[] = [];

export const initialBusinessAccounts: BusinessAccount[] = [];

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
