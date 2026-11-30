const express = require("express");
const db = require("../config/db");
const { verifyToken, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(verifyToken, authorizeRoles("admin"));

router.get("/stats", async (_req, res) => {
  try {
    const [[users]] = await db.query("SELECT COUNT(*) AS total FROM users");
    const [[mamas]] = await db.query("SELECT COUNT(*) AS total FROM mama_mbogas");
    const [[products]] = await db.query("SELECT COUNT(*) AS total FROM products");
    const [[orders]] = await db.query("SELECT COUNT(*) AS total FROM orders");
    const [[revenue]] = await db.query("SELECT COALESCE(SUM(total_amount),0) AS total FROM orders WHERE payment_status='paid'");
    res.json({ users: users.total, mamas: mamas.total, products: products.total, orders: orders.total, revenue: Number(revenue.total) });
  } catch (error) {
    res.status(500).json({ message: "Failed to load admin statistics", error: error.message });
  }
});

router.get("/users", async (_req, res) => {
  try {
    const [users] = await db.query("SELECT id, full_name, phone, role, location, created_at FROM users ORDER BY created_at DESC");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to load users", error: error.message });
  }
});

router.get("/orders", async (_req, res) => {
  try {
    const [orders] = await db.query("SELECT id, customer_id, mama_mboga_id, total_amount, order_status, payment_status, delivery_address, created_at FROM orders ORDER BY created_at DESC");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to load orders", error: error.message });
  }
});

module.exports = router;
