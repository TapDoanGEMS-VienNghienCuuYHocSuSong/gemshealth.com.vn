/**
 * GEMS HEALTH — UNIFIED PRODUCTION ENTRYPOINT (Google Cloud Run)
 * Chạy 1 container duy nhất trên cổng PORT (mặc định 8080):
 *  - /api/* & /health                 -> Backend API (7 phân hệ)
 *  - Host: admin.* (hoặc /admin-app)  -> Giao diện Admin (admin/)
 *  - Các tên miền khác                -> Giao diện Web chính (web/)
 */
const path = require("path");
const fs = require("fs");
const express = require("./backend/node_modules/express");
const cors = require("./backend/node_modules/cors");
const helmet = require("./backend/node_modules/helmet");
const { db } = require("./backend/src/db");

const membersRoutes = require("./backend/src/routes/members");
const contentRoutes = require("./backend/src/routes/content");
const ecommerceRoutes = require("./backend/src/routes/ecommerce");
const paymentsRoutes = require("./backend/src/routes/payments");
const affiliateRoutes = require("./backend/src/routes/affiliate");
const searchChatRoutes = require("./backend/src/routes/searchChat");
const adminRoutes = require("./backend/src/routes/admin");
const youtubeLmsRoutes = require("./backend/src/routes/youtubeLms");

const app = express();
const PORT = Number(process.env.PORT || 8080);
const WEB_DIR = path.join(__dirname, "web");
const ADMIN_DIR = path.join(__dirname, "admin");

app.set("trust proxy", true);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// 1. Health check cho Cloud Run
app.get(["/health", "/api/health"], (_req, res) => {
  res.json({
    ok: true,
    service: "gemshealth-unified-production",
    dbMode: db.mode,
    timestamp: new Date().toISOString(),
  });
});

// 2. Backend API (7 phân hệ)
app.use("/api/members", membersRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/ecommerce", ecommerceRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/affiliate", affiliateRoutes);
app.use("/api", searchChatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/lms", youtubeLmsRoutes);

// 3. Static Frontend Router (phân luồng tự động theo Host: admin.* vs web)
function resolveStaticFile(rootDir, reqPath) {
  let pathname = reqPath;
  const decoded = decodeURIComponent(pathname);
  const normalized = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const candidates =
    normalized === "\\" || normalized === "/"
      ? ["index.html"]
      : [normalized, path.join(normalized, "index.html"), normalized + ".html"];

  for (const cand of candidates) {
    const full = path.join(rootDir, cand);
    if (full.startsWith(rootDir) && fs.existsSync(full) && fs.statSync(full).isFile()) {
      return full;
    }
  }
  return null;
}

app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "API route not found", path: req.originalUrl });
  }
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
  const isAdminHost = host.startsWith("admin.") || req.headers["x-gems-app"] === "admin";
  const rootDir = isAdminHost ? ADMIN_DIR : WEB_DIR;

  let targetPath = req.path;
  // Next.js /_next/image?url=/images/... -> trả ảnh gốc nội bộ
  if (targetPath === "/_next/image" && req.query.url && String(req.query.url).startsWith("/")) {
    targetPath = String(req.query.url);
  }

  const found = resolveStaticFile(rootDir, targetPath);
  if (found) {
    if (targetPath.startsWith("/_next/static/")) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
    return res.sendFile(found);
  }

  // Fallback SPA/Next route -> index.html
  const fallback = path.join(rootDir, "index.html");
  if (fs.existsSync(fallback)) {
    return res.sendFile(fallback);
  }
  return next();
});

app.use((err, _req, res, _next) => {
  console.error("[UNIFIED ERROR]", err);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[GEMS PRODUCTION] Unified Server listening on :${PORT} (dbMode=${db.mode})`);
  console.log(`  - Web dir:   ${WEB_DIR}`);
  console.log(`  - Admin dir: ${ADMIN_DIR}`);
});
