import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPaymentRequestSchema, insertOrderItemSchema } from "@shared/schema";
import { z } from "zod";
import Stripe from "stripe";
import { 
  hashPassword, 
  verifyPassword, 
  createUserSession, 
  merchantAuth, 
  adminAuth,
  encryptStripeKey,
  decryptStripeKey,
  generateApiKey
} from "./auth";
import { emailService, getEmailConfigWarnings } from "./email";
import { SESSION_SECRET, ADMIN_SETUP_TOKEN } from "./config";
import { timingSafeEqual } from "crypto";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("[config] STRIPE_SECRET_KEY is not set; Stripe payments will fail until it is configured");
}
// Placeholder key keeps the server booting; Stripe calls fail with an auth error until a real key is set.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_not_configured", {
  apiVersion: "2025-10-29.clover",
});

// Schema for creating a payment request from checkout
const createPaymentRequestBodySchema = z.object({
  buyerEmail: z.string().email(),
  payerContactType: z.enum(["email", "phone"]),
  payerContact: z.string().min(1),
  items: z.array(z.object({
    name: z.string(),
    price: z.number(),
    quantity: z.number(),
    image: z.string().optional(),
  })),
  merchantId: z.string().optional(),
  // Optional checkout details
  buyerName: z.string().trim().max(80).optional(),
  payerName: z.string().trim().max(80).optional(),
  payerNote: z.string().trim().max(500).optional(),
  shippingAddress: z.object({
    name: z.string().trim().min(1).max(120),
    line1: z.string().trim().min(1).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(1).max(100),
    region: z.string().trim().max(100),
    postalCode: z.string().trim().max(20),
    country: z.string().trim().min(1).max(60),
  }).optional(),
  shippingMethod: z.string().trim().max(60).optional(),
  shippingCost: z.number().min(0).max(100).optional(),
});

// Schema for looking up order history
const orderHistoryQuerySchema = z.object({
  email: z.string().email(),
  pin: z.string().length(4),
});

// Auth schemas
const merchantSignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  businessName: z.string().min(1),
  website: z.string().optional(),
});

const merchantLoginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const adminLoginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

const updateStripeKeysSchema = z.object({
  publicKey: z.string(),
  secretKey: z.string(),
});

// Helper to check merchant subscription limits
async function checkSubscriptionLimits(merchantId: string, transactionAmount: number): Promise<{ allowed: boolean; error?: string }> {
  const subscription = await storage.getMerchantSubscription(merchantId);
  
  // Get monthly transaction count (current month only)
  const monthlyCount = await storage.getMerchantMonthlyTransactionCount(merchantId);
  
  // If no subscription, apply free tier limits (or allow if no tiers configured)
  if (!subscription) {
    const freeTier = await storage.getSubscriptionTierByName('free');
    if (freeTier) {
      // Check max transaction amount (handle null/empty)
      const maxAmount = freeTier.maxTransactionAmount;
      if (maxAmount && maxAmount.trim() !== '' && transactionAmount > parseFloat(maxAmount)) {
        return { 
          allowed: false, 
          error: `Transaction amount exceeds your plan limit of $${maxAmount}. Upgrade to process larger transactions.` 
        };
      }
      
      // Check transaction count this month
      if (freeTier.transactionLimit && monthlyCount >= freeTier.transactionLimit) {
        return { 
          allowed: false, 
          error: `You've reached your monthly transaction limit (${freeTier.transactionLimit}). Upgrade your plan for more transactions.` 
        };
      }
    }
    return { allowed: true };
  }

  const tier = subscription.tier;
  
  // Check if subscription is active
  if (subscription.status !== 'active') {
    return { 
      allowed: false, 
      error: 'Your subscription is not active. Please update your subscription to continue processing payments.' 
    };
  }

  // Check max transaction amount (handle null/empty)
  const maxAmount = tier.maxTransactionAmount;
  if (maxAmount && maxAmount.trim() !== '' && transactionAmount > parseFloat(maxAmount)) {
    return { 
      allowed: false, 
      error: `Transaction amount exceeds your ${tier.displayName} plan limit of $${maxAmount}. Upgrade to process larger transactions.` 
    };
  }

  // Check monthly transaction count
  if (tier.transactionLimit && monthlyCount >= tier.transactionLimit) {
    return { 
      allowed: false, 
      error: `You've reached your ${tier.displayName} plan monthly limit (${tier.transactionLimit} transactions). Upgrade your plan for more transactions.` 
    };
  }

  return { allowed: true };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ============== MERCHANT AUTH ROUTES ==============
  
  // Merchant signup
  app.post("/api/merchant/signup", async (req, res) => {
    try {
      const body = merchantSignupSchema.parse(req.body);
      
      const existing = await storage.getMerchantByEmail(body.email);
      if (existing) {
        return res.status(400).json({ error: "Email already registered" });
      }
      
      const hashedPassword = await hashPassword(body.password);
      const merchant = await storage.createMerchant({
        email: body.email,
        password: hashedPassword,
        businessName: body.businessName,
        website: body.website || null,
      });
      
      const token = await createUserSession(merchant.id, 'merchant');
      
      res.cookie('merchant_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      
      // Send welcome email to merchant
      emailService.sendMerchantWelcome(merchant.email, merchant.businessName).catch(console.error);
      
      // Notify admins of new merchant registration
      const admins = await storage.getAllAdmins();
      for (const admin of admins) {
        if (admin.email) {
          emailService.sendNewMerchantNotification(admin.email, merchant.businessName, merchant.email).catch(console.error);
        }
      }
      
      res.json({
        id: merchant.id,
        email: merchant.email,
        businessName: merchant.businessName,
        payformeApiKey: merchant.payformeApiKey,
      });
    } catch (error) {
      console.error("Merchant signup error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create account" });
      }
    }
  });

  // Merchant login
  app.post("/api/merchant/login", async (req, res) => {
    try {
      const body = merchantLoginSchema.parse(req.body);
      
      const merchant = await storage.getMerchantByEmail(body.email);
      if (!merchant) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const validPassword = await verifyPassword(body.password, merchant.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      await storage.updateMerchantLastLogin(merchant.id);
      const token = await createUserSession(merchant.id, 'merchant');
      
      res.cookie('merchant_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      
      // Log activity
      await storage.createActivityLog({
        userType: 'merchant',
        userId: merchant.id,
        username: merchant.email,
        action: 'merchant_login',
        targetType: 'merchant',
        targetId: merchant.id,
        details: JSON.stringify({ businessName: merchant.businessName }),
        ipAddress: req.ip || null,
      });
      
      // Send login alert email
      emailService.sendMerchantLoginAlert(merchant.email, merchant.businessName, req.ip || undefined).catch(console.error);
      
      res.json({
        id: merchant.id,
        email: merchant.email,
        businessName: merchant.businessName,
        payformeApiKey: merchant.payformeApiKey,
        hasStripeKeys: !!merchant.stripePublicKey,
      });
    } catch (error) {
      console.error("Merchant login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Merchant logout
  app.post("/api/merchant/logout", merchantAuth, async (req, res) => {
    try {
      const merchant = await storage.getMerchant(req.merchantId!);
      
      // Log activity
      await storage.createActivityLog({
        userType: 'merchant',
        userId: req.merchantId!,
        username: merchant?.email || 'unknown',
        action: 'merchant_logout',
        targetType: 'merchant',
        targetId: req.merchantId!,
        details: null,
        ipAddress: req.ip || null,
      });
      
      if (req.sessionToken) {
        await storage.deleteSession(req.sessionToken);
      }
      res.clearCookie('merchant_session');
      res.json({ success: true });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "Logout failed" });
    }
  });

  // Get current merchant
  app.get("/api/merchant/me", merchantAuth, async (req, res) => {
    try {
      const merchant = await storage.getMerchant(req.merchantId!);
      if (!merchant) {
        return res.status(404).json({ error: "Merchant not found" });
      }
      
      res.json({
        id: merchant.id,
        email: merchant.email,
        businessName: merchant.businessName,
        website: merchant.website,
        payformeApiKey: merchant.payformeApiKey,
        stripePublicKey: merchant.stripePublicKey,
        hasStripeSecretKey: !!merchant.stripeSecretKeyEncrypted,
        createdAt: merchant.createdAt,
      });
    } catch (error) {
      console.error("Error fetching merchant:", error);
      res.status(500).json({ error: "Failed to fetch merchant data" });
    }
  });

  // Update merchant Stripe keys
  app.post("/api/merchant/stripe-keys", merchantAuth, async (req, res) => {
    try {
      const body = updateStripeKeysSchema.parse(req.body);
      
      const { encrypted, iv } = encryptStripeKey(body.secretKey);
      
      await storage.updateMerchantStripeKeys(
        req.merchantId!,
        body.publicKey,
        encrypted,
        iv
      );
      
      // Log activity
      const merchant = await storage.getMerchant(req.merchantId!);
      await storage.createActivityLog({
        userType: 'merchant',
        userId: req.merchantId!,
        username: merchant?.email || 'unknown',
        action: 'stripe_keys_updated',
        targetType: 'merchant',
        targetId: req.merchantId!,
        details: null,
        ipAddress: req.ip || null,
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating Stripe keys:", error);
      res.status(500).json({ error: "Failed to update Stripe keys" });
    }
  });

  // Regenerate Payforme API key
  app.post("/api/merchant/regenerate-api-key", merchantAuth, async (req, res) => {
    try {
      const newApiKey = generateApiKey();
      const updated = await storage.updateMerchantApiKey(req.merchantId!, newApiKey);
      
      if (!updated) {
        return res.status(404).json({ error: "Merchant not found" });
      }
      
      // Log activity
      const merchant = await storage.getMerchant(req.merchantId!);
      await storage.createActivityLog({
        userType: 'merchant',
        userId: req.merchantId!,
        username: merchant?.email || 'unknown',
        action: 'api_key_regenerated',
        targetType: 'merchant',
        targetId: req.merchantId!,
        details: null,
        ipAddress: req.ip || null,
      });
      
      res.json({ payformeApiKey: newApiKey });
    } catch (error) {
      console.error("Error regenerating API key:", error);
      res.status(500).json({ error: "Failed to regenerate API key" });
    }
  });

  // Get merchant dashboard stats
  app.get("/api/merchant/stats", merchantAuth, async (req, res) => {
    try {
      const stats = await storage.getMerchantStats(req.merchantId!);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching merchant stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Get merchant transactions
  app.get("/api/merchant/transactions", merchantAuth, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const transactions = await storage.getMerchantTransactions(req.merchantId!, limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // ============== ADMIN AUTH ROUTES ==============
  
  // Admin login
  app.post("/api/admin/login", async (req, res) => {
    try {
      const body = adminLoginSchema.parse(req.body);
      
      const admin = await storage.getAdminByUsername(body.username);
      if (!admin) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const validPassword = await verifyPassword(body.password, admin.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      await storage.updateAdminLastLogin(admin.id);
      const token = await createUserSession(admin.id, 'admin');
      
      res.cookie('admin_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      
      // Log activity
      await storage.createActivityLog({
        userType: 'admin',
        userId: admin.id,
        username: admin.username,
        action: 'admin_login',
        targetType: 'admin',
        targetId: admin.id,
        details: null,
        ipAddress: req.ip || null,
      });
      
      // Send admin login alert email
      if (admin.email) {
        emailService.sendAdminLoginAlert(admin.email, admin.username, req.ip || undefined).catch(console.error);
      }
      
      res.json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", adminAuth, async (req, res) => {
    try {
      const admin = await storage.getAdmin(req.adminId!);
      
      // Log activity
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'admin_logout',
        targetType: 'admin',
        targetId: req.adminId!,
        details: null,
        ipAddress: req.ip || null,
      });
      
      if (req.sessionToken) {
        await storage.deleteSession(req.sessionToken);
      }
      res.clearCookie('admin_session');
      res.json({ success: true });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ error: "Logout failed" });
    }
  });

  // Get current admin
  app.get("/api/admin/me", adminAuth, async (req, res) => {
    try {
      const admin = await storage.getAdmin(req.adminId!);
      if (!admin) {
        return res.status(404).json({ error: "Admin not found" });
      }
      
      res.json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
      });
    } catch (error) {
      console.error("Error fetching admin:", error);
      res.status(500).json({ error: "Failed to fetch admin data" });
    }
  });

  // Send a test email to the signed-in admin's own address and report
  // Resend's real answer, so email problems are easy to spot.
  app.post("/api/admin/test-email", adminAuth, async (req, res) => {
    try {
      const admin = await storage.getAdmin(req.adminId!);
      if (!admin) {
        return res.status(404).json({ ok: false, error: "Admin not found" });
      }
      if (!admin.email) {
        return res.status(400).json({
          ok: false,
          error: "Your admin account has no email address, so there is nowhere to send the test.",
        });
      }

      const warnings = getEmailConfigWarnings();
      const result = await emailService.sendTestEmail(admin.email, admin.username);

      await storage.createActivityLog({
        userType: 'admin',
        userId: admin.id,
        username: admin.username,
        action: result.ok ? 'test_email_sent' : 'test_email_failed',
        targetType: 'email',
        targetId: null,
        details: result.ok ? null : JSON.stringify({ error: result.error }),
        ipAddress: req.ip || null,
      });

      if (result.ok) {
        return res.json({ ok: true, to: admin.email, id: result.id, warnings });
      }
      return res.status(502).json({ ok: false, to: admin.email, error: result.error, warnings });
    } catch (error) {
      console.error("Error sending test email:", error);
      res.status(500).json({ ok: false, error: "Failed to send test email" });
    }
  });

  // Get platform stats
  app.get("/api/admin/stats", adminAuth, async (req, res) => {
    try {
      const stats = await storage.getPlatformStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching platform stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Get all merchants
  app.get("/api/admin/merchants", adminAuth, async (req, res) => {
    try {
      const merchants = await storage.getAllMerchants();
      res.json(merchants);
    } catch (error) {
      console.error("Error fetching merchants:", error);
      res.status(500).json({ error: "Failed to fetch merchants" });
    }
  });

  // Get all transactions
  app.get("/api/admin/transactions", adminAuth, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const transactions = await storage.getAllTransactions(limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Get subscription stats and subscribers
  app.get("/api/admin/subscriptions", adminAuth, async (req, res) => {
    try {
      const subscriptions = await storage.getAllMerchantSubscriptions();
      const tiers = await storage.getSubscriptionTiers();
      
      // Calculate revenue stats
      let totalMRR = 0;
      let totalARR = 0;
      const tierCounts: Record<string, number> = {};
      const paidSubscriptions = subscriptions.filter(s => 
        s.status === 'active' && s.tier.name !== 'free'
      );
      
      for (const sub of paidSubscriptions) {
        const tierName = sub.tier.name;
        tierCounts[tierName] = (tierCounts[tierName] || 0) + 1;
        
        const monthlyPrice = parseFloat(sub.tier.monthlyPrice || '0') || 0;
        const yearlyPrice = parseFloat(sub.tier.yearlyPrice || '0') || 0;
        
        if (sub.billingCycle === 'monthly') {
          totalMRR += monthlyPrice;
        } else {
          // Yearly billing contributes to MRR as monthly equivalent
          totalMRR += yearlyPrice / 12;
        }
      }
      
      totalARR = totalMRR * 12;
      
      // Count only active subscriptions for totals
      const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
      const freeActiveSubscriptions = activeSubscriptions.filter(s => s.tier.name === 'free');
      
      res.json({
        subscriptions: activeSubscriptions,
        stats: {
          totalSubscribers: activeSubscriptions.length,
          paidSubscribers: paidSubscriptions.length,
          freeSubscribers: freeActiveSubscriptions.length,
          mrr: totalMRR.toFixed(2),
          arr: totalARR.toFixed(2),
          tierCounts,
        },
        tiers,
      });
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch subscriptions" });
    }
  });

  // Health check for Render
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Create the first admin account. Requires the ADMIN_SETUP_TOKEN secret
  // (sent as the X-Setup-Token header) and only works while no admin exists.
  const adminSetupSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(12),
    email: z.string().email(),
  });
  app.post("/api/admin/setup", async (req, res) => {
    try {
      const provided = req.get("x-setup-token");
      if (!ADMIN_SETUP_TOKEN || !provided || !safeEqual(provided, ADMIN_SETUP_TOKEN)) {
        return res.status(403).json({ error: "Admin setup is disabled or the token is invalid" });
      }

      const existingAdmins = await storage.getAllAdmins();
      if (existingAdmins.length > 0) {
        return res.status(400).json({ error: "Admin already exists" });
      }

      const parsed = adminSetupSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "username (3+ chars), password (12+ chars) and email are required" });
      }

      const hashedPassword = await hashPassword(parsed.data.password);
      await storage.createAdmin({
        username: parsed.data.username,
        password: hashedPassword,
        email: parsed.data.email,
      });

      res.json({ message: `Admin "${parsed.data.username}" created.` });
    } catch (error) {
      console.error("Admin setup error:", error);
      res.status(500).json({ error: "Failed to create admin" });
    }
  });

  // ============== PAYMENT REQUEST ROUTES ==============

  // Create a payment request (Payforme checkout)
  app.post("/api/payment-requests", async (req, res) => {
    try {
      const body = createPaymentRequestBodySchema.parse(req.body);
      
      const subtotal = body.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const tax = subtotal * 0.08;
      const shipping = body.shippingCost ?? 0;
      const total = subtotal + tax + shipping;

      // Check subscription limits if merchant is specified
      if (body.merchantId) {
        const limitCheck = await checkSubscriptionLimits(body.merchantId, total);
        if (!limitCheck.allowed) {
          return res.status(403).json({ 
            error: limitCheck.error,
            code: 'SUBSCRIPTION_LIMIT_EXCEEDED'
          });
        }
      }

      const paymentRequest = await storage.createPaymentRequest(
        {
          buyerEmail: body.buyerEmail,
          payerContactType: body.payerContactType,
          payerContact: body.payerContact,
          merchantId: body.merchantId || null,
          status: "pending",
          subtotal: subtotal.toFixed(2),
          tax: tax.toFixed(2),
          total: total.toFixed(2),
          accessPin: "0000",
          orderNumber: String(Math.floor(100000 + Math.random() * 900000)),
          buyerName: body.buyerName || null,
          payerName: body.payerName || null,
          payerNote: body.payerNote || null,
          shippingAddress: body.shippingAddress || null,
          shippingMethod: body.shippingMethod || null,
          shipping: body.shippingCost !== undefined ? shipping.toFixed(2) : null,
        },
        body.items.map(item => ({
          name: item.name,
          price: item.price.toFixed(2),
          quantity: item.quantity,
          image: item.image || null,
        }))
      );

      // Send emails for the payment request
      const itemsForEmail = paymentRequest.items.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      // Send email to payer if contact type is email
      if (body.payerContactType === 'email') {
        emailService.sendPaymentRequestToPayer(
          body.payerContact,
          body.buyerEmail,
          paymentRequest.total,
          itemsForEmail,
          paymentRequest.id
        ).catch(console.error);
      }

      // Send confirmation to buyer
      emailService.sendPaymentRequestConfirmationToBuyer(
        body.buyerEmail,
        body.payerContact,
        paymentRequest.total,
        paymentRequest.accessPin,
        itemsForEmail
      ).catch(console.error);

      res.json(paymentRequest);
    } catch (error) {
      console.error("Error creating payment request:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create payment request" });
      }
    }
  });

  // Get a specific payment request (for payer page)
  app.get("/api/payment-requests/:id", async (req, res) => {
    try {
      const paymentRequest = await storage.getPaymentRequest(req.params.id);
      if (!paymentRequest) {
        return res.status(404).json({ error: "Payment request not found" });
      }
      res.json(paymentRequest);
    } catch (error) {
      console.error("Error fetching payment request:", error);
      res.status(500).json({ error: "Failed to fetch payment request" });
    }
  });

  // Payer declines a pending payment request (the link itself is the credential)
  app.post("/api/payment-requests/:id/decline", async (req, res) => {
    try {
      const paymentRequest = await storage.getPaymentRequest(req.params.id);
      if (!paymentRequest) {
        return res.status(404).json({ error: "Payment request not found" });
      }

      if (paymentRequest.status !== "pending") {
        return res.status(400).json({ error: "Only pending requests can be declined" });
      }

      const reason = "The payer declined this request.";
      const updated = await storage.cancelPayment(req.params.id, reason);

      emailService.sendCancellationNotification(
        paymentRequest.buyerEmail,
        'buyer',
        reason
      ).catch(console.error);

      res.json(updated);
    } catch (error) {
      console.error("Error declining payment request:", error);
      res.status(500).json({ error: "Failed to decline payment request" });
    }
  });

  // Shopper cancels their own pending request (the link itself is the credential)
  app.post("/api/payment-requests/:id/cancel-by-buyer", async (req, res) => {
    try {
      const paymentRequest = await storage.getPaymentRequest(req.params.id);
      if (!paymentRequest) {
        return res.status(404).json({ error: "Payment request not found" });
      }
      if (paymentRequest.status !== "pending") {
        return res.status(400).json({ error: "Only pending requests can be cancelled" });
      }
      const updated = await storage.cancelPayment(req.params.id, "The shopper cancelled this request.");
      res.json(updated);
    } catch (error) {
      console.error("Error cancelling payment request:", error);
      res.status(500).json({ error: "Failed to cancel payment request" });
    }
  });

  // Get order history by email and PIN
  app.get("/api/order-history", async (req, res) => {
    try {
      const query = orderHistoryQuerySchema.parse(req.query);
      const orders = await storage.getPaymentRequestsByEmail(query.email, query.pin);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching order history:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid query parameters", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to fetch order history" });
      }
    }
  });

  // Create a Stripe payment intent for a payment request
  app.post("/api/payment-requests/:id/create-payment-intent", async (req, res) => {
    try {
      const paymentRequest = await storage.getPaymentRequest(req.params.id);
      if (!paymentRequest) {
        return res.status(404).json({ error: "Payment request not found" });
      }

      if (paymentRequest.status !== "pending") {
        return res.status(400).json({ error: "Payment request is not pending" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(paymentRequest.total) * 100),
        currency: "usd",
        metadata: {
          paymentRequestId: paymentRequest.id,
          buyerEmail: paymentRequest.buyerEmail,
          payerContact: paymentRequest.payerContact,
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ error: "Failed to create payment intent" });
    }
  });

  // Mark payment as paid (after client-side Stripe confirmation)
  app.post("/api/payment-requests/:id/mark-paid", async (req, res) => {
    try {
      const { paymentIntentId } = req.body;
      
      if (!paymentIntentId) {
        return res.status(400).json({ error: "Payment intent ID is required" });
      }

      const paymentRequest = await storage.getPaymentRequest(req.params.id);
      if (!paymentRequest) {
        return res.status(404).json({ error: "Payment request not found" });
      }

      if (paymentRequest.status !== "pending") {
        return res.status(400).json({ error: "Payment request is not pending" });
      }

      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      if (paymentIntent.status !== "succeeded") {
        return res.status(400).json({ error: "Payment has not succeeded" });
      }

      if (paymentIntent.metadata.paymentRequestId !== req.params.id) {
        return res.status(400).json({ error: "Payment intent does not match this request" });
      }

      await storage.updatePaymentRequestStatus(
        req.params.id,
        "paid",
        paymentIntentId
      );

      // Send payment completion emails
      const itemsForEmail = paymentRequest.items.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      // Email to payer (receipt)
      if (paymentRequest.payerContactType === 'email') {
        emailService.sendPaymentCompletedToPayer(
          paymentRequest.payerContact,
          paymentRequest.total,
          itemsForEmail
        ).catch(console.error);
      }

      // Email to buyer
      emailService.sendPaymentCompletedToBuyer(
        paymentRequest.buyerEmail,
        paymentRequest.payerContact,
        paymentRequest.total
      ).catch(console.error);

      // Email to merchant if applicable
      if (paymentRequest.merchantId) {
        const merchant = await storage.getMerchant(paymentRequest.merchantId);
        if (merchant) {
          emailService.sendPaymentCompletedToMerchant(
            merchant.email,
            merchant.businessName,
            paymentRequest.buyerEmail,
            paymentRequest.total,
            req.params.id
          ).catch(console.error);
        }
      }

      res.json({ success: true });
    } catch (error: any) {
      console.error("Error marking payment as paid:", error);
      res.status(500).json({ error: "Failed to mark payment as paid" });
    }
  });

  // ============== ADMIN MERCHANT MANAGEMENT ROUTES ==============

  // Update merchant status (approve, suspend)
  app.patch("/api/admin/merchants/:id/status", adminAuth, async (req, res) => {
    try {
      const { status } = req.body;
      if (!['pending', 'active', 'suspended'].includes(status)) {
        return res.status(400).json({ error: "Invalid status. Must be pending, active, or suspended" });
      }

      const merchant = await storage.getMerchant(req.params.id);
      if (!merchant) {
        return res.status(404).json({ error: "Merchant not found" });
      }

      const updated = await storage.updateMerchantStatus(req.params.id, status);

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: `merchant_status_${status}`,
        targetType: 'merchant',
        targetId: req.params.id,
        details: JSON.stringify({ merchantEmail: merchant.email, newStatus: status }),
        ipAddress: req.ip || null,
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating merchant status:", error);
      res.status(500).json({ error: "Failed to update merchant status" });
    }
  });

  // Search merchants
  app.get("/api/admin/merchants/search", adminAuth, async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 2) {
        return res.status(400).json({ error: "Search query must be at least 2 characters" });
      }

      const merchants = await storage.searchMerchants(query);
      res.json(merchants);
    } catch (error) {
      console.error("Error searching merchants:", error);
      res.status(500).json({ error: "Failed to search merchants" });
    }
  });

  // Get single merchant details (admin view)
  app.get("/api/admin/merchants/:id", adminAuth, async (req, res) => {
    try {
      const merchant = await storage.getMerchant(req.params.id);
      if (!merchant) {
        return res.status(404).json({ error: "Merchant not found" });
      }

      // Don't return password or encrypted keys
      const { password, stripeSecretKeyEncrypted, stripeSecretKeyIv, ...safeData } = merchant;
      
      // Get merchant stats
      const stats = await storage.getMerchantStats(req.params.id);

      res.json({ ...safeData, stats });
    } catch (error) {
      console.error("Error fetching merchant:", error);
      res.status(500).json({ error: "Failed to fetch merchant" });
    }
  });

  // Initiate password reset for merchant (admin action)
  app.post("/api/admin/merchants/:id/password-reset", adminAuth, async (req, res) => {
    try {
      const merchant = await storage.getMerchant(req.params.id);
      if (!merchant) {
        return res.status(404).json({ error: "Merchant not found" });
      }

      const crypto = await import('crypto');
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await storage.setMerchantPasswordReset(req.params.id, resetToken, expires);

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'merchant_password_reset_initiated',
        targetType: 'merchant',
        targetId: req.params.id,
        details: JSON.stringify({ merchantEmail: merchant.email }),
        ipAddress: req.ip || null,
      });

      // Send password reset email to merchant
      emailService.sendMerchantPasswordReset(merchant.email, merchant.businessName, resetToken).catch(console.error);

      res.json({ 
        success: true, 
        resetToken, 
        expires,
        message: "Password reset email has been sent to the merchant." 
      });
    } catch (error) {
      console.error("Error initiating password reset:", error);
      res.status(500).json({ error: "Failed to initiate password reset" });
    }
  });

  // ============== ADMIN MANAGEMENT ROUTES ==============

  // Get all admins
  app.get("/api/admin/admins", adminAuth, async (req, res) => {
    try {
      const admins = await storage.getAllAdmins();
      res.json(admins);
    } catch (error) {
      console.error("Error fetching admins:", error);
      res.status(500).json({ error: "Failed to fetch admins" });
    }
  });

  // Create new admin
  app.post("/api/admin/admins", adminAuth, async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({ error: "Username, email, and password are required" });
      }

      const existing = await storage.getAdminByUsername(username);
      if (existing) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const hashedPassword = await hashPassword(password);
      const newAdmin = await storage.createAdmin({
        username,
        email,
        password: hashedPassword,
      });

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'admin_created',
        targetType: 'admin',
        targetId: newAdmin.id,
        details: JSON.stringify({ newAdminUsername: username, newAdminEmail: email }),
        ipAddress: req.ip || null,
      });

      res.json({
        id: newAdmin.id,
        username: newAdmin.username,
        email: newAdmin.email,
        createdAt: newAdmin.createdAt,
      });
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).json({ error: "Failed to create admin" });
    }
  });

  // ============== ACTIVITY LOGS ROUTES ==============

  // Get activity logs
  app.get("/api/admin/activity-logs", adminAuth, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const userType = req.query.userType as string | undefined;
      const userId = req.query.userId as string | undefined;

      const logs = await storage.getActivityLogs({ userType, userId, limit });
      res.json(logs);
    } catch (error) {
      console.error("Error fetching activity logs:", error);
      res.status(500).json({ error: "Failed to fetch activity logs" });
    }
  });

  // ============== MERCHANT TRANSACTION MANAGEMENT ROUTES ==============

  // Refund a transaction
  app.post("/api/merchant/transactions/:id/refund", merchantAuth, async (req, res) => {
    try {
      const { amount } = req.body;
      
      const payment = await storage.getPaymentRequest(req.params.id);
      if (!payment) {
        return res.status(404).json({ error: "Transaction not found" });
      }

      if (payment.merchantId !== req.merchantId) {
        return res.status(403).json({ error: "You don't have permission to refund this transaction" });
      }

      if (payment.status !== 'paid') {
        return res.status(400).json({ error: "Only paid transactions can be refunded" });
      }

      if (!payment.stripePaymentIntentId) {
        return res.status(400).json({ error: "No Stripe payment intent found for this transaction" });
      }

      const refundAmount = amount ? parseFloat(amount) : parseFloat(payment.total);
      if (refundAmount <= 0 || refundAmount > parseFloat(payment.total)) {
        return res.status(400).json({ error: "Invalid refund amount" });
      }

      // Create Stripe refund
      const refund = await stripe.refunds.create({
        payment_intent: payment.stripePaymentIntentId,
        amount: Math.round(refundAmount * 100),
      });

      // Update payment request
      const updated = await storage.refundPayment(
        req.params.id, 
        refund.id, 
        refundAmount.toFixed(2)
      );

      // Log activity
      const merchant = await storage.getMerchant(req.merchantId!);
      await storage.createActivityLog({
        userType: 'merchant',
        userId: req.merchantId!,
        username: merchant?.email || 'unknown',
        action: 'transaction_refunded',
        targetType: 'payment_request',
        targetId: req.params.id,
        details: JSON.stringify({ refundAmount, stripeRefundId: refund.id }),
        ipAddress: req.ip || null,
      });

      // Send refund notification emails
      emailService.sendRefundNotification(
        payment.buyerEmail,
        'buyer',
        refundAmount.toFixed(2),
        payment.total
      ).catch(console.error);

      if (payment.payerContactType === 'email') {
        emailService.sendRefundNotification(
          payment.payerContact,
          'payer',
          refundAmount.toFixed(2),
          payment.total
        ).catch(console.error);
      }

      res.json(updated);
    } catch (error: any) {
      console.error("Error refunding transaction:", error);
      res.status(500).json({ error: error.message || "Failed to refund transaction" });
    }
  });

  // Cancel a pending transaction
  app.post("/api/merchant/transactions/:id/cancel", merchantAuth, async (req, res) => {
    try {
      const { reason } = req.body;
      
      if (!reason) {
        return res.status(400).json({ error: "Cancellation reason is required" });
      }

      const payment = await storage.getPaymentRequest(req.params.id);
      if (!payment) {
        return res.status(404).json({ error: "Transaction not found" });
      }

      if (payment.merchantId !== req.merchantId) {
        return res.status(403).json({ error: "You don't have permission to cancel this transaction" });
      }

      if (payment.status !== 'pending') {
        return res.status(400).json({ error: "Only pending transactions can be cancelled" });
      }

      const updated = await storage.cancelPayment(req.params.id, reason);

      // Log activity
      const merchant = await storage.getMerchant(req.merchantId!);
      await storage.createActivityLog({
        userType: 'merchant',
        userId: req.merchantId!,
        username: merchant?.email || 'unknown',
        action: 'transaction_cancelled',
        targetType: 'payment_request',
        targetId: req.params.id,
        details: JSON.stringify({ reason }),
        ipAddress: req.ip || null,
      });

      // Send cancellation notification emails
      emailService.sendCancellationNotification(
        payment.buyerEmail,
        'buyer',
        reason
      ).catch(console.error);

      if (payment.payerContactType === 'email') {
        emailService.sendCancellationNotification(
          payment.payerContact,
          'payer',
          reason
        ).catch(console.error);
      }

      res.json(updated);
    } catch (error) {
      console.error("Error cancelling transaction:", error);
      res.status(500).json({ error: "Failed to cancel transaction" });
    }
  });

  // Merchant forgot password - request reset email
  const forgotPasswordSchema = z.object({
    email: z.string().email("Invalid email format"),
  });

  app.post("/api/merchant/forgot-password", async (req, res) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body);

      const merchant = await storage.getMerchantByEmail(email);
      
      // Always return success to prevent email enumeration
      if (!merchant) {
        return res.json({ success: true, message: "If an account exists with that email, a reset link has been sent." });
      }

      const crypto = await import('crypto');
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await storage.setMerchantPasswordReset(merchant.id, resetToken, expires);

      // Log activity
      await storage.createActivityLog({
        userType: 'merchant',
        userId: merchant.id,
        username: merchant.email,
        action: 'password_reset_requested',
        targetType: 'merchant',
        targetId: merchant.id,
        details: JSON.stringify({ method: 'self_service' }),
        ipAddress: req.ip || null,
      });

      // Send password reset email - await to ensure delivery attempt
      await emailService.sendMerchantPasswordReset(merchant.email, merchant.businessName, resetToken);

      res.json({ success: true, message: "If an account exists with that email, a reset link has been sent." });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Error requesting password reset:", error);
      res.status(500).json({ error: "Failed to process password reset request" });
    }
  });

  // Merchant password reset with token
  app.post("/api/merchant/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;
      
      if (!token || !newPassword) {
        return res.status(400).json({ error: "Token and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters" });
      }

      const merchant = await storage.getMerchantByResetToken(token);
      if (!merchant) {
        return res.status(400).json({ error: "Invalid or expired reset token" });
      }

      const hashedPassword = await hashPassword(newPassword);
      await storage.updateMerchantPassword(merchant.id, hashedPassword);

      // Log activity
      await storage.createActivityLog({
        userType: 'merchant',
        userId: merchant.id,
        username: merchant.email,
        action: 'password_reset_completed',
        targetType: 'merchant',
        targetId: merchant.id,
        details: JSON.stringify({ method: 'token_reset' }),
        ipAddress: req.ip || null,
      });

      // Send confirmation email
      emailService.sendMerchantPasswordResetConfirmation(merchant.email, merchant.businessName).catch(console.error);

      res.json({ success: true, message: "Password has been reset successfully" });
    } catch (error) {
      console.error("Error resetting password:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  // ============== PLATFORM SETTINGS ROUTES (Admin) ==============

  // Get platform settings
  app.get("/api/admin/platform-settings", adminAuth, async (req, res) => {
    try {
      const settings = await storage.getAllPlatformSettings();
      // Don't return encrypted values
      const safeSettings = settings.map(s => ({
        id: s.id,
        key: s.key,
        value: s.isEncrypted ? null : s.value,
        isEncrypted: s.isEncrypted,
        hasValue: s.isEncrypted ? !!s.encryptedValue : !!s.value,
        description: s.description,
        updatedAt: s.updatedAt,
      }));
      res.json(safeSettings);
    } catch (error) {
      console.error("Error fetching platform settings:", error);
      res.status(500).json({ error: "Failed to fetch platform settings" });
    }
  });

  // Update platform setting
  app.post("/api/admin/platform-settings", adminAuth, async (req, res) => {
    try {
      const { key, value, isSecret, description } = req.body;
      
      if (!key) {
        return res.status(400).json({ error: "Key is required" });
      }

      let setting;
      if (isSecret && value) {
        // Encrypt the value
        const crypto = await import('crypto');
        const algorithm = 'aes-256-cbc';
        const secretKey = SESSION_SECRET;
        const key32 = secretKey.padEnd(32, '0').slice(0, 32);
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(algorithm, key32, iv);
        let encrypted = cipher.update(value, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        setting = await storage.setPlatformSetting(
          key,
          null,
          true,
          encrypted,
          iv.toString('hex'),
          req.adminId
        );
      } else {
        setting = await storage.setPlatformSetting(key, value, false, undefined, undefined, req.adminId);
      }

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'platform_setting_updated',
        targetType: 'platform_setting',
        targetId: key,
        details: JSON.stringify({ key, isSecret }),
        ipAddress: req.ip || null,
      });

      res.json({ 
        success: true, 
        setting: { 
          key: setting.key, 
          hasValue: setting.isEncrypted ? !!setting.encryptedValue : !!setting.value,
          isEncrypted: setting.isEncrypted
        } 
      });
    } catch (error) {
      console.error("Error updating platform setting:", error);
      res.status(500).json({ error: "Failed to update platform setting" });
    }
  });

  // ============== SUBSCRIPTION TIER ROUTES (Admin) ==============

  // Seed subscription tiers with default values
  app.post("/api/admin/seed-subscription-tiers", adminAuth, async (req, res) => {
    try {
      const defaultTiers = [
        {
          name: 'free',
          displayName: 'Free',
          monthlyPrice: '0',
          yearlyPrice: '0',
          features: JSON.stringify([
            'Up to 10 transactions/month',
            'Basic email notifications',
            'Standard support',
            'Single user access'
          ]),
          transactionLimit: 10,
          maxTransactionAmount: '100',
          isActive: true,
        },
        {
          name: 'entry',
          displayName: 'Entry',
          monthlyPrice: '29',
          yearlyPrice: '290',
          features: JSON.stringify([
            'Up to 100 transactions/month',
            'Priority email notifications',
            'Email support',
            'Up to 3 team members',
            'Basic analytics dashboard',
            'Custom branding'
          ]),
          transactionLimit: 100,
          maxTransactionAmount: '1000',
          isActive: true,
        },
        {
          name: 'pro',
          displayName: 'Pro',
          monthlyPrice: '99',
          yearlyPrice: '990',
          features: JSON.stringify([
            'Unlimited transactions',
            'Real-time notifications',
            'Priority phone & email support',
            'Unlimited team members',
            'Advanced analytics & reporting',
            'White-label solution',
            'API access',
            'Dedicated account manager'
          ]),
          transactionLimit: null,
          maxTransactionAmount: null,
          isActive: true,
        },
      ];

      const results = [];
      for (const tierData of defaultTiers) {
        const existing = await storage.getSubscriptionTierByName(tierData.name);
        if (existing) {
          const updated = await storage.updateSubscriptionTier(existing.id, tierData);
          results.push({ action: 'updated', tier: updated });
        } else {
          const created = await storage.createSubscriptionTier(tierData);
          results.push({ action: 'created', tier: created });
        }
      }

      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || admin?.email || 'admin',
        action: 'subscription_tiers_seeded',
        targetType: 'subscription_tier',
        targetId: null,
        details: JSON.stringify({ results: results.map(r => ({ action: r.action, name: r.tier?.name })) }),
        ipAddress: req.ip || null,
      });

      res.json({ 
        success: true, 
        message: `Seeded ${results.length} subscription tiers`,
        results 
      });
    } catch (error) {
      console.error("Error seeding subscription tiers:", error);
      res.status(500).json({ error: "Failed to seed subscription tiers" });
    }
  });

  // Get all subscription tiers
  app.get("/api/admin/subscription-tiers", adminAuth, async (req, res) => {
    try {
      const tiers = await storage.getSubscriptionTiers();
      res.json(tiers);
    } catch (error) {
      console.error("Error fetching subscription tiers:", error);
      res.status(500).json({ error: "Failed to fetch subscription tiers" });
    }
  });

  // Create subscription tier
  app.post("/api/admin/subscription-tiers", adminAuth, async (req, res) => {
    try {
      const { name, displayName, description, monthlyPrice, yearlyPrice, features, transactionLimit, maxTransactionAmount, sortOrder } = req.body;
      
      if (!name || !displayName) {
        return res.status(400).json({ error: "Name and display name are required" });
      }

      const existing = await storage.getSubscriptionTierByName(name);
      if (existing) {
        return res.status(400).json({ error: "Tier with this name already exists" });
      }

      const tier = await storage.createSubscriptionTier({
        name,
        displayName,
        description,
        monthlyPrice: monthlyPrice || "0",
        yearlyPrice: yearlyPrice || "0",
        features: JSON.stringify(features || []),
        transactionLimit: transactionLimit || null,
        maxTransactionAmount: maxTransactionAmount || null,
        sortOrder: sortOrder || 0,
        isActive: true,
      });

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'subscription_tier_created',
        targetType: 'subscription_tier',
        targetId: tier.id,
        details: JSON.stringify({ tierName: name }),
        ipAddress: req.ip || null,
      });

      res.json(tier);
    } catch (error) {
      console.error("Error creating subscription tier:", error);
      res.status(500).json({ error: "Failed to create subscription tier" });
    }
  });

  // Update subscription tier
  app.patch("/api/admin/subscription-tiers/:id", adminAuth, async (req, res) => {
    try {
      const updates = req.body;
      
      if (updates.features && Array.isArray(updates.features)) {
        updates.features = JSON.stringify(updates.features);
      }

      const tier = await storage.updateSubscriptionTier(req.params.id, updates);
      
      if (!tier) {
        return res.status(404).json({ error: "Tier not found" });
      }

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'subscription_tier_updated',
        targetType: 'subscription_tier',
        targetId: req.params.id,
        details: JSON.stringify(updates),
        ipAddress: req.ip || null,
      });

      res.json(tier);
    } catch (error) {
      console.error("Error updating subscription tier:", error);
      res.status(500).json({ error: "Failed to update subscription tier" });
    }
  });

  // Delete subscription tier
  app.delete("/api/admin/subscription-tiers/:id", adminAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteSubscriptionTier(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Tier not found" });
      }

      // Log activity
      const admin = await storage.getAdmin(req.adminId!);
      await storage.createActivityLog({
        userType: 'admin',
        userId: req.adminId!,
        username: admin?.username || 'unknown',
        action: 'subscription_tier_deleted',
        targetType: 'subscription_tier',
        targetId: req.params.id,
        details: JSON.stringify({}),
        ipAddress: req.ip || null,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting subscription tier:", error);
      res.status(500).json({ error: "Failed to delete subscription tier" });
    }
  });

  // ============== MERCHANT SUBSCRIPTION ROUTES ==============

  // Get available subscription tiers (public)
  app.get("/api/subscription-tiers", async (req, res) => {
    try {
      const tiers = await storage.getSubscriptionTiers();
      // Parse features JSON
      const parsedTiers = tiers.map(t => ({
        ...t,
        features: JSON.parse(t.features || '[]'),
      }));
      res.json(parsedTiers);
    } catch (error) {
      console.error("Error fetching subscription tiers:", error);
      res.status(500).json({ error: "Failed to fetch subscription tiers" });
    }
  });

  // Get merchant's current subscription
  app.get("/api/merchant/subscription", merchantAuth, async (req, res) => {
    try {
      const subscription = await storage.getMerchantSubscription(req.merchantId!);
      
      if (subscription) {
        res.json({
          ...subscription,
          tier: {
            ...subscription.tier,
            features: JSON.parse(subscription.tier.features || '[]'),
          }
        });
      } else {
        res.json(null);
      }
    } catch (error) {
      console.error("Error fetching merchant subscription:", error);
      res.status(500).json({ error: "Failed to fetch subscription" });
    }
  });

  // Create/update merchant subscription (handles Stripe checkout)
  app.post("/api/merchant/subscription", merchantAuth, async (req, res) => {
    try {
      const { tierId, billingCycle } = req.body;
      
      if (!tierId) {
        return res.status(400).json({ error: "Tier ID is required" });
      }

      const tier = await storage.getSubscriptionTier(tierId);
      if (!tier) {
        return res.status(404).json({ error: "Tier not found" });
      }

      const merchant = await storage.getMerchant(req.merchantId!);
      if (!merchant) {
        return res.status(404).json({ error: "Merchant not found" });
      }

      // If it's the free tier, just create the subscription directly
      if (tier.name === 'free' || (parseFloat(tier.monthlyPrice) === 0 && parseFloat(tier.yearlyPrice) === 0)) {
        const existingSub = await storage.getMerchantSubscription(req.merchantId!);
        
        if (existingSub) {
          const updated = await storage.updateMerchantSubscription(existingSub.id, {
            tierId,
            billingCycle: billingCycle || 'monthly',
            status: 'active',
          });
          res.json({ subscription: updated, requiresPayment: false });
        } else {
          const subscription = await storage.createMerchantSubscription({
            merchantId: req.merchantId!,
            tierId,
            status: 'active',
            billingCycle: billingCycle || 'monthly',
          });
          res.json({ subscription, requiresPayment: false });
        }
        return;
      }

      // For paid tiers, get platform Stripe key and create checkout session
      const stripeSecretSetting = await storage.getPlatformSetting('platform_stripe_secret_key');
      
      if (!stripeSecretSetting || !stripeSecretSetting.encryptedValue) {
        return res.status(500).json({ error: "Platform payment processing is not configured" });
      }

      // Decrypt the Stripe secret key
      const crypto = await import('crypto');
      const algorithm = 'aes-256-cbc';
      const secretKey = SESSION_SECRET;
      const key32 = secretKey.padEnd(32, '0').slice(0, 32);
      const iv = Buffer.from(stripeSecretSetting.encryptionIv!, 'hex');
      const decipher = crypto.createDecipheriv(algorithm, key32, iv);
      let decrypted = decipher.update(stripeSecretSetting.encryptedValue, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      const Stripe = (await import('stripe')).default;
      const platformStripe = new Stripe(decrypted);

      const price = billingCycle === 'yearly' ? tier.yearlyPrice : tier.monthlyPrice;
      
      const baseUrl = (process.env.APP_URL || 'http://localhost:5000').replace(/\/$/, '');

      // Create checkout session
      const session = await platformStripe.checkout.sessions.create({
        mode: 'subscription',
        payment_method_types: ['card'],
        customer_email: merchant.email,
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Payforme ${tier.displayName} Plan`,
              description: tier.description || `${tier.displayName} subscription`,
            },
            unit_amount: Math.round(parseFloat(price) * 100),
            recurring: {
              interval: billingCycle === 'yearly' ? 'year' : 'month',
            },
          },
          quantity: 1,
        }],
        metadata: {
          merchantId: req.merchantId!,
          tierId,
          billingCycle: billingCycle || 'monthly',
        },
        success_url: `${baseUrl}/merchant/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/merchant/subscription?cancelled=true`,
      });

      res.json({ 
        checkoutUrl: session.url, 
        sessionId: session.id,
        requiresPayment: true 
      });
    } catch (error) {
      console.error("Error creating merchant subscription:", error);
      res.status(500).json({ error: "Failed to create subscription" });
    }
  });

  // Handle subscription checkout success
  app.post("/api/merchant/subscription/confirm", merchantAuth, async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      // Get platform Stripe key
      const stripeSecretSetting = await storage.getPlatformSetting('platform_stripe_secret_key');
      if (!stripeSecretSetting || !stripeSecretSetting.encryptedValue) {
        return res.status(500).json({ error: "Platform payment processing is not configured" });
      }

      // Decrypt
      const crypto = await import('crypto');
      const algorithm = 'aes-256-cbc';
      const secretKey = SESSION_SECRET;
      const key32 = secretKey.padEnd(32, '0').slice(0, 32);
      const iv = Buffer.from(stripeSecretSetting.encryptionIv!, 'hex');
      const decipher = crypto.createDecipheriv(algorithm, key32, iv);
      let decrypted = decipher.update(stripeSecretSetting.encryptedValue, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      const Stripe = (await import('stripe')).default;
      const platformStripe = new Stripe(decrypted);

      const session = await platformStripe.checkout.sessions.retrieve(sessionId);
      
      if (session.payment_status !== 'paid') {
        return res.status(400).json({ error: "Payment not completed" });
      }

      const { merchantId, tierId, billingCycle } = session.metadata!;
      
      if (merchantId !== req.merchantId) {
        return res.status(403).json({ error: "Session does not match current merchant" });
      }

      // Create or update subscription
      const existingSub = await storage.getMerchantSubscription(req.merchantId!);
      
      if (existingSub) {
        await storage.updateMerchantSubscription(existingSub.id, {
          tierId,
          billingCycle,
          status: 'active',
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + (billingCycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000),
        });
      } else {
        await storage.createMerchantSubscription({
          merchantId: req.merchantId!,
          tierId,
          status: 'active',
          billingCycle,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + (billingCycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000),
        });
      }

      const subscription = await storage.getMerchantSubscription(req.merchantId!);
      res.json({ success: true, subscription });
    } catch (error) {
      console.error("Error confirming subscription:", error);
      res.status(500).json({ error: "Failed to confirm subscription" });
    }
  });

  // Cancel merchant subscription
  app.post("/api/merchant/subscription/cancel", merchantAuth, async (req, res) => {
    try {
      const subscription = await storage.getMerchantSubscription(req.merchantId!);
      
      if (!subscription) {
        return res.status(404).json({ error: "No active subscription found" });
      }

      // If there's a Stripe subscription, cancel it there too
      if (subscription.stripeSubscriptionId) {
        const stripeSecretSetting = await storage.getPlatformSetting('platform_stripe_secret_key');
        if (stripeSecretSetting?.encryptedValue) {
          const crypto = await import('crypto');
          const algorithm = 'aes-256-cbc';
          const secretKey = SESSION_SECRET;
          const key32 = secretKey.padEnd(32, '0').slice(0, 32);
          const iv = Buffer.from(stripeSecretSetting.encryptionIv!, 'hex');
          const decipher = crypto.createDecipheriv(algorithm, key32, iv);
          let decrypted = decipher.update(stripeSecretSetting.encryptedValue, 'hex', 'utf8');
          decrypted += decipher.final('utf8');

          const Stripe = (await import('stripe')).default;
          const platformStripe = new Stripe(decrypted);
          
          await platformStripe.subscriptions.update(subscription.stripeSubscriptionId, {
            cancel_at_period_end: true,
          });
        }
      }

      const updated = await storage.cancelMerchantSubscription(req.merchantId!);
      res.json({ success: true, subscription: updated });
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ error: "Failed to cancel subscription" });
    }
  });

  // ============== CONTACT FORM ROUTE ==============
  
  const contactFormSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Valid email is required"),
    subject: z.string().min(1, "Subject is required"),
    message: z.string().min(10, "Message must be at least 10 characters"),
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const body = contactFormSchema.parse(req.body);
      
      // Get contact email from platform settings, default to o.michaelch4@gmail.com
      const contactEmailSetting = await storage.getPlatformSetting('contact_email');
      const recipientEmail = contactEmailSetting?.value || 'o.michaelch4@gmail.com';
      
      // Send email via Resend
      await emailService.sendGenericEmail(
        recipientEmail,
        `Payforme Contact Form: ${body.subject}`,
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">New Contact Form Submission</h2>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>From:</strong> ${body.name}</p>
              <p><strong>Email:</strong> ${body.email}</p>
              <p><strong>Subject:</strong> ${body.subject}</p>
            </div>
            <div style="padding: 20px; border-left: 4px solid #0066cc;">
              <h3>Message:</h3>
              <p style="white-space: pre-wrap;">${body.message}</p>
            </div>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;" />
            <p style="color: #666; font-size: 12px;">
              This message was sent via the Payforme contact form.
            </p>
          </div>
        `
      );
      
      res.json({ success: true, message: "Your message has been sent successfully!" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Error sending contact form:", error);
      res.status(500).json({ error: "Failed to send message. Please try again later." });
    }
  });

  // Get contact email setting (public for display)
  app.get("/api/settings/contact-email", async (req, res) => {
    try {
      const setting = await storage.getPlatformSetting('contact_email');
      res.json({ email: setting?.value || 'o.michaelch4@gmail.com' });
    } catch (error) {
      console.error("Error fetching contact email:", error);
      res.status(500).json({ error: "Failed to fetch contact email" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
