const express = require("express");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { db, hashPassword, verifyPassword } = require("../db");
const { JWT_REFRESH_SECRET, signTokens, sanitizeUser, requireAuth } = require("../middleware/auth");

const router = express.Router();

// ==================== AUTH ====================
router.post("/auth/register", async (req, res) => {
  const { email, password, fullName, full_name, phone, referralCode } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email và mật khẩu là bắt buộc." });
  }
  const existing = await db.findOne("users", { email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ error: "Email đã được đăng ký." });
  }
  const code = "GEMS" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const user = await db.insert("users", {
    email: email.toLowerCase().trim(),
    phone: phone || "",
    password_hash: hashPassword(password),
    full_name: fullName || full_name || email.split("@")[0],
    role: "MEMBER",
    status: "ACTIVE",
    referral_code: code,
    two_factor_enabled: false,
    preferences: {},
    notification_preferences: {},
    member_profile: { referralCode: referralCode || null },
  });
  await db.insert("wallets", { user_id: user.id, balance: 0, locked_balance: 0, currency: "VND" });
  const tokens = signTokens(user);
  res.status(201).json({ user: sanitizeUser(user), ...tokens });
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Vui lòng nhập email và mật khẩu." });
  }
  const user = await db.findOne("users", { email: email.toLowerCase().trim() });
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "Email hoặc mật khẩu không đúng." });
  }
  if (user.status === "BANNED" || user.status === "SUSPENDED") {
    return res.status(403).json({ error: "Tài khoản hiện đang bị khóa." });
  }
  const tokens = signTokens(user);
  res.json({ user: sanitizeUser(user), ...tokens });
});

router.post("/auth/refresh", async (req, res) => {
  const { refreshToken } = req.body || {};
  if (!refreshToken) return res.status(400).json({ error: "Thiếu refreshToken." });
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const user = await db.findOne("users", { id: decoded.sub });
    if (!user) return res.status(401).json({ error: "User không tồn tại." });
    res.json({ user: sanitizeUser(user), ...signTokens(user) });
  } catch (_) {
    res.status(401).json({ error: "refreshToken không hợp lệ hoặc đã hết hạn." });
  }
});

router.post("/auth/logout", (_req, res) => res.json({ ok: true }));
router.post("/auth/forgot-password", (req, res) =>
  res.json({ ok: true, message: `Đã gửi hướng dẫn khôi phục mật khẩu tới ${req.body?.email || "email của bạn"}.` })
);
router.post("/auth/reset-password", (_req, res) => res.json({ ok: true, message: "Đặt lại mật khẩu thành công." }));

router.get("/auth/google", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${req.protocol}://${req.get("host")}/api/members/auth/google/callback`;
  if (clientId) {
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      prompt: "select_account",
    });
    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(`<!doctype html><html lang="vi"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Đăng nhập GEMS Health</title><style>body{font-family:system-ui,-apple-system,sans-serif;background:linear-gradient(135deg,#e0f2fe,#f0fdf4);margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;color:#0f172a}.card{background:#fff;border-radius:16px;padding:28px;max-width:400px;width:100%;box-shadow:0 12px 32px rgba(15,23,42,.12);text-align:center}h2{margin:0 0 10px;color:#3e62ad;font-size:20px}p{font-size:14px;line-height:1.6;color:#475569;margin:0 0 18px}button{background:#3e62ad;color:#fff;border:0;border-radius:10px;padding:12px 20px;font-size:14px;font-weight:600;cursor:pointer;width:100%}button:hover{background:#2d4b8a}</style></head><body><div class="card"><h2>Đăng nhập bằng Email</h2><p>Tính năng đăng nhập nhanh bằng Google chưa bật khóa OAuth trên máy chủ.<br/><br/>Vui lòng đóng cửa sổ này và dùng <b>Email &amp; Mật khẩu</b> (hoặc bấm <b>Đăng ký ngay</b> để tạo tài khoản mới miễn phí).</p><button onclick="window.close()">Quay lại đăng nhập bằng Email</button></div></body></html>`);
});

// ==================== USER PROFILE & SETTINGS ====================
router.get("/users/me", requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user), ...sanitizeUser(req.user) });
});

router.patch("/users/me", requireAuth, async (req, res) => {
  const { full_name, fullName, phone, avatar_url } = req.body || {};
  const updated = await db.update("users", req.user.id, {
    ...(full_name || fullName ? { full_name: full_name || fullName } : {}),
    ...(phone !== undefined ? { phone } : {}),
    ...(avatar_url !== undefined ? { avatar_url } : {}),
  });
  res.json(sanitizeUser(updated));
});

router.post("/users/me/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!verifyPassword(currentPassword || "", req.user.password_hash)) {
    return res.status(400).json({ error: "Mật khẩu hiện tại không đúng." });
  }
  await db.update("users", req.user.id, { password_hash: hashPassword(newPassword) });
  res.json({ ok: true });
});

router.get("/users/me/client-preferences", requireAuth, (req, res) => res.json(req.user.preferences || {}));
router.put("/users/me/client-preferences", requireAuth, async (req, res) => {
  const updated = await db.update("users", req.user.id, { preferences: req.body || {} });
  res.json(updated.preferences);
});

router.get("/users/me/notification-preferences", requireAuth, (req, res) => res.json(req.user.notification_preferences || {}));
router.put("/users/me/notification-preferences", requireAuth, async (req, res) => {
  const updated = await db.update("users", req.user.id, { notification_preferences: req.body || {} });
  res.json(updated.notification_preferences);
});

router.get("/users/me/member-profile", requireAuth, (req, res) => res.json(req.user.member_profile || {}));
router.put("/users/me/member-profile", requireAuth, async (req, res) => {
  const updated = await db.update("users", req.user.id, { member_profile: req.body || {} });
  res.json(updated.member_profile);
});

router.get("/users/me/member-contract", requireAuth, (req, res) =>
  res.json({ signed: Boolean(req.user.contract_signed_at), signedAt: req.user.contract_signed_at || null })
);
router.post("/users/me/member-contract/sign", requireAuth, async (req, res) => {
  const now = new Date().toISOString();
  await db.update("users", req.user.id, { contract_signed_at: now });
  res.json({ signed: true, signedAt: now });
});

router.get("/users/me/security", requireAuth, (req, res) =>
  res.json({ twoFactorEnabled: Boolean(req.user.two_factor_enabled), sessions: 1 })
);

// ==================== KYC ====================
router.get("/users/me/kyc", requireAuth, async (req, res) => {
  const kyc = await db.findOne("user_kyc", { user_id: req.user.id });
  res.json(kyc || { status: "NONE" });
});

router.post("/users/me/kyc", requireAuth, async (req, res) => {
  const existing = await db.findOne("user_kyc", { user_id: req.user.id });
  const data = {
    user_id: req.user.id,
    id_number: req.body?.id_number || req.body?.idNumber || "",
    full_name: req.body?.full_name || req.body?.fullName || req.user.full_name,
    front_image_url: req.body?.front_image_url || "",
    back_image_url: req.body?.back_image_url || "",
    selfie_url: req.body?.selfie_url || "",
    status: "PENDING",
  };
  const saved = existing ? await db.update("user_kyc", existing.id, data) : await db.insert("user_kyc", data);
  res.json(saved);
});

// ==================== SHIPPING ADDRESSES ====================
router.get("/users/me/shipping-addresses", requireAuth, async (req, res) => {
  res.json({ items: await db.list("shipping_addresses", { user_id: req.user.id }) });
});

router.post("/users/me/shipping-addresses", requireAuth, async (req, res) => {
  const row = await db.insert("shipping_addresses", { user_id: req.user.id, ...req.body });
  res.status(201).json(row);
});

router.delete("/users/me/shipping-addresses/:id", requireAuth, async (req, res) => {
  await db.remove("shipping_addresses", req.params.id);
  res.json({ ok: true });
});

// ==================== FAVORITES & PROGRESS ====================
router.get("/users/me/favorites", requireAuth, async (req, res) => {
  const filter = { user_id: req.user.id };
  if (req.query.entityType) filter.entity_type = req.query.entityType;
  res.json({ items: await db.list("user_favorites", filter) });
});

router.post("/users/me/favorites", requireAuth, async (req, res) => {
  const row = await db.insert("user_favorites", {
    user_id: req.user.id,
    entity_type: req.body?.entityType || "ebook",
    entity_id: String(req.body?.entityId || ""),
  });
  res.status(201).json(row);
});

router.get("/users/me/reading-progress", requireAuth, async (req, res) => {
  res.json({ items: await db.list("reading_progress", { user_id: req.user.id }) });
});

router.get("/users/me/reading-insights", requireAuth, async (req, res) => {
  const items = await db.list("reading_progress", { user_id: req.user.id });
  const totalMinutes = items.reduce((s, r) => s + Number(r.total_minutes || 0), 0);
  res.json({ totalBooks: items.length, totalMinutes, streakDays: items.length > 0 ? 1 : 0 });
});

router.get("/users/me/media-progress", requireAuth, (_req, res) => res.json({ items: [] }));

// ==================== WELLNESS, ENROLLMENTS, PARTNER, FINANCE ====================
router.get("/wellness/profile", requireAuth, async (req, res) => {
  const rec = await db.findOne("wellness_records", { user_id: req.user.id, record_type: "profile" });
  res.json(rec?.payload || {});
});

router.put("/wellness/profile", requireAuth, async (req, res) => {
  const rec = await db.findOne("wellness_records", { user_id: req.user.id, record_type: "profile" });
  const saved = rec
    ? await db.update("wellness_records", rec.id, { payload: req.body || {} })
    : await db.insert("wellness_records", { user_id: req.user.id, record_type: "profile", payload: req.body || {} });
  res.json(saved.payload);
});

router.get("/wellness/habits", requireAuth, async (req, res) => {
  res.json({ items: await db.list("wellness_records", { user_id: req.user.id, record_type: "habit" }) });
});

router.post("/wellness/habits", requireAuth, async (req, res) => {
  const saved = await db.insert("wellness_records", { user_id: req.user.id, record_type: "habit", payload: req.body || {} });
  res.status(201).json(saved);
});

router.get("/wellness/journal", requireAuth, async (req, res) => {
  res.json({ items: await db.list("wellness_records", { user_id: req.user.id, record_type: "journal" }) });
});

router.post("/wellness/journal", requireAuth, async (req, res) => {
  const saved = await db.insert("wellness_records", { user_id: req.user.id, record_type: "journal", payload: req.body || {} });
  res.status(201).json(saved);
});

router.get("/wellness/journeys/me", requireAuth, async (req, res) => {
  res.json({ items: await db.list("wellness_records", { user_id: req.user.id, record_type: "journey" }) });
});
router.get("/wellness/journeys/recommended", (_req, res) => res.json({ items: [] }));
router.get("/wellness/suggestions", (_req, res) => res.json({ items: ["Uống đủ 2L nước sạch mỗi ngày", "Đọc 15 phút sách sức khỏe trước khi ngủ"] }));

router.get("/courses/enrollments", requireAuth, async (req, res) => {
  res.json({ items: await db.list("course_enrollments", { user_id: req.user.id }) });
});

router.post("/courses/:id/enroll", requireAuth, async (req, res) => {
  const row = await db.insert("course_enrollments", { user_id: req.user.id, course_id: req.params.id, progress_percent: 0, completed_lessons: [] });
  res.status(201).json(row);
});

router.get("/learning-programs/enrollments", requireAuth, async (req, res) => {
  res.json({ items: await db.list("course_enrollments", { user_id: req.user.id }) });
});

router.get("/clinic/appointments/me", requireAuth, async (req, res) => {
  res.json({ items: await db.list("clinic_appointments", { user_id: req.user.id }) });
});

router.post("/partner-applications", async (req, res) => {
  const row = await db.insert("partner_applications", { ...req.body, status: "PENDING" });
  res.status(201).json(row);
});

router.get("/finance/summary", requireAuth, async (req, res) => {
  const wallet = await db.findOne("wallets", { user_id: req.user.id });
  const commissions = await db.list("affiliate_commissions", { user_id: req.user.id });
  const totalCommission = commissions.reduce((s, c) => s + Number(c.amount || 0), 0);
  res.json({
    walletBalance: Number(wallet?.balance || 0),
    lockedBalance: Number(wallet?.locked_balance || 0),
    totalCommission,
    commissionCount: commissions.length,
  });
});

router.get("/affiliate/downlines", requireAuth, async (req, res) => {
  const users = await db.list("users", { referred_by: req.user.id });
  res.json({ items: users.map(sanitizeUser) });
});

router.get("/affiliate/revenue/summary", requireAuth, async (req, res) => {
  const commissions = await db.list("affiliate_commissions", { user_id: req.user.id });
  const payouts = await db.list("payouts", { user_id: req.user.id, payout_type: "AFFILIATE" });
  res.json({
    totalEarned: commissions.reduce((s, c) => s + Number(c.amount || 0), 0),
    totalPaid: payouts.filter((p) => p.status === "PAID").reduce((s, p) => s + Number(p.amount || 0), 0),
    commissions,
    payouts,
  });
});

router.post("/affiliate/revenue/payout", requireAuth, async (req, res) => {
  const row = await db.insert("payouts", {
    user_id: req.user.id,
    payout_type: "AFFILIATE",
    amount: Number(req.body?.amount || 0),
    bank_info: req.body?.bank_info || req.body?.bankInfo || {},
    status: "PENDING",
  });
  res.status(201).json(row);
});

module.exports = router;
