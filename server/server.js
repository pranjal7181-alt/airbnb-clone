const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");
const express = require("express");
const listingRoutes = require("./routes/listingRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const cors = require("cors");
const reviewRoutes = require("./routes/reviewRoutes");
require("dotenv").config();

const { connectDB, sequelize } = require("./config/database");

// Load models and register their relationships
require("./models");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);


// User routes
app.use("/api/users", userRoutes);

// Listing routes
app.use("/api/listings", listingRoutes);

app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
// Test API route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Airbnb Clone API is running!",
  });
});

// Start server after database connection
const startServer = async () => {
  try {
    await connectDB();

    // Create database tables from Sequelize models
    await sequelize.sync();

    console.log("Database tables synchronized successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};
// Global error handling middleware
app.use(errorMiddleware);
startServer();
