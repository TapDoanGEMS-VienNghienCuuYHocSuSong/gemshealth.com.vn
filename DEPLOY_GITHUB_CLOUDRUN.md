# Hướng dẫn Triển khai Miễn phí qua GitHub → Google Cloud Run + Supabase

Tài liệu này cấu hình sẵn theo đúng 3 tài khoản của bạn:
- **GitHub Repo:** `https://github.com/TapDoanGEMS-VienNghienCuuYHocSuSong/gemshealth.com.vn`
- **Google Cloud Project:** `VienYHocSuSong` (Project ID: `vienyhocsusong`)
- **Supabase Project:** `gemshealth.com.vn` (`https://drysvrhrkxjyswbwamab.supabase.co`)

---

## Bước 1 — Nạp CSDL lên Supabase (1 lần duy nhất, mất 30 giây)

1. Vào Supabase Dashboard (`drysvrhrkxjyswbwamab`) → chọn biểu tượng **SQL Editor** (menu trái).
2. Bấm **+ New query** → mở tệp `backend/supabase/ALL_IN_ONE_SETUP.sql` trên máy, copy toàn bộ dán vào → bấm **Run**.
3. Sau khi chạy báo `Success`, bấm nút màu xanh **Connect** ở thanh trên cùng của Supabase → chọn tab **ORMs / Connection String** → chọn **Transaction pooler (Port `6543`)** → copy chuỗi `DATABASE_URL` và thay `[YOUR-PASSWORD]` bằng mật khẩu DB lúc bạn tạo project.

---

## Bước 2 — Đẩy mã nguồn lên GitHub (nếu chưa push)

Mở PowerShell tại `d:\VUI\gemshealth-system` và chạy:
```powershell
git push -u origin main
```
*(Nếu Git bật cửa sổ đăng nhập trình duyệt GitHub, bấm Authorize là xong toàn bộ ~495 tệp trong 5 giây — không bị giới hạn 100 tệp như kéo thả web).*

---

## Bước 3 — Nối GitHub trực tiếp vào Google Cloud Run (Tự động Deploy miễn phí)

1. Mở [Google Cloud Run Console (`vienyhocsusong`)](https://console.cloud.google.com/run?project=vienyhocsusong) → bấm **Deploy container → Service** (hoặc **Create Service**).
2. Chọn mục **"Continuously deploy from a repository (source or function)"** → bấm **Set up with Cloud Build**:
   - **Repository provider:** `GitHub`
   - **Repository:** `TapDoanGEMS-VienNghienCuuYHocSuSong/gemshealth.com.vn`
   - **Branch:** `^main$`
   - **Build Type:** chọn **Dockerfile** (để mặc định `/Dockerfile`).
3. Cấu hình Free Tier (0 VNĐ/tháng):
   - **Service name:** `gemshealth-platform`
   - **Region:** `asia-southeast1 (Singapore)` hoặc `asia-northeast3 (Seoul)` (nên chọn `asia-northeast3` để trùng khu vực Seoul với Supabase → tốc độ truy vấn cực nhanh!)
   - **Authentication:** chọn **Allow public access (Allow unauthenticated invocations)**
   - **Billing / Scaling:** **Request-based**, **Minimum instances = `0`**, **Maximum instances = `2`**
   - **Memory:** `512 MiB`, **CPU:** `1`
4. Mở mục **Containers, Networking, Security → Variables & Secrets** và thêm 4 biến môi trường:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(chuỗi Transaction Pooler Port 6543 vừa copy ở Bước 1)*
   - `JWT_SECRET` = *(nhập chuỗi ngẫu nhiên dài 32+ ký tự bất kỳ)*
   - `JWT_REFRESH_SECRET` = *(nhập 1 chuỗi ngẫu nhiên khác dài 32+ ký tự)*
   - *(Tùy chọn)* `GEMINI_API_KEY` = *(API key miễn phí từ Google AI Studio cho AI Chatbot)*
5. Bấm **Create** → Chờ 1–2 phút Cloud Build tự build Docker từ GitHub và xuất ra link `https://gemshealth-platform-xxxx.a.run.app`!

---

## Bước 4 — Gắn tên miền chính thức (`gemshealth.com.vn` & `admin.gemshealth.com.vn`)

Trong Cloud Run → chọn **Domain Mappings → Add Mapping** cho cùng service `gemshealth-platform`:
1. Map `gemshealth.com.vn` → tự động phục vụ giao diện **Web** (`web/`) + `/api/*`.
2. Map `admin.gemshealth.com.vn` → tự động phục vụ giao diện **Admin** (`admin/`) + `/api/*`.

Đăng nhập Admin lần đầu: `admin@gemshealth.com.vn` / `Admin@123456` (nhớ đổi mật khẩu ngay sau khi đăng nhập!).
