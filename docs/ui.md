# Thiết kế UI

Trạng thái: **đã duyệt ngày 31/12/2026**. Sau đó thêm cảnh báo khoản cố định (F3.7) ở `Main.dc.html` và ô ngày cảnh báo ở `FixedExpenses.dc.html`.

- Bản mẫu bấm thử: https://claude.ai/artifact/Sw1XHiLS1duhpWNPf4FHVL (chỉ chủ tài khoản xem được)
- Mã nguồn bản mẫu: `docs/ui/`. Mỗi màn là một file `.dc.html`, bố cục canvas ở `canvas.json`. File này chỉ chạy trong canvas của link trên, mở thẳng bằng trình duyệt sẽ không chạy.
- Dữ liệu trong bản mẫu là số giả. Mỗi màn giữ dữ liệu riêng.

## Các màn

| File | Màn | Spec |
| --- | --- | --- |
| `Main.dc.html` | Nhập chi tiêu, cảnh báo khoản cố định chưa ghi | F1, F3.7 |
| `Month.dc.html` | Tháng: tổng từng ngày, chạm để xem chi tiết | F2 |
| `Summary.dc.html` | Tổng kết | F6 |
| `More.dc.html` | Menu Thêm | |
| `FixedExpenses.dc.html` | Khoản cố định | F3 |
| `Categories.dc.html` | Danh mục | F4 |
| `Budget.dc.html` | Thu nhập và ngân sách | F5 |
| `Login.dc.html` | Đăng nhập | F7 |

## Giao diện

Phông Be Vietnam Pro; nền `#f3f5f2`, chữ `#17201b`, màu chính `#0f6b52`, lỗi `#c5161d`.

## Việc còn lại

- Bản mẫu trên claude.ai chưa có tên file mới và phần F3.7; `docs/ui/` là bản mới nhất.
- Kiểm tra trước khi dùng thật: xoá tài khoản thì mọi dữ liệu của người đó mất theo (G8). Cần chạy SQL trên dự án thử, chưa được duyệt.
- Sửa mẫu email mời và đặt lại mật khẩu trên Supabase để trỏ tới `/auth/confirm`, rồi thử bằng email thật.
- Khi dựng nền: kiểm tra giới hạn gửi email mặc định của Supabase (thư mời, đặt lại mật khẩu).
