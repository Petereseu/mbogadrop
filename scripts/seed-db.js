require("dotenv").config();
const bcrypt = require("bcryptjs");
const mysql = require("mysql2/promise");

async function seed() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const passwordHash = await bcrypt.hash("Mboga123!", 12);

    const users = [
      ["Grace Customer", "+254700000001", "customer", "Roysambu"],
      ["Mary Wanjiku", "+254700000002", "mama_mboga", "Roysambu"],
      ["James Kamau", "+254700000003", "mama_mboga", "Kasarani"],
      ["Peter Produce", "+254700000004", "produce_vendor", "Githurai 44"],
      ["Mboga Admin", "+254700000005", "admin", "Nairobi"],
    ];

    const userIds = {};

    for (const [fullName, phone, role, location] of users) {
      const [existing] = await db.execute("SELECT id FROM users WHERE phone = ? LIMIT 1", [phone]);
      let id;

      if (existing.length) {
        id = existing[0].id;
        await db.execute(
          "UPDATE users SET full_name=?, password_hash=?, role=?, location=? WHERE id=?",
          [fullName, passwordHash, role, location, id]
        );
      } else {
        const [result] = await db.execute(
          "INSERT INTO users (full_name, phone, password_hash, role, location) VALUES (?, ?, ?, ?, ?)",
          [fullName, phone, passwordHash, role, location]
        );
        id = result.insertId;
      }

      userIds[phone] = id;
    }

    const mamas = [
      ["Mary Wanjiku", "+254700000002", "Mary's Fresh Market", "Roysambu"],
      ["James Kamau", "+254700000003", "Kamau Green Grocers", "Kasarani"],
    ];

    const mamaIds = {};

    for (const [fullName, phone, businessName, location] of mamas) {
      const userId = userIds[phone];
      const [existing] = await db.execute("SELECT id FROM mama_mbogas WHERE user_id=? LIMIT 1", [userId]);

      let id;
      if (existing.length) {
        id = existing[0].id;
        await db.execute(
          "UPDATE mama_mbogas SET business_name=?, phone=?, location=? WHERE id=?",
          [businessName, phone, location, id]
        );
      } else {
        const [result] = await db.execute(
          "INSERT INTO mama_mbogas (user_id, business_name, phone, location) VALUES (?, ?, ?, ?)",
          [userId, businessName, phone, location]
        );
        id = result.insertId;
      }

      mamaIds[businessName] = id;
    }

    const products = [
      ["Mary's Fresh Market", "Fresh Tomatoes", "Juicy red tomatoes picked this morning.", 150, 40, "kg", null],
      ["Mary's Fresh Market", "Sukuma Wiki", "Fresh and crisp kale bunches.", 30, 60, "bunch", null],
      ["Mary's Fresh Market", "Red Onions", "Dry red onions for everyday cooking.", 180, 35, "kg", null],
      ["Mary's Fresh Market", "Spinach", "Cleaned green spinach.", 40, 25, "bunch", null],
      ["Mary's Fresh Market", "Green Capsicum", "Fresh green capsicum.", 220, 20, "kg", null],
      ["Kamau Green Grocers", "Cabbages", "Large fresh market cabbages.", 80, 30, "piece", null],
      ["Kamau Green Grocers", "Carrots", "Sweet carrots packed fresh.", 160, 28, "kg", null],
      ["Kamau Green Grocers", "Irish Potatoes", "Firm cooking potatoes.", 120, 50, "kg", null],
      ["Kamau Green Grocers", "Avocados", "Ripe Hass avocados.", 25, 45, "piece", null],
      ["Kamau Green Grocers", "Bananas", "Sweet yellow bananas.", 100, 32, "bunch", null],
    ];

    let inserted = 0;

    for (const [businessName, name, description, price, stock, unit, imageUrl] of products) {
      const mamaId = mamaIds[businessName];
      const [existing] = await db.execute(
        "SELECT id FROM products WHERE mama_mboga_id=? AND name=? LIMIT 1",
        [mamaId, name]
      );

      if (existing.length) {
        await db.execute(
          "UPDATE products SET description=?, price=?, stock_quantity=?, unit=?, image_url=?, is_available=1 WHERE id=?",
          [description, price, stock, unit, imageUrl, existing[0].id]
        );
      } else {
        await db.execute(
          "INSERT INTO products (mama_mboga_id, name, description, price, stock_quantity, unit, image_url, is_available) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
          [mamaId, name, description, price, stock, unit, imageUrl]
        );
        inserted += 1;
      }
    }

    const [[counts]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM mama_mbogas) AS mama_mbogas,
        (SELECT COUNT(*) FROM products) AS products
    `);

    console.log(`Database seeded successfully. New products inserted: ${inserted}`);
    console.log(counts);
  } finally {
    await db.end();
  }
}

seed().catch((error) => {
  console.error("Database seeding failed:", error.message);
  process.exit(1);
});
