/**
 * Script tự động khởi tạo CSDL Supabase (chạy schema.sql + seed.sql + tạo tài khoản Admin)
 * Cách chạy:
 *   $env:DATABASE_URL="postgresql://..."
 *   node backend/scripts/init-supabase.js
 */
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");
const { hashPassword } = require("../src/db");

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("Lỗi: Vui lòng truyền biến môi trường DATABASE_URL của Supabase trước khi chạy.");
    process.exit(1);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@gemshealth.com.vn").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

  const pool = new Pool({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
  try {
    console.log("1/3 Đang nạp schema.sql vào Supabase PostgreSQL...");
    const schemaSql = fs.readFileSync(path.join(__dirname, "..", "supabase", "schema.sql"), "utf8");
    await pool.query(schemaSql);

    console.log("2/3 Đang nạp dữ liệu mẫu seed.sql...");
    const seedSql = fs.readFileSync(path.join(__dirname, "..", "supabase", "seed.sql"), "utf8");
    await pool.query(seedSql);

    console.log(`3/3 Đang khởi tạo tài khoản SUPER_ADMIN (${adminEmail})...`);
    const pwHash = hashPassword(adminPassword);
    const { rows } = await pool.query(
      `INSERT INTO users (email, full_name, password_hash, role, status, referral_code)
       VALUES ($1, 'Quản trị viên GEMS Health', $2, 'SUPER_ADMIN', 'ACTIVE', 'GEMSADMIN')
       ON CONFLICT (email) DO UPDATE SET role = 'SUPER_ADMIN'
       RETURNING id, email, role`,
      [adminEmail, pwHash]
    );
    await pool.query(
      `INSERT INTO wallets (user_id, balance, currency)
       VALUES ($1, 0, 'VND') ON CONFLICT (user_id) DO NOTHING`,
      [rows[0].id]
    );
    console.log("HOÀN TẤT! CSDL Supabase đã sẵn sàng hoạt động:", rows[0]);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Lỗi khởi tạo Supabase:", err.message);
  process.exit(1);
});
