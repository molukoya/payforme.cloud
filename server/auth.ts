import crypto from "crypto";
import { storage } from "./storage";
import type { Request, Response, NextFunction } from "express";
import { ENCRYPTION_KEY_BUFFER } from "./config";

const ALGORITHM = 'aes-256-gcm';

// Password hashing using scrypt
export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(salt + ':' + derivedKey.toString('hex'));
    });
  });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, key] = hash.split(':');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(derivedKey.toString('hex') === key);
    });
  });
}

// Session token generation
export function generateSessionToken(): string {
  return crypto.randomBytes(64).toString('hex');
}

// Stripe key encryption
export function encryptStripeKey(secretKey: string): { encrypted: string; iv: string } {
  const keyBuffer = ENCRYPTION_KEY_BUFFER;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, keyBuffer, iv);
  
  let encrypted = cipher.update(secretKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  return {
    encrypted: encrypted + ':' + authTag,
    iv: iv.toString('hex'),
  };
}

export function decryptStripeKey(encrypted: string, ivHex: string): string {
  const keyBuffer = ENCRYPTION_KEY_BUFFER;
  const iv = Buffer.from(ivHex, 'hex');
  const [encryptedData, authTag] = encrypted.split(':');
  
  const decipher = crypto.createDecipheriv(ALGORITHM, keyBuffer, iv);
  decipher.setAuthTag(Buffer.from(authTag, 'hex'));
  
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

// Generate Payforme API key
export function generateApiKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      merchantId?: string;
      adminId?: string;
      sessionToken?: string;
    }
  }
}

// Authentication middleware for merchants
export async function merchantAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.merchant_session;
  
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }
  
  try {
    const session = await storage.getSession(token);
    if (!session || session.userType !== 'merchant') {
      return res.status(401).json({ error: "Invalid or expired session" });
    }
    
    req.merchantId = session.userId;
    req.sessionToken = token;
    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ error: "Authentication failed" });
  }
}

// Authentication middleware for admins
export async function adminAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '') || req.cookies?.admin_session;
  
  if (!token) {
    return res.status(401).json({ error: "Admin authentication required" });
  }
  
  try {
    const session = await storage.getSession(token);
    if (!session || session.userType !== 'admin') {
      return res.status(401).json({ error: "Invalid or expired admin session" });
    }
    
    req.adminId = session.userId;
    req.sessionToken = token;
    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    return res.status(401).json({ error: "Authentication failed" });
  }
}

// Create session helper
export async function createUserSession(userId: string, userType: 'merchant' | 'admin'): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 day expiry
  
  await storage.createSession({
    userId,
    userType,
    token,
    expiresAt,
  });
  
  return token;
}
