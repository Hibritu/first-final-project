require("dotenv").config();
const express = require("express");
const cors = require("cors");
const i18next = require("i18next");
const Backend = require("i18next-fs-backend");
const middleware = require("i18next-http-middleware");
const path = require("path");
const fs = require("fs");
const pool = require("./src/config/db");
const { swaggerUi, specs } = require("./src/swagger");
const authRoutes = require("./src/routes/authRoutes");
const customerRoutes = require("./src/routes/customerRoutes");
const associationRoutes = require("./src/routes/associationRoutes");
const cityRoutes = require("./src/routes/cityRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const localesDirInSrc = path.join(__dirname, "src", "locales");
const localesLoadPath = fs.existsSync(localesDirInSrc)
  ? path.join(localesDirInSrc, "{{lng}}", "translation.json")
  : path.join(__dirname, "locales", "{{lng}}", "translation.json");

i18next
  .use(Backend)
  .use(middleware.LanguageDetector)
  .init({
    fallbackLng: "en",
    preload: ["en", "am", "om", "ti", "so"],
    backend: {
      loadPath: localesLoadPath,
    },
    detection: {
      order: ["header", "cookie", "querystring"],
      caches: ["cookie"],
    },
  });

app.use(middleware.handle(i18next));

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
app.use("/api/customer", customerRoutes);
app.use("/api/association", associationRoutes);
app.use("/api/city", cityRoutes);
app.use("/api/admin", adminRoutes);

/* 🌍 Example API */
app.get("/api/message", (req, res) => {
  res.json({
    language: req.language,
    message: req.t("welcome"),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
