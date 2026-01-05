require("dotenv").config();
const express = require("express");
const cors = require("cors");

const pool = require("./src/config/db");
const { swaggerUi, specs } = require("./src/swagger");
const authRoutes = require("./src/routes/authRoutes");
const wasteRoutes = require("./src/routes/wasteRoutes");
const customerRoutes = require("./src/routes/customerRoutes");
const associationRoutes = require("./src/routes/associationRoutes");
const cityRoutes = require("./src/routes/cityRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test Route
app.get("/", (req, res) => {
  res.send("DWMS Backend Server Running");
});

// Database Test
app.get("/db-test", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT NOW() as current_time");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/waste", wasteRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/association", associationRoutes);
app.use("/api/city", cityRoutes);
app.use("/api/admin", adminRoutes);
// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
