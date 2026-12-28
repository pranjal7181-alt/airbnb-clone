
const app = require("./app");
const { connectDB, sequelize } = require("./config/database");

require("./models");

const startServer = async () => {
  try {
    await connectDB();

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

startServer();
