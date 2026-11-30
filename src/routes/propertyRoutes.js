const express = require("express");
const properties = require("../controllers/propertyController");
const { verifyToken, authorizeRoles, optionalUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", properties.list);
router.get("/mine", verifyToken, authorizeRoles("advertiser"), properties.mine);
router.post("/", verifyToken, authorizeRoles("advertiser"), properties.create);
router.get("/saved/ids", verifyToken, authorizeRoles("seeker"), properties.favouriteIds);
router.get("/saved", verifyToken, authorizeRoles("seeker"), properties.favourites);
router.put("/saved/:id", verifyToken, authorizeRoles("seeker"), properties.saveFavourite);
router.post("/saved/:id", verifyToken, authorizeRoles("seeker"), properties.toggleFavourite);
router.get("/admin/queue", verifyToken, authorizeRoles("admin"), properties.adminListings);
router.post("/admin/:id/review", verifyToken, authorizeRoles("admin"), properties.reviewListing);
router.get("/admin/reports", verifyToken, authorizeRoles("admin"), properties.adminReports);
router.post("/admin/reports/:id/review", verifyToken, authorizeRoles("admin"), properties.reviewReport);
router.get("/admin/users", verifyToken, authorizeRoles("admin"), properties.adminUsers);
router.patch("/admin/users/:id", verifyToken, authorizeRoles("admin"), properties.updateUser);
router.get("/advertiser/enquiries", verifyToken, authorizeRoles("advertiser"), properties.advertiserEnquiries);
router.patch("/:id", verifyToken, authorizeRoles("advertiser"), properties.update);
router.delete("/:id", verifyToken, authorizeRoles("advertiser"), properties.deactivate);
router.post("/:id/report", optionalUser, properties.report);
router.post("/:id/enquiries", optionalUser, properties.enquire);
router.get("/:id", optionalUser, properties.getById);

module.exports = router;
