
const express = require("express");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createReview,
  getListingReviews,
} = require("../controllers/reviewController");

const router = express.Router();

// Public route: anyone can view reviews for a listing
router.get("/listing/:listingId", getListingReviews);

// Protected route: only guests can submit reviews
router.post("/", protect, authorizeRoles("guest"), createReview);

module.exports = router;
