import crypto from "crypto";

const isProduction = process.env.NODE_ENV === "production";

function requireSecret(name: string, devFallback: string): string {
  const value = process.env[name];
  if (value) return value;
  if (isProduction) {
    throw new Error(`${name} must be set in production`);
  }
  console.warn(`[config] ${name} is not set; using an insecure development value`);
  return devFallback;
}

/** Used to encrypt platform settings stored in the database. */
export const SESSION_SECRET = requireSecret(
  "SESSION_SECRET",
  "dev-only-session-secret-change-me",
);

/**
 * 32-byte key for merchant Stripe key encryption.
 * Accepts a 64-char hex string as-is; any other string is hashed to 32 bytes
 * (Render's generateValue produces base64, not hex).
 */
const rawEncryptionKey = requireSecret(
  "ENCRYPTION_KEY",
  "dev-only-encryption-key-change-me",
);
export const ENCRYPTION_KEY_BUFFER: Buffer = /^[0-9a-fA-F]{64}$/.test(rawEncryptionKey)
  ? Buffer.from(rawEncryptionKey, "hex")
  : crypto.createHash("sha256").update(rawEncryptionKey).digest();

/** One-time token required to create the first admin account. */
export const ADMIN_SETUP_TOKEN = process.env.ADMIN_SETUP_TOKEN;
