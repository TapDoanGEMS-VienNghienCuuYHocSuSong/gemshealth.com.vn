const jwt = require("jsonwebtoken");
const { db } = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "dev-gemshealth-jwt-secret-change-me";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "dev-gemshealth-refresh-secret-change-me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "30d";

function signTokens(user) {
  const payload = { sub: user.id, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, two_factor_secret, ...safe } = user;
  return safe;
}

async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    try {
      const decoded = jwt.verify(header.slice(7), JWT_SECRET);
      const user = await db.findOne("users", { id: decoded.sub });
      if (user) req.user = user;
    } catch (_) {}
  }
  next();
}

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized", message: "Vui lòng đăng nhập." });
  }
  try {
    const decoded = jwt.verify(header.slice(7), JWT_SECRET);
    const user = await db.findOne("users", { id: decoded.sub });
    if (!user) return res.status(401).json({ error: "User not found" });
    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token", message: "Phiên đăng nhập đã hết hạn." });
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (!["ADMIN", "SUPER_ADMIN", "MODERATOR"].includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden", message: "Yêu cầu quyền quản trị viên." });
    }
    next();
  });
}

module.exports = {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  signTokens,
  sanitizeUser,
  optionalAuth,
  requireAuth,
  requireAdmin,
};
