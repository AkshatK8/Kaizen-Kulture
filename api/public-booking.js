const crypto = require("crypto");

const BOOKINGS_KEY = "bookings";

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
  return new Promise(function (resolve, reject) {
    var raw = "";
    req.on("data", function (ch) {
      raw += ch;
    });
    req.on("end", function () {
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

function clampStr(s, max) {
  if (typeof s !== "string") return "";
  var t = s.trim();
  return t.length > max ? t.slice(0, max) + "…" : t;
}

var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDateKey(key) {
  if (!DATE_RE.test(key)) return false;
  var parts = key.split("-");
  var y = parseInt(parts[0], 10);
  var m = parseInt(parts[1], 10);
  var d = parseInt(parts[2], 10);
  var dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  var body;
  try {
    body = await parseJsonBody(req);
  } catch (e) {
    if (e && e.message === "invalid_json") {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
    return res.status(400).json({ error: "Could not read request body." });
  }

  if (body.website != null && String(body.website).trim() !== "") {
    return res.status(400).json({ error: "Invalid request." });
  }

  var name = clampStr(body.name || body.customerName || "", 120);
  var phone = clampStr(body.phone || body.customerPhone || "", 40);
  var service = clampStr(body.service || "", 400);
  var date = clampStr(body.date || "", 12);

  if (!name || !phone || !service) {
    return res.status(400).json({ error: "Name, phone, and service are required." });
  }
  if (!date || !isValidDateKey(date)) {
    return res.status(400).json({ error: "A valid booking date (YYYY-MM-DD) is required." });
  }

  var entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    date: date,
    name: name,
    phone: phone,
    service: service,
    preferredTiming: clampStr(body.preferredTiming || "", 200),
    location: clampStr(body.location || "", 200),
    vehicleNotes: clampStr(body.vehicleNotes || "", 300),
    extraNotes: clampStr(body.extraNotes || "", 300),
  };

  var redis = require("./lib/bookings-redis");

  try {
    await redis.rPush(BOOKINGS_KEY, JSON.stringify(entry));
  } catch (err) {
    var code = err && err.code;
    if (code === "MISSING_REDIS") {
      return res.status(500).json({ error: "Redis is not configured (REDIS_URL)." });
    }
    var msg = err instanceof Error ? err.message : "Redis error";
    return res.status(503).json({ error: "Could not save booking.", detail: msg });
  }

  return res.status(200).json({ ok: true, id: entry.id });
};
