require("dotenv").config();
const bcrypt = require("bcryptjs");
const { normalizePhone } = require("../src/controllers/authController");
const db = require("../src/config/db");

async function createAdmin() {
  const name = String(process.env.ADMIN_NAME || "").trim();
  const phone = normalizePhone(process.env.ADMIN_PHONE);
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  if (name.length < 2 || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 16) {
    throw new Error("Set ADMIN_NAME, ADMIN_PHONE, ADMIN_EMAIL and a 16+ character ADMIN_PASSWORD, then retry.");
  }
  const [existing] = await db.query("SELECT id FROM users WHERE phone=? OR email=? LIMIT 1", [phone, email]);
  if (existing.length) throw new Error("An account already uses that phone or email. Ask an existing administrator to review it.");
  const passwordHash = await bcrypt.hash(password, 12);
  await db.query("INSERT INTO users (full_name, phone, email, password_hash, role, account_status) VALUES (?, ?, ?, ?, 'admin', 'active')", [name, phone, email, passwordHash]);
  console.log("Administrator account created. Clear the ADMIN_PASSWORD environment variable now.");
  await db.end();
}

createAdmin().catch(async (error) => {
  console.error("Administrator setup failed:", error.code || error.message);
  try { await db.end(); } catch { /* Pool may not have connected. */ }
  process.exit(1);
});
