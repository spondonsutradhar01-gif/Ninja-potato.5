import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table linked to Firebase Auth UID
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').default('customer'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Orders table
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  deliveryAddress: text('delivery_address').notNull(),
  itemsJson: text('items_json').notNull(), // JSON string of order items
  totalAmount: integer('total_amount').notNull(),
  status: text('status').default('pending'), // pending, preparing, delivered, cancelled
  paymentMethod: text('payment_method').default('cod'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Menu Items table
export const menuItems = pgTable('menu_items', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  price: integer('price').notNull(),
  description: text('description'),
  isCheeseSpecial: integer('is_cheese_special').default(0),
  isAvailable: integer('is_available').default(1),
  createdAt: timestamp('created_at').defaultNow(),
});

// Campaign Posts table
export const campaignPosts = pgTable('campaign_posts', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  platform: text('platform').notNull(),
  content: text('content').notNull(),
  status: text('status').default('draft'),
  reach: integer('reach').default(0),
  engagement: integer('engagement').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// User Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

// Order Relations
export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));
