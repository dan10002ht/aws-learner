# Bài 15 — Kiểm tra bản viết lại

Phần chữ có 12060 ký tự sau khi bỏ SVG. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG.

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-15-nghiep-vu-gap-database.md: 12060 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký | 7 | 7 |
| kỳ | 7 | 7 |
| database | 1 | 9 |
| giao dịch | 21 | 23 |
| transaction | 23 | 23 |
| khoá lạc quan | 21 | 33 |
| mất cập nhật | 31 | 31 |
| optimistic locking | 33 | 33 |
| phiên bản | 33 | 33 |
| xung đột | 37 | 37 |
| repository | 61 | 61 |
| data mapper | 61 | 61 |
| Unit of Work | 73 | 73 |
| khoá bi quan | 115 | 115 |
| autocommit | 19 | 19 |
| SQLite | 94 | 94 |
| câu ghi | 98 | 98 |
| SQL | 98 | 98 |
| tiến trình chạy nền | 92 | 92 |
| luot_xem | 163 | 163 |
