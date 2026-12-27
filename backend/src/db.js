const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

let Pool = null;
try {
  ({ Pool } = require("pg"));
} catch (_) {
  Pool = null;
}

const DATA_FILE = path.join(__dirname, "..", "data", "local-db.json");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, key] = stored.split(":");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), Buffer.from(derived, "hex"));
}

function createInitialLocalState() {
  const adminId = "00000000-0000-4000-8000-000000000001";
  const memberId = "00000000-0000-4000-8000-000000000002";
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: adminId,
        email: "admin@gemshealth.com.vn",
        phone: "0900000001",
        password_hash: hashPassword("Admin@123456"),
        full_name: "Quản trị viên GEMS Health",
        avatar_url: "/logo.png",
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        referral_code: "GEMSADMIN",
        two_factor_enabled: false,
        preferences: {},
        notification_preferences: {},
        member_profile: { bio: "Tài khoản quản trị hệ thống GEMS Health" },
        created_at: now,
        updated_at: now,
      },
      {
        id: memberId,
        email: "member@gemshealth.com.vn",
        phone: "0900000002",
        password_hash: hashPassword("Member@123456"),
        full_name: "Thành viên Mẫu GEMS",
        avatar_url: "/logo.png",
        role: "MEMBER",
        status: "ACTIVE",
        referral_code: "GEMS001",
        two_factor_enabled: false,
        preferences: {},
        notification_preferences: {},
        member_profile: {},
        created_at: now,
        updated_at: now,
      },
    ],
    user_kyc: [],
    shipping_addresses: [],
    partner_applications: [],
    user_favorites: [],
    topics: [
      { id: "t1", slug: "nuoc-sach-suc-khoe", name: "Nước sạch & Sức khỏe", description: "Kiến thức khoa học về nguồn nước", sort_order: 1, is_active: true },
      { id: "t2", slug: "dinh-duong-lam-sang", name: "Dinh dưỡng & Chuyển hóa", description: "Chế độ ăn khoa học", sort_order: 2, is_active: true },
      { id: "t3", slug: "phat-trien-ban-than", name: "Học tập & Phát triển", description: "Lộ trình đọc sách và thói quen tốt", sort_order: 3, is_active: true },
    ],
    posts: [
      {
        id: "p1",
        slug: "nuoc-sach-va-suc-khoe-te-bao",
        title: "Nước sạch và vai trò thiết yếu đối với sức khỏe tế bào",
        excerpt: "Tổng quan khoa học về chất lượng nước sinh hoạt và phòng bệnh chủ động.",
        content: "Nội dung bài viết nghiên cứu từ hệ sinh thái LIMES × GEMS...",
        cover_url: "/logo.png",
        topic_id: "t1",
        author_id: adminId,
        category: "RESEARCH",
        tags: ["nuoc-sach", "khoa-hoc"],
        status: "PUBLISHED",
        view_count: 128,
        rating_avg: 4.9,
        published_at: now,
        created_at: now,
      },
    ],
    ebooks: [
      {
        id: "eb1",
        slug: "cam-nang-nuoc-va-suc-khoe",
        title: "Cẩm nang Nước sạch & Sức khỏe Chủ động",
        subtitle: "Ấn phẩm phổ biến kiến thức khoa học LIMES × GEMS",
        description: "Hướng dẫn thực tiễn bảo vệ sức khỏe gia đình bắt đầu từ nguồn nước hằng ngày.",
        cover_url: "/logo.png",
        author_id: adminId,
        author_name: "Viện Nghiên cứu LIMES",
        topic_id: "t1",
        price: 0,
        original_price: 99000,
        is_free: true,
        has_audio: true,
        chapters: [
          { index: 0, title: "Chương 1: Vì sao nước quyết định 70% sức khỏe?", content: "Nội dung chương 1..." },
          { index: 1, title: "Chương 2: Các chỉ tiêu đánh giá nước sinh hoạt", content: "Nội dung chương 2..." },
        ],
        status: "PUBLISHED",
        rating_avg: 5.0,
        view_count: 256,
        created_at: now,
      },
    ],
    ebook_bundles: [],
    user_licenses: [],
    reading_progress: [],
    book_clubs: [],
    courses: [
      {
        id: "c1",
        slug: "lo-trinh-cham-soc-suc-khoe-21-ngay",
        title: "Lộ trình Chăm sóc Sức khỏe Chủ động 21 Ngày",
        description: "Khóa học trực tuyến giúp xây dựng thói quen uống nước, dinh dưỡng và vận động khoa học.",
        cover_url: "/logo.png",
        instructor_id: adminId,
        program_type: "TRAINING_PROGRAM",
        price: 0,
        lessons: [{ id: "l1", title: "Ngày 1: Đánh giá thói quen hiện tại", duration: 15 }],
        status: "PUBLISHED",
        created_at: now,
      },
    ],
    course_enrollments: [],
    learning_paths: [],
    reading_challenges: [
      { id: "rc1", title: "Thử thách 21 ngày đọc sách sức khỏe", description: "Đọc ít nhất 15 phút mỗi ngày", badge_code: "READER_21", target_days: 21, is_active: true, created_at: now },
    ],
    wellness_records: [],
    experts: [
      { id: "ex1", full_name: "TS. BS. Nguyễn Minh Khoa", title: "Chuyên gia Dinh dưỡng & Y học Dự phòng", specialty: "Sức khỏe cộng đồng", bio: "Cố vấn chuyên môn tại LIMES × GEMS", avatar_url: "/logo.png", is_active: true },
    ],
    expert_sessions: [],
    clinic_appointments: [],
    consultation_requests: [],
    comments: [],
    notifications: [],
    site_configs: {
      site_contact: { hotline: "1900 0000", email: "contact@gemshealth.com.vn", address: "TP. Hồ Chí Minh, Việt Nam" },
      research_contact: { email: "research@gemshealth.com.vn", office: "Viện Nghiên cứu LIMES × GEMS" },
      affiliate_config: { default_rate: 10, min_payout: 200000, enabled: true },
      ebook_config: { author_share_percent: 70, platform_fee_percent: 30 },
    },
    home_hero_slides: [
      { id: "hs1", title: "Hệ sinh thái Sức khỏe Chủ động GEMS Health", subtitle: "Tri thức khoa học · Giải pháp thiết thực · Cộng đồng bền vững", image_url: "/logo.png", cta_label: "Khám phá ngay", cta_url: "/market", sort_order: 1, is_active: true },
    ],
    faqs: [
      { id: "f1", scope: "SITE", question: "GEMS Health cung cấp những dịch vụ gì?", answer: "Thư viện Ebook/E-Learning, tư vấn chuyên gia và sàn thương mại giải pháp sức khỏe.", sort_order: 1, is_active: true },
      { id: "f2", scope: "SCHOLARSHIP", question: "Chương trình học bổng nghiên cứu dành cho ai?", answer: "Dành cho sinh viên, nghiên cứu viên quan tâm đến khoa học sức khỏe và nguồn nước.", sort_order: 1, is_active: true },
    ],
    product_categories: [
      { id: "cat1", slug: "may-loc-nuoc", name: "Thiết bị lọc nước & Xử lý nước", sort_order: 1, is_active: true },
      { id: "cat2", slug: "cham-soc-suc-khoe", name: "Chăm sóc sức khỏe chủ động", sort_order: 2, is_active: true },
    ],
    product_brands: [
      { id: "br1", slug: "gems-health", name: "GEMS Health", logo_url: "/logo.png", description: "Thương hiệu giải pháp sức khỏe GEMS", is_active: true },
    ],
    stores: [
      { id: "st1", owner_id: adminId, slug: "gems-official", name: "GEMS Health Official Store", logo_url: "/logo.png", status: "ACTIVE", created_at: now },
    ],
    products: [
      {
        id: "prod1",
        slug: "he-thong-loc-nuoc-gems-pro",
        sku: "GEMS-W01",
        name: "Hệ thống lọc nước gia đình GEMS Pro",
        short_description: "Công nghệ lọc đa tầng đạt chuẩn nước uống trực tiếp",
        description: "Giải pháp nước sạch tối ưu cho gia đình Việt, bảo hành chính hãng.",
        price: 6900000,
        compare_at_price: 7900000,
        stock: 50,
        images: ["/logo.png"],
        category_id: "cat1",
        brand_id: "br1",
        store_id: "st1",
        rating_avg: 4.9,
        sold_count: 42,
        status: "ACTIVE",
        created_at: now,
      },
    ],
    coupons: [
      { id: "cp1", code: "GEMS10", scope: "SHOP", discount_type: "PERCENT", discount_value: 10, min_order_amount: 0, max_uses: 1000, used_count: 0, is_active: true },
    ],
    carts: [],
    orders: [],
    order_returns: [],
    wallets: [
      { id: "w1", user_id: adminId, balance: 10000000, locked_balance: 0, currency: "VND", updated_at: now },
      { id: "w2", user_id: memberId, balance: 500000, locked_balance: 0, currency: "VND", updated_at: now },
    ],
    wallet_transactions: [],
    bank_accounts: [
      { id: "bk1", bank_code: "VCB", bank_name: "Vietcombank", account_number: "0123456789", account_holder: "CONG TY GEMS HEALTH", is_active: true },
    ],
    affiliate_commissions: [],
    payouts: [],
    chatbot_docs: [
      { id: "cd1", title: "Giới thiệu GEMS Health", category: "GENERAL", content: "GEMS Health là hệ sinh thái sức khỏe chủ động gồm thư viện Ebook, khóa học E-learning, tư vấn chuyên gia và sàn thương mại sản phẩm sức khỏe.", tags: ["gems", "gioi-thieu"], is_active: true },
      { id: "cd2", title: "Chính sách vận chuyển & đổi trả", category: "COMMERCE", content: "Giao hàng toàn quốc qua GHN trong 2-4 ngày làm việc. Hỗ trợ đổi trả miễn phí trong 7 ngày nếu có lỗi nhà sản xuất.", tags: ["van-chuyen", "doi-tra"], is_active: true },
    ],
    system_templates: [
      { id: "tpl1", code: "WELCOME_EMAIL", channel: "EMAIL", subject: "Chào mừng bạn đến với GEMS Health", body: "Xin chào {{full_name}}, cảm ơn bạn đã gia nhập cộng đồng GEMS Health!", is_active: true },
    ],
    audit_logs: [],
  };
}

class Database {
  constructor() {
    this.mode = process.env.DATABASE_URL && Pool ? "postgres" : "local";
    this.pool = null;
    this.state = null;

    if (this.mode === "postgres") {
      this.pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        max: 5, // Optimal for Supabase Free Tier + Cloud Run
      });
    } else {
      this._loadLocal();
    }
  }

  _loadLocal() {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    if (fs.existsSync(DATA_FILE)) {
      try {
        this.state = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
        return;
      } catch (_) {}
    }
    this.state = createInitialLocalState();
    this._saveLocal();
  }

  _saveLocal() {
    if (this.mode !== "local") return;
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(this.state, null, 2), "utf8");
  }

  async list(table, filter = {}) {
    if (this.mode === "postgres") {
      const keys = Object.keys(filter).filter((k) => filter[k] !== undefined);
      const where = keys.length ? " WHERE " + keys.map((k, i) => `${k} = $${i + 1}`).join(" AND ") : "";
      const vals = keys.map((k) => filter[k]);
      const { rows } = await this.pool.query(`SELECT * FROM ${table}${where} ORDER BY created_at DESC`, vals).catch(async () => {
        return this.pool.query(`SELECT * FROM ${table}${where}`, vals);
      });
      return rows;
    }
    const arr = this.state[table] || [];
    return arr.filter((item) => Object.entries(filter).every(([k, v]) => v === undefined || item[k] === v));
  }

  async findOne(table, filter = {}) {
    const rows = await this.list(table, filter);
    return rows[0] || null;
  }

  async insert(table, record) {
    const row = {
      id: record.id || crypto.randomUUID(),
      created_at: record.created_at || new Date().toISOString(),
      ...record,
    };
    if (this.mode === "postgres") {
      const cols = Object.keys(row);
      const vals = cols.map((c) => (typeof row[c] === "object" && row[c] !== null ? JSON.stringify(row[c]) : row[c]));
      const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ");
      const { rows } = await this.pool.query(
        `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${placeholders}) RETURNING *`,
        vals
      );
      return rows[0];
    }
    if (!this.state[table]) this.state[table] = [];
    this.state[table].unshift(row);
    this._saveLocal();
    return row;
  }

  async update(table, id, patch) {
    const updated = { ...patch, updated_at: new Date().toISOString() };
    if (this.mode === "postgres") {
      const cols = Object.keys(updated);
      const vals = cols.map((c) => (typeof updated[c] === "object" && updated[c] !== null ? JSON.stringify(updated[c]) : updated[c]));
      const setSql = cols.map((c, i) => `${c} = $${i + 1}`).join(", ");
      vals.push(id);
      const { rows } = await this.pool.query(`UPDATE ${table} SET ${setSql} WHERE id = $${vals.length} RETURNING *`, vals);
      return rows[0] || null;
    }
    const arr = this.state[table] || [];
    const idx = arr.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    arr[idx] = { ...arr[idx], ...updated };
    this._saveLocal();
    return arr[idx];
  }

  async remove(table, id) {
    if (this.mode === "postgres") {
      await this.pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
      return true;
    }
    const arr = this.state[table] || [];
    this.state[table] = arr.filter((r) => r.id !== id);
    this._saveLocal();
    return true;
  }

  async getConfig(key) {
    if (this.mode === "postgres") {
      const { rows } = await this.pool.query("SELECT value FROM site_configs WHERE key = $1", [key]);
      return rows[0]?.value || {};
    }
    return this.state.site_configs[key] || {};
  }

  async setConfig(key, value) {
    if (this.mode === "postgres") {
      await this.pool.query(
        "INSERT INTO site_configs (key, value, updated_at) VALUES ($1, $2, NOW()) ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()",
        [key, JSON.stringify(value)]
      );
      return value;
    }
    this.state.site_configs[key] = value;
    this._saveLocal();
    return value;
  }
}

const db = new Database();
module.exports = { db, hashPassword, verifyPassword };
