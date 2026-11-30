require("dotenv").config();
const fs = require("fs");
const path = require("path");
const db = require("../src/config/db");

async function initialize() {
  const [tables] = await db.query("SHOW TABLES LIKE 'users'");
  if (tables.length) {
    const [[{ columnNames }]] = await db.query("SELECT GROUP_CONCAT(COLUMN_NAME ORDER BY ORDINAL_POSITION) AS columnNames FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users'");
    const existingColumns = new Set(String(columnNames || "").split(","));
    const requiredColumns = ["id", "full_name", "phone", "password_hash", "role", "account_status", "identity_status", "advertiser_type"];
    if (requiredColumns.some((column) => !existingColumns.has(column))) {
      throw new Error("The configured database contains a different users table. Point DB_NAME to a new, empty NairoHunt database; do not reuse a legacy MbogaDrop database.");
    }
  }
  const schema = fs.readFileSync(path.join(__dirname, "../src/config/schema.sql"), "utf8");
  const statements = schema.split(";").map((statement) => statement.trim()).filter(Boolean);
  for (const statement of statements) await db.query(statement);
  console.log(`NairoHunt schema is ready (${statements.length} tables).`);
  await db.end();
}

initialize().catch(async (error) => {
  console.error("Database setup failed:", error.code || error.message);
  try { await db.end(); } catch { /* Pool may not have connected. */ }
  process.exit(1);
});
