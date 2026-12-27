const express = require("express");
const crypto = require("crypto");
const { db } = require("../db");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

async function getOrCreateWallet(userId) {
  let w = await db.findOne("wallets", { user_id: userId });
  if (!w) w = await db.insert("wallets", { user_id: userId, balance: 0, locked_balance: 0, currency: "VND" });
  return w;
}

// ==================== WALLETS ====================
router.get("/wallets/me", requireAuth, async (req, res) => {
  res.json(await getOrCreateWallet(req.user.id));
});

router.get("/wallets/me/topup-info", async (_req, res) => {
  res.json({ bankAccounts: await db.list("bank_accounts", { is_active: true }) });
});

router.get("/wallets/me/topup-methods", (_req, res) => {
  res.json({ methods: [{ code: "BANK_TRANSFER", name: "Chuyển khoản ngân hàng QR (0đ phí)" }] });
});

router.post("/wallets/me/topup/init", requireAuth, async (req, res) => {
  const amount = Number(req.body?.amount || 0);
  if (amount < 10000) return res.status(400).json({ error: "Số tiền nạp tối thiểu 10.000đ." });
  const wallet = await getOrCreateWallet(req.user.id);
  const ref = "TOPUP-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const tx = await db.insert("wallet_transactions", {
    wallet_id: wallet.id,
    user_id: req.user.id,
    tx_type: "TOPUP",
    amount,
    reference_code: ref,
    status: "PENDING",
    description: `Nạp ví GEMS mã ${ref}`,
  });
  res.status(201).json({ transaction: tx, referenceCode: ref, bankAccounts: await db.list("bank_accounts", { is_active: true }) });
});

router.get("/wallets/me/transactions", requireAuth, async (req, res) => {
  res.json({ items: await db.list("wallet_transactions", { user_id: req.user.id }) });
});

router.post("/wallets/me/withdraw", requireAuth, async (req, res) => {
  const amount = Number(req.body?.amount || 0);
  const wallet = await getOrCreateWallet(req.user.id);
  if (amount <= 0 || Number(wallet.balance) < amount) {
    return res.status(400).json({ error: "Số dư ví không đủ." });
  }
  await db.update("wallets", wallet.id, {
    balance: Number(wallet.balance) - amount,
    locked_balance: Number(wallet.locked_balance || 0) + amount,
  });
  const tx = await db.insert("wallet_transactions", {
    wallet_id: wallet.id,
    user_id: req.user.id,
    tx_type: "WITHDRAW",
    amount: -amount,
    status: "PENDING",
    description: "Yêu cầu rút tiền về tài khoản ngân hàng",
  });
  res.status(201).json(tx);
});

// ==================== ADMIN WALLET OPS ====================
router.get("/wallets/admin/transactions", requireAdmin, async (_req, res) => {
  res.json({ items: await db.list("wallet_transactions") });
});

router.get("/wallets/admin/topup-orders", requireAdmin, async (_req, res) => {
  res.json({ items: await db.list("wallet_transactions", { tx_type: "TOPUP" }) });
});

router.post("/wallets/admin/credit", requireAdmin, async (req, res) => {
  const { userId, amount, description = "Admin cộng tiền ví" } = req.body || {};
  const num = Number(amount || 0);
  if (!userId || num <= 0) return res.status(400).json({ error: "Thiếu userId hoặc số tiền không hợp lệ." });
  const wallet = await getOrCreateWallet(userId);
  await db.update("wallets", wallet.id, { balance: Number(wallet.balance) + num });
  const tx = await db.insert("wallet_transactions", {
    wallet_id: wallet.id,
    user_id: userId,
    tx_type: "ADMIN_CREDIT",
    amount: num,
    status: "COMPLETED",
    description,
  });
  res.json({ ok: true, transaction: tx, newBalance: Number(wallet.balance) + num });
});

router.post("/wallets/admin/topup-orders/confirm-by-ref", requireAdmin, async (req, res) => {
  const tx = await db.findOne("wallet_transactions", { reference_code: req.body?.referenceCode });
  if (!tx) return res.status(404).json({ error: "Không tìm thấy mã giao dịch." });
  if (tx.status === "COMPLETED") return res.json({ ok: true, alreadyConfirmed: true });
  const wallet = await getOrCreateWallet(tx.user_id);
  await db.update("wallets", wallet.id, { balance: Number(wallet.balance) + Number(tx.amount) });
  await db.update("wallet_transactions", tx.id, { status: "COMPLETED" });
  res.json({ ok: true, credited: Number(tx.amount) });
});

// ==================== DIGITAL PURCHASES & LICENSES ====================
router.get("/purchases/licenses", requireAuth, async (req, res) => {
  res.json({ items: await db.list("user_licenses", { user_id: req.user.id }) });
});

router.post("/purchases/ebook/claim-free", requireAuth, async (req, res) => {
  const ebookId = req.body?.ebookId;
  if (!ebookId) return res.status(400).json({ error: "Thiếu ebookId." });
  const lic = await db.insert("user_licenses", { user_id: req.user.id, entity_type: "ebook", entity_id: String(ebookId), source: "FREE" });
  res.status(201).json(lic);
});

router.post("/purchases/ebook", requireAuth, async (req, res) => {
  const { ebookId } = req.body || {};
  const ebook = await db.findOne("ebooks", { id: ebookId });
  if (!ebook) return res.status(404).json({ error: "Ebook không tồn tại." });
  const price = Number(ebook.price || 0);
  const wallet = await getOrCreateWallet(req.user.id);
  if (Number(wallet.balance) < price) return res.status(400).json({ error: "Số dư ví không đủ để mua Ebook." });
  if (price > 0) {
    await db.update("wallets", wallet.id, { balance: Number(wallet.balance) - price });
    await db.insert("wallet_transactions", {
      wallet_id: wallet.id,
      user_id: req.user.id,
      tx_type: "PURCHASE",
      amount: -price,
      status: "COMPLETED",
      description: `Mua Ebook: ${ebook.title}`,
    });
  }
  const lic = await db.insert("user_licenses", { user_id: req.user.id, entity_type: "ebook", entity_id: ebook.id, source: "PURCHASE" });
  res.status(201).json({ ok: true, license: lic });
});

module.exports = router;
