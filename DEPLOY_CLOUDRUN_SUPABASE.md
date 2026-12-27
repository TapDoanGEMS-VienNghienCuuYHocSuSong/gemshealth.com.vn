# Hướng dẫn Triển khai GEMS Health Backend MIỄN PHÍ (Supabase + Google Cloud Run)

Kiến trúc này tối ưu để chạy **0 VNĐ / tháng** trong hạn mức miễn phí lâu dài (Always Free):

| Lớp hệ thống | Dịch vụ miễn phí | Hạn mức Free Tier | Vai trò |
|---|---|---|---|
| **Cơ sở dữ liệu** | **Supabase Free Tier** | 500 MB PostgreSQL, 1 GB Storage, 50.000 MAU | Lưu toàn bộ 35 bảng dữ liệu + tệp tải lên |
| **Backend API** | **Google Cloud Run** | 2 triệu request/tháng, 360.000 GB-s RAM, scale-to-zero | Chạy container `backend/` phục vụ 7 nhóm `/api/*` |
| **AI Chatbot** | **Google Gemini API** | Free Tier (`gemini-2.0-flash`) | Trả lời `/api/chat` dựa trên bảng `chatbot_docs` |

---

## Bước 1 — Khởi tạo CSDL trên Supabase (3 phút)

1. Vào [https://supabase.com](https://supabase.com) → Tạo Project mới (chọn khu vực **Singapore** `ap-southeast-1` cho tốc độ nhanh nhất tại Việt Nam).
2. Vào **SQL Editor** → tạo query mới → dán toàn bộ nội dung tệp `backend/supabase/schema.sql` → bấm **Run**.
3. Tạo tiếp query mới → dán nội dung tệp `backend/supabase/seed.sql` → bấm **Run**.
4. Vào **Project Settings → Database → Connection string → Transaction pooler (Port `6543`)** → copy chuỗi `DATABASE_URL` (dạng `postgresql://postgres.xxx:[PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`).

---

## Bước 2 — Deploy Backend lên Google Cloud Run (2 phút)

1. Cài [Google Cloud CLI (`gcloud`)](https://cloud.google.com/sdk/docs/install) và đăng nhập:
   ```powershell
   gcloud auth login
   ```
2. Mở PowerShell tại thư mục `d:\VUI\gemshealth-system\backend` và chạy:
   ```powershell
   .\deploy-cloudrun.ps1 `
     -ProjectId "ten-project-gcp-cua-ban" `
     -DatabaseUrl "postgresql://postgres.xxx:MAT_KHAU@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres"
   ```
3. Sau khoảng 60 giây, Cloud Run sẽ trả về URL HTTPS chính thức, ví dụ:
   `https://gemshealth-api-xxxxx-as.a.run.app`
4. Mở `https://gemshealth-api-xxxxx-as.a.run.app/health` → thấy `"dbMode": "postgres", "ok": true` là hoàn tất!

---

## Bước 3 — Chạy thử ngay trên máy tính (Không cần Supabase/Cloud Run)

Backend có sẵn **chế độ cục bộ (Local JSON Store)** để thử nghiệm toàn bộ tính năng ngay lập tức:

1. Mở Terminal 1 (chạy Backend tại cổng `8080`):
   ```powershell
   cd d:\VUI\gemshealth-system\backend
   npm start
   ```
2. Mở Terminal 2 (chạy Web `3000` + Admin `3001` nối thẳng vào Backend `8080`):
   ```powershell
   cd d:\VUI\gemshealth-system
   node server.js
   ```
3. **Tài khoản mẫu có sẵn ở chế độ Local:**
   - **Admin:** `admin@gemshealth.com.vn` / `Admin@123456`
   - **Thành viên:** `member@gemshealth.com.vn` / `Member@123456`
