const express = require("express");
const { db } = require("../db");
const { requireAdmin, sanitizeUser } = require("../middleware/auth");

const router = express.Router();
router.use(requireAdmin);

async function logAudit(req, action, entityType, entityId, payload = {}) {
  await db.insert("audit_logs", {
    actor_id: req.user?.id || null,
    actor_email: req.user?.email || "",
    action,
    entity_type: entityType,
    entity_id: entityId ? String(entityId) : null,
    payload,
    ip_address: req.ip || "",
  });
}

// Helper to bind standard CRUD for Admin tables
function bindCrud(routePath, table, defaultFields = {}) {
  router.get(routePath, async (_req, res) => {
    const items = await db.list(table);
    res.json({ items, total: items.length });
  });
  router.post(routePath, async (req, res) => {
    const row = await db.insert(table, { ...defaultFields, ...(req.body || {}) });
    await logAudit(req, `CREATE_${table.toUpperCase()}`, table, row.id);
    res.status(201).json(row);
  });
  router.patch(`${routePath}/:id`, async (req, res) => {
    const row = await db.update(table, req.params.id, req.body || {});
    if (!row) return res.status(404).json({ error: "Not found" });
    await logAudit(req, `UPDATE_${table.toUpperCase()}`, table, req.params.id);
    res.json(row);
  });
  router.delete(`${routePath}/:id`, async (req, res) => {
    await db.remove(table, req.params.id);
    await logAudit(req, `DELETE_${table.toUpperCase()}`, table, req.params.id);
    res.json({ ok: true });
  });
}

// ==================== DASHBOARD KPIs & AUDIT ====================
router.get("/stats/kpis", async (_req, res) => {
  const [users, orders, products, ebooks, kyc, consultations] = await Promise.all([
    db.list("users"),
    db.list("orders"),
    db.list("products"),
    db.list("ebooks"),
    db.list("user_kyc", { status: "PENDING" }),
    db.list("consultation_requests", { status: "NEW" }),
  ]);
  res.json({
    totalUsers: users.length,
    totalOrders: orders.length,
    totalRevenue: orders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
    totalProducts: products.length,
    totalEbooks: ebooks.length,
    pendingKyc: kyc.length,
    newConsultations: consultations.length,
  });
});

router.get("/audit-logs", async (_req, res) => {
  const items = await db.list("audit_logs");
  res.json({ items, total: items.length });
});

// ==================== USERS, KYC, PARTNER APPLICATIONS ====================
router.get("/users", async (_req, res) => {
  const users = await db.list("users");
  res.json({ items: users.map(sanitizeUser), total: users.length });
});
router.patch("/users/:id", async (req, res) => {
  const { password_hash, ...safePatch } = req.body || {};
  const row = await db.update("users", req.params.id, safePatch);
  if (!row) return res.status(404).json({ error: "User not found" });
  await logAudit(req, "UPDATE_USER", "users", req.params.id, safePatch);
  res.json(sanitizeUser(row));
});

router.get("/kyc", async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json({ items: await db.list("user_kyc", filter) });
});
router.patch("/kyc/:id", async (req, res) => {
  const row = await db.update("user_kyc", req.params.id, {
    status: req.body?.status || "APPROVED",
    reject_reason: req.body?.reject_reason || null,
    reviewed_by: req.user.id,
    reviewed_at: new Date().toISOString(),
  });
  await logAudit(req, "REVIEW_KYC", "user_kyc", req.params.id, { status: row?.status });
  res.json(row);
});

bindCrud("/partner-applications", "partner_applications");
bindCrud("/templates", "system_templates");
bindCrud("/bank-accounts", "bank_accounts");
bindCrud("/coupons", "coupons", { scope: "SHOP" });
bindCrud("/ebook-marketplace/ebook-coupons", "coupons", { scope: "EBOOK" });
bindCrud("/product-brands", "product_brands");
bindCrud("/home-hero-slides", "home_hero_slides");
bindCrud("/site/faqs", "faqs", { scope: "SITE" });
bindCrud("/research/scholarship-faqs", "faqs", { scope: "SCHOLARSHIP" });
bindCrud("/consultation-requests", "consultation_requests");
bindCrud("/chatbot-docs", "chatbot_docs");
bindCrud("/reading-challenges", "reading_challenges");
bindCrud("/learning/paths", "learning_paths");
bindCrud("/elearning-training-programs", "courses", { program_type: "TRAINING_PROGRAM" });
bindCrud("/media-programs", "courses", { program_type: "MEDIA_PROGRAM" });
bindCrud("/expert-profiles", "experts");

// ==================== AFFILIATE & PAYOUTS ====================
bindCrud("/affiliate/commissions", "affiliate_commissions");
bindCrud("/affiliate/payouts", "payouts", { payout_type: "AFFILIATE" });
bindCrud("/ebook-marketplace/author-payouts", "payouts", { payout_type: "AUTHOR" });
bindCrud("/ebook-marketplace/instructor-payouts", "payouts", { payout_type: "INSTRUCTOR" });
bindCrud("/ebook-marketplace/vendor-payouts", "payouts", { payout_type: "VENDOR" });

// ==================== SITE / RESEARCH / AFFILIATE / EBOOK CONFIGS ====================
for (const [routePath, key] of [
  ["/site/contact", "site_contact"],
  ["/research/contact", "research_contact"],
  ["/affiliate/config", "affiliate_config"],
  ["/ebook-marketplace/ebook-config", "ebook_config"],
]) {
  router.get(routePath, async (_req, res) => res.json(await db.getConfig(key)));
  router.put(routePath, async (req, res) => {
    const val = await db.setConfig(key, req.body || {});
    await logAudit(req, `UPDATE_CONFIG_${key.toUpperCase()}`, "site_configs", key);
    res.json(val);
  });
}

// ==================== MODERATION & SHIPPING ====================
router.get("/product-reviews", async (_req, res) => res.json({ items: await db.list("comments", { entity_type: "product" }) }));
router.get("/ebook-chapter-comments", async (_req, res) => res.json({ items: await db.list("comments", { entity_type: "ebook_chapter" }) }));
router.get("/shipping/orders", async (_req, res) => res.json({ items: await db.list("orders") }));
router.post("/shipping/simulate/ghn", (req, res) =>
  res.json({ carrier: "GHN", estimatedFee: 30000, eta: "2-3 ngày", weightGram: req.body?.weight || 500 })
);

module.exports = router;
