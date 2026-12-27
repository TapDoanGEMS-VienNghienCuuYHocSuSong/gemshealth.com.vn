const express = require("express");
const crypto = require("crypto");
const { db } = require("../db");
const { optionalAuth, requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// ==================== CATALOG (CATEGORIES, BRANDS, STORES, PRODUCTS) ====================
router.get("/categories", async (_req, res) => res.json({ items: await db.list("product_categories") }));
router.get("/product-brands", async (_req, res) => res.json({ items: await db.list("product_brands") }));
router.get("/stores", async (_req, res) => res.json({ items: await db.list("stores") }));

router.get("/products", async (req, res) => {
  let items = await db.list("products");
  if (req.query.q) {
    const q = String(req.query.q).toLowerCase();
    items = items.filter((p) => (p.name || "").toLowerCase().includes(q));
  }
  if (req.query.categoryId) items = items.filter((p) => p.category_id === req.query.categoryId);
  if (req.query.brandId) items = items.filter((p) => p.brand_id === req.query.brandId);
  res.json({ items, total: items.length });
});

router.get("/products/facets", async (_req, res) => {
  res.json({
    categories: await db.list("product_categories"),
    brands: await db.list("product_brands"),
  });
});

router.get("/products/:slugOrId", async (req, res) => {
  const p = (await db.findOne("products", { slug: req.params.slugOrId })) || (await db.findOne("products", { id: req.params.slugOrId }));
  if (!p) return res.status(404).json({ error: "Product not found" });
  res.json(p);
});

router.post("/products", requireAdmin, async (req, res) => {
  const row = await db.insert("products", { status: "ACTIVE", ...req.body });
  res.status(201).json(row);
});

router.patch("/products/manage/:id", requireAdmin, async (req, res) => {
  const updated = await db.update("products", req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "Product not found" });
  res.json(updated);
});

// ==================== CARTS ====================
router.get("/carts", optionalAuth, async (req, res) => {
  if (!req.user) return res.json({ items: [], subtotal: 0 });
  const cart = await db.findOne("carts", { user_id: req.user.id, cart_type: "SHOP" });
  res.json(cart || { items: [], subtotal: 0 });
});

router.post("/carts/add", requireAuth, async (req, res) => {
  const { productId, quantity = 1 } = req.body || {};
  const product = await db.findOne("products", { id: productId });
  if (!product) return res.status(404).json({ error: "Sản phẩm không tồn tại." });
  let cart = await db.findOne("carts", { user_id: req.user.id, cart_type: "SHOP" });
  const items = Array.isArray(cart?.items) ? [...cart.items] : [];
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx >= 0) items[idx].quantity += Number(quantity);
  else items.push({ productId, name: product.name, price: Number(product.price), quantity: Number(quantity), image: product.images?.[0] || "/logo.png" });
  cart = cart
    ? await db.update("carts", cart.id, { items })
    : await db.insert("carts", { user_id: req.user.id, cart_type: "SHOP", items });
  res.json(cart);
});

// ==================== ORDERS & SHIPPING ====================
router.post("/orders", optionalAuth, async (req, res) => {
  const { items = [], shippingAddress = {}, paymentMethod = "BANK_TRANSFER", affiliateCode = null, note = "" } = req.body || {};
  const subtotal = items.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 1), 0);
  const shippingFee = subtotal >= 1000000 ? 0 : 30000;
  const orderCode = "GEMS-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const order = await db.insert("orders", {
    order_code: orderCode,
    user_id: req.user?.id || null,
    items,
    subtotal,
    discount_amount: 0,
    shipping_fee: shippingFee,
    total_amount: subtotal + shippingFee,
    payment_method: paymentMethod,
    payment_status: paymentMethod === "BANK_TRANSFER" ? "AWAITING_CONFIRM" : "UNPAID",
    order_status: "PENDING",
    shipping_address: shippingAddress,
    affiliate_code: affiliateCode,
    note,
  });
  res.status(201).json(order);
});

router.get("/orders/me", requireAuth, async (req, res) => {
  res.json({ items: await db.list("orders", { user_id: req.user.id }) });
});

router.get("/orders/lookup", async (req, res) => {
  const order = await db.findOne("orders", { order_code: req.query.code });
  if (!order) return res.status(404).json({ error: "Không tìm thấy đơn hàng." });
  res.json(order);
});

router.get("/orders/returns/me", requireAuth, async (req, res) => {
  res.json({ items: await db.list("order_returns", { user_id: req.user.id }) });
});

router.get("/orders/payments/awaiting", requireAdmin, async (_req, res) => {
  res.json({ items: await db.list("orders", { payment_status: "AWAITING_CONFIRM" }) });
});

router.post("/orders/payments/confirm", requireAdmin, async (req, res) => {
  const { orderId } = req.body || {};
  const updated = await db.update("orders", orderId, { payment_status: "PAID", order_status: "CONFIRMED" });
  if (!updated) return res.status(404).json({ error: "Order not found" });
  res.json(updated);
});

router.get("/orders/admin/returns", requireAdmin, async (_req, res) => {
  res.json({ items: await db.list("order_returns") });
});

router.get("/shipping/rates", (_req, res) => {
  res.json({ rates: [{ carrier: "GHN", service: "Tiêu chuẩn", fee: 30000, etaDays: "2-4 ngày" }] });
});
router.get("/shipping/ghn/rates", (_req, res) => {
  res.json({ rates: [{ carrier: "GHN", service: "Nhanh", fee: 30000, etaDays: "2-3 ngày" }] });
});

router.get("/vendor/dashboard", requireAuth, async (_req, res) => {
  const orders = await db.list("orders");
  res.json({
    totalOrders: orders.length,
    revenue: orders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
  });
});

module.exports = router;
