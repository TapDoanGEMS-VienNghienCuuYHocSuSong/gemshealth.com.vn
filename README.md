# GEMS Health System — Gói Đóng Gói Frontend Cục Bộ

Gói này chứa toàn bộ mã nguồn **Frontend đã biên dịch (Next.js production build)** của cả 2 ứng dụng:

| Thành phần | Nguồn | Thư mục | Cổng cục bộ | Số trang HTML | Tổng tệp |
|---|---|---|---|---:|---:|
| **GEMS Health Web** | `https://gemshealth.com.vn/` | `web/` | `http://localhost:3000` | 103 | 358 |
| **GEMS Health Admin** | `https://admin.gemshealth.com.vn/` | `admin/` | `http://localhost:3001` | 45 | 116 |

## Cấu trúc thư mục

```text
gemshealth-system/
├── web/                  # Toàn bộ Frontend của gemshealth.com.vn
│   ├── index.html
│   ├── _next/static/     # JS chunks, CSS, fonts
│   ├── images/           # Hình ảnh gốc
│   └── clone_report.json # Danh sách đầy đủ các trang đã tải
├── admin/                # Toàn bộ Frontend của admin.gemshealth.com.vn
│   ├── index.html
│   ├── login/index.html
│   ├── _next/static/     # JS chunks, CSS, fonts
│   └── clone_report.json # Danh sách đầy đủ 45 trang quản trị đã tải
├── server.js             # Máy chủ Node.js chạy đồng thời Web (3000) & Admin (3001)
├── package.json          # Lệnh npm start / npm run start:proxy
├── start.bat             # Bấm đúp để mở ngay cả 2 trang trên Windows
└── README.md             # Tài liệu hướng dẫn này
```

## Cách khởi chạy

### Cách 1: Bấm đúp chuột (Nhanh nhất trên Windows)
Bấm đúp vào tệp **`start.bat`** trong thư mục `gemshealth-system`. Trình duyệt sẽ tự mở cả 2 trang:
- Web chính: `http://localhost:3000`
- Trang quản trị Admin: `http://localhost:3001`

### Cách 2: Chạy bằng dòng lệnh (PowerShell / Terminal)
```powershell
cd d:\VUI\gemshealth-system
node server.js
```

Nếu muốn bật chế độ **chuyển tiếp API (`/api/*`) về máy chủ thật** trong khi chạy giao diện cục bộ:
```powershell
node server.js --proxy
```

## Lưu ý kỹ thuật
- Gói này là **bản sao hoàn chỉnh tầng Frontend (HTML, CSS, JS bundle, ảnh, font)** được tải từ URL công khai.
- Các thành phần phía máy chủ (mã nguồn gốc `.tsx`/TypeScript trước khi build, API Backend, xác thực người dùng, cơ sở dữ liệu và file `.env`) nằm riêng trên máy chủ Railway/GitHub nên không có trong gói tải từ URL công khai.
