
const express = require("express");

const { protect } = require("../middleware/authMiddleware");
const { getMyProfile } = require("../controllers/userController");

const router = express.Router();

// Get the logged-in user's profile
router.get("/me", protect, getMyProfile);

module.exports = router;
