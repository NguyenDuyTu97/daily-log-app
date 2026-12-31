# Thiết kế CSDL

Trạng thái: **đã duyệt ngày 31/12/2026**.

CSDL là Postgres trên Supabase. Tên bảng và cột dùng tiếng Anh. File này mô tả thiết kế; câu lệnh SQL nằm trong migration, viết khi code.

## 1. Sơ đồ

```mermaid
erDiagram
  users ||--o{ categories : "có"
  categories ||--o{ expenses : "phân loại"
  categories ||--o{ budgets : "đặt mức chi"
  categories ||--o{ fixed_expenses : "phân loại"
  fixed_expenses |o--o{ expenses : "tạo ra khi xác nhận"
  fixed_expenses ||--o{ fixed_expense_skips : "bỏ qua"
  users ||--o{ incomes : "có"
```

`users` là bảng `auth.users` có sẵn của Supabase. Mọi bảng khác đều có cột `user_id`; sơ đồ lược bớt cho dễ đọc.

## 2. Quy ước chung

- **Tiền:** `integer`, đơn vị đồng, từ 1 đến 1.000.000.000. Để trống nghĩa là không có dòng, không lưu số 0.
- **Ngày chi:** `date`, không kèm giờ, nên khoản ngày 31/1 luôn thuộc tháng 1 (F2.2). App tính "hôm nay" theo `Asia/Ho_Chi_Minh` rồi gửi ngày xuống.
- **Tháng:** `date`, bắt buộc là ngày 1 của tháng.
- **`user_id`:** mặc định là `auth.uid()`, trỏ tới `auth.users`.
- **Chữ:** không được rỗng sau khi bỏ khoảng trắng hai đầu.

## 3. Các bảng

### `categories`: danh mục (F4)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | Khoá chính |
| `user_id` | uuid | |
| `name` | text | Tối đa 50 ký tự |
| `icon` | text | Mã biểu tượng. Danh mục có sẵn giữ biểu tượng riêng kể cả khi đổi tên; danh mục tự thêm là `default` |
| `sort_order` | integer | 8 danh mục có sẵn là 1–8, tự thêm là 100 |
| `created_at` | timestamptz | Xếp thứ tự các danh mục tự thêm |

- Không trùng tên trong cùng một người: unique trên `user_id` và `lower(normalize(btrim(name), NFC))`. Cần `normalize` vì chữ tiếng Việt có dấu có hai cách mã hoá, nhìn giống nhau nhưng so sánh lại khác.
- Unique `(user_id, id)` để các bảng khác trỏ tới (xem mục 5).

### `expenses`: khoản chi (F1, F2)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | Khoá chính, **do app tạo** khi bấm Lưu lần đầu |
| `user_id` | uuid | |
| `spent_on` | date | Ngày chi |
| `day_part` | text, có thể trống | `morning`, `noon`, `evening` |
| `description` | text | Tối đa 200 ký tự |
| `amount` | integer | |
| `category_id` | uuid | |
| `fixed_expense_id` | uuid, có thể trống | Mẫu đã tạo ra khoản này |
| `fixed_month` | date, có thể trống | Khoản này trả cho tháng nào của mẫu; bắt buộc khi có `fixed_expense_id`. Đổi ngày chi không làm đổi cột này *(G7)* |
| `created_at` | timestamptz | Xếp thứ tự trong ngày |

- **Chống ghi trùng (F1.7, F1.8):** app giữ nguyên `id` khi bấm lại hoặc thử lại, và ghi bằng upsert theo `id`. Lần đầu đã lưu mà mất phản hồi thì lần sau ghi đè chính khoản đó. Lưu thành công mới tạo `id` mới.
- **Mỗi mẫu một lần mỗi tháng (F3.4):** unique `(fixed_expense_id, fixed_month)`.
- Index `(user_id, spent_on)` cho màn tháng và `(user_id, category_id)` cho kiểm tra khi xoá danh mục.

### `fixed_expenses`: mẫu khoản cố định (F3)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `id` | uuid | Khoá chính |
| `user_id` | uuid | |
| `description` | text | Tối đa 200 ký tự |
| `category_id` | uuid | |
| `default_amount` | integer | |
| `remind_after_day` | smallint, có thể trống | Quá ngày này mà chưa ghi thì cảnh báo (F3.7). Từ 1 đến 27 *(G10)* |
| `created_at` | timestamptz | |

Khi xác nhận, nội dung, danh mục và số tiền được chép sang `expenses`, nên sửa mẫu không làm đổi khoản đã ghi. Xoá mẫu thì `fixed_expense_id` của khoản đã ghi thành trống, khoản vẫn còn (F3.6).

### `fixed_expense_skips`: mẫu bỏ qua trong tháng (F3.5)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `fixed_expense_id` | uuid | Khoá chính cùng `month`. Xoá mẫu thì xoá theo |
| `month` | date | |
| `user_id` | uuid | |

### `budgets`: ngân sách (F5.1, F5.2)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `category_id` | uuid | Khoá chính cùng `month` |
| `month` | date | |
| `user_id` | uuid | |
| `amount` | integer | |

Không có dòng nghĩa là "Chưa đặt" (F6.3).

### `incomes`: thu nhập (F5.3)

| Cột | Kiểu | Ghi chú |
| --- | --- | --- |
| `user_id` | uuid | Khoá chính cùng `month` |
| `month` | date | |
| `amount` | integer | |

Không có dòng nghĩa là "Chưa nhập thu nhập" (F6.4).

## 4. View và hàm

Tổng tiền được tính ở database. Nếu app tải từng khoản về rồi cộng thì tổng có thể sai mà không báo lỗi, vì API của Supabase mặc định chỉ trả tối đa 1.000 dòng mỗi lần.

| Tên | Loại | Việc |
| --- | --- | --- |
| `daily_totals` | view | Tổng chi theo ngày (F2.1) |
| `monthly_category_totals` | view | Tổng chi theo tháng và danh mục (F6.1) |
| `pending_fixed_expenses(month)` | hàm | Mẫu chưa ghi và chưa bỏ qua trong tháng, kèm số tiền gợi ý: lần ghi gần nhất, chưa có thì lấy mặc định (F3.2). Trả cả `remind_after_day` để app xét cảnh báo (F3.7) |
| `save_month_plan(month, income, budgets)` | hàm | Lưu thu nhập và mọi ngân sách của tháng trong một giao dịch: được hết hoặc không gì cả. Ô trống thì xoá dòng tương ứng (F5) |
| `create_default_categories()` | trigger | Có tài khoản mới thì tạo 8 danh mục ban đầu (F4.1) |

- Hai view đặt `security_invoker = true`, hai hàm dùng `security invoker`, để RLS vẫn có hiệu lực. View mặc định bỏ qua RLS và sẽ lộ dữ liệu giữa các tài khoản.
- Riêng trigger phải là `security definer`, đặt `search_path = ''` và không cho gọi qua API.
- Nút chép từ tháng trước (F5.2) chỉ điền vào form như bản mẫu; bấm Lưu mới ghi.

## 5. Quyền riêng tư (F7)

- Bật RLS trên cả 6 bảng. Đọc, thêm, sửa, xoá đều đòi `user_id = auth.uid()`; thêm và sửa kiểm tra cả dữ liệu mới. Người chưa đăng nhập không có quyền nào (F7.4).
- RLS không chặn được việc A ghi khoản chi trỏ tới danh mục của B, vì khoá ngoại không đi qua RLS. Vì vậy khoá ngoại gồm hai cột: `(user_id, category_id)` trỏ tới `categories (user_id, id)`. Liên kết tới `fixed_expenses` làm tương tự (F7.5).
- Tắt đăng ký tự do trong cấu hình Supabase, chỉ mời qua email (F7.2).

## 6. Khi xoá

| Xoá | Kết quả |
| --- | --- |
| Khoản chi | Mất hẳn. Nếu ghi từ mẫu thì mẫu hiện lại trong gợi ý (F3.4) |
| Mẫu cố định | Khoản đã ghi giữ nguyên, dòng bỏ qua xoá theo |
| Danh mục đang dùng | Database chặn, app nêu lý do (F4.3) |
| Tài khoản | Xoá toàn bộ dữ liệu của người đó *(G8)* |

## 7. Các điểm đã duyệt

| Mã | Câu hỏi | Quyết định |
| --- | --- | --- |
| G9 | Giới hạn độ dài chữ | Tên danh mục 50 ký tự, nội dung 200 ký tự |
| G10 | Ngày cảnh báo được đặt trong khoảng nào? | Từ 1 đến 27. Đặt 28 trở lên thì có tháng (tháng 2) không bao giờ tới lúc cảnh báo |
