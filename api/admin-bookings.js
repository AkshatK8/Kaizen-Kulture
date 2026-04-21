const { verifySession } = require("./lib/admin-session");

const BOOKINGS_KEY = "bookings";

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.ADMIN_SESSION_SECRET) {
    return res.status(500).json({ error: "Admin session is not configured." });
  }

  var cookie = req.headers.cookie || "";
  if (!verifySession(process.env.ADMIN_SESSION_SECRET, cookie)) {
    return res.status(401).json({ error: "Unauthorized." });
  }

  var redis = require("./lib/bookings-redis");

  var raw;
  try {
    raw = await redis.lRange(BOOKINGS_KEY, 0, -1);
  } catch (err) {
    var code = err && err.code;
    if (code === "MISSING_REDIS") {
      return res.status(500).json({ error: "Redis is not configured (REDIS_URL)." });
    }
    var msg = err instanceof Error ? err.message : "Redis error";
    return res.status(503).json({ error: "Could not load bookings.", detail: msg });
  }

  var bookings = [];
  if (Array.isArray(raw)) {
    for (var i = 0; i < raw.length; i++) {
      try {
        var row = typeof raw[i] === "string" ? JSON.parse(raw[i]) : raw[i];
        if (row && typeof row === "object") bookings.push(row);
      } catch {
        /* skip corrupt */
      }
    }
  }

  return res.status(200).json({ bookings: bookings });
};
