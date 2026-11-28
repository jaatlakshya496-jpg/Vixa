import { relations } from 'drizzle-orm';
import {
  doublePrecision,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const stores = pgTable(
  'stores',
  {
    id: text('id').primaryKey(),
    ownerUid: text('owner_uid')
      .notNull()
      .references(() => users.uid, { onDelete: 'cascade' }),
    businessName: text('business_name').notNull(),
    ownerName: text('owner_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    gstin: text('gstin').notNull().default(''),
    category: text('category').notNull(),
    city: text('city').notNull(),
    storeSlug: text('store_slug').notNull().unique(),
    status: text('status').notNull().default('Active'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_stores_owner_uid').on(table.ownerUid)]
);

export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    storeId: text('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    sku: text('sku').notNull(),
    category: text('category').notNull(),
    price: doublePrecision('price').notNull(),
    stock: integer('stock').notNull(),
    status: text('status').notNull(),
    image: text('image').notNull(),
    sales: integer('sales').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_products_store').on(table.storeId)]
);

export const customers = pgTable(
  'customers',
  {
    id: text('id').primaryKey(),
    storeId: text('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    city: text('city').notNull().default('India'),
    tier: text('tier').notNull().default('Bronze'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_customers_store').on(table.storeId)]
);

export const orders = pgTable(
  'orders',
  {
    id: text('id').primaryKey(),
    storeId: text('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    customerId: text('customer_id').references(() => customers.id, {
      onDelete: 'set null',
    }),
    orderNumber: text('order_number').notNull().unique(),
    customerName: text('customer_name').notNull(),
    customerPhone: text('customer_phone').notNull(),
    itemsCount: integer('items_count').notNull(),
    totalAmount: doublePrecision('total_amount').notNull(),
    status: text('status').notNull().default('Processing'),
    paymentMethod: text('payment_method').notNull(),
    paymentStatus: text('payment_status').notNull().default('Paid'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_orders_store_created').on(table.storeId, table.createdAt)]
);

export const analyticsEvents = pgTable(
  'analytics_events',
  {
    id: text('id').primaryKey(),
    storeId: text('store_id')
      .notNull()
      .references(() => stores.id, { onDelete: 'cascade' }),
    eventType: text('event_type').notNull(),
    identifier: text('identifier'),
    actorName: text('actor_name'),
    device: text('device').notNull().default('desktop'),
    source: text('source').notNull().default('direct'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('idx_events_store_created').on(table.storeId, table.createdAt)]
);

export const enquiries = pgTable(
  'enquiries',
  {
    id: text('id').primaryKey(),
    storeId: text('store_id').references(() => stores.id, { onDelete: 'set null' }),
    recipientEmail: text('recipient_email').notNull().default('jaatlakshya496@gmail.com'),
    eventType: text('event_type').notNull().default('contact_enquiry'),
    senderName: text('sender_name').notNull(),
    senderEmail: text('sender_email').notNull().default(''),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    metadata: text('metadata').notNull().default('{}'),
    emailStatus: text('email_status').notNull().default('Saved to Inbox'),
    deliveryProvider: text('delivery_provider').notNull().default('database-inbox'),
    supabaseSynced: text('supabase_synced').notNull().default('pending'),
    status: text('status').notNull().default('Unread'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_enquiries_recipient_created').on(table.recipientEmail, table.createdAt),
    index('idx_enquiries_store_created').on(table.storeId, table.createdAt),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  stores: many(stores),
}));

export const storesRelations = relations(stores, ({ one, many }) => ({
  owner: one(users, {
    fields: [stores.ownerUid],
    references: [users.uid],
  }),
  products: many(products),
  customers: many(customers),
  orders: many(orders),
  analyticsEvents: many(analyticsEvents),
  enquiries: many(enquiries),
}));

export const productsRelations = relations(products, ({ one }) => ({
  store: one(stores, {
    fields: [products.storeId],
    references: [stores.id],
  }),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  store: one(stores, {
    fields: [customers.storeId],
    references: [stores.id],
  }),
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  store: one(stores, {
    fields: [orders.storeId],
    references: [stores.id],
  }),
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
}));

export const analyticsEventsRelations = relations(analyticsEvents, ({ one }) => ({
  store: one(stores, {
    fields: [analyticsEvents.storeId],
    references: [stores.id],
  }),
}));
