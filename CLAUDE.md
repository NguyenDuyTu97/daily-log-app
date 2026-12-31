# CLAUDE.md

Web app quản lý chi tiêu cá nhân, dùng chủ yếu trên điện thoại. Giao tiếp và viết tài liệu bằng tiếng Việt.

## Tài liệu

Đọc phần liên quan trước khi làm:

- `docs/spec.md`: yêu cầu, tiêu chí nghiệm thu (mã F1.1, F1.2...)
- `docs/ui.md`: thiết kế UI và việc còn dở
- `docs/database.md`: thiết kế CSDL
- `docs/design.md`: thiết kế chi tiết, thứ tự làm
- `docs/ai-log.md`: những lỗi AI đã mắc

## Quy trình

- Thứ tự: spec → UI → CSDL → thiết kế chi tiết → code. Chỉ sang bước sau khi người dùng đã duyệt bước trước.
- Mỗi lần làm một chức năng, chạy được từ UI xuống database.
- Trước khi code: đưa kế hoạch và chờ duyệt.
- Mục "Đã chốt" chỉ ghi điều người dùng đã nói hoặc đã duyệt. Điều tự đề xuất thì ghi là giả định. Cần dữ liệu từ file của người dùng thì hỏi, không tự đoán.
- Viết test từ tiêu chí nghiệm thu trong spec, không viết từ code đã có. Ghi mã tiêu chí vào tên test.
- Sửa lỗi: viết test tái hiện trước, rồi mới sửa.
- Đổi chức năng thì cập nhật spec và thiết kế trong cùng thay đổi.

## Kỹ thuật

Stack: Next.js, TypeScript strict, Supabase, Tailwind, ESLint, Vitest, Playwright. Cần Node 24 (`nvm use 24.24.0`).

- `npm run dev`: chạy app ở http://localhost:3000
- `npm run lint`, `npm run typecheck`, `npm test`: kiểm tra code và unit test
- `npm run test:db`: test ràng buộc và RLS trên dự án Supabase để thử, cần `.env.local` theo `.env.example`
- `npm run test:e2e`: build rồi chạy Playwright (lần đầu cần `npx playwright install chromium`)
- `npx supabase db push --remote=<ref> --dry-run`: xem trước migration. Chỉ đẩy lên dự án để thử `daily-log-test`; đẩy lên dự án thật phải hỏi trước.
- Test dùng lại phiên đăng nhập (`auth.setup.ts`), không chạy `test:db` và `test:e2e` cùng lúc: đăng nhập dồn dập bị Supabase chặn vài phút (lỗi 429).
- Test chỉ ghi khoản chi, ngân sách, thu nhập trước năm 2002 cùng mẫu cố định, danh mục bắt đầu bằng `E2E ` hoặc `test `, tự dọn các thứ đó; không đụng dữ liệu khác của tài khoản thử.
- Giữ TypeScript 6.0 và ESLint 9 tới khi `eslint-config-next` hỗ trợ bản mới hơn.

- Tên file code đặt bằng tiếng Anh.
- Tiền là số nguyên, đơn vị đồng. Không dùng số thực.
- Ngày chi là kiểu ngày, không kèm giờ. "Hôm nay" tính theo `Asia/Ho_Chi_Minh`.
- Mọi bảng chứa dữ liệu người dùng phải bật RLS.

## Không được

- Commit mật khẩu, API key hoặc file `.env`.
- Đưa dữ liệu chi tiêu, thu nhập thật vào repo, test hay log. Chỉ dùng dữ liệu mẫu.
- Thêm thư viện khi chưa hỏi.
- Bỏ qua hoặc tắt test để CI xanh.
