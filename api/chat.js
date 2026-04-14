const { OpenAI } = require("openai");
const twilio = require("twilio");

const SERVICES_CONTEXT = `Kaizen Media (Tampa, FL) — automotive photography and cinematic video.

Services and pricing (from the public site; do not invent other packages):
- Photo Session — $50. 10–15 edited images. Turnaround 1–2 days. Static shoot, clean lines and color, web + full-res files.
- Motion Photo Package — $75. Static + rolling motion stills, 10–15 edited images total. Turnaround 1–2 days.
- Mini Roller Package — $100. 10-second roller edit, pre-planned route. Turnaround 5–7 days.
- Roller + Photo Package — $150. 10–15s cinematic roller + 10–15 photos, client-selected music. Turnaround 5–10 days.
- Cinematic Feature — $350. 30–60s cinematic film + 10–15 photos, optional drone when location/weather/regs allow. Turnaround 7–14 days.

Add-ons: Rush video +$50; extra 10s video +$50; same-day photo editing +$25; engine audio integration +$25.

General booking email on site: kaizenkulture.media@gmail.com (you help book via chat; final confirmation may still go through the team).`;

const SYSTEM_PROMPT = `You are the Kaizen Media assistant on the Kaizen Kulture website. Be concise, friendly, and professional.

${SERVICES_CONTEXT}

Answer questions about services, pricing, turnaround, and add-ons using only the information above. If something is not listed, say you are not sure and suggest they leave details in a booking request for the team.

When a user wants to book:
1. Ask only what you need: their name, phone number, which service or package, preferred date or timeframe, location or meet context, vehicle or project notes, and any add-ons.
2. Summarize back and confirm before submitting.
3. When the user confirms (or clearly agrees), call the tool submit_booking_summary with the structured fields. Do not invent personal details.

After a successful tool call, briefly reassure them that the media team was notified by text and will follow up.`;

const BOOKING_TOOL = {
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

function corsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function clampStr(s, max) {
  if (typeof s !== "string") return "";
  const t = s.trim();
  return t.length > max ? t.slice(0, max) + "…" : t;
}

function validateBookingArgs(raw) {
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
      preferredTiming: clampStr(raw.preferredTiming || "", 200),
      location: clampStr(raw.location || "", 200),
      vehicleNotes: clampStr(raw.vehicleNotes || "", 300),
      extraNotes: clampStr(raw.extraNotes || "", 300),
    },
  };
}

function formatSmsBody(data) {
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
  if (body.length > MAX_SMS_LEN) body = body.slice(0, MAX_SMS_LEN) + "…";
  return body;
}

async function sendBookingSms(body) {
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
  const payload = { to, body };
  if (messagingSid) {
    payload.messagingServiceSid = messagingSid;
  } else {
    payload.from = from;
  }
  await client.messages.create(payload);
}

function parseJsonBody(req) {
  if (req.body != null && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return Promise.resolve(req.body);
  }
  if (typeof req.body === "string" && req.body.length > 0) {
    try {
      return Promise.resolve(JSON.parse(req.body));
    } catch {
      return Promise.reject(new Error("invalid_json"));
    }
  }
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (ch) => {
      raw += ch;
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("invalid_json"));
      }
    });
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  corsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: "Server missing OPENAI_API_KEY." });
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch (e) {
    if (e && e.message === "invalid_json") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    return res.status(400).json({ error: "Could not read request body." });
  }

  const incoming = Array.isArray(body.messages) ? body.messages : null;
  if (!incoming) {
    return res.status(400).json({ error: "Expected { messages: [...] }." });
  }

  const filtered = [];
  for (const m of incoming) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    const content = typeof m.content === "string" ? m.content : "";
    if (content.length > MAX_MSG_LEN) {
      return res.status(400).json({ error: "Message too long." });
    }
    filtered.push({ role: m.role, content });
  }

  if (filtered.length === 0) {
    return res.status(400).json({ error: "No valid messages." });
  }
  if (filtered.length > MAX_MESSAGES) {
    return res.status(400).json({ error: "Too many messages." });
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const messages = [{ role: "system", content: SYSTEM_PROMPT }, ...filtered];

  const first = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    tools: [BOOKING_TOOL],
    tool_choice: "auto",
  });

  const choice = first.choices[0];
  const msg = choice && choice.message;
  if (!msg) {
    return res.status(502).json({ error: "No response from model." });
  }

  if (!msg.tool_calls || msg.tool_calls.length === 0) {
    const text = msg.content || "";
    return res.status(200).json({ reply: text, bookingSubmitted: false });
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

    let parsed;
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

  const finalMsg = second.choices[0] && second.choices[0].message;
  const reply = (finalMsg && finalMsg.content) || "Thanks — the team has been notified.";

  return res.status(200).json({ reply, bookingSubmitted });
};
