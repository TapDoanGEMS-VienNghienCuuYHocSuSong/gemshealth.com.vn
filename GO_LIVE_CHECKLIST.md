# Checklist Đưa Hệ Thống GEMS Health Vào Hoạt Động (Go-Live)

Gói `gemshealth-system` đã được đóng gói hoàn chỉnh gồm **Web + Admin + Backend API (7 phân hệ) + CSDL Supabase (35 bảng) + Docker / Cloud Run**.

## 1. Cấu trúc gói Production

```text
gemshealth-system/
├── web/                          # 103 trang Frontend gemshealth.com.vn
├── admin/                        # 45 trang Frontend admin.gemshealth.com.vn
├── backend/
│   ├── src/                      # 7 module API (/api/members, content, ecommerce, payments, affiliate, search/chat, admin)
│   ├── supabase/                 # schema.sql (35 bảng) & seed.sql (dữ liệu nền)
│   ├── scripts/init-supabase.js  # Script tự nạp SQL + tạo tài khoản SUPER_ADMIN
│   ├── Dockerfile                # Dockerfile riêng cho Backend API
│   └── deploy-cloudrun.ps1       # Deploy riêng Backend API
├── cloud-entry.js                # Máy chủ hợp nhất (Web + Admin + API) cho 1 dịch vụ Cloud Run
├── Dockerfile                    # Dockerfile hợp nhất toàn hệ thống (khuyên dùng)
├── docker-compose.yml            # Chạy bằng Docker trên VPS / máy chủ nội bộ
├── deploy-all-cloudrun.ps1       # 1 lệnh nạp Supabase + deploy trọn bộ lên Cloud Run
├── server.js & start.bat         # Chạy thử cục bộ trên Windows (Web :3000, Admin :3001, API :8080)
└── DEPLOY_CLOUDRUN_SUPABASE.md   # Hướng dẫn chi tiết Supabase + Cloud Run Free Tier
```

---

## 2. Lộ trình Go-Live trong 4 bước (0 VNĐ / tháng)

- [ ] **Bước 1 — Tạo Supabase Free Tier:**
  1. Tạo project mới tại [supabase.com](https://supabase.com) (Region: **Singapore**).
  2. Lấy `DATABASE_URL` tại *Project Settings → Database → Transaction Pooler (Port 6543)*.
- [ ] **Bước 2 — Triển khai trọn bộ lên Google Cloud Run bằng 1 lệnh:**
  ```powershell
  cd d:\VUI\gemshealth-system
  gcloud auth login
  .\deploy-all-cloudrun.ps1 `
    -ProjectId "TEN_PROJECT_GCP" `
    -DatabaseUrl "CHUOI_DATABASE_URL_SUPABASE" `
    -AdminEmail "admin@gemshealth.com.vn" `
    -AdminPassword "MatKhauManh@2026" `
    -InitSupabase
  ```
- [ ] **Bước 3 — Gắn tên miền (HTTPS miễn phí tự động trên Cloud Run):**
  1. Vào Google Cloud Console → **Cloud Run → Domain Mappings**.
  2. Map đồng thời 2 tên miền vào cùng service `gemshealth-platform`:
     - `gemshealth.com.vn` → `cloud-entry.js` tự động phục vụ giao diện **Web** + `/api/*`.
     - `admin.gemshealth.com.vn` → `cloud-entry.js` tự động nhận diện tiền tố `admin.` và phục vụ giao diện **Admin** + `/api/*`.
  3. Cập nhật bản ghi DNS (`A`/`AAAA`/`CNAME`) theo hướng dẫn Cloud Run hiển thị.
- [ ] **Bước 4 — Cấu hình vận hành thực tế:**
  1. Đăng nhập Admin (`https://admin.gemshealth.com.vn/login`) bằng tài khoản đã tạo và **đổi mật khẩu ngay** nếu dùng mật khẩu mặc định.
  2. Cập nhật tài khoản ngân hàng nhận chuyển khoản (`/commerce/bank-accounts`), sản phẩm, Ebook, bài viết và tài liệu Chatbot (`/chatbot/documents`).
  3. (Tùy chọn) Thêm `GEMINI_API_KEY` (miễn phí tại Google AI Studio) để kích hoạt AI Chatbot thông minh trên `/api/chat`.
