const express = require("express");
const crypto = require("crypto");
const { db } = require("../db");
const { requireAuth, sanitizeUser } = require("../middleware/auth");

const router = express.Router();

router.get("/config", async (_req, res) => {
  res.json(await db.getConfig("affiliate_config"));
});

router.get("/lookup", async (req, res) => {
  const code = String(req.query.code || "").trim().toUpperCase();
  const user = await db.findOne("users", { referral_code: code });
  if (!user) return res.status(404).json({ valid: false, error: "Mã giới thiệu không tồn tại." });
  res.json({ valid: true, referrer: { id: user.id, fullName: user.full_name, code: user.referral_code } });
});

router.get("/me", requireAuth, async (req, res) => {
  const commissions = await db.list("affiliate_commissions", { user_id: req.user.id });
  res.json({
    user: sanitizeUser(req.user),
    referralCode: req.user.referral_code,
    totalCommission: commissions.reduce((s, c) => s + Number(c.amount || 0), 0),
    commissions,
  });
});

router.post("/register", requireAuth, async (req, res) => {
  const code = req.user.referral_code || "GEMS" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const updated = await db.update("users", req.user.id, { referral_code: code, role: req.user.role === "MEMBER" ? "PARTNER" : req.user.role });
  res.json({ ok: true, referralCode: updated.referral_code });
});

router.get("/commissions", requireAuth, async (req, res) => {
  res.json({ items: await db.list("affiliate_commissions", { user_id: req.user.id }) });
});

module.exports = router;
