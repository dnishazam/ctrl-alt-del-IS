import crypto from "node:crypto";

const KEY_LEN = 64;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, KEY_LEN).toString("hex");
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedHash: string | null | undefined): boolean {
  if (!storedHash || !storedHash.includes(":")) {
    return false;
  }

  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) {
    return false;
  }

  const derivedBuffer = crypto.scryptSync(password, salt, KEY_LEN);
  const originalBuffer = Buffer.from(originalHex, "hex");

  if (derivedBuffer.length !== originalBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(derivedBuffer, originalBuffer);
}
