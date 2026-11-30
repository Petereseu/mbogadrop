const db = require("../config/db");
const { normalizePhone } = require("./authController");

const publicSelect = `
  SELECT p.id, p.title, p.description, p.property_type AS type, p.monthly_rent AS rent,
    p.deposit, p.service_charge, p.agency_fee, p.bedrooms, p.bathrooms, p.town, p.estate,
    p.landmark, p.amenities, p.image_url AS image, CASE WHEN p.status='active' AND p.expires_at IS NOT NULL AND p.expires_at <= CURRENT_TIMESTAMP THEN 'expired' ELSE p.status END AS status, p.property_check_status,
    p.last_confirmed_at AS lastConfirmed, p.created_at AS createdAt, p.updated_at AS updatedAt,
    u.id AS advertiser_id, u.full_name AS advertiser, p.contact_phone AS advertiser_phone,
    u.advertiser_type, u.identity_status AS advertiser_identity_status
  FROM properties p JOIN users u ON u.id = p.advertiser_id`;

function publicProperty(row) {
  if (!row) return row;
  let amenities = row.amenities;
  if (typeof amenities === "string") { try { amenities = JSON.parse(amenities); } catch { amenities = []; } }
  const updated = row.lastConfirmed ? new Date(row.lastConfirmed).toISOString() : row.updatedAt;
  return { ...row, amenities: Array.isArray(amenities) ? amenities : [], verified: row.advertiser_identity_status === "verified", checked: row.property_check_status === "checked", updated };
}

function validateListing(body) {
  const required = ["title", "description", "property_type", "monthly_rent", "town", "estate"];
  for (const field of required) if (!String(body[field] ?? "").trim()) return `Enter ${field.replaceAll("_", " ")}.`;
  if (!normalizePhone(body.contact_phone)) return "Enter a valid public contact phone number.";
  if (body.share_contact !== true) return "Confirm that you have permission to display this contact number to home seekers.";
  if (!Number.isFinite(Number(body.monthly_rent)) || Number(body.monthly_rent) <= 0 || Number(body.monthly_rent) > 10000000) return "Enter a monthly rent above zero.";
  for (const field of ["deposit", "service_charge", "agency_fee"]) if (body[field] != null && body[field] !== "" && (!Number.isFinite(Number(body[field])) || Number(body[field]) < 0)) return `Enter a valid ${field.replaceAll("_", " ")}.`;
  if (!Number.isInteger(Number(body.bedrooms ?? 0)) || Number(body.bedrooms ?? 0) > 20) return "Enter a valid number of bedrooms.";
  if (!Number.isInteger(Number(body.bathrooms ?? 1)) || Number(body.bathrooms ?? 1) < 1 || Number(body.bathrooms ?? 1) > 20) return "Enter a valid number of bathrooms.";
  const propertyTypes = ["Single room", "Bedsitter", "Studio", "1 bedroom", "2 bedroom", "3+ bedroom", "Other"];
  if (!propertyTypes.includes(body.property_type)) return "Choose a valid property type.";
  if (body.image_url) { try { if (new URL(body.image_url).protocol !== "https:") return "Property images must use a secure HTTPS link."; } catch { return "Enter a valid HTTPS image link."; } }
  if (body.amenities != null && (!Array.isArray(body.amenities) || body.amenities.length > 30 || body.amenities.some((item) => String(item).length > 60))) return "Enter up to 30 amenities, each under 60 characters.";
  if (String(body.title).length > 160 || String(body.description).length > 6000 || String(body.town).length > 100 || String(body.estate).length > 100) return "Some property details are longer than allowed.";
  return null;
}

function values(body, advertiserId) {
  return [advertiserId, normalizePhone(body.contact_phone), String(body.title).trim(), String(body.description).trim(), body.property_type, Number(body.monthly_rent), body.deposit === "" || body.deposit == null ? null : Number(body.deposit), body.service_charge === "" || body.service_charge == null ? null : Number(body.service_charge), body.agency_fee === "" || body.agency_fee == null ? null : Number(body.agency_fee), Number(body.bedrooms ?? 0), Number(body.bathrooms ?? 1), String(body.town).trim(), String(body.estate).trim(), body.landmark ? String(body.landmark).trim().slice(0, 160) : null, JSON.stringify(body.amenities || []), body.image_url || null];
}

const list = async (req, res) => {
  const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
  const pageSize = Math.max(1, Math.min(30, Number.parseInt(req.query.pageSize, 10) || 12));
  const clauses = ["p.status = 'active'", "u.account_status = 'active'", "(p.expires_at IS NULL OR p.expires_at > CURRENT_TIMESTAMP)"];
  const params = [];
  const q = String(req.query.q || "").trim().slice(0, 100);
  if (q) { clauses.push("(p.title LIKE ? OR p.description LIKE ? OR p.town LIKE ? OR p.estate LIKE ? OR p.landmark LIKE ?)"); const term = `%${q.replace(/[\\%_]/g, "\\$&")}%`; params.push(term, term, term, term, term); }
  for (const [key, column] of [["town", "p.town"], ["estate", "p.estate"], ["type", "p.property_type"]]) if (req.query[key]) { clauses.push(`${column} = ?`); params.push(String(req.query[key]).slice(0, 100)); }
  if (req.query.minRent !== undefined && Number.isFinite(Number(req.query.minRent))) { clauses.push("p.monthly_rent >= ?"); params.push(Number(req.query.minRent)); }
  if (req.query.maxRent !== undefined && Number.isFinite(Number(req.query.maxRent))) { clauses.push("p.monthly_rent <= ?"); params.push(Number(req.query.maxRent)); }
  const where = clauses.join(" AND ");
  const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM properties p WHERE ${where}`, params);
  const [rows] = await db.query(`${publicSelect} WHERE ${where} ORDER BY p.last_confirmed_at DESC, p.created_at DESC LIMIT ? OFFSET ?`, [...params, pageSize, (page - 1) * pageSize]);
  return res.json({ items: rows.map(publicProperty), total, page, pageSize });
};

const getById = async (req, res) => {
  const [rows] = await db.query(`${publicSelect} WHERE p.id = ? AND (p.status = 'active' OR p.advertiser_id = ? OR ? = 'admin') AND (u.account_status='active' OR ?='admin') LIMIT 1`, [req.params.id, req.user?.id || 0, req.user?.role || "guest", req.user?.role || "guest"]);
  if (!rows.length) return res.status(404).json({ message: "This home could not be found." });
  return res.json({ property: publicProperty(rows[0]) });
};

const create = async (req, res) => {
  const error = validateListing(req.body);
  if (error) return res.status(400).json({ message: error });
  const [result] = await db.query(`INSERT INTO properties (advertiser_id, contact_phone, contact_phone_consent_at, title, description, property_type, monthly_rent, deposit, service_charge, agency_fee, bedrooms, bathrooms, town, estate, landmark, amenities, image_url, status, last_confirmed_at) VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP)`, values(req.body, req.user.id));
  return res.status(201).json({ id: result.insertId, status: "pending", message: "Your listing was submitted for review." });
};

const mine = async (req, res) => {
  const [rows] = await db.query(`${publicSelect} WHERE p.advertiser_id = ? ORDER BY p.updated_at DESC`, [req.user.id]);
  return res.json({ items: rows.map(publicProperty) });
};

const update = async (req, res) => {
  const error = validateListing(req.body);
  if (error) return res.status(400).json({ message: error });
  const [result] = await db.query(`UPDATE properties SET contact_phone=?, contact_phone_consent_at=CURRENT_TIMESTAMP, title=?, description=?, property_type=?, monthly_rent=?, deposit=?, service_charge=?, agency_fee=?, bedrooms=?, bathrooms=?, town=?, estate=?, landmark=?, amenities=?, image_url=?, status='pending', moderation_note=NULL, property_check_status='unverified', last_confirmed_at=CURRENT_TIMESTAMP WHERE id=? AND advertiser_id=? AND status <> 'expired'`, [...values(req.body, req.user.id).slice(1), req.params.id, req.user.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "The listing could not be updated." });
  return res.json({ message: "Your changes were submitted for review." });
};

const deactivate = async (req, res) => {
  const [result] = await db.query("UPDATE properties SET status='paused' WHERE id=? AND advertiser_id=? AND status IN ('active','pending','rejected')", [req.params.id, req.user.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "The listing could not be paused." });
  return res.json({ message: "Listing paused." });
};

const favouriteIds = async (req, res) => {
  const [rows] = await db.query("SELECT property_id FROM favourites WHERE user_id=? ORDER BY created_at DESC", [req.user.id]);
  return res.json({ ids: rows.map((row) => row.property_id) });
};

const favourites = async (req, res) => {
  const [rows] = await db.query(`${publicSelect} JOIN favourites f ON f.property_id=p.id WHERE f.user_id=? AND p.status='active' AND u.account_status='active' AND (p.expires_at IS NULL OR p.expires_at > CURRENT_TIMESTAMP) ORDER BY f.created_at DESC`, [req.user.id]);
  return res.json({ items: rows.map(publicProperty) });
};

const toggleFavourite = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [homes] = await connection.query("SELECT id FROM properties WHERE id=? AND status='active' FOR UPDATE", [req.params.id]);
    if (!homes.length) { await connection.rollback(); return res.status(404).json({ message: "This home is no longer available." }); }
    const [found] = await connection.query("SELECT property_id FROM favourites WHERE user_id=? AND property_id=?", [req.user.id, req.params.id]);
    if (found.length) { await connection.query("DELETE FROM favourites WHERE user_id=? AND property_id=?", [req.user.id, req.params.id]); await connection.commit(); return res.json({ saved: false }); }
    await connection.query("INSERT INTO favourites (user_id, property_id) VALUES (?, ?)", [req.user.id, req.params.id]);
    await connection.commit();
    return res.json({ saved: true });
  } catch (error) { await connection.rollback(); throw error; } finally { connection.release(); }
};

const saveFavourite = async (req, res) => {
  const [homes] = await db.query("SELECT id FROM properties WHERE id=? AND status='active' AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)", [req.params.id]);
  if (!homes.length) return res.status(404).json({ message: "This home is no longer available." });
  await db.query("INSERT IGNORE INTO favourites (user_id, property_id) VALUES (?, ?)", [req.user.id, req.params.id]);
  return res.json({ saved: true });
};

const report = async (req, res) => {
  const reasons = ["unavailable", "inaccurate", "suspected_scam", "misleading_photos", "other"];
  if (!reasons.includes(req.body.reason)) return res.status(400).json({ message: "Choose a report reason." });
  const [homes] = await db.query("SELECT id FROM properties WHERE id=? AND status='active' AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)", [req.params.id]);
  if (!homes.length) return res.status(404).json({ message: "This listing could not be found." });
  await db.query("INSERT INTO listing_reports (property_id, reporter_id, reason, details) VALUES (?, ?, ?, ?)", [req.params.id, req.user?.id || null, req.body.reason, req.body.details ? String(req.body.details).slice(0, 2000) : null]);
  return res.status(201).json({ message: "Thank you. Your report has been received." });
};

const enquire = async (req, res) => {
  const channel = ["whatsapp", "phone", "viewing"].includes(req.body.channel) ? req.body.channel : "whatsapp";
  const [rows] = await db.query("SELECT id, advertiser_id FROM properties WHERE id=? AND status='active' AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)", [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: "This home is no longer available." });
  await db.query("INSERT INTO enquiries (property_id, seeker_id, advertiser_id, channel, message) VALUES (?, ?, ?, ?, ?)", [req.params.id, req.user?.id || null, rows[0].advertiser_id, channel, req.body.message ? String(req.body.message).slice(0, 1000) : null]);
  return res.status(201).json({ message: "Enquiry recorded." });
};

const adminListings = async (_req, res) => {
  const [rows] = await db.query(`${publicSelect} WHERE p.status IN ('pending','rejected','paused') ORDER BY p.created_at ASC LIMIT 200`);
  return res.json({ items: rows.map(publicProperty) });
};

const reviewListing = async (req, res) => {
  const { status, note, propertyChecked = false } = req.body;
  if (!["active", "rejected", "paused"].includes(status)) return res.status(400).json({ message: "Choose an allowed moderation status." });
  if (status === "rejected" && !String(note || "").trim()) return res.status(400).json({ message: "Add a reason when rejecting a listing." });
  if (propertyChecked && String(req.body.evidence_reference || "").trim().length < 8) return res.status(400).json({ message: "Add a short reference to the completed property check." });
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query("UPDATE properties SET status=?, moderation_note=?, property_check_status=?, expires_at=IF(?='active', DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 30 DAY), expires_at), last_confirmed_at=IF(?='active', CURRENT_TIMESTAMP, last_confirmed_at) WHERE id=?", [status, note ? String(note).slice(0, 1000) : null, status === "active" && propertyChecked ? "checked" : "unverified", status, status, req.params.id]);
    if (!result.affectedRows) { await connection.rollback(); return res.status(404).json({ message: "Listing not found." }); }
    if (status === "active" && propertyChecked) {
      const [homes] = await connection.query("SELECT advertiser_id FROM properties WHERE id=?", [req.params.id]);
      await connection.query("INSERT INTO verification_checks (user_id, property_id, check_type, result, evidence_reference, reviewer_id, note) VALUES (?, ?, 'property', 'passed', ?, ?, ?)", [homes[0].advertiser_id, req.params.id, String(req.body.evidence_reference).trim().slice(0, 500), req.user.id, note ? String(note).slice(0, 1000) : null]);
    }
    await connection.commit();
  } catch (error) { await connection.rollback(); throw error; }
  finally { connection.release(); }
  return res.json({ message: `Listing ${status}.` });
};

const adminReports = async (_req, res) => {
  const [rows] = await db.query(`SELECT r.id, r.reason, r.details, r.status, r.created_at AS createdAt, p.id AS property_id, p.title, p.estate, u.full_name AS reporter FROM listing_reports r JOIN properties p ON p.id=r.property_id LEFT JOIN users u ON u.id=r.reporter_id WHERE r.status IN ('open','reviewing') ORDER BY r.created_at ASC LIMIT 200`);
  return res.json({ items: rows });
};

const reviewReport = async (req, res) => {
  const { status, resolution_note } = req.body;
  if (!["reviewing", "resolved", "dismissed"].includes(status)) return res.status(400).json({ message: "Choose an allowed report status." });
  const [result] = await db.query("UPDATE listing_reports SET status=?, resolution_note=?, reviewed_by=?, reviewed_at=CURRENT_TIMESTAMP WHERE id=?", [status, resolution_note ? String(resolution_note).slice(0, 1000) : null, req.user.id, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Report not found." });
  return res.json({ message: "Report updated." });
};

const adminUsers = async (_req, res) => {
  const [rows] = await db.query(`SELECT id, full_name, phone, email, role, advertiser_type, account_status, identity_status, created_at AS createdAt, (SELECT result FROM verification_checks v WHERE v.user_id=users.id AND v.check_type='advertiser_authority' ORDER BY v.performed_at DESC LIMIT 1) AS last_verification_result, (SELECT evidence_reference FROM verification_checks v WHERE v.user_id=users.id AND v.check_type='advertiser_authority' ORDER BY v.performed_at DESC LIMIT 1) AS last_evidence_reference, (SELECT performed_at FROM verification_checks v WHERE v.user_id=users.id AND v.check_type='advertiser_authority' ORDER BY v.performed_at DESC LIMIT 1) AS last_verification_at FROM users WHERE role <> 'admin' ORDER BY created_at DESC LIMIT 300`);
  return res.json({ items: rows });
};

const updateUser = async (req, res) => {
  const { account_status, identity_status, evidence_reference, note } = req.body;
  if (account_status !== undefined && !["active", "suspended", "closed"].includes(account_status)) return res.status(400).json({ message: "Choose a valid account status." });
  if (identity_status !== undefined && !["unverified", "pending", "verified", "rejected"].includes(identity_status)) return res.status(400).json({ message: "Choose a valid verification status." });
  if (identity_status && String(evidence_reference || "").trim().length < 8) return res.status(400).json({ message: "Add an evidence reference. Do not store a full identity-document number." });
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query("UPDATE users SET account_status=COALESCE(?, account_status), identity_status=COALESCE(?, identity_status) WHERE id=? AND role='advertiser'", [account_status || null, identity_status || null, req.params.id]);
    if (!result.affectedRows) { await connection.rollback(); return res.status(404).json({ message: "Advertiser account not found." }); }
    if (identity_status) await connection.query("INSERT INTO verification_checks (user_id, check_type, result, evidence_reference, reviewer_id, note) VALUES (?, 'advertiser_authority', ?, ?, ?, ?)", [req.params.id, identity_status === "verified" ? "passed" : identity_status === "rejected" ? "failed" : "pending", String(evidence_reference).trim().slice(0, 500), req.user.id, note ? String(note).slice(0, 1000) : null]);
    await connection.commit();
  } catch (error) { await connection.rollback(); throw error; }
  finally { connection.release(); }
  return res.json({ message: "Account updated." });
};

const advertiserEnquiries = async (req, res) => {
  const [rows] = await db.query(`SELECT e.id,e.channel,e.message,e.status,e.created_at AS createdAt,p.id AS property_id,p.title,p.estate,s.full_name AS seeker_name,s.phone AS seeker_phone FROM enquiries e JOIN properties p ON p.id=e.property_id LEFT JOIN users s ON s.id=e.seeker_id WHERE e.advertiser_id=? ORDER BY e.created_at DESC LIMIT 200`, [req.user.id]);
  return res.json({ items: rows });
};

module.exports = { list, getById, create, mine, update, deactivate, favouriteIds, favourites, toggleFavourite, saveFavourite, report, enquire, adminListings, reviewListing, adminReports, reviewReport, adminUsers, updateUser, advertiserEnquiries };
