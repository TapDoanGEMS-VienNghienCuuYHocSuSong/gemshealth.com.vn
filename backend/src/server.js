const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { db } = require("./db");

const membersRoutes = require("./routes/members");
const contentRoutes = require("./routes/content");
const ecommerceRoutes = require("./routes/ecommerce");
const paymentsRoutes = require("./routes/payments");
const affiliateRoutes = require("./routes/affiliate");
const searchChatRoutes = require("./routes/searchChat");
const adminRoutes = require("./routes/admin");
const youtubeLmsRoutes = require("./routes/youtubeLms");

const app = express();
const PORT = Number(process.env.PORT || 8080);

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:3000,http://localhost:3001,https://gemshealth.com.vn,https://admin.gemshealth.com.vn"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, true); // Permissive during initial setup; restrict in production if needed
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check (Cloud Run readiness/liveness probe)
app.get(["/", "/health", "/api/health"], (_req, res) => {
  res.json({
    ok: true,
    service: "gemshealth-backend",
    dbMode: db.mode,
    timestamp: new Date().toISOString(),
  });
});

// Mount all 7 functional API namespaces
app.use("/api/members", membersRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/ecommerce", ecommerceRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/affiliate", affiliateRoutes);
app.use("/api", searchChatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/lms", youtubeLmsRoutes);

// 404 JSON handler
app.use((req, res) => {
  res.status(404).json({ error: "Not Found", path: req.originalUrl });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[API ERROR]", err);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[GEMS BACKEND] Running on port ${PORT} (dbMode=${db.mode})`);
});
