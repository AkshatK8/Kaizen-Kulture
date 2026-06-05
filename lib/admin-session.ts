import crypto from "node:crypto";

export const COOKIE_NAME = "admin_session";
const MAX_AGE_SEC = 7 * 24 * 60 * 60;

export function parseCookies(header: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header || typeof header !== "string") return out;
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  });
  return out;
}

export function signSession(secret: string | undefined): string | null {
  if (!secret || typeof secret !== "string") return null;
  const exp = Date.now() + MAX_AGE_SEC * 1000;
  const payload = String(exp);
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return payload + "." + sig;
}

export function verifySession(secret: string | undefined, cookieHeader: string | null | undefined): boolean {
  if (!secret || !cookieHeader) return false;
  const cookies = parseCookies(cookieHeader);
  const val = cookies[COOKIE_NAME];
  if (!val || typeof val !== "string") return false;
  const dot = val.indexOf(".");
  if (dot <= 0) return false;
  const expStr = val.slice(0, dot);
  const sig = val.slice(dot + 1);
  const expected = crypto.createHmac("sha256", secret).update(expStr).digest("hex");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  const exp = parseInt(expStr, 10);
  if (Number.isNaN(exp) || Date.now() > exp) return false;
  return true;
}

export function buildSetCookie(value: string): string {
  const parts = [
    COOKIE_NAME + "=" + encodeURIComponent(value),
    "Path=/",
    "Max-Age=" + MAX_AGE_SEC,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (process.env.VERCEL === "1") {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function verifyPassword(input: unknown, expected: unknown): boolean {
  if (typeof input !== "string" || typeof expected !== "string") return false;
  const a = crypto.createHash("sha256").update(input, "utf8").digest();
  const b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function clampStr(s: unknown, max: number): string {
  if (typeof s !== "string") return "";
  const t = s.trim();
  return t.length > max ? t.slice(0, max) + "\u2026" : t;
}
