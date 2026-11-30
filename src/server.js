const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const mamaMbogaRoutes = require("./routes/mamaMbogaRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] } });
app.set("io", io);

const port = Number(process.env.PORT) || 5000;
const production = process.env.NODE_ENV === "production";

app.disable("x-powered-by");
app.set("trust proxy", production ? 1 : false);
app.use(cors((req, callback) => {
  const origin = req.get("Origin");
  if (!origin) return callback(null, { origin: false });
  const allowed = new Set(["http://localhost:5173", "http://127.0.0.1:5173", process.env.FRONTEND_URL].filter(Boolean));
  const requestHost = req.get("X-Forwarded-Host")?.split(",")[0].trim() || req.get("Host");
  const requestProtocol = req.get("X-Forwarded-Proto")?.split(",")[0].trim() || req.protocol;
  let isSameOrigin = false;
  try { isSameOrigin = new URL(origin).origin === new URL(`${requestProtocol}://${requestHost}`).origin; } catch { /* Malformed origins are refused below. */ }
  const accepted = allowed.has(origin) || (production && isSameOrigin);
  return callback(null, accepted ? { origin, credentials: true, methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], allowedHeaders: ["Content-Type", "Authorization"], maxAge: 600 } : { origin: false });
}));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (production) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    res.setHeader("Content-Security-Policy", "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://wa.me tel:; img-src 'self' https: data:; font-src 'self' https://fonts.gstatic.com data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self'; connect-src 'self' https: wss:");
  }
  next();
});

app.use(express.json({ limit: "1mb" }));
app.use((req, _res, next) => { req.body ||= {}; next(); });

const windows = new Map();
const rateWindowSweep = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of windows) if (entry.resetAt <= now) windows.delete(key);
}, 5 * 60 * 1000);
rateWindowSweep.unref();
function rateLimit({ windowMs, max, message, scope }) {
  return (req, res, next) => {
    const key = `${req.ip}:${scope || `${req.baseUrl}${req.path}`}`;
    const now = Date.now();
    let entry = windows.get(key);
    if (!entry || entry.resetAt <= now) { entry = { count: 0, resetAt: now + windowMs }; windows.set(key, entry); }
    entry.count += 1;
    res.setHeader("RateLimit-Limit", max);
    res.setHeader("RateLimit-Remaining", Math.max(0, max - entry.count));
    if (entry.count > max) { res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000)); return res.status(429).json({ message }); }
    return next();
  };
}

app.get("/api/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    return res.json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "degraded", database: "unavailable" });
  }
});

app.use("/api/auth/register", rateLimit({ windowMs: 15 * 60 * 1000, max: 8, message: "Too many account attempts. Try again later." }));
app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60 * 1000, max: 12, message: "Too many sign-in attempts. Try again later." }));
app.use("/api/auth", authRoutes);
app.use("/api/mama-mbogas", mamaMbogaRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use("/api", (_req, res) => res.status(404).json({ message: "API route not found." }));

const frontendDist = path.join(__dirname, "../frontend/dist");
if (production) {
  app.use(express.static(frontendDist, { index: false, setHeaders(res, filePath) {
    if (filePath.endsWith(`${path.sep}sw.js`) || filePath.endsWith(`${path.sep}manifest.webmanifest`)) res.setHeader("Cache-Control", "no-cache");
    else if (filePath.includes(`${path.sep}assets${path.sep}`)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  } }));
  app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    return res.sendFile(path.join(frontendDist, "index.html"));
  });
} else {
  app.get("/", (_req, res) => res.json({ service: "MbogaDrop API", frontend: "Run npm run frontend for the development app." }));
}

app.use((error, _req, res, _next) => {
  if (error.type === "entity.too.large") return res.status(413).json({ message: "Request body is too large." });
  console.error("Request failed:", error.message);
  return res.status(500).json({ message: "Something went wrong. Please try again." });
});

server.listen(port, "0.0.0.0", () => console.log(`MbogaDrop listening on port ${port}`));

async function shutdown(signal) {
  console.log(`${signal}: closing MbogaDrop server`);
  server.close(async () => {
    try { await db.end(); } catch { /* Database pool may not have connected. */ }
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
