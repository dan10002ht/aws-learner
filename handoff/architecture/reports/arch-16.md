# Bài 16 — Kiểm tra bản viết lại

Phần chữ có 12921 ký tự sau khi bỏ SVG. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG (hai tab theo tầng / theo tính năng, thanh số dòng thêm và xoá).

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-16-vertical-slice.md: 12921 ký tự, 3 svg -> PASS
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
| luật không bỏ quá 2 kỳ liền nhau | 7 | 7 |
| gom theo tầng, tầng | 15 | 15 |
| SQLite | 15 | 15 |
| interface `Store` | 15 | 15 |
| vertical slice, slice | 1 | 31 |
| hexagonal | 75 | 75 |
| change locality | 87 | 87 |
| transaction script | 95 | 95 |
| transaction | 95 | 95 |
| cổng thanh toán | 97 | 97 |
| màn xem trước | 103 | 103 |
| hàm quyết định | 110 | 110 |
| phiên bản (`version`) | 192 | 197 |

## Ghi chú

- Giữ hai hình của bản cũ (ab-toggle theo tầng / theo tính năng, thanh +/−); đổi nhãn "Slice" trong hình thanh thành "Theo tính năng" cho khớp tên dùng trong bảng.
- Con số 5 file / 17 dòng và 2 file / 7 dòng là phép đếm của bản lab cũ, giữ lại như phép đếm trên code mẫu; bài nói rõ phần lớn chênh lệch đến từ bỏ bước chuyển tiếp qua interface, không từ chuyển thư mục.

## Lượt sửa theo đọc thử (22/12)

- Details §4: đổi ví dụ người khác bỏ kỳ 3 (vốn đã bỏ) thành bỏ kỳ 4 sau khi khách xem trước kỳ 5; kỳ 3, 4, 5 thành 3 kỳ liền nên bị từ chối.
- Câu change locality viết lại theo đề xuất.
- "trả lại một phần chi phí" thành "phải chịu lại một phần số dòng".
- "Tên to" thành "Một mảng rộng".
- Hai ab-note nói rõ đếm khung tím: theo tầng ba khung, theo tính năng một khung.
