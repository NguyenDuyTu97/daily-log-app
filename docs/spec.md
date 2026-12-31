# Spec: web app quản lý chi tiêu cá nhân

Trạng thái: **đã duyệt ngày 29/12/2026**, bổ sung G7, G8, F3.7 và nơi lưu dữ liệu ngày 31/12/2026.

## 1. Bối cảnh

App thay file Excel ghi chi tiêu. Người dùng thường mở điện thoại vào cuối ngày và ghi dồn các khoản trong ngày. Cuối tháng họ xem tiền đi vào đâu, có vượt ngân sách không và còn dư bao nhiêu.

### Đã chốt

| Vấn đề | Quyết định |
| --- | --- |
| Phạm vi bản đầu | Chỉ chi tiêu, chưa có nhật ký thói quen |
| Cách ghi | Cuối ngày, nhiều khoản liên tiếp |
| Khoản cố định | App gợi ý mỗi tháng, người dùng xác nhận mới ghi |
| Khoản 0 đồng | Không lưu |
| Tổng kết tháng | Theo danh mục, so với ngân sách, thu trừ chi |
| Người dùng | Vài người, mỗi người một sổ riêng |
| Danh mục ban đầu | Theo file Excel đang dùng: Tiền nhà; Tiền ăn; Tiền gửi về; Tiền điện ở nhà; Tiền đăng ký mạng; Tiền quỹ bộ phận; Tiền cho AI agents; Tiền khác (xăng xe, cắt tóc…) |
| Thu nhập | Một số tổng mỗi tháng, nhập ở màn "Thu nhập và ngân sách" |
| Biểu tượng danh mục | Danh mục tự thêm dùng chung một biểu tượng mặc định, không cho chọn |
| G1. Đơn vị khi gõ số tiền | Nghìn đồng, áp dụng cho mọi ô tiền. Số đầy đủ hiện ngay dưới ô nhập |
| G3. Buổi (sáng, trưa, tối) | Không bắt buộc, bỏ chọn được bằng một chạm |
| G4. Ngân sách tháng mới | Để trống, có nút chép từ tháng trước |
| G5. Thêm người dùng | Chủ app mời qua email từ trang quản trị Supabase. Không có màn mời trong app, không có trang đăng ký |
| G6. Mất mạng khi đang nhập | Báo lỗi và giữ nội dung trên form, chưa hỗ trợ ghi offline |
| G7. Khoản cố định trả trễ sang tháng sau | Ghi từ gợi ý tháng nào thì tính là đã ghi cho tháng đó. Số tiền cộng vào tháng của ngày chi |
| G8. Xoá tài khoản (trong trang Supabase) | Xoá hết dữ liệu của người đó, không khôi phục được |
| Cảnh báo khoản cố định chưa ghi | Quá ngày đã đặt (điền sẵn 10) mà chưa ghi thì hiện cảnh báo khi mở app. Chưa có thông báo đẩy |
| Nơi lưu dữ liệu | Supabase, gói miễn phí. Có thêm phần tự sao lưu vì gói này không sao lưu tự động |

## 2. Bản đầu

Quy tắc chung:

- Số tiền lưu bằng số nguyên, đơn vị đồng, lớn hơn 0 và không quá 1.000.000.000.
- Mọi ô nhập tiền (khoản chi, ngân sách, thu nhập, khoản cố định) gõ theo nghìn đồng và hiện số đầy đủ ngay dưới ô. Dấu chấm chỉ để tách hàng nghìn, dấu phẩy là phần lẻ, tối đa 3 chữ số. *(G1)*
- Ô nhập tiền chỉ nhận chữ số, dấu chấm và dấu phẩy; ký tự khác gõ vào bị bỏ.
- Thông báo lỗi hiển thị màu đỏ.
- Mọi nút có biểu tượng tương ứng. Nút hành động nhỏ (sửa, xoá, đổi tên, chuyển tháng) chỉ hiện biểu tượng và có nhãn cho trình đọc màn hình; nút khác hiện biểu tượng kèm chữ.
- Ngày và tháng tính theo múi giờ `Asia/Ho_Chi_Minh`, bất kể múi giờ của máy chủ.
- Mọi màn hình dùng được ở bề ngang 360px, không phải cuộn ngang.
- Màn có dữ liệu phải có đủ trạng thái rỗng, đang tải và lỗi.
- Cài được ra màn hình chính điện thoại với biểu tượng và tên "Sổ chi tiêu"; mở lên không có thanh địa chỉ. Vẫn cần mạng để dùng.

### F1. Nhập chi tiêu

> Cuối ngày, tôi muốn nhập liên tiếp các khoản đã chi mà không phải mở lại form.

- **F1.1** Form có ngày, buổi, nội dung, số tiền, danh mục. Bắt buộc: ngày, nội dung, số tiền, danh mục.
- **F1.2** Mở form thì ngày là hôm nay và con trỏ ở ô nội dung.
- **F1.3** Lưu xong, form giữ ngày, buổi, danh mục; xoá nội dung và số tiền; con trỏ về ô nội dung. Buổi đang chọn bỏ được bằng một chạm. *(G3)*
- **F1.4** Dưới form có danh sách và tổng tiền của ngày đang chọn, cập nhật ngay sau khi lưu.
- **F1.5** Gõ `45` thì hiện và lưu 45.000đ; gõ `1.250` thì hiện và lưu 1.250.000đ; gõ `12,5` thì hiện và lưu 12.500đ. *(G1)*
- **F1.6** Số tiền trống, bằng 0, âm, không phải số, sai định dạng (ví dụ `1.25`, `12,3456`) hoặc quá giới hạn thì không lưu và báo lỗi ngay tại ô.
- **F1.7** Bấm Lưu hai lần liên tiếp chỉ tạo một khoản.
- **F1.8** Lưu thất bại thì báo lỗi và giữ nguyên nội dung đã nhập. Thử lại không tạo khoản trùng.
- **F1.9** Khi đã quen form, nhập một khoản trong dưới 10 giây (đo bằng tay trên điện thoại).

### F2. Xem, sửa, xoá theo tháng

> Tôi muốn xem lại các khoản trong tháng và sửa khoản ghi nhầm.

- **F2.1** Màn tháng có tổng cả tháng và danh sách các ngày có chi, mới nhất ở trên. Mỗi dòng chỉ hiện ngày và tổng của ngày, không hiện từng khoản.
- **F2.2** Chuyển được sang tháng trước và tháng sau. Khoản ngày 31/1 lúc 23:30 giờ Việt Nam thuộc tháng 1.
- **F2.3** Sửa được mọi trường, kiểm tra dữ liệu như F1.
- **F2.4** Đổi ngày sang tháng khác thì khoản chuyển sang tháng đó và tổng của cả hai tháng đều đúng.
- **F2.5** Xoá phải qua bước xác nhận.
- **F2.6** Chạm vào một ngày thì mở màn chi tiết gồm các khoản và tổng của ngày đó. Sửa, xoá thực hiện ở màn này. Quay lại thì về đúng tháng đang xem, tổng đã cập nhật.

### F3. Khoản cố định

> Đầu tháng, tôi muốn thêm nhanh tiền nhà, mạng, quỹ mà không gõ lại.

- **F3.1** Tạo, sửa, xoá được mẫu khoản cố định: nội dung, danh mục, số tiền mặc định, ngày cảnh báo (điền sẵn 10, để trống được).
- **F3.2** Mỗi tháng, app liệt kê các mẫu chưa ghi. Số tiền gợi ý lấy từ lần ghi gần nhất, chưa có thì lấy mặc định.
- **F3.3** Sửa được ngày và số tiền trước khi xác nhận. Chỉ khi xác nhận mới tạo khoản chi.
- **F3.4** Mỗi mẫu ghi tối đa một lần mỗi tháng, tính theo tháng của gợi ý chứ không theo ngày chi. *(G7)* Xoá khoản đã ghi thì mẫu hiện lại trong gợi ý.
- **F3.5** Bỏ qua được một mẫu trong tháng này, tháng sau vẫn gợi ý.
- **F3.6** Sửa hoặc xoá mẫu không làm đổi các khoản đã ghi.
- **F3.7** Mẫu có ngày cảnh báo là 10 mà tháng này chưa ghi, chưa bỏ qua thì từ ngày 11 màn Nhập chi tiêu hiện dòng đỏ ở trên cùng, ví dụ "Tiền nhà tháng 1 chưa ghi (hạn ngày 10)"; ngày 10 chưa hiện. Mỗi mẫu một dòng, chạm vào thì mở màn Khoản cố định. Ghi hoặc bỏ qua thì dòng đó mất. Mẫu để trống ngày thì không cảnh báo. Chỉ xét tháng hiện tại.

### F4. Danh mục

> Tôi muốn chỉnh danh mục theo cách chia của mình.

- **F4.1** Tài khoản mới có sẵn 8 danh mục ban đầu.
- **F4.2** Thêm và đổi tên được. Không cho trùng tên, không phân biệt hoa thường.
- **F4.3** Không xoá được danh mục đang được khoản chi, ngân sách hoặc mẫu cố định sử dụng; app nêu lý do. Xoá phải qua bước xác nhận.

### F5. Ngân sách và thu nhập

> Tôi muốn đặt mức chi cho từng danh mục và ghi thu nhập của tháng.

- **F5.1** Đặt ngân sách cho từng danh mục theo tháng. Danh mục có thể không có ngân sách.
- **F5.2** Nút chép từ tháng trước chỉ điền danh mục đang trống, không ghi đè số đã đặt. *(G4)*
- **F5.3** Mỗi tháng có một số tổng thu nhập, sửa được.

### F6. Tổng kết tháng

> Cuối tháng, tôi muốn biết tiền đi đâu, có vượt không và còn dư bao nhiêu.

- **F6.1** Mỗi danh mục hiện tổng chi và tỷ lệ phần trăm. Tổng các danh mục bằng tổng tháng ở F2.
- **F6.2** Danh mục có ngân sách hiện số còn lại hoặc số vượt. Ví dụ ngân sách 3.000.000đ, chi 3.200.000đ thì hiện "Vượt 200.000đ".
- **F6.3** Danh mục không có ngân sách hiện "Chưa đặt", không coi là ngân sách 0 đồng.
- **F6.4** Số dư bằng thu nhập trừ tổng chi, có thể âm. Chưa nhập thu nhập thì hiện "Chưa nhập thu nhập", không hiện số dư. Màn tổng kết chỉ hiện thu nhập; nhập và sửa ở màn "Thu nhập và ngân sách".
- **F6.5** Tháng không có khoản chi thì hiện trạng thái rỗng, không lỗi chia cho 0.

### F7. Tài khoản và quyền riêng tư

> Mỗi người chỉ thấy sổ của mình.

- **F7.1** Đăng nhập, đăng xuất và đặt lại mật khẩu qua email.
- **F7.2** Chỉ người được chủ app mời qua email mới có tài khoản; app không có trang đăng ký. *(G5)*
- **F7.3** Chưa đăng nhập mà mở trang bên trong thì bị chuyển về trang đăng nhập.
- **F7.4** Tài khoản A không đọc, sửa, xoá được dữ liệu của B, kể cả khi gọi thẳng API với id của B. Quyền được chặn ở database bằng RLS.
- **F7.5** A không tạo được khoản chi, ngân sách hay mẫu cố định trỏ tới danh mục của B.

## 3. Bản sau

Theo thứ tự làm:

1. Nhật ký ngày: đi làm hay nghỉ, thói quen.
2. Import Excel. Bỏ qua dòng 0 đồng và báo số dòng đã bỏ. Tổng tháng sau import phải khớp file gốc, gồm cả điện, mạng, quỹ ở bảng đầu mục.
3. Nhập bằng câu tự nhiên, ví dụ "trưa bún bò 45k". Người dùng xem lại trước khi lưu.
4. So sánh với tháng trước.

## 4. Không làm

- Sổ dùng chung nhiều người.
- Kết nối ngân hàng hoặc ví điện tử.
- Nhiều loại tiền tệ.
- Chụp hoá đơn.
- Theo dõi nợ, đầu tư, số dư từng tài khoản.
- App riêng trên App Store hay Google Play; chỉ làm web cài được dạng PWA.
