# Bài 1 — Kiểm tra theo khuôn 22/12

Phần chữ có 11690 ký tự sau khi bỏ SVG. Đã xem từng PNG do `rsvg-convert -b white` tạo, chữ và đường nối rõ.

## Bốn gate

```text
gate-arch.py → arch-01-quyet-dinh-kho-doi.md: 11690 ký tự, 3 svg -> PASS
check-visuals.py → 1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
check-emoji.py → OK: 1 file sạch emoji
git diff --check → không có output, mã thoát 0
```

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Kiến trúc | 1 | 27–35 |
| Gói đăng ký | 7 | 7 |
| Kỳ | 7 | 7 |
| Chờ thu, thu lỗi, đã trả tiền, bỏ qua, đơn giao | 9 | 9 |
| Huỷ gói theo yêu cầu hoặc tự động | 11 | 11–13 |
| Ngày giao tới | 21 | 21 |
| Đóng lịch | 29 | 29 |
| Hàm chung đóng lịch | 31 | 31–35 |
| Thiết kế | 39 | 41 |
| Ghi đè trạng thái | 47 | 47, 98–100 |
| cycles, deliveries | 61 | 61 |
| Đối soát | 98 | 98 |
| OpenAPI | 172 | 172 |

## Sau phản biện

Đã làm rõ hai cách huỷ, bảng so sánh, cách giữ lịch sử để đối soát và giới hạn của phép thử chi phí. Đã sửa nhãn cùng mô tả hình và kiểm tra lại cả ba PNG.
