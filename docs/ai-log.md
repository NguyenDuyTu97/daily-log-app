# Nhật ký lỗi của AI

Ghi lại chỗ AI làm sai, rồi bổ sung quy tắc tương ứng vào `CLAUDE.md`.

| Ngày | AI làm sai gì | Quy tắc đã thêm |
| --- | --- | --- |
| 29/12/2026 | Tự đặt 6 danh mục ban đầu và ghi vào mục "Đã chốt", trong khi file Excel của người dùng có 8 mục khác | Không ghi vào "Đã chốt" điều người dùng chưa nói; dữ liệu lấy từ file của người dùng thì hỏi, không tự đoán |
| 31/12/2026 | Chạy test database và test trình duyệt cùng lúc, mỗi test lại đăng nhập riêng nên bị Supabase chặn | Test dùng lại phiên đăng nhập, không chạy hai bộ test này cùng lúc |
