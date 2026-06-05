import crypto from "node:crypto";
import { clampStr } from "@/lib/admin-session";
import { rPush, MissingRedisError } from "@/lib/redis";
import type { Booking } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOOKINGS_KEY = "bookings";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateKey(key: string): boolean {
  if (!DATE_RE.test(key)) return false;
  const [y, m, d] = key.split("-").map((n) => parseInt(n, 10));
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Honeypot
  if (body.website != null && String(body.website).trim() !== "") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = clampStr(body.name ?? body.customerName ?? "", 120);
  const phone = clampStr(body.phone ?? body.customerPhone ?? "", 40);
  const service = clampStr(body.service ?? "", 400);
  const date = clampStr(body.date ?? "", 12);

  if (!name || !phone || !service) {
    return Response.json({ error: "Name, phone, and service are required." }, { status: 400 });
  }
  if (!date || !isValidDateKey(date)) {
    return Response.json(
      { error: "A valid booking date (YYYY-MM-DD) is required." },
      { status: 400 }
    );
  }

  const kind = body.kind === "business" ? "business" : "individual";

  const entry: Booking = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    kind,
    date,
    name,
    phone,
    service,
    businessName: clampStr(body.businessName ?? "", 160),
    email: clampStr(body.email ?? "", 200),
    budget: clampStr(body.budget ?? "", 60),
    projectDetails: clampStr(body.projectDetails ?? "", 800),
    preferredTiming: clampStr(body.preferredTiming ?? "", 200),
    location: clampStr(body.location ?? "", 200),
    vehicleNotes: clampStr(body.vehicleNotes ?? "", 300),
    extraNotes: clampStr(body.extraNotes ?? "", 300),
  };

  try {
    await rPush(BOOKINGS_KEY, JSON.stringify(entry));
  } catch (err) {
    if (err instanceof MissingRedisError) {
      return Response.json({ error: "Redis is not configured (REDIS_URL)." }, { status: 500 });
    }
    const msg = err instanceof Error ? err.message : "Redis error";
    return Response.json({ error: "Could not save booking.", detail: msg }, { status: 503 });
  }

  return Response.json({ ok: true, id: entry.id });
}
