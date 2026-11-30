const db = require("../config/db");

const createOrder = async (req, res) => {
  try {
    const customerId = req.user.id;

    const {
      delivery_address,
      items,
    } = req.body;

    if (
      !delivery_address ||
      !items ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Order data is required",
      });
    }

    let totalAmount = 0;
    let mamaMbogaId = null;

    // Validate products and calculate total
    for (const item of items) {
      const [products] = await db.query(
        `
        SELECT
          id,
          name,
          price,
          stock_quantity,
          mama_mboga_id
        FROM products
        WHERE id = ?
        `,
        [item.product_id]
      );

      if (products.length === 0) {
        return res.status(404).json({
          message: `Product ${item.product_id} not found`,
        });
      }

      const product = products[0];

      if (
        Number(item.quantity) >
        Number(product.stock_quantity)
      ) {
        return res.status(400).json({
          message: `${product.name} has only ${product.stock_quantity} left`,
        });
      }

      totalAmount +=
        Number(product.price) *
        Number(item.quantity);

      if (!mamaMbogaId) {
        mamaMbogaId = product.mama_mboga_id;
      }
    }

    // Create order
    const [orderResult] = await db.query(
      `
      INSERT INTO orders
      (
        customer_id,
        mama_mboga_id,
        total_amount,
        delivery_address
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        customerId,
        mamaMbogaId,
        totalAmount,
        delivery_address,
      ]
    );

    const orderId = orderResult.insertId;

    // Save items and reduce stock
    for (const item of items) {
      const [products] = await db.query(
        `
        SELECT
          id,
          price
        FROM products
        WHERE id = ?
        `,
        [item.product_id]
      );

      const product = products[0];

      const subtotal =
        Number(product.price) *
        Number(item.quantity);

      await db.query(
        `
        INSERT INTO order_items
        (
          order_id,
          product_id,
          quantity,
          unit_price,
          subtotal
        )
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          orderId,
          item.product_id,
          item.quantity,
          product.price,
          subtotal,
        ]
      );

      await db.query(
        `
        UPDATE products
        SET stock_quantity =
            stock_quantity - ?
        WHERE id = ?
        `,
        [
          item.quantity,
          item.product_id,
        ]
      );

      // Broadcast updated stock
      const [updated] = await db.query(
        `
        SELECT
          id,
          stock_quantity
        FROM products
        WHERE id = ?
        `,
        [item.product_id]
      );

      req.app
        .get("io")
        .emit(
          "stockUpdated",
          updated[0]
        );
    }

   const io = req.app.get("io");

console.log("📢 Emitting newOrder", {
  orderId,
  mamaMbogaId,
});

io.emit("newOrder", {
  orderId,
  mamaMbogaId,
});

    res.status(201).json({
      message:
        "Order created successfully",
      orderId,
    });


  } catch (error) {
    console.error(
      "CREATE ORDER ERROR:",
      error
    );

    res.status(500).json({
      message:
        "Failed to create order",
      error: error.message,
    });
  }
};


const getMyOrders = async (req, res) => {
try {
const customerId = req.user.id;

const [orders] = await db.query(
  `
  SELECT
    id,
    total_amount,
    order_status,
    payment_status,
    delivery_address,
    created_at
  FROM orders
  WHERE customer_id = ?
  ORDER BY created_at DESC
  `,
  [customerId]
);

res.json(orders);

} catch (error) {
res.status(500).json({
message: "Failed to fetch orders",
error: error.message,
});
}
};

const getIncomingOrders = async (req, res) => {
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

const [orders] = await db.query(
  `
  SELECT
    id,
    total_amount,
    order_status,
    payment_status,
    delivery_address,
    created_at
  FROM orders
  WHERE mama_mboga_id = ?
  ORDER BY created_at DESC
  `,
  [mamaMbogaId]
);

res.json(orders);


} catch (error) {
res.status(500).json({
message: "Failed to fetch orders",
error: error.message,
});
}
};

const updateOrderStatus = async (req, res) => {
try {
const { id } = req.params;

const { order_status } = req.body;

const allowedStatuses = [
  "pending",
  "accepted",
  "preparing",
  "ready_for_pickup",
  "collected",
  "cancelled",
];

if (
  !allowedStatuses.includes(order_status)
) {
  return res.status(400).json({
    message: "Invalid order status",
  });
}

await db.query(
  `
  UPDATE orders
  SET order_status = ?
  WHERE id = ?
  `,
  [order_status, id]
);

res.json({
  message:
    "Order status updated successfully",
});


} catch (error) {
res.status(500).json({
message:
"Failed to update order status",
error: error.message,
});
}
};
const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const [items] = await db.query(
      `
      SELECT
        oi.id,
        oi.quantity,
        oi.unit_price,
        oi.subtotal,
        p.name,
        p.unit,
        p.image_url
      FROM order_items oi
      JOIN products p
        ON oi.product_id = p.id
      WHERE oi.order_id = ?
      `,
      [id]
    );

    res.json(items);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch order details",
      error: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getIncomingOrders,
  updateOrderStatus,
  getOrderDetails,
};
