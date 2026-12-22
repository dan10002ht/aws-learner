# Bài 18 — Kiểm tra bản viết lại

Phần chữ có 12969 ký tự sau khi bỏ SVG. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG (hai tab hội viên trước / phiếu trước, ranh giới lõi và plugin).

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-18-pipeline-plugin.md: 12969 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check (bài và report này) — exit 0, không có output
git diff --check (cả repo) — exit 2, chỉ do trailing whitespace ở arch-20-event-storming.md dòng 130, ngoài phạm vi
~~~

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký | 7 | 7 |
| kỳ | 7 | 7 |
| báo giá | 5 (tiêu đề mục) | 7 |
| cent | 7 | 7 |
| điều khoản "giảm 10% trên giá gốc, sau đó mới trừ phiếu" | 19 | 19 |
| chiến dịch | 23 | 23 |
| pipeline | 1 | 34 |
| pipes and filters, filter, pipe | 34 | 34 |
| plugin | 1 | 36 |
| lõi, điểm mở rộng, hợp đồng | 36 | 36 |
| microkernel | 38 | 38 |
| registry | 43 | 43 |
| bảng giải thích | 45 | 45 |
| `budgetMs` | 127 (chú thích code) | 127 |
| `NaN` | 137 | 137 |
| luồng | 139 | 139 |
| strategy | 189 | 189 |
| decorator | 191 | 191 |
| màn chỉ đọc, đường ghi | 222 | 222, 227 |

## Ghi chú

- Đặt tên tiếng Việt cố định cho năm khoản giảm (bảng ở 1.1 nối với tên trong code); nhãn hình đổi "Ban đầu" thành "Giá gốc", số dùng dấu chấm nghìn như trong chữ.
- Bỏ ví dụ làm tròn 2.009 cent và phép so 64 lượt của lab vì không dùng lại.

## Lượt sửa theo đọc thử (22/12)

- 1.2 định nghĩa chiến dịch; §4 nói ngày hội dùng mẫu "trừ khoản cố định" có sẵn trong registry, marketing chỉ điền 125 và thêm tên vào `order` qua trang cấu hình, không sửa code.
- Ôn lại Bài 17: màn danh sách là của nhân viên, nhân viên đọc giá cho khách qua điện thoại.
- Bảng giải thích nối với phần báo giá ở 1.1; microkernel tách đoạn riêng.
- Nguồn Pipes and Filters: kiểu khớp nhau, thứ tự do điều khoản quyết định.
- "cả nhóm lỗi" thành "lỗi đảo thứ tự trong năm khoản đã duyệt"; "hợp đồng mới" viết lại; hai ab-note ghi đúng số 200/170 cent.
- 2.1 nói rõ bước hội viên tính 10% trên giá gốc khi lõi chuyền cả giá gốc.
- 1.4 ví dụ điểm mở rộng đổi thành một khoản giảm theo mùa chạy một mình.
- Câu 32 tập tách thành bốn câu; "Giỏ" thành "Giá chỉ còn 100 cent khi tới bước phiếu"; code thêm chú thích `budgetMs = 100`, `timeout`, `started`.
- Để vừa 13.000 ký tự: rút §3 đoạn tính tay (đã có ở 1.2), câu "hỏi ai viết plugin", details §4, Tự kiểm 2–3, mục 5.
