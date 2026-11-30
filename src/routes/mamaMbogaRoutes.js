const express = require("express");

const router = express.Router();

const {
getMamaMbogasByLocation,
} = require("../controllers/mamaMbogaController");

router.get(
"/:location",
getMamaMbogasByLocation
);

module.exports = router;
