import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Product, Order, Customer } from '../types';
import { useAuth } from './AuthContext';

export interface VendorStore {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  gstin?: string;
  category: string;
  city: string;
  storeSlug: string;
  status: 'Active' | 'Pending Verification' | 'Suspended';
  verified?: boolean;
}

export interface CommissionRecord {
  id: string;
  orderNumber: string;
  storeName: string;
  grossAmount: number;
  commissionAmount: number; // 10%
  sellerEarnings: number; // 90%
  date: string;
  status: 'Settled' | 'Pending';
}

export interface TrackingEvent {
  id: string;
  eventType: string;
  identifier?: string;
  actorName?: string;
  timestamp: string;
  device: string;
  source: string;
}

interface StoreContextType {
  stores: VendorStore[];
  activeStore: VendorStore | null;
  products: Product[];
  orders: Order[];
  customers: Customer[];
  commissionLedger: CommissionRecord[];
  events: TrackingEvent[];
  loading: boolean;
  error: string | null;
  activeRole: 'customer' | 'seller' | 'admin';
  dateFilter: string;
  setDateFilter: (filter: string) => void;
  setActiveRole: (role: 'customer' | 'seller' | 'admin') => void;
  refreshAll: () => Promise<void>;
  registerVendorStore: (store: Omit<VendorStore, 'id' | 'status' | 'verified'>) => void;
  updateStoreSettings: (id: string, data: Partial<VendorStore>) => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'sales'>) => Promise<void>;
  restockProduct: (id: string, amount?: number) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  registerCustomer: (customer: { name: string; email: string; phone: string; city: string }) => Promise<void>;
  placeOrder: (order: { customerName: string; customerPhone: string; customerEmail?: string; customerCity?: string; itemsCount: number; totalAmount: number; paymentMethod: Order['paymentMethod'] }) => Promise<void>;
  updateOrderStatus: (id: string, status: Order['status']) => Promise<void>;
  verifyVendor: (id: string, verified: boolean) => void;
  exportCsv: <T extends object>(filename: string, data: T[]) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { user, token, loading: authLoading, authFetch } = useAuth();
  const [stores, setStores] = useState<VendorStore[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [events, setEvents] = useState<TrackingEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<'customer' | 'seller' | 'admin'>('seller');
  const [dateFilter, setDateFilter] = useState('30days');

  const refreshAll = useCallback(async () => {
    if (!user || !token) {
      setStores([]);
      setProducts([]);
      setOrders([]);
      setCustomers([]);
      setEvents([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const storesRes = await authFetch('/api/stores');
      if (!storesRes.ok) {
        throw new Error('Failed to load store data from database');
      }
      const storesData: VendorStore[] = await storesRes.json();
      setStores(storesData);

      const storeQuery = storesData[0]?.id ? `?storeId=${encodeURIComponent(storesData[0].id)}` : '';

      const [productsRes, ordersRes, customersRes, eventsRes] = await Promise.all([
        authFetch(`/api/products${storeQuery}`),
        authFetch(`/api/orders${storeQuery}`),
        authFetch(`/api/customers${storeQuery}`),
        authFetch(`/api/events${storeQuery}`),
      ]);

      if (!productsRes.ok || !ordersRes.ok || !customersRes.ok) {
        throw new Error('Failed to fetch store data from database');
      }

      const [productsData, ordersData, customersData, eventsData] = await Promise.all([
        productsRes.json(),
        ordersRes.json(),
        customersRes.json(),
        eventsRes.ok ? eventsRes.json() : Promise.resolve([]),
      ]);

      setProducts(productsData);
      setOrders(ordersData);
      setCustomers(customersData);
      setEvents(eventsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach server database');
    } finally {
      setLoading(false);
    }
  }, [user, token, authFetch]);

  useEffect(() => {
    if (!authLoading) {
      refreshAll();
    }
  }, [authLoading, refreshAll]);

  const activeStore = stores[0] ?? null;

  const commissionLedger: CommissionRecord[] = orders
    .filter(o => o.status !== 'Cancelled')
    .map(o => {
      const commission = Math.round(o.totalAmount * 0.10);
      return {
        id: `com-${o.id}`,
        orderNumber: o.orderNumber,
        storeName: activeStore?.businessName || 'Store',
        grossAmount: o.totalAmount,
        commissionAmount: commission,
        sellerEarnings: o.totalAmount - commission,
        date: o.date,
        status: o.status === 'Delivered' ? 'Settled' : 'Pending',
      };
    });

  const registerVendorStore = (storeData: Omit<VendorStore, 'id' | 'status' | 'verified'>) => {
    const newStore: VendorStore = {
      id: `store-${Date.now()}`,
      ...storeData,
      status: 'Active',
      verified: true,
    };
    setStores(prev => [newStore, ...prev]);
  };

  const updateStoreSettings = async (id: string, data: Partial<VendorStore>) => {
    const res = await authFetch(`/api/stores/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update store settings');
    await refreshAll();
  };

  const addProduct = async (prodData: Omit<Product, 'id' | 'sales'>) => {
    const res = await authFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...prodData, storeId: activeStore?.id }),
    });
    if (!res.ok) throw new Error('Failed to create product');
    await refreshAll();
  };

  const restockProduct = async (id: string, amount = 50) => {
    const res = await authFetch(`/api/products/${encodeURIComponent(id)}/restock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storeId: activeStore?.id, amount }),
    });
    if (!res.ok) throw new Error('Failed to restock product');
    await refreshAll();
  };

  const deleteProduct = async (id: string) => {
    const storeParam = activeStore?.id ? `?storeId=${encodeURIComponent(activeStore.id)}` : '';
    const res = await authFetch(`/api/products/${encodeURIComponent(id)}${storeParam}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete product');
    await refreshAll();
  };

  const registerCustomer = async (custData: { name: string; email: string; phone: string; city: string }) => {
    const res = await authFetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...custData, storeId: activeStore?.id }),
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      throw new Error(payload.error || 'Failed to register customer');
    }
    await refreshAll();
  };

  const placeOrder = async (orderData: { customerName: string; customerPhone: string; customerEmail?: string; customerCity?: string; itemsCount: number; totalAmount: number; paymentMethod: Order['paymentMethod'] }) => {
    const res = await authFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...orderData, storeId: activeStore?.id }),
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      throw new Error(payload.error || 'Failed to create order');
    }
    await refreshAll();
  };

  const updateOrderStatus = async (id: string, status: Order['status']) => {
    const res = await authFetch(`/api/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storeId: activeStore?.id, status }),
    });
    if (!res.ok) throw new Error('Failed to update order status');
    await refreshAll();
  };

  const verifyVendor = (id: string, verified: boolean) => {
    setStores(prev => prev.map(s => s.id === id ? { ...s, verified, status: verified ? 'Active' : 'Suspended' } : s));
  };

  const exportCsv = <T extends object>(filename: string, data: T[]) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj as Record<string, unknown>).map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <StoreContext.Provider value={{
      stores, activeStore, products, orders, customers, commissionLedger, events,
      loading, error, activeRole, dateFilter, setDateFilter, setActiveRole,
      refreshAll, registerVendorStore, updateStoreSettings, addProduct, restockProduct,
      deleteProduct, registerCustomer, placeOrder, updateOrderStatus, verifyVendor, exportCsv,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
}
