
const express = require("express");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  getAllListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
} = require("../controllers/listingController");

const router = express.Router();

// Public routes: anyone can browse listings
router.get("/", getAllListings);
router.get("/:id", getListingById);

// Host-only routes: login and host role required
router.post("/", protect, authorizeRoles("host"), createListing);
router.put("/:id", protect, authorizeRoles("host"), updateListing);
router.delete("/:id", protect, authorizeRoles("host"), deleteListing);

module.exports = router;
