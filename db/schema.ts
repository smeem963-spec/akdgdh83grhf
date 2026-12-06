import { sql } from 'drizzle-orm';
import { pgTable, text, integer, boolean, timestamp, jsonb, uuid, primaryKey, check, index, unique } from 'drizzle-orm/pg-core';
export const carts = pgTable('store_carts', {
  sessionId: uuid('session_id').notNull(),
  productId: integer('product_id').notNull(),
  quantity: integer('quantity').notNull(),
  variant: text('variant').notNull().default(''),
}, t => [primaryKey({ columns: [t.sessionId, t.productId] })]);
export const coupons = pgTable('store_coupons', {
  code: text('code').primaryKey(),
  amount: integer('amount').notNull(),
  kind: text('kind').notNull(),
  minimumSubtotal: integer('minimum_subtotal_halalas').notNull().default(0),
  startsAt: timestamp('starts_at', {withTimezone:true}).notNull().defaultNow(),
  expiresAt: timestamp('expires_at', {withTimezone:true}),
}, t => [
  check('store_coupons_code_format', sql`${t.code} ~ '^[A-Z0-9_-]{1,64}$'`),
  check('store_coupons_amount', sql`${t.minimumSubtotal} >= 0 AND (${t.kind} = 'fixed' AND ${t.amount} > 0 OR ${t.kind} = 'percent' AND ${t.amount} BETWEEN 1 AND 10000)`),
]);
export const cartCoupons = pgTable('store_cart_coupons', {
  sessionId: uuid('session_id').primaryKey(),
  code: text('code').notNull().references(() => coupons.code, {onDelete:'cascade'}),
});
export const checkoutDrafts = pgTable('store_checkout_drafts', {
  sessionId: uuid('session_id').primaryKey(),
  details: jsonb('details').$type<Record<string, string>>().notNull(),
});
export const preferences = pgTable('store_preferences', {
  sessionId: uuid('session_id').primaryKey(),
  wishlist: jsonb('wishlist').notNull().default([]),
  favoriteNotes: jsonb('favorite_notes').notNull().default({}),
  comparison: jsonb('comparison').$type<number[]>().notNull().default([]),
  addresses: jsonb('addresses').notNull().default([]),
  defaultAddress: text('default_address').notNull().default(''),
  deliveryLocation: jsonb('delivery_location'),
  language: text('language').notNull().default('ar'),
  accountDarkMode: boolean('account_dark_mode'),
});
export const deliveryRules = pgTable('store_delivery_rules', {
  cityId: integer('city_id').primaryKey(),
  enabled: boolean('enabled').notNull().default(true),
  allProductsEligible: boolean('all_products_eligible').notNull().default(false),
  cutoffMinute: integer('cutoff_minute').notNull(),
  orderDays: jsonb('order_days').notNull(),
  deliveryDays: jsonb('delivery_days').notNull(),
  closedDates: jsonb('closed_dates').notNull().default([]),
  products: jsonb('products').notNull(),
}, table => [check('store_delivery_rules_cutoff', sql`${table.cutoffMinute} BETWEEN 1 AND 1440`)]);
export const orders = pgTable('store_orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull(),
  customerName: text('customer_name').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull(),
  identityLastFour: text('identity_last_four').notNull(),
  items: jsonb('items').notNull(),
  total: integer('total_halalas').notNull(),
  couponCode: text('coupon_code'),
  discount: integer('discount_halalas').notNull().default(0),
  payMode: text('pay_mode').notNull(),
  downPayment: integer('down_payment_halalas').notNull().default(0),
  months: integer('months').notNull().default(0),
  status: text('status').notNull().default('awaiting_payment_connection'),
  idempotencyKey: uuid('idempotency_key').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
export const messages = pgTable('store_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
export const accountSessions = pgTable('store_account_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  name: text('name').notNull(),
  expiresAt: timestamp('expires_at', {withTimezone:true}).notNull(),
});
export const accountContacts = pgTable('store_account_contacts', {
  phone: text('phone').primaryKey(),
  email: text('email').notNull().unique(),
  userId: uuid('user_id').unique(),
}, t => [check('store_account_contacts_sa_mobile', sql`${t.phone} ~ '^[+]9665[0-9]{8}$'`)]);
export const accountProfiles = pgTable('store_account_profiles', {
  userId: uuid('user_id').primaryKey(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
});
export const walletEntries = pgTable('store_wallet_entries', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  kind: text('kind').notNull(),
  amount: integer('amount_halalas').notNull(),
  source: text('source').notNull(),
  reference: text('reference').notNull(),
  createdAt: timestamp('created_at', {withTimezone:true}).notNull().defaultNow(),
}, t => [
  index('store_wallet_entries_owner_date').on(t.userId,t.createdAt,t.id),
  unique('store_wallet_entries_source_reference').on(t.source,t.reference),
  check('store_wallet_entries_amount', sql`${t.amount} > 0 AND ${t.kind} IN ('topup', 'spend') AND length(${t.source}) > 0 AND length(${t.reference}) > 0`),
]);
export const registrationDemos = pgTable('store_registration_demos', {
  visitorId: uuid('visitor_id').primaryKey(),
  startedAt: timestamp('started_at', {withTimezone:true}).notNull(),
  issuedAt: timestamp('issued_at', {withTimezone:true}).notNull(),
  attempts: integer('attempts').notNull().default(0),
  resends: integer('resends').notNull().default(0),
  sessionExpiresAt: timestamp('session_expires_at', {withTimezone:true}),
});
export const reviews = pgTable('store_reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  productId: integer('product_id').notNull(),
  name: text('name').notNull(),
  rating: integer('rating').notNull(),
  summary: text('summary').notNull().default(''),
  comment: text('comment').notNull(),
  status: text('status').notNull().default('pending'),
  moderatedBy: uuid('moderated_by'),
  moderatedAt: timestamp('moderated_at',{withTimezone:true}),
  createdAt: timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
});
export const visitorSessions = pgTable('store_visitor_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull().defaultRandom(),
  createdAt: timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
});
