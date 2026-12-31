# Thiết kế chi tiết

Trạng thái: **đã duyệt ngày 31/12/2026**.

Đọc cùng `docs/spec.md` (mã F, G) và `docs/database.md` (bảng, view, hàm).

## 1. Cách app chạy

```mermaid
flowchart LR
  P[Điện thoại] -->|mở trang| N[Next.js]
  P -->|bấm Lưu, Xoá| A[Server Action]
  N -->|đọc| S[(Supabase + RLS)]
  A -->|kiểm tra rồi ghi| S
```

- **Đọc:** trang tải dữ liệu trên server rồi gửi giao diện xuống.
- **Ghi:** qua Server Action. Form kiểm tra để báo lỗi nhanh, server kiểm tra lại bằng cùng một hàm, database chặn lần cuối.
- App luôn gọi Supabase bằng phiên đăng nhập của người dùng để RLS có hiệu lực. Không dùng khoá `service_role`/`secret` ở bất cứ đâu trong app.

## 2. Các trang

| Đường dẫn | Màn | Bản mẫu |
| --- | --- | --- |
| `/` | Nhập chi tiêu, cảnh báo | `Main` |
| `/month?m=2026-12` | Tổng từng ngày | `Month` |
| `/month/2026-12-29` | Chi tiết một ngày, sửa, xoá | `Month` |
| `/summary?m=2026-12` | Tổng kết | `Summary` |
| `/more` | Menu Thêm, đăng xuất | `More` |
| `/fixed-expenses` | Khoản cố định | `FixedExpenses` |
| `/categories` | Danh mục | `Categories` |
| `/budget?m=2026-12` | Thu nhập và ngân sách | `Budget` |
| `/login` | Đăng nhập, xin đặt lại mật khẩu | `Login` |
| `/auth/confirm` | Nhận link trong email, không có giao diện | |
| `/set-password` | Đặt mật khẩu mới *(G11)* | Không có bản mẫu, làm theo kiểu `Login` |

- Tháng nằm trên đường dẫn, nên nút quay lại của điện thoại về đúng tháng đang xem (F2.6). Thiếu hoặc sai `m` thì dùng tháng hiện tại.
- Chưa đăng nhập thì chuyển về `/login` (F7.3). Kiểm tra ở `proxy.ts` và kiểm tra lại ở layout của các trang bên trong.

## 3. Thư mục

```
src/
  proxy.ts              làm mới phiên đăng nhập, chặn trang bên trong
  app/
    (auth)/             login, set-password
    (app)/              các trang bên trong, có thanh điều hướng
    auth/confirm/       nhận link trong email
  features/
    expenses/           mỗi thư mục gồm: queries.ts (đọc),
    fixed-expenses/     actions.ts (ghi), validation.ts (kiểm tra)
    categories/         và component riêng
    budget/
    summary/
    auth/
  components/           dùng chung: ô tiền, nút, thanh điều hướng, biểu tượng
  lib/
    money.ts            đọc và hiện số tiền
    dates.ts            hôm nay, tháng, định dạng ngày
    supabase/           tạo client phía server
supabase/
  migrations/           SQL tạo bảng
tests/
  db/                   test RLS và ràng buộc
  e2e/                  Playwright
```

Unit test đặt cạnh file được test, ví dụ `money.test.ts`.

## 4. Quy tắc dùng chung

**Tiền, `money.ts`**

- `parseThousands("12,5")` trả về `12500`; sai định dạng hoặc ngoài giới hạn thì trả về `null` (F1.5, F1.6).
- Tính bằng cách tách chuỗi, không nhân số thực.
- `formatMoney(1250000)` trả về `1.250.000đ`.

**Ngày, `dates.ts`**

- Ngày truyền đi dưới dạng chuỗi `YYYY-MM-DD`. Không đổi qua `Date` rồi lấy lại ngày, vì sẽ lệch theo múi giờ của máy chủ.
- `today()` là hàm duy nhất lấy ngày hiện tại, tính theo `Asia/Ho_Chi_Minh`. Nhận được giờ truyền vào để test.

**Kết quả của Server Action**

```ts
type ActionResult =
  | { ok: true }
  | { ok: false; message?: string; fieldErrors?: Record<string, string> };
```

| Database báo | Người dùng thấy |
| --- | --- |
| Trùng tên danh mục | "Đã có danh mục tên này." |
| Xoá danh mục đang dùng | Lý do không xoá được (F4.3) |
| Mẫu đã ghi cho tháng đó | "Khoản này đã ghi rồi.", tải lại danh sách |
| Sửa hoặc xoá khoản không còn | "Khoản này không còn nữa.", tải lại danh sách |
| Mất mạng, lỗi khác | "Chưa lưu được…", giữ nguyên form (F1.8, G6) |

Log lỗi chỉ ghi mã lỗi và tên thao tác, không ghi số tiền, nội dung hay email.

**Trạng thái màn:** mỗi màn có dữ liệu đều có trạng thái đang tải, lỗi kèm nút Thử lại, và rỗng, theo bản mẫu.

## 5. Các luồng chính

### Lưu khoản chi (F1)

1. Form khoá tới khi trang tải xong phần xử lý, để ngày đang hiện luôn là ngày sẽ lưu. Lần bấm Lưu đầu tiên tạo một `id`.
2. Bấm Lưu: nút khoá lại tới khi có kết quả.
3. Server kiểm tra rồi upsert theo `id`.
4. Thành công: xoá nội dung và số tiền, giữ ngày, buổi, danh mục, tạo `id` mới, con trỏ về ô nội dung, danh sách trong ngày cập nhật.
5. Thất bại hoặc mất mạng: giữ nguyên form và `id`. Bấm lại không tạo khoản trùng.

### Khoản cố định (F3)

- Màn Khoản cố định gọi `pending_fixed_expenses` với tháng hiện tại.
- Xác nhận: tạo khoản chi bằng cách lưu ở trên, kèm `fixed_expense_id` và `fixed_month` là tháng của gợi ý. Người dùng đổi ngày chi thì `fixed_month` vẫn giữ (G7).
- Bỏ qua: thêm dòng vào `fixed_expense_skips`.

### Cảnh báo (F3.7)

Màn Nhập gọi cùng hàm `pending_fixed_expenses`, giữ lại mẫu có `remind_after_day` nhỏ hơn ngày hôm nay. Vì dùng chung một nguồn với danh sách gợi ý nên ghi hoặc bỏ qua xong thì cảnh báo tự mất. Tải cảnh báo lỗi thì vẫn cho nhập chi tiêu bình thường.

### Ngân sách và thu nhập (F5)

- Bấm Lưu gửi cả form vào `save_month_plan`, được hết hoặc không gì cả.
- Nút chép tháng trước chỉ điền ô trống trên form, chưa ghi.

### Tổng kết (F6)

- Lấy tổng theo danh mục từ `monthly_category_totals`, ghép với ngân sách và thu nhập của tháng.
- Phần trăm hiện một chữ số lẻ. Do làm tròn, cộng lại có thể lệch 100% một chút; số tiền luôn khớp.

### Tài khoản (F7)

1. Chủ app mời trong trang Supabase, người được mời nhận email.
2. Link trong email mở `/auth/confirm`, xác nhận xong thì sang `/set-password`.
3. Đặt mật khẩu xong thì vào app. Quên mật khẩu cũng đi qua bước 2 và 3.

Màn xin đặt lại mật khẩu luôn báo cùng một câu dù email có tài khoản hay không, để người ngoài không dò được ai đang dùng app.

## 6. Test

| Loại | Công cụ | Kiểm tra |
| --- | --- | --- |
| Unit | Vitest | Đọc số tiền, ngày tháng, điều kiện cảnh báo, tính số dư và mức vượt |
| Database | Vitest, chạy trên Supabase thử nghiệm | A không đụng được dữ liệu của B, ràng buộc, tổng tiền, xoá |
| Luồng | Playwright, bề ngang 360px | Nhập, sửa, xoá, đăng nhập, bấm Lưu hai lần, mất mạng |

Tên test bắt đầu bằng mã tiêu chí, ví dụ `F1.5 gõ 12,5 thì lưu 12.500đ`. F1.9 đo bằng tay. Chỉ dùng dữ liệu mẫu.

## 7. Thứ tự làm

Mỗi bước chạy được từ giao diện xuống database, có test, và có kế hoạch chờ duyệt trước khi code.

| Bước | Nội dung | Tiêu chí |
| --- | --- | --- |
| 0 | Dựng nền: dự án, lint, test, CI | |
| 1 | Đăng nhập, đặt mật khẩu, 8 danh mục ban đầu | F7.1–F7.3, F4.1 |
| 2 | Nhập chi tiêu | F1 |
| 3 | Màn tháng, sửa, xoá | F2 |
| 4 | Danh mục | F4.2, F4.3 |
| 5 | Ngân sách và thu nhập | F5 |
| 6 | Tổng kết | F6 |
| 7 | Khoản cố định và cảnh báo | F3 |
| 8 | Đưa lên mạng, cài được ra màn hình chính (PWA), sao lưu và khôi phục thử | |

Hai dự án Supabase `daily-log` (thật) và `daily-log-test` đều ở Singapore, nên `vercel.json` đặt máy chủ app ở Singapore (`sin1`). Trên Vercel, bản chính thức dùng dự án thật; bản xem trước (Preview) dùng dự án thử.

Cài ra màn hình chính chỉ cần `src/app/manifest.ts` và biểu tượng, không dùng service worker vì app không chạy khi mất mạng.

Khi thêm bảng có dữ liệu người dùng: thêm dòng mẫu vào `tests/db/delete-account.sql` rồi chạy lại trên dự án thử để kiểm tra G8 (lần gần nhất đạt ngày 01/01/2027).

F7.4 và F7.5 (riêng tư giữa các tài khoản) được test ở mọi bước có thêm bảng, không để dồn về cuối. Riêng F4.3 cần kiểm tra lại ở bước 5 và 7, khi có thêm bảng dùng danh mục.

## 8. Thư viện

Ngoài stack trong `CLAUDE.md`, cần `@supabase/supabase-js` và `@supabase/ssr` (thư viện chính thức để kết nối và giữ đăng nhập), cùng Supabase CLI để chạy migration. Không dùng thư viện cho form, ngày tháng, biểu tượng hay quản lý trạng thái.

## 9. Sao lưu

Gói miễn phí của Supabase không sao lưu tự động. Vì vậy app có phần tự sao lưu *(G14)*.

- Một script chạy trên máy tính của chủ app, xuất toàn bộ database thật bằng `pg_dump`, mỗi tuần một lần qua Task Scheduler của Windows.
- File lưu ngoài thư mục dự án, giữ 8 bản gần nhất. Xuất lỗi thì không xoá bản cũ.
- Không sao lưu qua GitHub, để dữ liệu chi tiêu thật không rời khỏi máy chủ app và Supabase.
- File chứa dữ liệu của mọi người dùng nên không gửi hay chia sẻ cho ai.
- Trước khi dùng thật phải khôi phục thử một bản lên dự án thử bằng dữ liệu mẫu. Chưa khôi phục được thì chưa coi là có sao lưu.

## 10. Các điểm đã duyệt

| Mã | Câu hỏi | Quyết định |
| --- | --- | --- |
| G11 | Bản mẫu UI thiếu màn đặt mật khẩu mới, không có thì người được mời không vào được app | Thêm một màn theo kiểu màn đăng nhập: một ô mật khẩu mới (ít nhất 8 ký tự) và nút Lưu |
| G12 | Chạy thử và test trên database nào? | Tạo hai dự án Supabase trên mạng: một để thử, một chứa dữ liệu thật. Test chỉ chạy trên dự án thử. Không chạy Supabase trên máy vì cần Docker, mà máy đang dùng Windows 10 bản 17763, cũ hơn mức Docker Desktop hỗ trợ |
| G13 | Đưa app lên đâu? | Vercel gói miễn phí cho app (database đã chốt là Supabase) |
| G14 | Sao lưu bằng cách nào? | Script chạy hằng tuần trên máy tính của chủ app (mục 9). Tuần nào máy tắt đúng giờ thì chạy bù khi mở máy |

G9 và G10 nằm ở `docs/database.md`.

Cần kiểm tra ở bước 1: dịch vụ gửi email có sẵn của Supabase bị giới hạn, có thể phải nối dịch vụ email riêng mới mời được người khác.
