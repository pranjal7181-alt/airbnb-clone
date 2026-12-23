
const express = require("express");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const {
  createBooking,
  getMyBookings,
} = require("../controllers/bookingController");

const router = express.Router();

// All booking routes require authentication
router.use(protect);

// Only guests can create bookings
router.post("/", authorizeRoles("guest"), createBooking);

// Guests and hosts can view their own bookings
router.get("/my-bookings", getMyBookings);

module.exports = router;
