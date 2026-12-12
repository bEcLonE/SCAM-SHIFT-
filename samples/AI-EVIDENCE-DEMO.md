# Demo AI Evidence Designer

1. Trong Kho màn chơi thử, nhập `ai-flight-demo.case.json` để có màn hoàn chỉnh gồm vé máy bay và email đối chiếu.
2. Chỉnh sửa → Bước 03 → bằng chứng E01. Các trường dữ liệu vé máy bay đã được nhập sẵn.
3. Bấm **Sao chép Prompt thiết kế**. Mở công cụ AI phù hợp rồi dán prompt. Không cần API key.
4. Nhập tệp JSON mà AI trả về, hoặc dán JSON trực tiếp. Nếu cần demo dự phòng, chọn `ai-flight-layout.json`.
5. Xem trước và bấm **Lưu bằng chứng**. Nút này lưu luôn bản đang chỉnh vào kho, theo cùng ID.
6. Bước 05 → **Chơi thử**. Mở Văn bản để thu thập vé, mở Hộp thư để thu thập email. Trong sổ tay, chọn Đã xác thực và hai tài liệu làm căn cứ. Chọn “Ghi nhận thông tin lịch trình khớp nhau”, nộp báo cáo: 20 + 50 + 30 = 100.
7. Có thể xuất màn chơi rồi nhập lại. Màn cùng ID được cập nhật; không cần gọi AI khi chơi.

`ai-flight-layout.json` chỉ chứa bố cục và ID dữ liệu. Dùng đúng các trường trong màn demo để các tham chiếu `title`, `documentType`, `source`, `body.001` đến `body.005` hiển thị đúng nội dung.

Mọi dữ liệu trong demo là dữ liệu giả lập. Khi sửa nội dung gốc, giao diện cần được kiểm tra và lưu lại. Nếu JSON báo lỗi, sao chép thông báo lỗi để nhờ AI chỉnh, dữ liệu gốc vẫn được giữ trong biểu mẫu.

Giới hạn renderer: 200 thành phần, 8 tầng, tối đa 100 dòng nội dung, JSON tối đa 200 KB. Không hỗ trợ HTML, JavaScript, ảnh/URL từ JSON hoặc CSS tự do. Các thành phần có sẵn: hàng/cột/lưới, văn bản, trường thông tin, bảng, hội thoại, dòng thời gian, biểu tượng, hình khối và đường phân cách.
