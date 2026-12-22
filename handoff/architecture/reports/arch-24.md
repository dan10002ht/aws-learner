# Bài 24 — Kiểm tra bản viết lại

Phần chữ có 12397 ký tự sau khi bỏ SVG. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG.

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-24-aggregate-invariant.md: 12397 ký tự, 2 svg -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký | 7 | 7 |
| kỳ | 7 | 7 |
| aggregate | 1 | 28 |
| invariant | 1 | 26 |
| aggregate root | 32 | 32 |
| gốc của nhóm | 32 | 32 |
| snapshot | 80 | 80 |
| phiên bản | 101 | 101 |
| khoá lạc quan | 101 | 101 |
| giao dịch | 127 | 127 |
| transaction | 127 | 127 |
| biên giao dịch | 127 | 127 |
| private | 78 | 78 |
| skip(ky) | 78 | 78 |
