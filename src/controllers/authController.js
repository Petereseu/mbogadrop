const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const publicUser = (user) => ({
  id: user.id,
  full_name: user.full_name,
  phone: user.phone,
  email: user.email || null,
  role: user.role,
  location: user.location || null,
});

function normalizePhone(input) {
  const raw = String(input || "").trim().replace(/[\s()-]/g, "");
  if (/^0[17]\d{8}$/.test(raw)) return `+254${raw.slice(1)}`;
  if (/^254[17]\d{8}$/.test(raw)) return `+${raw}`;
  if (/^\+[1-9]\d{7,14}$/.test(raw)) return raw;
  return null;
}

function tokenFor(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be configured.");
  }
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
    issuer: "mbogadrop",
    audience: "mbogadrop-app",
  });
}

const register = async (req, res) => {
  try {
    const { full_name, phone: phoneInput, password, role = "customer", location } = req.body;
    const phone = normalizePhone(phoneInput);
    if (!full_name || String(full_name).trim().length < 2) return res.status(400).json({ message: "Enter your full name." });
    if (!phone) return res.status(400).json({ message: "Enter a valid phone number." });
    if (!password || String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    if (!["customer", "mama_mboga", "produce_vendor"].includes(role)) return res.status(400).json({ message: "Choose a valid account type." });

    const [existing] = await db.query("SELECT id FROM users WHERE phone = ? LIMIT 1", [phone]);
    if (existing.length) return res.status(409).json({ message: "An account with that phone number already exists." });

    const password_hash = await bcrypt.hash(String(password), 12);
    const [result] = await db.query(
      "INSERT INTO users (full_name, phone, password_hash, role, location) VALUES (?, ?, ?, ?, ?)",
      [String(full_name).trim(), phone, password_hash, role, location ? String(location).trim().slice(0, 100) : null]
    );

    if (role === "mama_mboga") {
      await db.query(
        "INSERT INTO mama_mbogas (user_id, business_name, phone, location) VALUES (?, ?, ?, ?)",
        [result.insertId, `${String(full_name).trim()} Fresh Market`, phone, location ? String(location).trim() : ""]
      );
    }

    const user = { id: result.insertId, full_name: String(full_name).trim(), phone, role, location: location || null };
    return res.status(201).json({ token: tokenFor(user), user });
  } catch (error) {
    console.error("Registration failed:", error.message);
    return res.status(500).json({ message: "We could not create your account." });
  }
};

const login = async (req, res) => {
  try {
    const loginId = String(req.body.phone || req.body.identifier || "").trim();
    const { password } = req.body;
    if (!loginId || !password) return res.status(400).json({ message: "Enter your phone number and password." });

    const phone = normalizePhone(loginId);
    const [users] = await db.query("SELECT * FROM users WHERE phone = ? LIMIT 1", [phone || loginId]);
    if (!users.length || !Number(users[0].is_active)) return res.status(401).json({ message: "The phone number or password is incorrect." });
    if (!(await bcrypt.compare(String(password), users[0].password_hash))) return res.status(401).json({ message: "The phone number or password is incorrect." });

    const user = publicUser(users[0]);
    return res.json({ token: tokenFor(user), user });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "We could not sign you in." });
  }
};

const me = async (req, res) => {
  const [users] = await db.query("SELECT id, full_name, phone, email, role, location FROM users WHERE id = ? AND is_active = 1 LIMIT 1", [req.user.id]);
  if (!users.length) return res.status(401).json({ message: "Account not found." });
  return res.json({ user: publicUser(users[0]) });
};

const logout = (_req, res) => res.json({ message: "Signed out." });

module.exports = { register, login, me, logout, normalizePhone };
