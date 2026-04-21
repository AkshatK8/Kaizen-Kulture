const crypto = require("crypto");

const COOKIE_NAME = "admin_session";
const MAX_AGE_SEC = 7 * 24 * 60 * 60;

function parseCookies(header) {
  const out = {};
  if (!header || typeof header !== "string") return out;
  header.split(";").forEach(function (part) {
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

function signSession(secret) {
  if (!secret || typeof secret !== "string") return null;
  const exp = Date.now() + MAX_AGE_SEC * 1000;
  const payload = String(exp);
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return payload + "." + sig;
}

function verifySession(secret, cookieHeader) {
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

function buildSetCookie(value) {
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

module.exports = {
  COOKIE_NAME,
  signSession,
  verifySession,
  parseCookies,
  buildSetCookie,
};
