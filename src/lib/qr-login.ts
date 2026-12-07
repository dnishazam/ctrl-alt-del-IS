import crypto from "crypto";

export type QrTokenKind = "new_user_5m" | "view_qr_5s";

export interface QrLoginPayload {
  userId: string;
  email: string;
  kind: QrTokenKind;
  exp: number; // epoch ms
}

function getQrSecret(): string {
  return process.env.QR_LOGIN_SECRET || process.env.SESSION_SECRET || "iilmu-audit-dev-qr-secret-change-me";
}

function signData(encodedPayload: string): string {
  return crypto.createHmac("sha256", getQrSecret()).update(encodedPayload).digest("base64url");
}

export function createQrLoginToken(params: {
  userId: string;
  email: string;
  kind: QrTokenKind;
  ttlSeconds: number;
}): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + params.ttlSeconds * 1000;
  const payload: QrLoginPayload = {
    userId: String(params.userId),
    email: params.email.trim().toLowerCase(),
    kind: params.kind,
    exp: expiresAt,
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signData(encoded);

  return {
    token: `${encoded}.${sig}`,
    expiresAt,
  };
}

export function verifyQrLoginToken(token: string): QrLoginPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [encoded, sig] = parts;
    const expectedSig = signData(encoded);

    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Partial<QrLoginPayload>;
    if (!parsed.userId || !parsed.email || !parsed.exp || typeof parsed.exp !== "number") {
      return null;
    }

    if (Date.now() > parsed.exp) {
      return null;
    }

    return {
      userId: String(parsed.userId),
      email: String(parsed.email),
      kind: parsed.kind === "view_qr_5s" ? "view_qr_5s" : "new_user_5m",
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}