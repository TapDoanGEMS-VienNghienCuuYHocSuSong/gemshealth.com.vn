const express = require("express");
const { db } = require("../db");
const { optionalAuth, requireAuth } = require("../middleware/auth");

const router = express.Router();

// ==================== TOPICS & POSTS ====================
router.get("/topics", async (_req, res) => res.json({ items: await db.list("topics") }));
router.get("/topics/:slug", async (req, res) => {
  const item = (await db.findOne("topics", { slug: req.params.slug })) || (await db.findOne("topics", { id: req.params.slug }));
  if (!item) return res.status(404).json({ error: "Topic not found" });
  res.json(item);
});

router.get("/posts", async (req, res) => {
  let items = await db.list("posts");
  if (req.query.category) items = items.filter((p) => p.category === req.query.category);
  if (req.query.q) {
    const q = String(req.query.q).toLowerCase();
    items = items.filter((p) => (p.title || "").toLowerCase().includes(q));
  }
  res.json({ items, total: items.length });
});
router.get("/posts/by-id/:id", async (req, res) => {
  const item = await db.findOne("posts", { id: req.params.id });
  if (!item) return res.status(404).json({ error: "Post not found" });
  res.json(item);
});
router.get("/posts/:slug", async (req, res) => {
  const item = (await db.findOne("posts", { slug: req.params.slug })) || (await db.findOne("posts", { id: req.params.slug }));
  if (!item) return res.status(404).json({ error: "Post not found" });
  res.json(item);
});
router.post("/posts", requireAuth, async (req, res) => {
  const row = await db.insert("posts", { ...req.body, author_id: req.user.id });
  res.status(201).json(row);
});

// ==================== EBOOKS, AUDIOBOOKS, BUNDLES, BOOK CLUBS ====================
router.get("/ebooks", async (req, res) => {
  let items = await db.list("ebooks");
  if (req.query.q) {
    const q = String(req.query.q).toLowerCase();
    items = items.filter((e) => (e.title || "").toLowerCase().includes(q));
  }
  res.json({ items, total: items.length });
});
router.get("/ebooks/bundles", async (_req, res) => res.json({ items: await db.list("ebook_bundles") }));
router.get("/ebooks/recommendations", async (_req, res) => res.json({ items: (await db.list("ebooks")).slice(0, 6) }));
router.get("/ebooks/facets/list", async (_req, res) => res.json({ topics: await db.list("topics") }));
router.get("/ebooks/highlight-feed", (_req, res) => res.json({ items: [] }));
router.get("/ebooks/:slug", async (req, res) => {
  const item = (await db.findOne("ebooks", { slug: req.params.slug })) || (await db.findOne("ebooks", { id: req.params.slug }));
  if (!item) return res.status(404).json({ error: "Ebook not found" });
  res.json(item);
});
router.get("/audiobooks/ebook/:id", async (req, res) => {
  const eb = await db.findOne("ebooks", { id: req.params.id });
  res.json({ ebookId: req.params.id, chapters: eb?.chapters || [] });
});

router.get("/book-clubs", async (_req, res) => res.json({ items: await db.list("book_clubs") }));
router.post("/book-clubs", requireAuth, async (req, res) => {
  const row = await db.insert("book_clubs", { ...req.body, owner_id: req.user.id });
  res.status(201).json(row);
});

// ==================== COURSES, LEARNING PATHS, CHALLENGES, GAMIFICATION ====================
router.get("/courses", async (_req, res) => res.json({ items: await db.list("courses") }));
router.get("/learning-programs", async (_req, res) => res.json({ items: await db.list("courses") }));
router.get("/elearning-training-programs", async (_req, res) => res.json({ items: await db.list("courses") }));
router.get("/elearning-roadmap-days", (_req, res) => res.json({ items: [] }));
router.get("/media-programs", async (_req, res) => res.json({ items: await db.list("courses") }));
router.get("/learning/paths", async (_req, res) => res.json({ items: await db.list("learning_paths") }));
router.get("/reading-challenges", async (_req, res) => res.json({ items: await db.list("reading_challenges") }));
router.get("/daily-challenges/today", async (_req, res) => res.json({ items: await db.list("reading_challenges") }));
router.get("/gamification/leaderboard", async (_req, res) => {
  const users = await db.list("users");
  res.json({ items: users.slice(0, 10).map((u, i) => ({ rank: i + 1, userId: u.id, fullName: u.full_name, points: (10 - i) * 100 })) });
});

// ==================== EXPERTS, CLINIC, CONSULTATIONS ====================
router.get("/experts", async (_req, res) => res.json({ items: await db.list("experts") }));
router.get("/expert-sessions", async (_req, res) => res.json({ items: await db.list("expert_sessions") }));
router.get("/clinic/locations", (_req, res) =>
  res.json({ items: [{ id: "loc1", name: "Trung tâm Sức khỏe GEMS TP.HCM", address: "TP. Hồ Chí Minh" }] })
);
router.get("/clinic/services", (_req, res) =>
  res.json({ items: [{ id: "srv1", name: "Tư vấn nước sạch & sức khỏe gia đình", durationMinutes: 45, price: 0 }] })
);
router.post("/clinic/appointments", optionalAuth, async (req, res) => {
  const row = await db.insert("clinic_appointments", { ...req.body, user_id: req.user?.id || null, status: "PENDING" });
  res.status(201).json(row);
});

router.post("/consultation-requests", async (req, res) => {
  const row = await db.insert("consultation_requests", { ...req.body, status: "NEW" });
  res.status(201).json(row);
});

// ==================== COMMENTS, NOTIFICATIONS, RESEARCH, SITE ====================
router.get("/comments", async (req, res) => {
  const filter = {};
  if (req.query.entityType) filter.entity_type = req.query.entityType;
  if (req.query.entityId) filter.entity_id = req.query.entityId;
  res.json({ items: await db.list("comments", filter) });
});
router.post("/comments", requireAuth, async (req, res) => {
  const row = await db.insert("comments", { ...req.body, user_id: req.user.id, status: "APPROVED" });
  res.status(201).json(row);
});

router.get("/notifications", requireAuth, async (req, res) => {
  res.json({ items: await db.list("notifications", { user_id: req.user.id }) });
});
router.get("/notifications/unread-count", requireAuth, async (req, res) => {
  const items = await db.list("notifications", { user_id: req.user.id, is_read: false });
  res.json({ count: items.length });
});
router.post("/notifications/read-all", requireAuth, async (req, res) => {
  const items = await db.list("notifications", { user_id: req.user.id, is_read: false });
  for (const n of items) await db.update("notifications", n.id, { is_read: true });
  res.json({ ok: true });
});

router.get("/research/articles", async (_req, res) => res.json({ items: await db.list("posts", { category: "RESEARCH" }) }));
router.get("/research/contact", async (_req, res) => res.json(await db.getConfig("research_contact")));
router.get("/research/scholarship-faqs", async (_req, res) => res.json({ items: await db.list("faqs", { scope: "SCHOLARSHIP" }) }));
router.get("/research/scholarship-path", async (_req, res) => res.json({ items: await db.getConfig("scholarship_path") }));

router.get("/site/contact", async (_req, res) => res.json(await db.getConfig("site_contact")));
router.get("/site/faqs", async (_req, res) => res.json({ items: await db.list("faqs", { scope: "SITE" }) }));

module.exports = router;
