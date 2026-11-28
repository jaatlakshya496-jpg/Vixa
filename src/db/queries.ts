import { and, asc, desc, eq, isNull, or } from 'drizzle-orm';
import { db } from './index.ts';
import { isOwnerEmail } from '../lib/owner.ts';
import {
  analyticsEvents,
  customers,
  enquiries,
  orders,
  products,
  stores,
  users,
} from './schema.ts';

export async function getStoresForOwner(ownerUid: string) {
  try {
    return await db
      .select()
      .from(stores)
      .where(eq(stores.ownerUid, ownerUid))
      .orderBy(desc(stores.createdAt));
  } catch (error) {
    console.error('Database query failed in getStoresForOwner:', error);
    throw new Error('Failed to load stores from database.', { cause: error });
  }
}

export async function resolveOwnedStore(ownerUid: string, requestedStoreId?: string) {
  try {
    const ownedStores = await db
      .select()
      .from(stores)
      .where(eq(stores.ownerUid, ownerUid))
      .orderBy(desc(stores.createdAt));

    if (ownedStores.length === 0) {
      return null;
    }

    if (requestedStoreId && requestedStoreId.trim()) {
      const matched = ownedStores.find((s) => s.id === requestedStoreId.trim());
      if (matched) return matched;
    }
    return ownedStores[0];
  } catch (error) {
    console.error('Database query failed in resolveOwnedStore:', error);
    throw new Error('Failed to verify store ownership.', { cause: error });
  }
}

export async function updateOwnedStoreSettings(
  ownerUid: string,
  storeId: string,
  updates: {
    businessName: string;
    ownerName?: string;
    email?: string;
    phone?: string;
    gstin?: string;
    category?: string;
    city?: string;
  }
) {
  try {
    const rows = await db
      .update(stores)
      .set({
        businessName: updates.businessName,
        ...(updates.ownerName ? { ownerName: updates.ownerName } : {}),
        ...(updates.email ? { email: updates.email } : {}),
        ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
        ...(updates.gstin !== undefined ? { gstin: updates.gstin } : {}),
        ...(updates.category ? { category: updates.category } : {}),
        ...(updates.city ? { city: updates.city } : {}),
      })
      .where(and(eq(stores.id, storeId), eq(stores.ownerUid, ownerUid)))
      .returning();

    return rows[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateOwnedStoreSettings:', error);
    throw new Error('Failed to update store settings.', { cause: error });
  }
}

export async function getDashboardOverviewData(ownerUid: string, requestedStoreId?: string) {
  try {
    const store = await resolveOwnedStore(ownerUid, requestedStoreId);
    if (!store) {
      return {
        store: null,
        kpis: {
          totalSales: 0,
          platformCommission: 0,
          netEarnings: 0,
          totalOrders: 0,
          completedOrders: 0,
          pendingOrders: 0,
          cancelledOrders: 0,
          activeCustomers: 0,
          repeatCustomers: 0,
          productsCount: 0,
          lowStockCount: 0,
        },
        revenueSeries: [],
        recentOrders: [],
        recentActivity: [],
        fetchedAt: new Date().toISOString(),
      };
    }

    const [storeOrders, storeCustomers, storeProducts, storeEvents] = await Promise.all([
      db
        .select()
        .from(orders)
        .where(eq(orders.storeId, store.id))
        .orderBy(desc(orders.createdAt)),
      db
        .select()
        .from(customers)
        .where(eq(customers.storeId, store.id)),
      db
        .select()
        .from(products)
        .where(eq(products.storeId, store.id)),
      db
        .select()
        .from(analyticsEvents)
        .where(eq(analyticsEvents.storeId, store.id))
        .orderBy(desc(analyticsEvents.createdAt))
        .limit(8),
    ]);

    let totalSales = 0;
    let completedOrders = 0;
    let pendingOrders = 0;
    let cancelledOrders = 0;

    const customerOrderCounts = new Map<string, number>();
    const dailyRevenueMap = new Map<string, { revenue: number; orderCount: number }>();

    for (const ord of storeOrders) {
      if (ord.status === 'Delivered') completedOrders += 1;
      else if (ord.status === 'Processing' || ord.status === 'Shipped') pendingOrders += 1;
      else if (ord.status === 'Cancelled') cancelledOrders += 1;

      const isVerifiedPaid = ord.status !== 'Cancelled' && ord.paymentStatus === 'Paid';
      if (isVerifiedPaid) {
        totalSales += Number(ord.totalAmount) || 0;
      }

      if (ord.status !== 'Cancelled' && ord.customerId) {
        customerOrderCounts.set(
          ord.customerId,
          (customerOrderCounts.get(ord.customerId) || 0) + 1
        );
      }

      const dateKey = ord.createdAt.toISOString().slice(0, 10);
      const existingPoint = dailyRevenueMap.get(dateKey) || { revenue: 0, orderCount: 0 };
      dailyRevenueMap.set(dateKey, {
        revenue: existingPoint.revenue + (isVerifiedPaid ? Number(ord.totalAmount) || 0 : 0),
        orderCount: existingPoint.orderCount + 1,
      });
    }

    let repeatCustomers = 0;
    for (const cust of storeCustomers) {
      if ((customerOrderCounts.get(cust.id) || 0) > 1) {
        repeatCustomers += 1;
      }
    }

    const lowStockCount = storeProducts.filter((p) => p.stock <= 10).length;
    const platformCommission = Math.round(totalSales * 0.10);
    const netEarnings = totalSales - platformCommission;

    const revenueSeries = Array.from(dailyRevenueMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14)
      .map(([date, val]) => ({
        date,
        revenue: val.revenue,
        orderCount: val.orderCount,
      }));

    const recentOrders = storeOrders.slice(0, 5).map((ord) => ({
      id: ord.id,
      orderNumber: ord.orderNumber,
      customerName: ord.customerName,
      customerPhone: ord.customerPhone,
      itemsCount: ord.itemsCount,
      totalAmount: ord.totalAmount,
      status: ord.status,
      paymentMethod: ord.paymentMethod,
      paymentStatus: ord.paymentStatus,
      date: ord.createdAt.toISOString(),
    }));

    const recentActivity = storeEvents.map((evt) => ({
      id: evt.id,
      eventType: evt.eventType,
      identifier: evt.identifier,
      actorName: evt.actorName,
      device: evt.device,
      source: evt.source,
      createdAt: evt.createdAt.toISOString(),
    }));

    return {
      store: {
        id: store.id,
        businessName: store.businessName,
        ownerName: store.ownerName,
        email: store.email,
        phone: store.phone,
        gstin: store.gstin,
        category: store.category,
        city: store.city,
        storeSlug: store.storeSlug,
        status: store.status,
        createdAt: store.createdAt.toISOString(),
      },
      kpis: {
        totalSales,
        platformCommission,
        netEarnings,
        totalOrders: storeOrders.length,
        completedOrders,
        pendingOrders,
        cancelledOrders,
        activeCustomers: storeCustomers.length,
        repeatCustomers,
        productsCount: storeProducts.length,
        lowStockCount,
      },
      revenueSeries,
      recentOrders,
      recentActivity,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Database query failed in getDashboardOverviewData:', error);
    throw new Error('Failed to load dashboard overview from database.', { cause: error });
  }
}

export async function getStoreProducts(storeId: string) {
  try {
    return await db
      .select({
        id: products.id,
        name: products.name,
        sku: products.sku,
        category: products.category,
        price: products.price,
        stock: products.stock,
        status: products.status,
        image: products.image,
        sales: products.sales,
      })
      .from(products)
      .where(eq(products.storeId, storeId))
      .orderBy(desc(products.createdAt));
  } catch (error) {
    console.error('Database query failed in getStoreProducts:', error);
    throw new Error('Failed to load products.', { cause: error });
  }
}

export async function createStoreProduct(input: {
  id: string;
  storeId: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: string;
  image: string;
}) {
  try {
    const inserted = await db
      .insert(products)
      .values({
        ...input,
        sales: 0,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createStoreProduct:', error);
    throw new Error('Failed to create product.', { cause: error });
  }
}

export async function restockStoreProduct(storeId: string, productId: string, amount: number) {
  try {
    const found = await db
      .select()
      .from(products)
      .where(and(eq(products.id, productId), eq(products.storeId, storeId)));

    const existing = found[0];
    if (!existing) return null;

    const newStock = existing.stock + amount;
    const newStatus = newStock > 10 ? 'In Stock' : newStock > 0 ? 'Low Stock' : 'Out of Stock';

    const updated = await db
      .update(products)
      .set({ stock: newStock, status: newStatus })
      .where(and(eq(products.id, productId), eq(products.storeId, storeId)))
      .returning();

    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in restockStoreProduct:', error);
    throw new Error('Failed to restock product.', { cause: error });
  }
}

export async function deleteStoreProduct(storeId: string, productId: string) {
  try {
    const deleted = await db
      .delete(products)
      .where(and(eq(products.id, productId), eq(products.storeId, storeId)))
      .returning({ id: products.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Database delete failed in deleteStoreProduct:', error);
    throw new Error('Failed to delete product.', { cause: error });
  }
}

export async function getStoreCustomers(storeId: string) {
  try {
    const [custRows, orderRows] = await Promise.all([
      db
        .select()
        .from(customers)
        .where(eq(customers.storeId, storeId))
        .orderBy(desc(customers.createdAt)),
      db.select().from(orders).where(eq(orders.storeId, storeId)),
    ]);

    const orderStats = new Map<
      string,
      { totalOrders: number; totalSpent: number; lastActive: Date }
    >();

    for (const ord of orderRows) {
      if (!ord.customerId) continue;
      const cur = orderStats.get(ord.customerId) || {
        totalOrders: 0,
        totalSpent: 0,
        lastActive: ord.createdAt,
      };
      const spent =
        ord.status !== 'Cancelled' && ord.paymentStatus === 'Paid'
          ? Number(ord.totalAmount) || 0
          : 0;
      orderStats.set(ord.customerId, {
        totalOrders: cur.totalOrders + 1,
        totalSpent: cur.totalSpent + spent,
        lastActive: ord.createdAt > cur.lastActive ? ord.createdAt : cur.lastActive,
      });
    }

    return custRows.map((c) => {
      const stats = orderStats.get(c.id);
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        city: c.city,
        tier: c.tier,
        createdAt: c.createdAt.toISOString(),
        totalOrders: stats?.totalOrders ?? 0,
        totalSpent: stats?.totalSpent ?? 0,
        lastActive: (stats?.lastActive ?? c.createdAt).toISOString(),
      };
    });
  } catch (error) {
    console.error('Database query failed in getStoreCustomers:', error);
    throw new Error('Failed to load customers.', { cause: error });
  }
}

export async function registerStoreCustomer(input: {
  storeId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
}) {
  try {
    const storeCustomers = await db
      .select()
      .from(customers)
      .where(eq(customers.storeId, input.storeId));

    const normalizedEmail = input.email.trim().toLowerCase();
    const duplicate = storeCustomers.find(
      (c) => c.email.trim().toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      return { conflict: true as const };
    }

    const id = `cust-${Date.now()}`;
    const inserted = await db
      .insert(customers)
      .values({
        id,
        storeId: input.storeId,
        name: input.name,
        email: normalizedEmail,
        phone: input.phone,
        city: input.city,
        tier: 'Bronze',
      })
      .returning();

    const created = inserted[0];

    await db.insert(analyticsEvents).values({
      id: `evt-${Date.now()}`,
      storeId: input.storeId,
      eventType: 'customer_registered',
      identifier: created.id,
      actorName: created.name,
      device: 'desktop',
      source: 'direct',
    });

    return {
      conflict: false as const,
      customer: {
        id: created.id,
        name: created.name,
        email: created.email,
        phone: created.phone,
        city: created.city,
        totalOrders: 0,
        totalSpent: 0,
        lastActive: created.createdAt.toISOString(),
        tier: created.tier,
      },
    };
  } catch (error) {
    console.error('Database insert failed in registerStoreCustomer:', error);
    throw new Error('Failed to register customer.', { cause: error });
  }
}

export async function getStoreOrders(storeId: string) {
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.storeId, storeId))
      .orderBy(desc(orders.createdAt));

    return rows.map((ord) => ({
      id: ord.id,
      orderNumber: ord.orderNumber,
      customerName: ord.customerName,
      customerPhone: ord.customerPhone,
      itemsCount: ord.itemsCount,
      totalAmount: ord.totalAmount,
      status: ord.status,
      paymentMethod: ord.paymentMethod,
      paymentStatus: ord.paymentStatus,
      date: ord.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Database query failed in getStoreOrders:', error);
    throw new Error('Failed to load orders.', { cause: error });
  }
}

export async function createStoreOrder(input: {
  storeId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerCity: string;
  itemsCount: number;
  totalAmount: number;
  paymentMethod: string;
}) {
  try {
    const normalizedEmail = input.customerEmail.trim().toLowerCase();
    const normalizedPhone = input.customerPhone.trim();

    let existingCustomerId: string | undefined;
    if (normalizedEmail) {
      const byEmail = await db
        .select()
        .from(customers)
        .where(and(eq(customers.storeId, input.storeId), eq(customers.email, normalizedEmail)));
      existingCustomerId = byEmail[0]?.id;
    } else if (normalizedPhone) {
      const byPhone = await db
        .select()
        .from(customers)
        .where(and(eq(customers.storeId, input.storeId), eq(customers.phone, normalizedPhone)));
      existingCustomerId = byPhone[0]?.id;
    }

    let customerId = existingCustomerId;
    if (!customerId) {
      const newCustId = `cust-${Date.now()}`;
      const insertedCust = await db
        .insert(customers)
        .values({
          id: newCustId,
          storeId: input.storeId,
          name: input.customerName,
          email: normalizedEmail,
          phone: normalizedPhone,
          city: input.customerCity,
          tier: 'Bronze',
        })
        .returning();
      customerId = insertedCust[0].id;
    }

    const orderId = `ord-${Date.now()}`;
    const orderNumber = `VYP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const paymentStatus = input.paymentMethod === 'COD' ? 'Pending' : 'Paid';

    const insertedOrder = await db
      .insert(orders)
      .values({
        id: orderId,
        storeId: input.storeId,
        customerId,
        orderNumber,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        itemsCount: input.itemsCount,
        totalAmount: input.totalAmount,
        status: 'Processing',
        paymentMethod: input.paymentMethod,
        paymentStatus,
      })
      .returning();

    const ord = insertedOrder[0];

    const custOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.customerId, customerId));
    const verifiedSpent = custOrders
      .filter((o) => o.status !== 'Cancelled' && o.paymentStatus === 'Paid')
      .reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
    const newTier = verifiedSpent >= 25000 ? 'Gold' : verifiedSpent >= 10000 ? 'Silver' : 'Bronze';
    await db.update(customers).set({ tier: newTier }).where(eq(customers.id, customerId));

    await db.insert(analyticsEvents).values({
      id: `evt-${Date.now()}`,
      storeId: input.storeId,
      eventType: 'purchase_completed',
      identifier: orderNumber,
      actorName: input.customerName,
      device: 'desktop',
      source: 'direct',
    });

    return {
      id: ord.id,
      orderNumber: ord.orderNumber,
      customerName: ord.customerName,
      customerPhone: ord.customerPhone,
      itemsCount: ord.itemsCount,
      totalAmount: ord.totalAmount,
      status: ord.status,
      paymentMethod: ord.paymentMethod,
      paymentStatus: ord.paymentStatus,
      date: ord.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Database insert failed in createStoreOrder:', error);
    throw new Error('Failed to create order.', { cause: error });
  }
}

export async function updateStoreOrderStatus(
  storeId: string,
  orderId: string,
  status: string
) {
  try {
    const updated = await db
      .update(orders)
      .set({
        status,
        ...(status === 'Delivered' ? { paymentStatus: 'Paid' } : {}),
      })
      .where(and(eq(orders.id, orderId), eq(orders.storeId, storeId)))
      .returning();

    if (updated.length === 0) return null;

    await db.insert(analyticsEvents).values({
      id: `evt-${Date.now()}`,
      storeId,
      eventType: 'order_status_updated',
      identifier: `${orderId}:${status}`,
      actorName: 'Merchant',
      device: 'desktop',
      source: 'direct',
    });

    return updated[0];
  } catch (error) {
    console.error('Database update failed in updateStoreOrderStatus:', error);
    throw new Error('Failed to update order status.', { cause: error });
  }
}

export async function getStoreEvents(storeId: string) {
  try {
    const rows = await db
      .select()
      .from(analyticsEvents)
      .where(eq(analyticsEvents.storeId, storeId))
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(100);

    return rows.map((evt) => ({
      id: evt.id,
      eventType: evt.eventType,
      identifier: evt.identifier,
      actorName: evt.actorName,
      device: evt.device,
      source: evt.source,
      timestamp: evt.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Database query failed in getStoreEvents:', error);
    throw new Error('Failed to load activity events.', { cause: error });
  }
}

export async function createStoreEvent(input: {
  storeId: string;
  eventType: string;
  identifier: string | null;
  actorName: string | null;
  device: string;
  source: string;
}) {
  try {
    const id = `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const inserted = await db
      .insert(analyticsEvents)
      .values({
        id,
        storeId: input.storeId,
        eventType: input.eventType,
        identifier: input.identifier,
        actorName: input.actorName,
        device: input.device,
        source: input.source,
      })
      .returning();

    const evt = inserted[0];
    return {
      id: evt.id,
      eventType: evt.eventType,
      timestamp: evt.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Database insert failed in createStoreEvent:', error);
    throw new Error('Failed to record analytics event.', { cause: error });
  }
}

function isPrimaryOwnerAccount(email?: string): boolean {
  return isOwnerEmail(email);
}

export async function createEnquiryRecord(input: {
  id: string;
  storeId: string | null;
  recipientEmail: string;
  eventType: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  metadata?: Record<string, unknown>;
  emailStatus: string;
  deliveryProvider: string;
  supabaseSynced: string;
}) {
  try {
    const inserted = await db
      .insert(enquiries)
      .values({
        id: input.id,
        storeId: input.storeId,
        recipientEmail: input.recipientEmail,
        eventType: input.eventType,
        senderName: input.senderName,
        senderEmail: input.senderEmail,
        subject: input.subject,
        message: input.message,
        metadata: JSON.stringify(input.metadata ?? {}),
        emailStatus: input.emailStatus,
        deliveryProvider: input.deliveryProvider,
        supabaseSynced: input.supabaseSynced,
        status: 'Unread',
      })
      .returning();

    const row = inserted[0];
    return {
      id: row.id,
      storeId: row.storeId,
      recipientEmail: row.recipientEmail,
      eventType: row.eventType,
      senderName: row.senderName,
      senderEmail: row.senderEmail,
      subject: row.subject,
      message: row.message,
      metadata: JSON.parse(row.metadata || '{}') as Record<string, unknown>,
      emailStatus: row.emailStatus,
      deliveryProvider: row.deliveryProvider,
      supabaseSynced: row.supabaseSynced,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('Database insert failed in createEnquiryRecord:', error);
    throw new Error('Failed to save enquiry.', { cause: error });
  }
}

export async function getEnquiriesForOwner(
  ownerUid: string,
  ownerEmail: string,
  requestedStoreId?: string
) {
  try {
    const store = await resolveOwnedStore(ownerUid, requestedStoreId);
    const isOwner = isPrimaryOwnerAccount(ownerEmail) || isPrimaryOwnerAccount(store?.email);

    let rows;
    if (store && isOwner) {
      rows = await db
        .select()
        .from(enquiries)
        .where(
          or(
            eq(enquiries.storeId, store.id),
            isNull(enquiries.storeId)
          )
        )
        .orderBy(desc(enquiries.createdAt))
        .limit(100);
    } else if (store) {
      rows = await db
        .select()
        .from(enquiries)
        .where(eq(enquiries.storeId, store.id))
        .orderBy(desc(enquiries.createdAt))
        .limit(100);
    } else if (isOwner) {
      rows = await db
        .select()
        .from(enquiries)
        .where(isNull(enquiries.storeId))
        .orderBy(desc(enquiries.createdAt))
        .limit(100);
    } else {
      return [];
    }

    return rows.map((row) => {
      let parsedMeta: Record<string, unknown> = {};
      try {
        parsedMeta = JSON.parse(row.metadata || '{}');
      } catch {
        parsedMeta = {};
      }
      return {
        id: row.id,
        storeId: row.storeId,
        recipientEmail: row.recipientEmail,
        eventType: row.eventType,
        senderName: row.senderName,
        senderEmail: row.senderEmail,
        subject: row.subject,
        message: row.message,
        metadata: parsedMeta,
        emailStatus: row.emailStatus,
        deliveryProvider: row.deliveryProvider,
        supabaseSynced: row.supabaseSynced,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
      };
    });
  } catch (error) {
    console.error('Database query failed in getEnquiriesForOwner:', error);
    throw new Error('Failed to load enquiries.', { cause: error });
  }
}

export async function updateEnquiryStatus(
  ownerUid: string,
  ownerEmail: string,
  enquiryId: string,
  status: string
) {
  try {
    const store = await resolveOwnedStore(ownerUid);
    const isOwner = isPrimaryOwnerAccount(ownerEmail) || isPrimaryOwnerAccount(store?.email);

    const existing = await db
      .select()
      .from(enquiries)
      .where(eq(enquiries.id, enquiryId));
    const row = existing[0];
    if (!row) return null;

    const ownsStoreRow = store && row.storeId === store.id;
    const ownsPublicRow = row.storeId === null && isOwner;
    if (!ownsStoreRow && !ownsPublicRow) {
      return null;
    }

    const updated = await db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, enquiryId))
      .returning();

    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateEnquiryStatus:', error);
    throw new Error('Failed to update enquiry status.', { cause: error });
  }
}

export async function markEnquirySupabaseSynced(
  enquiryId: string,
  supabaseSynced: string
) {
  try {
    const updated = await db
      .update(enquiries)
      .set({ supabaseSynced })
      .where(eq(enquiries.id, enquiryId))
      .returning({ id: enquiries.id, supabaseSynced: enquiries.supabaseSynced });
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in markEnquirySupabaseSynced:', error);
    return null;
  }
}

export async function resolvePublicStoreForCustomerPortal(storeSlug?: string) {
  try {
    if (storeSlug && storeSlug.trim()) {
      const matched = await db
        .select()
        .from(stores)
        .where(eq(stores.storeSlug, storeSlug.trim()));
      if (matched[0]) return matched[0];
    }

    const allStores = await db.select().from(stores).orderBy(asc(stores.createdAt));
    const ownerStore = allStores.find((s) => isOwnerEmail(s.email));
    if (ownerStore) return ownerStore;
    if (allStores[0]) return allStores[0];

    // Ensure a primary public storefront exists so visiting customers can register & upload products seamlessly
    const systemUid = 'vyapaarx-owner-portal';
    await db
      .insert(users)
      .values({
        uid: systemUid,
        email: 'jaatlakshya496@gmail.com',
        displayName: 'VYAPAARX Store Owner',
      })
      .onConflictDoNothing({ target: users.uid });

    const created = await db
      .insert(stores)
      .values({
        id: 'store-vyapaarx-main',
        ownerUid: systemUid,
        businessName: 'VYAPAARX Merchant Store',
        ownerName: 'Store Owner',
        email: 'jaatlakshya496@gmail.com',
        phone: '',
        gstin: '',
        category: 'Multi-Category Retail',
        city: 'Mumbai',
        storeSlug: 'vyapaarx-merchant-store',
        status: 'Active',
      })
      .onConflictDoNothing({ target: stores.id })
      .returning();

    if (created[0]) return created[0];
    const fallback = await db.select().from(stores).orderBy(asc(stores.createdAt));
    return fallback[0] ?? null;
  } catch (error) {
    console.error('Failed to resolve public store:', error);
    throw new Error('Failed to locate storefront.', { cause: error });
  }
}

export async function createCustomerProfilePublic(input: {
  storeId: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  avatarUrl?: string;
}) {
  try {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existingRows = await db
      .select()
      .from(customers)
      .where(and(eq(customers.storeId, input.storeId), eq(customers.email, normalizedEmail)));

    let customerRow = existingRows[0];
    let alreadyExists = false;

    if (customerRow) {
      alreadyExists = true;
      const updated = await db
        .update(customers)
        .set({
          name: input.name,
          ...(input.phone ? { phone: input.phone } : {}),
          ...(input.city ? { city: input.city } : {}),
        })
        .where(eq(customers.id, customerRow.id))
        .returning();
      customerRow = updated[0] ?? customerRow;
    } else {
      const id = `cust-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const inserted = await db
        .insert(customers)
        .values({
          id,
          storeId: input.storeId,
          name: input.name,
          email: normalizedEmail,
          phone: input.phone || '',
          city: input.city || 'India',
          tier: 'Bronze',
        })
        .returning();
      customerRow = inserted[0];
    }

    await db.insert(analyticsEvents).values({
      id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      storeId: input.storeId,
      eventType: alreadyExists ? 'customer_profile_updated' : 'customer_profile_created',
      identifier: input.avatarUrl || customerRow.email,
      actorName: customerRow.name,
      device: 'web',
      source: 'customer_portal',
    });

    return {
      alreadyExists,
      customer: {
        id: customerRow.id,
        name: customerRow.name,
        email: customerRow.email,
        phone: customerRow.phone,
        city: customerRow.city,
        tier: customerRow.tier,
        createdAt: customerRow.createdAt.toISOString(),
      },
    };
  } catch (error) {
    console.error('Database error in createCustomerProfilePublic:', error);
    throw new Error('Failed to save customer profile.', { cause: error });
  }
}

export async function getPublicCustomerCatalogProducts() {
  try {
    const [prodRows, storeRows] = await Promise.all([
      db
        .select({
          id: products.id,
          storeId: products.storeId,
          name: products.name,
          sku: products.sku,
          category: products.category,
          price: products.price,
          stock: products.stock,
          status: products.status,
          image: products.image,
          sales: products.sales,
          createdAt: products.createdAt,
        })
        .from(products)
        .orderBy(desc(products.createdAt))
        .limit(24),
      db
        .select({
          id: stores.id,
          businessName: stores.businessName,
          storeSlug: stores.storeSlug,
        })
        .from(stores),
    ]);

    const storeMap = new Map(storeRows.map((s) => [s.id, s]));
    return prodRows.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category,
      price: p.price,
      stock: p.stock,
      status: p.status,
      image: p.image,
      sales: p.sales,
      storeName: storeMap.get(p.storeId)?.businessName || 'VYAPAARX Store',
      createdAt: p.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to load public catalog products:', error);
    return [];
  }
}

export async function getPublicPlatformHighlights() {
  try {
    const [prodRows, custRows, eventRows] = await Promise.all([
      db.select({ id: products.id }).from(products),
      db.select({ id: customers.id }).from(customers),
      db
        .select({
          id: analyticsEvents.id,
          eventType: analyticsEvents.eventType,
          source: analyticsEvents.source,
          createdAt: analyticsEvents.createdAt,
        })
        .from(analyticsEvents)
        .orderBy(desc(analyticsEvents.createdAt))
        .limit(5),
    ]);

    return {
      productsCount: prodRows.length,
      profilesCount: custRows.length,
      recentUpdates: eventRows.map((e) => ({
        id: e.id,
        label:
          e.eventType === 'customer_profile_created'
            ? 'New customer profile activated'
            : e.eventType === 'customer_product_uploaded'
            ? 'New product photo uploaded to storefront'
            : e.eventType === 'purchase_completed'
            ? 'New store order placed'
            : e.eventType.replace(/_/g, ' '),
        source: e.source,
        timestamp: e.createdAt.toISOString(),
      })),
    };
  } catch (error) {
    console.error('Failed to load public highlights:', error);
    return {
      productsCount: 0,
      profilesCount: 0,
      recentUpdates: [],
    };
  }
}

export async function updateBusinessAccountStatus(
  storeId: string,
  status: 'Active' | 'Pending Verification' | 'Suspended'
) {
  try {
    const updated = await db
      .update(stores)
      .set({ status })
      .where(eq(stores.id, storeId))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Failed to update business status:', error);
    throw new Error('Failed to update business status.', { cause: error });
  }
}

export async function getPlatformAdminOverview() {
  try {
    const [allUsers, allStores, allCustomers, allProducts, allOrders, allEvents, allEnquiries] =
      await Promise.all([
        db.select().from(users).orderBy(desc(users.createdAt)),
        db.select().from(stores).orderBy(desc(stores.createdAt)),
        db.select().from(customers).orderBy(desc(customers.createdAt)),
        db.select().from(products).orderBy(desc(products.createdAt)),
        db.select().from(orders).orderBy(desc(orders.createdAt)),
        db.select().from(analyticsEvents).orderBy(desc(analyticsEvents.createdAt)).limit(150),
        db.select().from(enquiries).orderBy(desc(enquiries.createdAt)).limit(100),
      ]);

    const storeMap = new Map(allStores.map((s) => [s.id, s]));

    let totalRevenue = 0;
    const revenueByStore = new Map<string, number>();
    const ordersCountByStore = new Map<string, number>();
    const ordersCountByCustomer = new Map<string, number>();
    const spentByCustomer = new Map<string, number>();
    const monthlyRevMap = new Map<string, number>();

    for (const ord of allOrders) {
      ordersCountByStore.set(ord.storeId, (ordersCountByStore.get(ord.storeId) || 0) + 1);
      const isPaid = ord.status !== 'Cancelled' && ord.paymentStatus === 'Paid';
      const amt = Number(ord.totalAmount) || 0;
      if (isPaid) {
        totalRevenue += amt;
        revenueByStore.set(ord.storeId, (revenueByStore.get(ord.storeId) || 0) + amt);
        const monthKey = ord.createdAt.toISOString().slice(0, 7);
        monthlyRevMap.set(monthKey, (monthlyRevMap.get(monthKey) || 0) + amt);
      }
      if (ord.customerId) {
        ordersCountByCustomer.set(
          ord.customerId,
          (ordersCountByCustomer.get(ord.customerId) || 0) + 1
        );
        if (isPaid) {
          spentByCustomer.set(ord.customerId, (spentByCustomer.get(ord.customerId) || 0) + amt);
        }
      }
    }

    const productsCountByStore = new Map<string, number>();
    for (const p of allProducts) {
      productsCountByStore.set(p.storeId, (productsCountByStore.get(p.storeId) || 0) + 1);
    }

    const customersCountByStore = new Map<string, number>();
    for (const c of allCustomers) {
      customersCountByStore.set(c.storeId, (customersCountByStore.get(c.storeId) || 0) + 1);
    }

    const businesses = allStores.map((s) => ({
      id: s.id,
      businessName: s.businessName,
      ownerName: s.ownerName,
      email: s.email,
      city: s.city,
      category: s.category,
      storeSlug: s.storeSlug,
      status: s.status as 'Active' | 'Pending Verification' | 'Suspended',
      verified: s.status === 'Active',
      plan: 'Growth' as const,
      revenue: revenueByStore.get(s.id) || 0,
      ordersCount: ordersCountByStore.get(s.id) || 0,
      customersCount: customersCountByStore.get(s.id) || 0,
      productsCount: productsCountByStore.get(s.id) || 0,
      createdAt: s.createdAt.toISOString(),
    }));

    const customersList = allCustomers.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      city: c.city,
      tier: c.tier,
      storeId: c.storeId,
      storeName: storeMap.get(c.storeId)?.businessName || 'VYAPAARX Store',
      totalOrders: ordersCountByCustomer.get(c.id) || 0,
      totalSpent: spentByCustomer.get(c.id) || 0,
      createdAt: c.createdAt.toISOString(),
    }));

    const productsList = allProducts.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category,
      price: p.price,
      stock: p.stock,
      status: p.status,
      image: p.image,
      sales: p.sales,
      storeName: storeMap.get(p.storeId)?.businessName || 'VYAPAARX Store',
      createdAt: p.createdAt.toISOString(),
    }));

    type ActivityEntry = {
      id: string;
      type: string;
      title: string;
      actorName: string;
      actorEmail: string;
      storeName: string;
      detail: string;
      imageUrl?: string;
      source: string;
      timestamp: string;
    };

    const activityItems: ActivityEntry[] = [];

    for (const evt of allEvents) {
      const stName = storeMap.get(evt.storeId)?.businessName || 'VYAPAARX Store';
      const isUploadUrl =
        typeof evt.identifier === 'string' &&
        (evt.identifier.startsWith('/uploads/') || evt.identifier.startsWith('http'));
      activityItems.push({
        id: evt.id,
        type: evt.eventType,
        title: evt.eventType.replace(/_/g, ' '),
        actorName: evt.actorName || 'Visitor',
        actorEmail: !isUploadUrl && evt.identifier?.includes('@') ? evt.identifier : '',
        storeName: stName,
        detail: isUploadUrl
          ? 'Uploaded image asset'
          : evt.identifier || `${evt.device} • ${evt.source}`,
        imageUrl: isUploadUrl ? evt.identifier || undefined : undefined,
        source: evt.source,
        timestamp: evt.createdAt.toISOString(),
      });
    }

    for (const enq of allEnquiries) {
      let meta: Record<string, unknown> = {};
      try {
        meta = JSON.parse(enq.metadata || '{}');
      } catch {
        meta = {};
      }
      const metaImage = typeof meta.imageUrl === 'string' ? meta.imageUrl : undefined;
      activityItems.push({
        id: `act-${enq.id}`,
        type: enq.eventType,
        title: enq.subject,
        actorName: enq.senderName,
        actorEmail: enq.senderEmail,
        storeName:
          (enq.storeId ? storeMap.get(enq.storeId)?.businessName : undefined) || 'Public Portal',
        detail: enq.message,
        imageUrl: metaImage,
        source: enq.deliveryProvider,
        timestamp: enq.createdAt.toISOString(),
      });
    }

    activityItems.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

    const revenueSeries = Array.from(monthlyRevMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, revenue]) => ({ month, revenue }));

    const pendingKycCount = businesses.filter((b) => !b.verified).length;
    const unreadEnquiries = allEnquiries.filter((e) => e.status === 'Unread').length;

    return {
      stats: {
        totalUsers: allUsers.length,
        totalBusinesses: businesses.length,
        totalCustomers: customersList.length,
        totalProducts: productsList.length,
        totalOrders: allOrders.length,
        totalRevenue,
        pendingKycCount,
        unreadEnquiries,
      },
      users: allUsers.map((u) => ({
        id: u.uid,
        name: u.displayName || u.email.split('@')[0] || 'Merchant',
        email: u.email,
        role: isOwnerEmail(u.email) ? 'Platform Owner' : 'Merchant User',
        status: 'Active',
        joined: u.createdAt.toISOString(),
      })),
      businesses,
      customers: customersList,
      products: productsList,
      customerActivity: activityItems.slice(0, 120),
      revenueSeries,
      enquiries: allEnquiries.map((row) => ({
        id: row.id,
        eventType: row.eventType,
        senderName: row.senderName,
        senderEmail: row.senderEmail,
        subject: row.subject,
        message: row.message,
        emailStatus: row.emailStatus,
        status: row.status,
        createdAt: row.createdAt.toISOString(),
      })),
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Database query failed in getPlatformAdminOverview:', error);
    throw new Error('Failed to load Super Admin overview from database.', { cause: error });
  }
}
