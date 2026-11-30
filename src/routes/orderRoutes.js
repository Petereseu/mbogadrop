const express = require("express");

const {
  createOrder,
  getMyOrders,
  getIncomingOrders,
  updateOrderStatus,
  getOrderDetails,
} = require("../controllers/orderController");

const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * CREATE ORDER
 */
router.post(
  "/",
  verifyToken,
  createOrder
);

/**
 * CUSTOMER ORDERS
 */
router.get(
  "/my-orders",
  verifyToken,
  getMyOrders
);

/**
 * MAMA MBOGA - INCOMING ORDERS
 */
router.get(
  "/incoming",
  verifyToken,
  authorizeRoles("mama_mboga"),
  getIncomingOrders
);

/**
 * MAMA MBOGA - UPDATE ORDER STATUS
 */
router.put(
  "/:id/status",
  verifyToken,
  authorizeRoles("mama_mboga"),
  updateOrderStatus
);
router.get(
  "/:id",
  verifyToken,
  getOrderDetails
);

module.exports = router;