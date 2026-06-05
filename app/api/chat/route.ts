import OpenAI from "openai";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";
import twilio from "twilio";
import { clampStr } from "@/lib/admin-session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SERVICES_CONTEXT = `Kaizen Media (Tampa, FL) — automotive photography and cinematic video.

Services and pricing (from the public site; do not invent other packages):
- Photo Session — $50. 10–15 edited images. Turnaround 1–2 days. Static shoot, clean lines and color, web + full-res files.
- Motion Photo Package — $75. Static + rolling motion stills, 10–15 edited images total. Turnaround 1–2 days.
- Mini Roller Package — $100. 10-second roller edit, pre-planned route. Turnaround 5–7 days.
- Roller + Photo Package — $150. 10–15s cinematic roller + 10–15 photos, client-selected music. Turnaround 5–10 days.
- Cinematic Feature — $350. 30–60s cinematic film + 10–15 photos, optional drone when location/weather/regs allow. Turnaround 7–14 days.

Add-ons: Rush video +$50; extra 10s video +$50; same-day photo editing +$25; engine audio integration +$25.

General booking email on site: admin@kaizen-kulture.com (you help book via chat; final confirmation may still go through the team).`;

const SYSTEM_PROMPT = `You are the Kaizen Media assistant on the Kaizen Kulture website. Be concise, friendly, and professional.

${SERVICES_CONTEXT}

Answer questions about services, pricing, turnaround, and add-ons using only the information above. If something is not listed, say you are not sure and suggest they leave details in a booking request for the team.

When a user wants to book:
1. Ask only what you need: their name, phone number, which service or package, preferred date or timeframe, location or meet context, vehicle or project notes, and any add-ons.
2. Summarize back and confirm before submitting.
3. When the user confirms (or clearly agrees), call the tool submit_booking_summary with the structured fields. Do not invent personal details.

After a successful tool call, briefly reassure them that the media team was notified by text and will follow up.`;

const BOOKING_TOOL: ChatCompletionTool = {
  type: "function",
  function: {
    name: "submit_booking_summary",
    description:
      "Send a booking request summary to the Kaizen Media team via SMS. Call only after the customer has confirmed the details.",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        customerName: { type: "string", description: "Customer's name" },
        customerPhone: { type: "string", description: "Customer phone (E.164 or readable)" },
        service: { type: "string", description: "Chosen service/package and add-ons" },
        preferredTiming: { type: "string", description: "Preferred date or timeframe" },
        location: { type: "string", description: "Location, meet, or shoot context" },
        vehicleNotes: { type: "string", description: "Vehicle, build, or scope notes" },
        extraNotes: { type: "string", description: "Anything else relevant" },
      },
      required: ["customerName", "customerPhone", "service"],
    },
  },
};

const MAX_MESSAGES = 32;
const MAX_MSG_LEN = 4000;
const MAX_SMS_LEN = 1500;

interface BookingArgs {
  customerName: string;
  customerPhone: string;
  service: string;
  preferredTiming: string;
  location: string;
  vehicleNotes: string;
  extraNotes: string;
}

function validateBookingArgs(
  raw: Record<string, unknown>
): { ok: true; data: BookingArgs } | { ok: false; error: string } {
  const name = clampStr(raw.customerName, 120);
  const phone = clampStr(raw.customerPhone, 40);
  const service = clampStr(raw.service, 400);
  if (!name || !phone || !service) {
    return { ok: false, error: "Missing required booking fields (name, phone, service)." };
  }
  return {
    ok: true,
    data: {
      customerName: name,
      customerPhone: phone,
      service,
      preferredTiming: clampStr(raw.preferredTiming ?? "", 200),
      location: clampStr(raw.location ?? "", 200),
      vehicleNotes: clampStr(raw.vehicleNotes ?? "", 300),
      extraNotes: clampStr(raw.extraNotes ?? "", 300),
    },
  };
}

function formatSmsBody(data: BookingArgs): string {
  const lines = [
    "Kaizen Media — new booking request",
    `Name: ${data.customerName}`,
    `Phone: ${data.customerPhone}`,
    `Service: ${data.service}`,
  ];
  if (data.preferredTiming) lines.push(`Timing: ${data.preferredTiming}`);
  if (data.location) lines.push(`Location: ${data.location}`);
  if (data.vehicleNotes) lines.push(`Vehicle/notes: ${data.vehicleNotes}`);
  if (data.extraNotes) lines.push(`More: ${data.extraNotes}`);
  let body = lines.join("\n");
  if (body.length > MAX_SMS_LEN) body = body.slice(0, MAX_SMS_LEN) + "\u2026";
  return body;
}

async function sendBookingSms(body: string): Promise<void> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const to = process.env.MEDIA_TEAM_PHONE;
  const messagingSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  const from = process.env.TWILIO_FROM_NUMBER;

  if (!sid || !token || !to) {
    throw new Error("SMS is not configured (Twilio credentials or MEDIA_TEAM_PHONE).");
  }
  if (!messagingSid && !from) {
    throw new Error("Set TWILIO_FROM_NUMBER or TWILIO_MESSAGING_SERVICE_SID.");
  }

  const client = twilio(sid, token);
  const payload: { to: string; body: string; messagingServiceSid?: string; from?: string } = {
    to,
    body,
  };
  if (messagingSid) {
    payload.messagingServiceSid = messagingSid;
  } else {
    payload.from = from;
  }
  await client.messages.create(payload);
}

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function POST(req: Request) {
  const headers = corsHeaders();

  if (!process.env.OPENAI_API_KEY) {
    return Response.json({ error: "Server missing OPENAI_API_KEY." }, { status: 500, headers });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400, headers });
  }

  const incoming = Array.isArray(body.messages) ? (body.messages as unknown[]) : null;
  if (!incoming) {
    return Response.json({ error: "Expected { messages: [...] }." }, { status: 400, headers });
  }

  const filtered: ChatCompletionMessageParam[] = [];
  for (const m of incoming) {
    if (!m || typeof m !== "object") continue;
    const role = (m as { role?: unknown }).role;
    if (role !== "user" && role !== "assistant") continue;
    const rawContent = (m as { content?: unknown }).content;
    const content = typeof rawContent === "string" ? rawContent : "";
    if (content.length > MAX_MSG_LEN) {
      return Response.json({ error: "Message too long." }, { status: 400, headers });
    }
    filtered.push({ role, content });
  }

  if (filtered.length === 0) {
    return Response.json({ error: "No valid messages." }, { status: 400, headers });
  }
  if (filtered.length > MAX_MESSAGES) {
    return Response.json({ error: "Too many messages." }, { status: 400, headers });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const messages: ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...filtered,
  ];

  const first = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    tools: [BOOKING_TOOL],
    tool_choice: "auto",
  });

  const msg = first.choices[0]?.message;
  if (!msg) {
    return Response.json({ error: "No response from model." }, { status: 502, headers });
  }

  if (!msg.tool_calls || msg.tool_calls.length === 0) {
    return Response.json(
      { reply: msg.content ?? "", bookingSubmitted: false },
      { status: 200, headers }
    );
  }

  messages.push(msg);

  let bookingSubmitted = false;

  for (const tc of msg.tool_calls) {
    if (tc.type !== "function" || tc.function.name !== "submit_booking_summary") {
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify({ success: false, error: "Unknown tool." }),
      });
      continue;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(tc.function.arguments || "{}");
    } catch {
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify({ success: false, error: "Invalid tool arguments." }),
      });
      continue;
    }

    const validated = validateBookingArgs(parsed);
    if (!validated.ok) {
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify({ success: false, error: validated.error }),
      });
      continue;
    }

    try {
      await sendBookingSms(formatSmsBody(validated.data));
      bookingSubmitted = true;
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify({ success: true, message: "SMS sent to media team." }),
      });
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : "SMS failed.";
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify({ success: false, error: errMsg }),
      });
    }
  }

  const second = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    tools: [BOOKING_TOOL],
    tool_choice: "none",
  });

  const reply = second.choices[0]?.message?.content || "Thanks — the team has been notified.";

  return Response.json({ reply, bookingSubmitted }, { status: 200, headers });
}
