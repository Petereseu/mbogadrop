const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
  getProductsByMamaMboga,
  getMyProducts,
  deleteProduct,
  updateProduct,
  restockProduct,
} = require("../controllers/productController");

const {
  verifyToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/upload");

const router = express.Router();

/**
 * RESTOCK PRODUCT
 */
router.put(
  "/:id/restock",
  verifyToken,
  authorizeRoles("mama_mboga"),
  restockProduct
);

/**
 * PUBLIC ROUTES
 */
router.get("/shop/:id", verifyToken, getProductsByMamaMboga);
router.get("/", verifyToken, getProducts);

/**
 * MAMA MBOGA PRODUCTS
 */
router.get(
  "/my-products",
  verifyToken,
  authorizeRoles("mama_mboga", "produce_vendor"),
  getMyProducts
);

/**
 * PRODUCT DETAILS
 */
router.get("/:id", verifyToken, getProductById);

/**
 * CREATE PRODUCT
 */
router.post(
  "/",
  verifyToken,
  authorizeRoles("mama_mboga"),
  upload.single("image"),
  createProduct
);

/**
 * UPDATE PRODUCT
 */
router.put(
  "/:id",
  verifyToken,
  authorizeRoles("mama_mboga"),
  updateProduct
);

/**
 * DELETE PRODUCT
 */
router.delete(
  "/:id",
  verifyToken,
  authorizeRoles("mama_mboga"),
  deleteProduct
);

module.exports = router;