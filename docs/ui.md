# Thiết kế UI

Trạng thái: **đang chỉnh, chưa duyệt** (cập nhật 29/12/2026).

- Bản mẫu bấm thử: https://claude.ai/artifact/Sw1XHiLS1duhpWNPf4FHVL (chỉ chủ tài khoản xem được)
- Mã nguồn bản mẫu: `docs/ui/`. Mỗi màn là một file `.dc.html`, bố cục canvas ở `canvas.json`. File này chỉ chạy trong canvas của link trên, mở thẳng bằng trình duyệt sẽ không chạy.
- Dữ liệu trong bản mẫu là số giả. Mỗi màn giữ dữ liệu riêng.

## Các màn

| File | Màn | Spec |
| --- | --- | --- |
| `Main.dc.html` | Nhập chi tiêu | F1 |
| `Thang.dc.html` | Tháng: tổng từng ngày, chạm để xem chi tiết | F2 |
| `TongKet.dc.html` | Tổng kết, sửa thu nhập tại chỗ | F6 |
| `Them.dc.html` | Menu Thêm | |
| `CoDinh.dc.html` | Khoản cố định | F3 |
| `DanhMuc.dc.html` | Danh mục | F4 |
| `NganSach.dc.html` | Thu nhập và ngân sách | F5 |
| `DangNhap.dc.html` | Đăng nhập | F7 |

## Giao diện

Phông Be Vietnam Pro; nền `#f3f5f2`, chữ `#17201b`, màu chính `#0f6b52`, lỗi `#c5161d`.

## Việc còn lại

1. Người dùng duyệt UI. Duyệt xong mới sang thiết kế CSDL (`docs/database.md`).
2. Chưa trả lời: có bỏ ô thu nhập ở màn "Thu nhập và ngân sách" không, vì màn Tổng kết đã sửa được.
3. Chưa trả lời: danh mục tự thêm dùng chung một icon mặc định, hay cho chọn icon (ảnh hưởng CSDL).
4. Cần xác nhận trước khi thiết kế CSDL: thu nhập là một số tổng mỗi tháng (spec F5.3 đang viết vậy).
5. Khi dựng nền: kiểm tra giới hạn gửi email mặc định của Supabase (thư mời, đặt lại mật khẩu).
