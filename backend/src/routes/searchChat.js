const express = require("express");
const { db } = require("../db");

const router = express.Router();

// ==================== SEARCH ====================
router.get("/search", async (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const [products, ebooks, posts, courses] = await Promise.all([
    db.list("products"),
    db.list("ebooks"),
    db.list("posts"),
    db.list("courses"),
  ]);
  const match = (s) => !q || String(s || "").toLowerCase().includes(q);
  res.json({
    query: q,
    products: products.filter((p) => match(p.name) || match(p.short_description)),
    ebooks: ebooks.filter((e) => match(e.title) || match(e.description)),
    posts: posts.filter((p) => match(p.title) || match(p.excerpt)),
    courses: courses.filter((c) => match(c.title) || match(c.description)),
  });
});

router.get("/search/autocomplete", async (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const [products, ebooks, posts] = await Promise.all([db.list("products"), db.list("ebooks"), db.list("posts")]);
  const suggestions = [
    ...products.map((p) => ({ type: "product", title: p.name, slug: p.slug })),
    ...ebooks.map((e) => ({ type: "ebook", title: e.title, slug: e.slug })),
    ...posts.map((p) => ({ type: "post", title: p.title, slug: p.slug })),
  ]
    .filter((s) => !q || s.title.toLowerCase().includes(q))
    .slice(0, 10);
  res.json({ items: suggestions });
});

router.get("/search/keyword-suggest", (_req, res) => {
  res.json({ items: ["nước sạch", "máy lọc nước", "sức khỏe", "ebook", "học bổng"] });
});

// ==================== AI CHATBOT (/api/chat) ====================
router.post("/chat", async (req, res) => {
  const msgs = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const lastUserMsg = [...msgs].reverse().find((m) => m && m.role === "user")?.content;
  const message = String(req.body?.message || req.body?.prompt || lastUserMsg || "").trim();
  if (!message) return res.status(400).json({ error: "Vui lòng nhập câu hỏi." });

  const docs = await db.list("chatbot_docs", { is_active: true });
  const qWords = message.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const scored = docs
    .map((d) => {
      const hay = `${d.title} ${d.content} ${(d.tags || []).join(" ")}`.toLowerCase();
      const score = qWords.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0);
      return { doc: d, score };
    })
    .sort((a, b) => b.score - a.score);

  const topDocs = scored.slice(0, 4).map((x) => x.doc);
  const canonicalDocs = docs.filter((d) => d.category === "CANONICAL_CHON_NHU").slice(0, 3);
  const mergedContext = [...canonicalDocs, ...topDocs.filter((d) => d.category !== "CANONICAL_CHON_NHU")].slice(0, 5);

  // If GEMINI_API_KEY is configured, call Gemini Flash grounded on CANONICAL_CHON_NHU + chatbot_docs!
  if (process.env.GEMINI_API_KEY) {
    try {
      const context = mergedContext.map((d) => `[${d.category} | ${d.title}]: ${String(d.content || "").slice(0, 1200)}`).join("\n\n");
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Bạn là Trợ Lý Hệ Sinh Thái GEMS (Viện Nghiên Cứu Y Học Sự Sống).
NGUYÊN TẮC BẤT DI BẤT DỊCH (ƯU TIÊN SỐ 1):
- Luôn lấy Kiến thức gốc Chánh pháp Đức Phật Thích Ca từ Thư viện Chơn Như (Nhân Quả, Giới – Định – Tuệ, Tứ Diệu Đế, Bát Chánh Đạo, đạo đức không làm khổ mình khổ người) làm chuẩn mực tối cao để đối chiếu và giải đáp.
- Tuyệt đối KHÔNG tuyên truyền mê tín dị đoan, bói toán, cúng sao giải hạn, xin xăm, bùa chú, cầu xin tha lực, xem ngày giờ tốt xấu hay thần thánh hóa. Nếu người dùng hỏi về mê tín, hãy giải thích nhẹ nhàng, rõ ràng theo đúng Nhân Quả và Chánh pháp.

Tài liệu tham chiếu từ Supabase:
${context}

Câu hỏi: ${message}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      const data = await resp.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        return res.json({
          message: { role: "assistant", content: reply },
          reply,
          sources: topDocs.map((d) => d.title),
          mode: "gemini",
        });
      }
    } catch (_) {}
  }

  // Fallback: free zero-API-key knowledge-base response
  const best = scored[0]?.score > 0 ? scored[0].doc : topDocs[0];
  const reply = best
    ? `Theo tài liệu "${best.title}": ${best.content}`
    : "Xin chào! Tôi là trợ lý GEMS Health. Bạn có thể hỏi về sản phẩm, thư viện Ebook, khóa học hoặc chính sách vận chuyển.";
  res.json({
    message: { role: "assistant", content: reply },
    reply,
    sources: best ? [best.title] : [],
    mode: "local-kb",
  });
});

module.exports = router;
