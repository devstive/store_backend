require("dotenv").config();

const { sequelize, connectDatabase } = require("./Config/database");
const app = require("./app");

// Load models and associations
require("./Model");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDatabase();

    console.log("Database connected successfully");

    // Check database tables without changing their structure
    await sequelize.sync({ alter: false });

    console.log("Database synchronized successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`API URL: http://localhost:${PORT}/api/v1`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
