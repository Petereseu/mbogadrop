const jwt = require("jsonwebtoken");
const db = require("../config/db");

const verifyToken = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  try {
    const token = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
      issuer: "mbogadrop",
      audience: "mbogadrop-app",
    });
    const [rows] = await db.query("SELECT id, role, is_active FROM users WHERE id = ? LIMIT 1", [token.id]);
    if (!rows.length || !Number(rows[0].is_active)) {
      return res.status(401).json({ message: "Your session is no longer active." });
    }
    req.user = { id: rows[0].id, role: rows[0].role };
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Your session expired. Please sign in again." });
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Sign in to continue." });
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission to do that." });
  return next();
};

module.exports = { verifyToken, authorizeRoles };
