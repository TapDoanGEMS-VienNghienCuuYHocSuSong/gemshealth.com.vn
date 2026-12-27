-- ============================================================================
-- GEMS HEALTH PLATFORM — INITIAL SEED DATA FOR SUPABASE
-- Chạy sau schema.sql trong Supabase SQL Editor
-- Mật khẩu mặc định của Admin: Admin@123456 (SHA-256 salted trong backend)
-- ============================================================================

INSERT INTO topics (slug, name, description, sort_order) VALUES
  ('nuoc-sach-suc-khoe', 'Nước sạch & Sức khỏe', 'Kiến thức khoa học về nguồn nước và phòng bệnh chủ động', 1),
  ('dinh-duong-lam-sang', 'Dinh dưỡng & Chuyển hóa', 'Chế độ ăn khoa học và lối sống lành mạnh', 2),
  ('phat-trien-ban-than', 'Học tập & Phát triển', 'Lộ trình học tập, đọc sách và xây dựng thói quen tốt', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (slug, name, sort_order) VALUES
  ('may-loc-nuoc', 'Thiết bị lọc nước & Xử lý nước', 1),
  ('thuc-pham-bao-ve-suc-khoe', 'Chăm sóc sức khỏe chủ động', 2),
  ('sach-hoc-lieu', 'Sách & Học liệu GEMS', 3)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_brands (slug, name, description) VALUES
  ('gems-health', 'GEMS Health', 'Hệ sinh thái giải pháp sức khỏe và nguồn nước GEMS'),
  ('limes-research', 'LIMES Research', 'Viện nghiên cứu ứng dụng khoa học đời sống & sức khỏe')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO faqs (scope, question, answer, sort_order) VALUES
  ('SITE', 'GEMS Health cung cấp những dịch vụ gì?', 'GEMS Health kết hợp thư viện Ebook/E-learning, cộng đồng đọc sách, tư vấn chuyên gia và sàn thương mại giải pháp sức khỏe.', 1),
  ('SITE', 'Làm sao để đăng ký trở thành đối tác / cộng tác viên?', 'Bạn có thể đăng ký trực tiếp tại mục Hợp tác hoặc trong trang Tài khoản để nhận mã giới thiệu riêng.', 2),
  ('SCHOLARSHIP', 'Chương trình học bổng nghiên cứu dành cho ai?', 'Dành cho sinh viên, nghiên cứu viên và cộng tác viên quan tâm đến khoa học sức khỏe cộng đồng và nguồn nước.', 1)
ON CONFLICT DO NOTHING;

INSERT INTO site_configs (key, value) VALUES
  ('site_contact', '{"hotline":"1900 0000","email":"contact@gemshealth.com.vn","address":"TP. Hồ Chí Minh, Việt Nam"}'::jsonb),
  ('research_contact', '{"email":"research@gemshealth.com.vn","office":"Viện Nghiên cứu LIMES × GEMS"}'::jsonb),
  ('affiliate_config', '{"default_rate":10,"min_payout":200000,"enabled":true}'::jsonb),
  ('ebook_config', '{"author_share_percent":70,"platform_fee_percent":30}'::jsonb)
ON CONFLICT (key) DO NOTHING;

INSERT INTO chatbot_docs (title, category, content, tags) VALUES
  ('Giới thiệu GEMS Health', 'GENERAL', 'GEMS Health là nền tảng chăm sóc sức khỏe chủ động tích hợp thư viện Ebook, E-Learning, tư vấn chuyên gia và thương mại điện tử.', '["gems","gioi-thieu"]'::jsonb),
  ('Chính sách hoàn trả & Vận chuyển', 'COMMERCE', 'Đơn hàng được xác nhận trong 24 giờ và hỗ trợ đổi trả trong 7 ngày nếu sản phẩm có lỗi từ nhà sản xuất.', '["van-chuyen","doi-tra"]'::jsonb)
ON CONFLICT DO NOTHING;
