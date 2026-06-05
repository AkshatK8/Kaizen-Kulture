import { signSession, buildSetCookie, verifyPassword } from "@/lib/admin-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return Response.json({ error: "Admin login is not configured." }, { status: 500 });
  }
  if (!process.env.ADMIN_SESSION_SECRET) {
    return Response.json({ error: "Admin session is not configured." }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!verifyPassword(password, process.env.ADMIN_PASSWORD)) {
    return Response.json({ error: "Invalid password." }, { status: 401 });
  }

  const token = signSession(process.env.ADMIN_SESSION_SECRET);
  if (!token) {
    return Response.json({ error: "Could not create session." }, { status: 500 });
  }

  return Response.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": buildSetCookie(token) } }
  );
}
