import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Merchants - Business users who integrate Payforme
export const merchants = pgTable("merchants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  businessName: text("business_name").notNull(),
  website: text("website"),
  stripePublicKey: text("stripe_public_key"),
  stripeSecretKeyEncrypted: text("stripe_secret_key_encrypted"),
  stripeSecretKeyIv: text("stripe_secret_key_iv"),
  payformeApiKey: varchar("payforme_api_key", { length: 64 }).unique(),
  isActive: boolean("is_active").default(true).notNull(),
  status: text("status").notNull().default("pending"), // pending, active, suspended
  passwordResetToken: varchar("password_reset_token", { length: 128 }),
  passwordResetExpires: timestamp("password_reset_expires"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at"),
});

export const insertMerchantSchema = createInsertSchema(merchants).pick({
  email: true,
  password: true,
  businessName: true,
  website: true,
});

export type InsertMerchant = z.infer<typeof insertMerchantSchema>;
export type Merchant = typeof merchants.$inferSelect;

// Admins - Platform administrators
export const admins = pgTable("admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at"),
});

export const insertAdminSchema = createInsertSchema(admins).pick({
  username: true,
  password: true,
  email: true,
});

export type InsertAdmin = z.infer<typeof insertAdminSchema>;
export type Admin = typeof admins.$inferSelect;

// Payment Requests - Core of Payforme system
export type ShippingAddress = {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
};

export const paymentRequests = pgTable("payment_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  merchantId: varchar("merchant_id").references(() => merchants.id),
  buyerEmail: text("buyer_email").notNull(),
  payerContactType: text("payer_contact_type").notNull(),
  payerContact: text("payer_contact").notNull(),
  status: text("status").notNull().default("pending"), // pending, paid, refunded, cancelled, partially_refunded
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 10, scale: 2 }).notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  accessPin: varchar("access_pin", { length: 4 }).notNull(),
  // Optional checkout details (used by the demo store; old requests leave them empty)
  orderNumber: varchar("order_number", { length: 12 }),
  buyerName: text("buyer_name"),
  payerName: text("payer_name"),
  payerNote: text("payer_note"),
  shippingAddress: jsonb("shipping_address").$type<ShippingAddress>(),
  shippingMethod: text("shipping_method"),
  shipping: decimal("shipping", { precision: 10, scale: 2 }),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  stripeRefundId: text("stripe_refund_id"),
  refundedAmount: decimal("refunded_amount", { precision: 10, scale: 2 }),
  refundedAt: timestamp("refunded_at"),
  cancelledAt: timestamp("cancelled_at"),
  cancelReason: text("cancel_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
});

export const insertPaymentRequestSchema = createInsertSchema(paymentRequests, {
  shippingAddress: () => z.custom<ShippingAddress>().nullable().optional(),
}).omit({
  id: true,
  createdAt: true,
  paidAt: true,
  stripePaymentIntentId: true,
});

export type InsertPaymentRequest = z.infer<typeof insertPaymentRequestSchema>;
export type PaymentRequest = typeof paymentRequests.$inferSelect;

// Order Items - Items in each payment request
export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paymentRequestId: varchar("payment_request_id").notNull().references(() => paymentRequests.id),
  name: text("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").notNull(),
  image: text("image"),
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
});

export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type OrderItem = typeof orderItems.$inferSelect;

// Sessions for authentication
export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  userType: text("user_type").notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

// Combined type for API responses
export type PaymentRequestWithItems = PaymentRequest & {
  items: OrderItem[];
};

// Merchant stats for dashboard
export type MerchantStats = {
  totalTransactions: number;
  totalRevenue: number;
  pendingPayments: number;
  completedPayments: number;
  averageTransactionValue: number;
  recentTransactions: PaymentRequestWithItems[];
};

// Admin platform stats
export type PlatformStats = {
  totalMerchants: number;
  activeMerchants: number;
  totalTransactions: number;
  totalVolume: number;
  pendingPayments: number;
  completedPayments: number;
  dailyStats: { date: string; transactions: number; volume: number }[];
};

// Safe merchant type without sensitive data
export type MerchantPublic = Omit<Merchant, 'password' | 'stripeSecretKeyEncrypted' | 'stripeSecretKeyIv' | 'passwordResetToken' | 'passwordResetExpires'>;

// Activity logs for tracking admin and merchant actions
export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userType: text("user_type").notNull(), // 'admin' or 'merchant'
  userId: varchar("user_id").notNull(),
  username: text("username").notNull(), // Store username/email for display
  action: text("action").notNull(), // action type: login, logout, approve_merchant, suspend_merchant, refund, etc.
  targetType: text("target_type"), // 'merchant', 'payment', 'admin', etc.
  targetId: varchar("target_id"), // ID of the affected entity
  details: text("details"), // JSON string with additional context
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;

// Merchant status enum for better type safety
export const MerchantStatus = {
  PENDING: 'pending',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
} as const;

// Payment status enum
export const PaymentStatus = {
  PENDING: 'pending',
  PAID: 'paid',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
  PARTIALLY_REFUNDED: 'partially_refunded',
} as const;

// Subscription tiers - managed by admin
export const subscriptionTiers = pgTable("subscription_tiers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(), // free, entry, pro
  displayName: text("display_name").notNull(),
  description: text("description"),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull().default("0"),
  yearlyPrice: decimal("yearly_price", { precision: 10, scale: 2 }).notNull().default("0"),
  features: text("features").notNull().default("[]"), // JSON array of feature strings
  transactionLimit: integer("transaction_limit"), // null = unlimited
  maxTransactionAmount: decimal("max_transaction_amount", { precision: 10, scale: 2 }), // null = unlimited
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  stripeMonthlyPriceId: text("stripe_monthly_price_id"),
  stripeYearlyPriceId: text("stripe_yearly_price_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSubscriptionTierSchema = createInsertSchema(subscriptionTiers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSubscriptionTier = z.infer<typeof insertSubscriptionTierSchema>;
export type SubscriptionTier = typeof subscriptionTiers.$inferSelect;

// Merchant subscriptions - active subscriptions for merchants
export const merchantSubscriptions = pgTable("merchant_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  merchantId: varchar("merchant_id").notNull().references(() => merchants.id),
  tierId: varchar("tier_id").notNull().references(() => subscriptionTiers.id),
  status: text("status").notNull().default("active"), // active, cancelled, past_due, trialing
  billingCycle: text("billing_cycle").notNull().default("monthly"), // monthly, yearly
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertMerchantSubscriptionSchema = createInsertSchema(merchantSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertMerchantSubscription = z.infer<typeof insertMerchantSubscriptionSchema>;
export type MerchantSubscription = typeof merchantSubscriptions.$inferSelect;

// Platform settings - stores admin-configurable settings including Stripe keys
export const platformSettings = pgTable("platform_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value"),
  encryptedValue: text("encrypted_value"),
  encryptionIv: text("encryption_iv"),
  isEncrypted: boolean("is_encrypted").default(false).notNull(),
  description: text("description"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  updatedBy: varchar("updated_by").references(() => admins.id),
});

export const insertPlatformSettingSchema = createInsertSchema(platformSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertPlatformSetting = z.infer<typeof insertPlatformSettingSchema>;
export type PlatformSetting = typeof platformSettings.$inferSelect;

// Subscription status enum
export const SubscriptionStatus = {
  ACTIVE: 'active',
  CANCELLED: 'cancelled',
  PAST_DUE: 'past_due',
  TRIALING: 'trialing',
} as const;

// Billing cycle enum
export const BillingCycle = {
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
} as const;

// Subscription tier names
export const TierName = {
  FREE: 'free',
  ENTRY: 'entry',
  PRO: 'pro',
} as const;

// Extended merchant type with subscription info
export type MerchantWithSubscription = Merchant & {
  subscription?: MerchantSubscription & {
    tier: SubscriptionTier;
  };
};
