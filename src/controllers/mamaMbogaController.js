const db = require("../config/db");

const getMamaMbogasByLocation = async (req, res) => {
try {
const { location } = req.params;


const [mamaMbogas] = await db.query(
  `
  SELECT
    id,
    full_name,
    phone,
    location
  FROM users
  WHERE role = 'mama_mboga'
  AND location = ?
  `,
  [location]
);

res.json(mamaMbogas);


} catch (error) {
console.error(error);


res.status(500).json({
  message: "Failed to fetch Mama Mbogas",
});


}
};

module.exports = {
getMamaMbogasByLocation,
};
