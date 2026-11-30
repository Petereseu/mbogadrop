const db = require("../config/db");

const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock_quantity,
      unit,
    } = req.body;

    if (!name || !price || !unit) {
      return res.status(400).json({
        message: "Name, price and unit are required",
      });
    }

    const userId = req.user.id;

    const image_url = req.file
      ? `/uploads/products/${req.file.filename}`
      : null;

    const [mamaMbogas] = await db.query(
      "SELECT id FROM mama_mbogas WHERE user_id = ?",
      [userId]
    );

    if (mamaMbogas.length === 0) {
      return res.status(403).json({
        message: "Mama Mboga profile not found",
      });
    }

    const mamaMbogaId = mamaMbogas[0].id;

    const [result] = await db.query(
      `
      INSERT INTO products
      (
        mama_mboga_id,
        name,
        description,
        price,
        stock_quantity,
        unit,
        image_url
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        mamaMbogaId,
        name,
        description || null,
        price,
        stock_quantity || 0,
        unit,
        image_url,
      ]
    );

    res.status(201).json({
      message: "Product created successfully",
      productId: result.insertId,
    });
  } catch (error) {
    console.error("CREATE PRODUCT ERROR:", error);

    res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const [products] = await db.query(`
      SELECT
        p.id,
        p.name,
        p.description,
        p.price,
        p.stock_quantity,
        p.unit,
        p.image_url,
        m.business_name
      FROM products p
      JOIN mama_mbogas m ON p.mama_mboga_id = m.id
      WHERE
  p.is_available = TRUE
  AND p.stock_quantity > 0
      ORDER BY p.created_at DESC
    `);

    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message
    });
  }
};

const getProductById = async (req, res) => {
try {
const { id } = req.params;

const [products] = await db.query(
  `
  SELECT
    p.id,
    p.name,
    p.description,
    p.price,
    p.stock_quantity,
    p.unit,
    p.image_url,
    m.business_name,
    m.location,
    m.phone
  FROM products p
  JOIN mama_mbogas m ON p.mama_mboga_id = m.id
  WHERE p.id = ?
  `,
  [id]
);

if (products.length === 0) {
  return res.status(404).json({
    message: "Product not found",
  });
}

res.json(products[0]);

} catch (error) {
res.status(500).json({
message: "Failed to fetch product",
error: error.message,
});
}
};

const getMyProducts = async (req, res) => {
try {
const userId = req.user.id;

const [mamaMbogas] = await db.query(
  "SELECT id FROM mama_mbogas WHERE user_id = ?",
  [userId]
);

if (mamaMbogas.length === 0) {
  return res.status(404).json({
    message: "Mama Mboga profile not found",
  });
}

const mamaMbogaId = mamaMbogas[0].id;

const [products] = await db.query(
  `
  SELECT *
  FROM products
  WHERE mama_mboga_id = ?
  ORDER BY created_at DESC
  `,
  [mamaMbogaId]
);

res.json(products);

} catch (error) {
res.status(500).json({
message: "Failed to fetch products",
error: error.message,
});
}
};
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      price,
      stock_quantity,
      unit,
    } = req.body;

    await db.query(
      `
      UPDATE products
      SET
        name = ?,
        description = ?,
        price = ?,
        stock_quantity = ?,
        unit = ?
      WHERE id = ?
      `,
      [
        name,
        description,
        price,
        stock_quantity,
        unit,
        id,
      ]
    );

    res.json({
      message: "Product updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message,
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      "DELETE FROM products WHERE id = ?",
      [id]
    );

    res.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message,
    });
  }
};
const restockProduct = async (
  req,
  res
) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    await db.query(
      `
      UPDATE products
      SET stock_quantity =
          stock_quantity + ?
      WHERE id = ?
      `,
      [quantity, id]
    );

    const [updatedProduct] = await db.query(
  `
  SELECT
    id,
    stock_quantity
  FROM products
  WHERE id = ?
  `,
  [id]
);

req.app
  .get("io")
  .emit("stockUpdated", updatedProduct[0]);

    res.json({
      message:
        "Stock updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      message:
        "Failed to restock product",
      error: error.message,
    });
  }
};

const getProductsByMamaMboga = async (req, res) => {
  try {
    const { id } = req.params;

    // Get Mama Mboga details
    const [vendor] = await db.query(
      `
      SELECT
        id,
        business_name,
        phone,
        location
      FROM mama_mbogas
      WHERE id = ?
      `,
      [id]
    );

    if (vendor.length === 0) {
      return res.status(404).json({
        message: "Mama Mboga not found",
      });
    }

    // Get products
    const [products] = await db.query(
      `
      SELECT
        id,
        name,
        description,
        price,
        stock_quantity,
        unit,
        image_url
      FROM products
      WHERE mama_mboga_id = ?
      ORDER BY created_at DESC
      `,
      [id]
    );

    res.json({
      vendor: vendor[0],
      products,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load shop",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  getProductsByMamaMboga,
  restockProduct,
  getMyProducts,
  deleteProduct,
  updateProduct,
};
