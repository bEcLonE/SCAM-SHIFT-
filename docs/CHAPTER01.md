# Chapter 01 – Dữ liệu các vụ việc

[levels.json](../src/data/levels.json) là dữ liệu nguyên văn được cung cấp, gồm lời trình báo, tài liệu, đáp án và giải thích. Các tên riêng, số và địa chỉ xuất hiện trong nội dung mô phỏng. Game hiển thị chúng dưới dạng văn bản trong tài liệu.

[chapter.ts](chapter.ts) khai báo các nhóm căn cứ cho từng lời khẳng định để giữ cơ chế chọn tài liệu. Trong một nhóm, có thể dùng một trong các nguồn được khai báo. Khi có nhiều nhóm, cần đối chiếu các nhóm với nhau. Các câu hỏi về camera và việc bắt giữ có thể nhận điểm đầy đủ với nhận định chưa đủ căn cứ mà không phải chọn tài liệu thay thế.

| Vụ | Tài liệu | Lời khẳng định |
|---|---:|---:|
| CASE-001 · Tuition Notice | 5 | 4 |
| CASE-002 · Dream Job | 6 | 5 |
| CASE-003 · Identity Update | 5 | 5 |
| CASE-004 · Familiar Stranger | 7 | 6 |
| CASE-005 · Viral Illusion | 8 | 8 |
