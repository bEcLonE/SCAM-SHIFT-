# SCAM SHIFT v0.3

## Tạo màn chơi cá nhân

Từ menu, chọn **Tạo màn chơi** để mở ngay biểu mẫu màn mới. Chọn **Kho màn chơi thử** để chơi các màn đã tạo, mở bản nháp để sửa, tạo từ mẫu hoặc nhập `.case.json` do người khác chia sẻ. Dữ liệu cá nhân lưu riêng trong LocalStorage (`scam-shift.custom-cases.v1`) và không tham gia tiến trình năm màn Chapter 01.

Quy trình gồm Bối cảnh → Lời khẳng định → Bằng chứng → Kết luận & chấm điểm → Kiểm tra & chơi thử. Biểu mẫu bằng chứng thay đổi theo loại công cụ; nút Xem trước và màn chơi dùng cùng component. Tài liệu cùng loại nằm trong một công cụ, mỗi tài liệu vẫn có ID riêng. Chỉ tài liệu người chơi đã mở mới có thể chọn làm căn cứ. Màn tự tạo chấm 20 điểm quyết định, 50 điểm kiểm chứng và 30 điểm điều tra; cho phép nhiều phương án căn cứ hợp lệ.

File xuất chỉ chứa dữ liệu kịch bản và `schemaVersion: 1`, không chứa HTML/CSS hoặc kết quả chơi thử. Khi nhập trùng ID màn, hệ thống tạo ID màn mới. Bộ kiểm tra cấu trúc không xác minh độ đúng của thông tin do tác giả nhập. Chức năng Đánh giá chéo hiện hiển thị trạng thái đang phát triển.

Mẫu kiểm thử có tại `samples/scholarship-demo.case.json`: hai email, một chat, một danh bạ, một website và một giao dịch.

Chạy `pnpm test` để kiểm thử và `pnpm build` để tạo bản phát hành.

**[Chơi SCAM SHIFT trực tiếp trên GitHub Pages](https://beclone.github.io/SCAM-SHIFT-/)**

Trò chơi điều tra an toàn số bằng tiếng Việt. Chapter 01 gồm Tuition Notice, Dream Job, Identity Update, Familiar Stranger và Viral Illusion, một vụ luyện tập riêng và báo cáo nghiệp vụ sau mỗi quyết định. Nội dung và ứng dụng trong game đều dùng dữ liệu hư cấu.

## Chạy trên Windows

Trong PowerShell tại thư mục dự án, chạy:

```powershell
.\Chay-game.cmd
```

Trong CMD, chạy `Chay-game.cmd`. Có thể mở file này từ File Explorer. Mở địa chỉ ở dòng `Local:`, mặc định là http://127.0.0.1:5173/. Giữ cửa sổ lệnh mở khi chơi và nhấn Ctrl+C để dừng. File dùng Node trên PATH hoặc Node đi kèm môi trường Codex trên máy này. Bản chạy cần thư mục `dist` và các gói dự án đã cài.

Nếu mới tải mã nguồn hoặc cần tạo lại bản build, dùng Node.js 22.13+ và pnpm:

```powershell
pnpm install
pnpm run build
.\Chay-game.cmd
```

Để sửa và xem thay đổi trực tiếp, chạy `pnpm dev`.

## Chơi và tính điểm

Màn tự tạo nằm trong **Kho màn chơi thử**. Bước 04 cho phép người tạo viết các phương án xử lý theo yêu cầu hỗ trợ và đánh dấu đáp án phù hợp. Khi chơi thử, tài liệu mở trong hộp thoại giống bản xem trước; các tài liệu cùng loại nằm chung một tab. Sổ tay và báo cáo dùng bố cục của màn chính. Điểm màn tự tạo gồm cách xử lý 20, kiểm chứng 50 và điều tra 30; file `.case.json` lưu dữ liệu để nhập lại trên máy khác.

Chọn **Hướng dẫn** để thực hành trọn một lượt với hồ sơ thư viện, hoặc chọn **Bắt đầu** để vào ca trực. Mỗi tài liệu đã đọc sẽ xuất hiện trong sổ tay. Đánh giá từng lời khai, chọn một hoặc nhiều tài liệu, nhận định được ghi tự động, sau đó chọn quyết định. Kết luận với dữ liệu còn thiếu cần một lần xác nhận trước khi nộp.

Mỗi hồ sơ chính thức tối đa 100 điểm. Quyết định chiếm 40 điểm, kiểm chứng 30 và quy trình điều tra 30. Trong 30 điểm điều tra, 20 dựa trên các nhóm nguồn đã mở và 10 dựa trên nhận định đúng có đủ căn cứ. Hướng dẫn người dân nằm cuối báo cáo sau khi chấm. Sổ tay và nhật ký nguồn tính theo tài liệu duy nhất. Báo cáo đánh dấu riêng các phê duyệt nguy hiểm. Hồ sơ luyện tập có báo cáo mẫu và nằm ngoài tổng 500 điểm.

## Hồ sơ vụ việc và tiến trình

**Bắt đầu** mở Case Archive. Vụ đầu tiên luôn có thể chơi, các vụ tiếp theo mở sau khi nộp báo cáo vụ trước. Có thể chơi lại hoặc tiếp tục từng vụ. Chọn **Tiếp tục** ngay trên hồ sơ đang chơi để mở lại tiến trình.

Điểm cao nhất và điểm lượt gần nhất được lưu riêng. Tổng điểm ca trực cộng điểm của lượt gần nhất từ mỗi vụ. Hoàn thành luyện tập không mở khóa vụ chính.

## Tiến trình và tương thích

Bộ hồ sơ mới dùng khóa trình duyệt `scam-shift.chapter01.v2`. Nếu có bản lưu của bộ hồ sơ trước hoặc v0.1–v0.3, trò chơi yêu cầu xác nhận trước khi bắt đầu bộ mới và giữ nguyên các khóa cũ. Điểm, đáp án và nhận định cũ không chuyển sang kịch bản mới.

Ma trận dùng trong kiểm thử có tại [CHAPTER01.md](docs/CHAPTER01.md). Tệp chứa đáp án cho cả năm vụ.

Dùng cùng trình duyệt và địa chỉ để tiếp tục. `localhost`, `127.0.0.1`, cổng khác nhau và bản Sites có vùng lưu riêng. Khi tải lại, mở Case Archive và chọn **Tiếp tục** trên hồ sơ đang chơi để khôi phục sổ tay. Màn hình đang mở trong từng ứng dụng có trạng thái riêng trong phiên chơi.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
| --- | --- |
| [`src/main.tsx`](src/main.tsx) | Điểm khởi động ứng dụng và điều hướng. |
| [`src/game/`](src/game/) | Hồ sơ vụ việc, bài luyện tập, sổ tay, tính điểm và tiến trình. |
| [`src/studio/`](src/studio/) | Tạo màn, chơi thử, phê duyệt và đánh giá chéo. |
| [`src/evidence/`](src/evidence/) | Mẫu bằng chứng, cửa sổ xem trước và trình thiết kế bằng chứng AI. |
| [`src/ui/`](src/ui/) | Giao diện dùng chung, đăng nhập, âm thanh và thông báo. |
| [`src/styles/`](src/styles/) | CSS của ứng dụng. |
| [`src/data/`](src/data/) | Dữ liệu kịch bản năm vụ chính. |
| [`public/`](public/) | Tệp âm thanh phục vụ khi chạy game. |
| [`samples/`](samples/) và [`tests/`](tests/) | Dữ liệu mẫu và kiểm thử tự động. |
| [`docs/`](docs/) | Tài liệu kịch bản và tư liệu minh họa. |

Bản Sites đang sử dụng vẫn là v0.1. Bản v0.3 nằm trong workspace. Bản sao mã nguồn và build v0.1 được giữ tại `.site-publish/v0.1`.

