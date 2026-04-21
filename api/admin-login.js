const crypto = require("crypto");
const { signSession, buildSetCookie } = require("./lib/admin-session");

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

function verifyPassword(input, expected) {
  if (typeof input !== "string" || typeof expected !== "string") return false;
  var a = crypto.createHash("sha256").update(input, "utf8").digest();
  var b = crypto.createHash("sha256").update(expected, "utf8").digest();
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.ADMIN_PASSWORD) {
    return res.status(500).json({ error: "Admin login is not configured." });
  }
  if (!process.env.ADMIN_SESSION_SECRET) {
    return res.status(500).json({ error: "Admin session is not configured." });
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

  var password = typeof body.password === "string" ? body.password : "";
  if (!verifyPassword(password, process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ error: "Invalid password." });
  }

  var token = signSession(process.env.ADMIN_SESSION_SECRET);
  if (!token) {
    return res.status(500).json({ error: "Could not create session." });
  }

  res.setHeader("Set-Cookie", buildSetCookie(token));
  return res.status(200).json({ ok: true });
};
