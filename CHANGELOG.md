# Changelog

## Case Creator và công cụ điều tra dùng chung (chưa phát hành)

- Chuyển menu thành năm lựa chọn dọc gọn hơn; Bắt đầu điều tra mở kho hồ sơ, Tạo màn chơi mở biểu mẫu màn mới, Kho màn chơi thử mở danh sách màn đã lưu, Đánh giá chéo hiển thị trạng thái đang phát triển.
- Thêm quy trình tạo màn năm bước, tự lưu bản nháp, tạo từ mẫu, kiểm tra dữ liệu, xuất và nhập `.case.json`.
- Tách dữ liệu tài liệu khỏi template công cụ; xem trước và chơi thử dùng cùng component, nhóm nhiều tài liệu vào một tab công cụ và giữ ID thu thập riêng.
- Thêm điểm riêng 20–50–30 cho màn tự tạo, báo cáo sau khi chơi và lưu kết quả theo phiên bản. Dữ liệu và điểm Chapter 01 giữ nguyên.
- Màn tự tạo dùng ảnh nhân vật, radar, sổ tay, hộp thoại tài liệu và bố cục báo cáo sau xử lý của màn chính; người tạo tự viết phương án quyết định và chọn đáp án đúng tại bước 04.
- Dùng lại thông báo nổi thu thập bằng chứng ở góc trái trên khi mở tài liệu mới; bỏ CSS riêng làm ô căn cứ trong sổ tay nhạt hơn màn chính.
- Thiết kế lại kho màn dạng thẻ thư mục xanh đậm, viền vàng, bộ lọc và tìm kiếm; chỉ lưu bản mới hoặc bản sửa khi bấm Lưu hoặc Chơi thử, cập nhật theo ID để không phát sinh thẻ trùng.

## Chapter 01 – Case & Story Update

- Tích hợp năm vụ theo độ khó 1–5 và đưa ma trận vào Sổ tay kiểm chứng hiện tại.
- Bổ sung bộ xem văn bản, mạng xã hội, kiểm tra ứng dụng, tư liệu và QR mô phỏng. Một số tài liệu chỉ mở sau hỏi đáp hoặc đối chiếu bên ngoài.
- Thêm đánh giá theo nguồn đã đọc tại thời điểm nộp, gồm VERIFY khi chưa xác minh đủ và phê duyệt nguy hiểm khi xác minh chưa đủ ở hồ sơ viện phí.
- Tách khóa lưu của Chapter 01 mới và giữ toàn bộ khóa cũ. Hiển thị xác nhận trước khi bắt đầu bộ mới nếu đã có hồ sơ cũ.

## v0.3.0

- Bổ sung chuyển động menu, hiệu ứng bàn trực và chuyển cảnh, có hỗ trợ giảm chuyển động.
- Thêm Case Archive, mở khóa tuần tự và thông báo khi hoàn thành vụ mở màn kế tiếp.
- Lưu hồ sơ đang chơi, báo cáo gần nhất và điểm cao nhất riêng cho từng vụ. Nhập bản lưu v0.2 và v0.1 vào khóa mới.

## v0.2.3

- Hiển thị ngày trong ca trực và phiếu tiếp nhận, rút tên dịch vụ thành Cloud.
- Đóng khung lời khai và tự ghi nhận khi người chơi đổi nhận định hoặc căn cứ.
- Đưa trích dẫn vào từng lời khai, bỏ mục phân tích bằng chứng riêng và bổ sung hướng dẫn theo vụ. Tính điểm quyết định độc lập với điểm kiểm chứng.

## v0.2.2

- Tóm tắt kết quả ngay đầu báo cáo, đưa phân tích và rủi ro của mỗi lời khai vào mục mở riêng, giữ hướng dẫn người dân ở cuối.
- Phân biệt nguồn thiết yếu chưa mở với căn cứ đã chọn nhưng còn thiếu hoặc gây nhiễu. Nguồn bổ trợ liên quan không làm mất điểm. Đánh giá VERIFY dựa trên các nhóm nguồn thiết yếu đã mở.
- Thu gọn khoảng cách dọc trên desktop và thêm chuyển động ngắn cho báo cáo, công cụ và sổ tay. Tôn trọng tùy chọn giảm chuyển động của hệ điều hành.

## v0.2.1

- Khóa bàn điều tra desktop theo viewport. Ba cột cuộn riêng, giữ thanh công cụ và phần nộp báo cáo trong tầm nhìn.
- Chuyển hướng dẫn người dân xuống cuối báo cáo, sau phân tích quyết định, lời khai và bằng chứng.
- Báo cáo mới tính điểm theo thang 40 quyết định, 30 kiểm chứng và 30 điều tra. Giữ điểm của báo cáo đã nộp ở v0.2.

## v0.2.0

- Chuyển kiểm chứng lời khai sang sổ tay theo từng vấn đề. Bản nháp được giữ khi chuyển vấn đề. Có thể dùng nhiều nguồn, xem lại nội dung, và ghi chú khi chưa đủ căn cứ.
- Chuẩn hóa chấm điểm theo bốn thành phần trên thang 100. Báo cáo ghi rõ căn cứ thiếu hoặc không phù hợp, giải thích phương án, nêu bước an toàn và đánh dấu phê duyệt nguy hiểm.
- Thêm chơi lại vụ việc, giữ năm tình huống chính và thêm một hồ sơ thư viện để luyện tập trước ca.
- Cập nhật phiếu tiếp nhận. Bổ sung thông tin liên hệ trên điện thoại, trạng thái thư, lịch sử theo tab, thông báo cổng sinh viên, trạng thái kết nối cuộc gọi, tiến trình giao nhận và xác minh theo thẩm quyền bộ phận.
- Thêm chuyển đổi tiến trình v0.1 và giữ khóa cũ. Bản mới lưu bản nháp sổ tay và kết luận đang nhập.
- Giữ bố cục và nội dung menu. Hướng dẫn dẫn vào hồ sơ luyện tập. Số phiên bản hiển thị là v0.2.
- Bổ sung hướng dẫn Windows cho file chạy bản đã build. Bản xuất bản v0.1 được giữ nguyên.

## v0.1.0

- Bản chơi thử Chapter 01 với năm vụ, tám công cụ giả lập, kiểm chứng lời khai và lưu ca trực trong trình duyệt.
- Báo cáo đạt tối đa 42 điểm qua năm vụ. 42/42 là điểm gameplay quan sát được trong một lượt kiểm thử với đáp án đúng.
