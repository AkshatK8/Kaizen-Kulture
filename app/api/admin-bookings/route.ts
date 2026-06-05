import { verifySession } from "@/lib/admin-session";
import { lRange, MissingRedisError } from "@/lib/redis";
import type { Booking } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOOKINGS_KEY = "bookings";

export async function GET(req: Request) {
  if (!process.env.ADMIN_SESSION_SECRET) {
    return Response.json({ error: "Admin session is not configured." }, { status: 500 });
  }

  const cookie = req.headers.get("cookie");
  if (!verifySession(process.env.ADMIN_SESSION_SECRET, cookie)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  let raw: string[];
  try {
    raw = await lRange(BOOKINGS_KEY, 0, -1);
  } catch (err) {
    if (err instanceof MissingRedisError) {
      return Response.json({ error: "Redis is not configured (REDIS_URL)." }, { status: 500 });
    }
    const msg = err instanceof Error ? err.message : "Redis error";
    return Response.json({ error: "Could not load bookings.", detail: msg }, { status: 503 });
  }

  const bookings: Booking[] = [];
  for (const row of raw) {
    try {
      const parsed = typeof row === "string" ? JSON.parse(row) : row;
      if (parsed && typeof parsed === "object") bookings.push(parsed as Booking);
    } catch {
      // skip corrupt rows
    }
  }

  return Response.json({ bookings });
}
