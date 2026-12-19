
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/database");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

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

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
