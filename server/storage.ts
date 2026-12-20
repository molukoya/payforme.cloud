import { 
  type User, type InsertUser,
  type PaymentRequest, type InsertPaymentRequest,
  type OrderItem, type InsertOrderItem,
  type PaymentRequestWithItems,
  type Merchant, type InsertMerchant,
  type Admin, type InsertAdmin,
  type Session, type InsertSession,
  type ActivityLog, type InsertActivityLog,
  type SubscriptionTier, type InsertSubscriptionTier,
  type MerchantSubscription, type InsertMerchantSubscription,
  type PlatformSetting, type InsertPlatformSetting,
  type MerchantStats, type PlatformStats, type MerchantPublic,
  users, paymentRequests, orderItems, merchants, admins, sessions, activityLogs,
  subscriptionTiers, merchantSubscriptions, platformSettings
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, gte, sql, count, ilike, asc } from "drizzle-orm";
import crypto from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Payment Requests
  createPaymentRequest(request: InsertPaymentRequest, items: Omit<InsertOrderItem, 'paymentRequestId'>[]): Promise<PaymentRequestWithItems>;
  getPaymentRequest(id: string): Promise<PaymentRequestWithItems | undefined>;
  getPaymentRequestsByEmail(email: string, pin: string): Promise<PaymentRequestWithItems[]>;
  updatePaymentRequestStatus(id: string, status: string, stripePaymentIntentId?: string): Promise<PaymentRequest | undefined>;
  
  // Merchants
  createMerchant(merchant: InsertMerchant): Promise<Merchant>;
  getMerchant(id: string): Promise<Merchant | undefined>;
  getMerchantByEmail(email: string): Promise<Merchant | undefined>;
  getMerchantByApiKey(apiKey: string): Promise<Merchant | undefined>;
  updateMerchantStripeKeys(id: string, publicKey: string, secretKeyEncrypted: string, secretKeyIv: string): Promise<Merchant | undefined>;
  updateMerchantApiKey(id: string, apiKey: string): Promise<Merchant | undefined>;
  updateMerchantLastLogin(id: string): Promise<void>;
  getMerchantStats(merchantId: string): Promise<MerchantStats>;
  getMerchantTransactions(merchantId: string, limit?: number): Promise<PaymentRequestWithItems[]>;
  getAllMerchants(): Promise<MerchantPublic[]>;
  
  // Admins
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  getAdmin(id: string): Promise<Admin | undefined>;
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  updateAdminLastLogin(id: string): Promise<void>;
  getPlatformStats(): Promise<PlatformStats>;
  getAllTransactions(limit?: number): Promise<PaymentRequestWithItems[]>;
  
  // Sessions
  createSession(session: InsertSession): Promise<Session>;
  getSession(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<void>;
  deleteExpiredSessions(): Promise<void>;
  
  // Activity Logs
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLogs(options?: { userType?: string; userId?: string; limit?: number }): Promise<ActivityLog[]>;
  
  // Extended Merchant Management
  updateMerchantStatus(id: string, status: string): Promise<Merchant | undefined>;
  searchMerchants(query: string): Promise<MerchantPublic[]>;
  setMerchantPasswordReset(id: string, token: string, expires: Date): Promise<boolean>;
  clearMerchantPasswordReset(id: string): Promise<boolean>;
  getMerchantByResetToken(token: string): Promise<Merchant | undefined>;
  updateMerchantPassword(id: string, hashedPassword: string): Promise<boolean>;
  
  // Extended Admin Management
  getAllAdmins(): Promise<Omit<Admin, 'password'>[]>;
  
  // Payment Management
  refundPayment(id: string, refundId: string, amount: string): Promise<PaymentRequest | undefined>;
  cancelPayment(id: string, reason: string): Promise<PaymentRequest | undefined>;

  // Monthly transaction count for subscription limits
  getMerchantMonthlyTransactionCount(merchantId: string): Promise<number>;

  // Subscription Tiers
  getSubscriptionTiers(): Promise<SubscriptionTier[]>;
  getSubscriptionTier(id: string): Promise<SubscriptionTier | undefined>;
  getSubscriptionTierByName(name: string): Promise<SubscriptionTier | undefined>;
  createSubscriptionTier(tier: InsertSubscriptionTier): Promise<SubscriptionTier>;
  updateSubscriptionTier(id: string, updates: Partial<InsertSubscriptionTier>): Promise<SubscriptionTier | undefined>;
  deleteSubscriptionTier(id: string): Promise<boolean>;

  // Merchant Subscriptions
  getMerchantSubscription(merchantId: string): Promise<(MerchantSubscription & { tier: SubscriptionTier }) | undefined>;
  getAllMerchantSubscriptions(): Promise<(MerchantSubscription & { tier: SubscriptionTier; merchant: MerchantPublic })[]>;
  createMerchantSubscription(subscription: InsertMerchantSubscription): Promise<MerchantSubscription>;
  updateMerchantSubscription(id: string, updates: Partial<InsertMerchantSubscription>): Promise<MerchantSubscription | undefined>;
  cancelMerchantSubscription(merchantId: string): Promise<MerchantSubscription | undefined>;

  // Platform Settings
  getPlatformSetting(key: string): Promise<PlatformSetting | undefined>;
  setPlatformSetting(key: string, value: string | null, isEncrypted?: boolean, encryptedValue?: string, iv?: string, adminId?: string): Promise<PlatformSetting>;
  getAllPlatformSettings(): Promise<PlatformSetting[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async createPaymentRequest(
    request: InsertPaymentRequest, 
    items: Omit<InsertOrderItem, 'paymentRequestId'>[]
  ): Promise<PaymentRequestWithItems> {
    const pin = Math.floor(1000 + Math.random() * 9000).toString();
    
    const [paymentRequest] = await db.insert(paymentRequests).values({
      ...request,
      accessPin: pin,
    }).returning();

    const createdItems: OrderItem[] = [];
    for (const item of items) {
      const [orderItem] = await db.insert(orderItems).values({
        ...item,
        paymentRequestId: paymentRequest.id,
      }).returning();
      createdItems.push(orderItem);
    }

    return {
      ...paymentRequest,
      items: createdItems,
    };
  }

  async getPaymentRequest(id: string): Promise<PaymentRequestWithItems | undefined> {
    const [request] = await db.select().from(paymentRequests).where(eq(paymentRequests.id, id));
    if (!request) return undefined;

    const items = await db.select().from(orderItems).where(eq(orderItems.paymentRequestId, id));
    
    return {
      ...request,
      items,
    };
  }

  async getPaymentRequestsByEmail(email: string, pin: string): Promise<PaymentRequestWithItems[]> {
    const requests = await db.select().from(paymentRequests).where(
      and(
        or(
          eq(paymentRequests.buyerEmail, email),
          eq(paymentRequests.payerContact, email)
        ),
        eq(paymentRequests.accessPin, pin)
      )
    );

    const results: PaymentRequestWithItems[] = [];
    for (const request of requests) {
      const items = await db.select().from(orderItems).where(eq(orderItems.paymentRequestId, request.id));
      results.push({
        ...request,
        items,
      });
    }

    return results;
  }

  async updatePaymentRequestStatus(
    id: string, 
    status: string, 
    stripePaymentIntentId?: string
  ): Promise<PaymentRequest | undefined> {
    const updateData: Partial<PaymentRequest> = { status };
    if (status === 'paid') {
      updateData.paidAt = new Date();
    }
    if (stripePaymentIntentId) {
      updateData.stripePaymentIntentId = stripePaymentIntentId;
    }

    const [updated] = await db.update(paymentRequests)
      .set(updateData)
      .where(eq(paymentRequests.id, id))
      .returning();
    
    return updated;
  }

  // Merchant methods
  async createMerchant(merchant: InsertMerchant): Promise<Merchant> {
    const apiKey = crypto.randomBytes(32).toString('hex');
    const [created] = await db.insert(merchants).values({
      ...merchant,
      payformeApiKey: apiKey,
    }).returning();
    return created;
  }

  async getMerchant(id: string): Promise<Merchant | undefined> {
    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, id));
    return merchant;
  }

  async getMerchantByEmail(email: string): Promise<Merchant | undefined> {
    const [merchant] = await db.select().from(merchants).where(eq(merchants.email, email));
    return merchant;
  }

  async getMerchantByApiKey(apiKey: string): Promise<Merchant | undefined> {
    const [merchant] = await db.select().from(merchants).where(eq(merchants.payformeApiKey, apiKey));
    return merchant;
  }

  async updateMerchantStripeKeys(
    id: string, 
    publicKey: string, 
    secretKeyEncrypted: string, 
    secretKeyIv: string
  ): Promise<Merchant | undefined> {
    const [updated] = await db.update(merchants)
      .set({
        stripePublicKey: publicKey,
        stripeSecretKeyEncrypted: secretKeyEncrypted,
        stripeSecretKeyIv: secretKeyIv,
      })
      .where(eq(merchants.id, id))
      .returning();
    return updated;
  }

  async updateMerchantApiKey(id: string, apiKey: string): Promise<Merchant | undefined> {
    const [updated] = await db.update(merchants)
      .set({ payformeApiKey: apiKey })
      .where(eq(merchants.id, id))
      .returning();
    return updated;
  }

  async updateMerchantLastLogin(id: string): Promise<void> {
    await db.update(merchants)
      .set({ lastLoginAt: new Date() })
      .where(eq(merchants.id, id));
  }

  async getMerchantStats(merchantId: string): Promise<MerchantStats> {
    const allRequests = await db.select().from(paymentRequests)
      .where(eq(paymentRequests.merchantId, merchantId));

    const totalTransactions = allRequests.length;
    const completedPayments = allRequests.filter(r => r.status === 'paid').length;
    const pendingPayments = allRequests.filter(r => r.status === 'pending').length;
    const totalRevenue = allRequests
      .filter(r => r.status === 'paid')
      .reduce((sum, r) => sum + parseFloat(r.total), 0);
    const averageTransactionValue = completedPayments > 0 ? totalRevenue / completedPayments : 0;

    const recentRequests = await db.select().from(paymentRequests)
      .where(eq(paymentRequests.merchantId, merchantId))
      .orderBy(desc(paymentRequests.createdAt))
      .limit(10);

    const recentTransactions: PaymentRequestWithItems[] = [];
    for (const request of recentRequests) {
      const items = await db.select().from(orderItems)
        .where(eq(orderItems.paymentRequestId, request.id));
      recentTransactions.push({ ...request, items });
    }

    return {
      totalTransactions,
      totalRevenue,
      pendingPayments,
      completedPayments,
      averageTransactionValue,
      recentTransactions,
    };
  }

  async getMerchantTransactions(merchantId: string, limit = 50): Promise<PaymentRequestWithItems[]> {
    const requests = await db.select().from(paymentRequests)
      .where(eq(paymentRequests.merchantId, merchantId))
      .orderBy(desc(paymentRequests.createdAt))
      .limit(limit);

    const results: PaymentRequestWithItems[] = [];
    for (const request of requests) {
      const items = await db.select().from(orderItems)
        .where(eq(orderItems.paymentRequestId, request.id));
      results.push({ ...request, items });
    }
    return results;
  }

  async getAllMerchants(): Promise<MerchantPublic[]> {
    const allMerchants = await db.select({
      id: merchants.id,
      email: merchants.email,
      businessName: merchants.businessName,
      website: merchants.website,
      stripePublicKey: merchants.stripePublicKey,
      payformeApiKey: merchants.payformeApiKey,
      isActive: merchants.isActive,
      status: merchants.status,
      createdAt: merchants.createdAt,
      lastLoginAt: merchants.lastLoginAt,
    }).from(merchants);
    return allMerchants;
  }

  // Admin methods
  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const [created] = await db.insert(admins).values(admin).returning();
    return created;
  }

  async getAdmin(id: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin;
  }

  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.username, username));
    return admin;
  }

  async updateAdminLastLogin(id: string): Promise<void> {
    await db.update(admins)
      .set({ lastLoginAt: new Date() })
      .where(eq(admins.id, id));
  }

  async getPlatformStats(): Promise<PlatformStats> {
    const allMerchants = await db.select().from(merchants);
    const totalMerchants = allMerchants.length;
    const activeMerchants = allMerchants.filter(m => m.isActive).length;

    const allRequests = await db.select().from(paymentRequests);
    const totalTransactions = allRequests.length;
    const completedPayments = allRequests.filter(r => r.status === 'paid').length;
    const pendingPayments = allRequests.filter(r => r.status === 'pending').length;
    const totalVolume = allRequests
      .filter(r => r.status === 'paid')
      .reduce((sum, r) => sum + parseFloat(r.total), 0);

    // Get daily stats for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentRequests = allRequests.filter(r => 
      r.createdAt && new Date(r.createdAt) >= thirtyDaysAgo
    );

    const dailyMap = new Map<string, { transactions: number; volume: number }>();
    for (const req of recentRequests) {
      const date = req.createdAt?.toISOString().split('T')[0] || '';
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { transactions: 0, volume: 0 });
      }
      const day = dailyMap.get(date)!;
      day.transactions++;
      if (req.status === 'paid') {
        day.volume += parseFloat(req.total);
      }
    }

    const dailyStats = Array.from(dailyMap.entries())
      .map(([date, stats]) => ({ date, ...stats }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalMerchants,
      activeMerchants,
      totalTransactions,
      totalVolume,
      pendingPayments,
      completedPayments,
      dailyStats,
    };
  }

  async getAllTransactions(limit = 100): Promise<PaymentRequestWithItems[]> {
    const requests = await db.select().from(paymentRequests)
      .orderBy(desc(paymentRequests.createdAt))
      .limit(limit);

    const results: PaymentRequestWithItems[] = [];
    for (const request of requests) {
      const items = await db.select().from(orderItems)
        .where(eq(orderItems.paymentRequestId, request.id));
      results.push({ ...request, items });
    }
    return results;
  }

  // Session methods
  async createSession(session: InsertSession): Promise<Session> {
    const [created] = await db.insert(sessions).values(session).returning();
    return created;
  }

  async getSession(token: string): Promise<Session | undefined> {
    const [session] = await db.select().from(sessions)
      .where(and(
        eq(sessions.token, token),
        gte(sessions.expiresAt, new Date())
      ));
    return session;
  }

  async deleteSession(token: string): Promise<void> {
    await db.delete(sessions).where(eq(sessions.token, token));
  }

  async deleteExpiredSessions(): Promise<void> {
    await db.delete(sessions).where(
      sql`${sessions.expiresAt} < NOW()`
    );
  }

  // Activity Logs
  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const [created] = await db.insert(activityLogs).values(log).returning();
    return created;
  }

  async getActivityLogs(options?: { userType?: string; userId?: string; limit?: number }): Promise<ActivityLog[]> {
    const limit = options?.limit || 100;
    
    let query = db.select().from(activityLogs);
    
    const conditions = [];
    if (options?.userType) {
      conditions.push(eq(activityLogs.userType, options.userType));
    }
    if (options?.userId) {
      conditions.push(eq(activityLogs.userId, options.userId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }
    
    return await query.orderBy(desc(activityLogs.createdAt)).limit(limit);
  }

  // Extended Merchant Management
  async updateMerchantStatus(id: string, status: string): Promise<Merchant | undefined> {
    const isActive = status === 'active';
    const [updated] = await db.update(merchants)
      .set({ status, isActive })
      .where(eq(merchants.id, id))
      .returning();
    return updated;
  }

  async searchMerchants(query: string): Promise<MerchantPublic[]> {
    const searchTerm = `%${query.toLowerCase()}%`;
    const results = await db.select({
      id: merchants.id,
      email: merchants.email,
      businessName: merchants.businessName,
      website: merchants.website,
      stripePublicKey: merchants.stripePublicKey,
      payformeApiKey: merchants.payformeApiKey,
      isActive: merchants.isActive,
      status: merchants.status,
      createdAt: merchants.createdAt,
      lastLoginAt: merchants.lastLoginAt,
    }).from(merchants)
      .where(or(
        ilike(merchants.email, searchTerm),
        ilike(merchants.businessName, searchTerm)
      ));
    return results;
  }

  async setMerchantPasswordReset(id: string, token: string, expires: Date): Promise<boolean> {
    const [updated] = await db.update(merchants)
      .set({ passwordResetToken: token, passwordResetExpires: expires })
      .where(eq(merchants.id, id))
      .returning();
    return !!updated;
  }

  async clearMerchantPasswordReset(id: string): Promise<boolean> {
    const [updated] = await db.update(merchants)
      .set({ passwordResetToken: null, passwordResetExpires: null })
      .where(eq(merchants.id, id))
      .returning();
    return !!updated;
  }

  async getMerchantByResetToken(token: string): Promise<Merchant | undefined> {
    const [merchant] = await db.select().from(merchants)
      .where(and(
        eq(merchants.passwordResetToken, token),
        gte(merchants.passwordResetExpires, new Date())
      ));
    return merchant;
  }

  async updateMerchantPassword(id: string, hashedPassword: string): Promise<boolean> {
    const [updated] = await db.update(merchants)
      .set({ password: hashedPassword, passwordResetToken: null, passwordResetExpires: null })
      .where(eq(merchants.id, id))
      .returning();
    return !!updated;
  }

  // Extended Admin Management
  async getAllAdmins(): Promise<Omit<Admin, 'password'>[]> {
    const allAdmins = await db.select({
      id: admins.id,
      username: admins.username,
      email: admins.email,
      isActive: admins.isActive,
      createdAt: admins.createdAt,
      lastLoginAt: admins.lastLoginAt,
    }).from(admins);
    return allAdmins;
  }

  // Payment Management
  async refundPayment(id: string, refundId: string, amount: string): Promise<PaymentRequest | undefined> {
    const [payment] = await db.select().from(paymentRequests).where(eq(paymentRequests.id, id));
    if (!payment) return undefined;

    const currentTotal = parseFloat(payment.total);
    const refundAmount = parseFloat(amount);
    const isFullRefund = refundAmount >= currentTotal;

    const [updated] = await db.update(paymentRequests)
      .set({
        status: isFullRefund ? 'refunded' : 'partially_refunded',
        stripeRefundId: refundId,
        refundedAmount: amount,
        refundedAt: new Date(),
      })
      .where(eq(paymentRequests.id, id))
      .returning();
    return updated;
  }

  async cancelPayment(id: string, reason: string): Promise<PaymentRequest | undefined> {
    const [updated] = await db.update(paymentRequests)
      .set({
        status: 'cancelled',
        cancelledAt: new Date(),
        cancelReason: reason,
      })
      .where(eq(paymentRequests.id, id))
      .returning();
    return updated;
  }

  // Monthly transaction count for subscription limits
  async getMerchantMonthlyTransactionCount(merchantId: string): Promise<number> {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const result = await db.select({ count: count() })
      .from(paymentRequests)
      .where(and(
        eq(paymentRequests.merchantId, merchantId),
        gte(paymentRequests.createdAt, firstOfMonth)
      ));
    
    return result[0]?.count || 0;
  }

  // Subscription Tiers
  async getSubscriptionTiers(): Promise<SubscriptionTier[]> {
    return await db.select().from(subscriptionTiers)
      .where(eq(subscriptionTiers.isActive, true))
      .orderBy(asc(subscriptionTiers.sortOrder));
  }

  async getSubscriptionTier(id: string): Promise<SubscriptionTier | undefined> {
    const [tier] = await db.select().from(subscriptionTiers).where(eq(subscriptionTiers.id, id));
    return tier;
  }

  async getSubscriptionTierByName(name: string): Promise<SubscriptionTier | undefined> {
    const [tier] = await db.select().from(subscriptionTiers).where(eq(subscriptionTiers.name, name));
    return tier;
  }

  async createSubscriptionTier(tier: InsertSubscriptionTier): Promise<SubscriptionTier> {
    const [created] = await db.insert(subscriptionTiers).values(tier).returning();
    return created;
  }

  async updateSubscriptionTier(id: string, updates: Partial<InsertSubscriptionTier>): Promise<SubscriptionTier | undefined> {
    const [updated] = await db.update(subscriptionTiers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(subscriptionTiers.id, id))
      .returning();
    return updated;
  }

  async deleteSubscriptionTier(id: string): Promise<boolean> {
    const [deleted] = await db.update(subscriptionTiers)
      .set({ isActive: false })
      .where(eq(subscriptionTiers.id, id))
      .returning();
    return !!deleted;
  }

  // Merchant Subscriptions
  async getMerchantSubscription(merchantId: string): Promise<(MerchantSubscription & { tier: SubscriptionTier }) | undefined> {
    const [subscription] = await db.select()
      .from(merchantSubscriptions)
      .where(eq(merchantSubscriptions.merchantId, merchantId));
    
    if (!subscription) return undefined;

    const [tier] = await db.select().from(subscriptionTiers)
      .where(eq(subscriptionTiers.id, subscription.tierId));
    
    return { ...subscription, tier };
  }

  async getAllMerchantSubscriptions(): Promise<(MerchantSubscription & { tier: SubscriptionTier; merchant: MerchantPublic })[]> {
    const subscriptions = await db.select()
      .from(merchantSubscriptions)
      .orderBy(desc(merchantSubscriptions.createdAt));
    
    const results: (MerchantSubscription & { tier: SubscriptionTier; merchant: MerchantPublic })[] = [];
    
    for (const subscription of subscriptions) {
      const [tier] = await db.select().from(subscriptionTiers)
        .where(eq(subscriptionTiers.id, subscription.tierId));
      
      const [merchant] = await db.select({
        id: merchants.id,
        email: merchants.email,
        businessName: merchants.businessName,
        website: merchants.website,
        stripePublicKey: merchants.stripePublicKey,
        payformeApiKey: merchants.payformeApiKey,
        isActive: merchants.isActive,
        status: merchants.status,
        createdAt: merchants.createdAt,
        lastLoginAt: merchants.lastLoginAt,
      }).from(merchants)
        .where(eq(merchants.id, subscription.merchantId));
      
      if (tier && merchant) {
        results.push({ ...subscription, tier, merchant });
      }
    }
    
    return results;
  }

  async createMerchantSubscription(subscription: InsertMerchantSubscription): Promise<MerchantSubscription> {
    const [created] = await db.insert(merchantSubscriptions).values(subscription).returning();
    return created;
  }

  async updateMerchantSubscription(id: string, updates: Partial<InsertMerchantSubscription>): Promise<MerchantSubscription | undefined> {
    const [updated] = await db.update(merchantSubscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(merchantSubscriptions.id, id))
      .returning();
    return updated;
  }

  async cancelMerchantSubscription(merchantId: string): Promise<MerchantSubscription | undefined> {
    const [updated] = await db.update(merchantSubscriptions)
      .set({ 
        status: 'cancelled',
        cancelAtPeriodEnd: true,
        updatedAt: new Date() 
      })
      .where(eq(merchantSubscriptions.merchantId, merchantId))
      .returning();
    return updated;
  }

  // Platform Settings
  async getPlatformSetting(key: string): Promise<PlatformSetting | undefined> {
    const [setting] = await db.select().from(platformSettings).where(eq(platformSettings.key, key));
    return setting;
  }

  async setPlatformSetting(
    key: string, 
    value: string | null, 
    isEncrypted: boolean = false, 
    encryptedValue?: string, 
    iv?: string, 
    adminId?: string
  ): Promise<PlatformSetting> {
    const existing = await this.getPlatformSetting(key);
    
    if (existing) {
      const [updated] = await db.update(platformSettings)
        .set({
          value: isEncrypted ? null : value,
          encryptedValue: isEncrypted ? encryptedValue : null,
          encryptionIv: isEncrypted ? iv : null,
          isEncrypted,
          updatedAt: new Date(),
          updatedBy: adminId || null,
        })
        .where(eq(platformSettings.key, key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(platformSettings).values({
        key,
        value: isEncrypted ? null : value,
        encryptedValue: isEncrypted ? encryptedValue : null,
        encryptionIv: isEncrypted ? iv : null,
        isEncrypted,
        updatedBy: adminId || null,
      }).returning();
      return created;
    }
  }

  async getAllPlatformSettings(): Promise<PlatformSetting[]> {
    return await db.select().from(platformSettings);
  }
}

export const storage = new DatabaseStorage();
