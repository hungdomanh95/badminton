# Tổng hợp dự án: Phiếu Tổng Hợp Chi Phí Cầu Lông

## 1. Mục tiêu
Trang web tĩnh để:
- Nhập chi phí tháng của nhóm cầu lông.
- Tự tính mức thu cố định nam/nữ và phí vãng lai.
- Hiển thị phiếu tổng hợp rõ ràng để đối chiếu.
- Xuất phiếu thành ảnh PNG.
- Lưu dữ liệu nhập tại local để không phải nhập lại.

## 2. Cấu trúc dự án
- `index.html`: Giao diện form nhập liệu + phiếu tổng hợp.
- `styles.css`: Toàn bộ style layout, card, form, khu vực QR và responsive.
- `script.js`: Logic tính toán, render dữ liệu, xuất ảnh PNG, lưu localStorage.
- `assets/`: Tài nguyên tĩnh (nếu cần dùng thêm).

## 3. Chức năng hiện có
### 3.1. Nhập dữ liệu
- Tên tháng.
- Số buổi đánh.
- Tiền sân 1 buổi.
- Tiền trà đá 1 buổi.
- Số lượng ống cầu.
- Tiền 1 ống cầu (mặc định: 325.000).
- Hệ số thu nam (mặc định: 1,1).
- Hệ số thu nữ hiển thị cố định = 1 và không cho chỉnh.
- Nam/Nữ vãng lai cố định theo buổi.
- Danh sách nam cố định.
- Danh sách nữ cố định.
- Upload mã QR chuyển khoản.

### 3.2. Tính toán phí
- Tổng chi phí = tiền sân + trà đá + tiền cầu.
- Nam là bên chuẩn để tính phí cố định.
- Phí nam cố định/tháng:
  - Tính theo hệ số nam.
  - Làm tròn bậc 5.000.
- Phí nữ cố định/tháng:
  - Tính từ phần còn lại sau khi trừ tổng thu nam.
  - Làm tròn xuống bậc 5.000 để số gọn (không lẻ 1k/3k).
- Phí vãng lai nam/nữ lấy trực tiếp từ input cố định theo buổi.

Ghi chú:
- Với cách làm tròn bậc 5.000, có thể xuất hiện phần dư nhỏ (ví dụ 5.000) do không thể chia đều tuyệt đối mà vẫn giữ bậc 5.000.

### 3.3. Hiển thị phiếu
- Khối tổng chi phí.
- 4 thẻ tóm tắt mức thu.
- Khối chi tiết chi phí theo từng hạng mục.
- Danh sách thành viên nam/nữ cố định.
- QR chuyển khoản hiển thị gọn cùng khu vực danh sách.

### 3.4. Xuất ảnh
- Nút Xuất phiếu thành ảnh PNG.
- Dùng html2canvas để capture khu vực phiếu.

### 3.5. Lưu dữ liệu local
- Tự lưu form vào localStorage khi nhập.
- Tự nạp lại khi mở lại trang.
- Ảnh QR đã upload cũng được lưu local và tự hiển thị lại.

## 4. Các mặc định đang dùng
- Tên tháng: Tháng 3.
- Số buổi: 4.
- Tiền sân: 300.000.
- Tiền trà đá: 30.000.
- Số lượng ống cầu: 2.
- Tiền 1 ống cầu: 325.000.
- Hệ số nam: 1,1.
- Hệ số nữ: 1 (khóa chỉnh).
- Nam vãng lai: 75.000/buổi.
- Nữ vãng lai: 65.000/buổi.
- Danh sách thành viên mặc định: để trống (người dùng tự nhập).

## 5. Luồng sử dụng nhanh
1. Nhập thông số tháng và danh sách thành viên.
2. (Tùy chọn) Upload QR chuyển khoản.
3. Kiểm tra mức thu nam/nữ và tổng chi phí ở panel phiếu.
4. Nhấn Xuất phiếu thành ảnh PNG để lưu/chia sẻ.

## 6. Gợi ý mở rộng sau này
- Thêm nút Xóa dữ liệu đã lưu để reset localStorage nhanh.
- Thêm tùy chọn chiến lược làm tròn (5k, 1k, làm tròn gần nhất/sàn).
- Thêm lịch sử các tháng để tra cứu và tái sử dụng.

## 7. Bản đồ sửa nhanh (khi cần nâng cấp)
- Sửa giao diện form và cấu trúc phiếu: `index.html`
- Sửa style, layout, responsive, kích thước QR: `styles.css`
- Sửa công thức tính phí và làm tròn: `script.js`
- Sửa logic xuất ảnh PNG: `script.js` (hàm `exportReceiptImage`)
- Sửa logic lưu/đọc localStorage: `script.js` (các hàm `saveForm`, `loadSavedForm`, `saveQr`, `loadSavedQr`)
- Sửa mặc định input (tháng, hệ số, tiền sân, tiền cầu...): `index.html` (thuộc tính `value` của input)
- Sửa bố cục danh sách thành viên và QR trong phiếu: `index.html` + `styles.css` (`members-with-qr`, `receipt-qr-col`)
- Khi cần dò nhanh vị trí code: tìm theo id/class/hàm bằng từ khóa đúng tên (ví dụ: `maleWeight`, `calculateMonthlyFees`, `receiptQrSection`).
