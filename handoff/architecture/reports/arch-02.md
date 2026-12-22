# Bài 2 — Kiểm tra theo khuôn 22/12

Phần chữ có 12282 ký tự sau khi bỏ SVG. Đã xem từng PNG do `rsvg-convert -b white` tạo, chữ và đường nối rõ.

## Bốn gate

```text
gate-arch.py → arch-02-chat-luong-do-duoc.md: 12282 ký tự, 2 svg -> PASS
check-visuals.py → 1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
check-emoji.py → OK: 1 file sạch emoji
git diff --check → không có output, mã thoát 0
```

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ, ngày giao tới | 7 | 7–9 |
| Khoảng đo của nhân viên và của hàm | 15–17 | 15–19 |
| Thuộc tính chất lượng | 32 | 34 |
| Hiệu năng, độ tin cậy | 34 | 34 |
| Bản sao danh sách | 34 | 34, 80–82, 141 |
| Kịch bản chất lượng | 32 | 36–44 |
| Làm nóng, tuần tự | 43 | 43 |
| Mili giây (ms) | 44 | 44 |
| Chức năng | 46 | 48 |
| Nguồn, kích thích, đối tượng, bối cảnh, phản ứng, số đo | 69–74 | 69–74 |
| SQLite | 72 | 72 |
| Khả năng sửa đổi | 84 | 84–90 |
| Thu lỗi, tự động huỷ, đóng kỳ | 86 | 86 |
| Đánh đổi | 102 | 102 |
| p50, p95, phân vị | 108 | 108 |
| Truy vấn, tra giá theo loại gói, N+1 | 125 | 125 |

## Sau phản biện

Đã chuyển phép thử độ tin cậy sang 100 lượt tạo bản sao rồi huỷ ở các thời điểm khác nhau. Đã tính lại các tỉ lệ từ bảng cũ. Chương trình đo chỉ xuất p50 và p95, nên không quy chênh lệch cho vài lượt bất thường khi chưa có dữ liệu từng lượt.
