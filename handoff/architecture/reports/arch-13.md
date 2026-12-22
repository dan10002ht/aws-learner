# Bài 13 — Kiểm tra bản viết lại

Phần chữ có 12939 ký tự sau khi bỏ SVG. Bỏ lab, lệnh, output, hộp đoán trước, script chặn nạp SQLite. Giữ hai hình cũ: ab-toggle mã nguồn/lúc chạy (đổi nhãn thành "Port Failures", "Adapter SQLite", "Phía nghiệp vụ / Phía công nghệ"), hình lục giác cạnh vòng tròn (thêm tiêu đề "Hexagonal" / "Onion, Clean", vòng giữa đổi thành "Điều phối (use case)", sửa chữ đè mũi tên). Giữ các con số 3→4 file, 19→22 dòng, 1→3 bước nhảy, 1→0 import ra SQLite, 0/2→2/2 ca test không cần SQLite, phép tính gói a / gói b và lỗi "adapter tính cả lần mới". Thêm bảng so ba kiểu (câu hỏi chính, bên trong chia thế nào, bên ngoài gọi là gì, chiều phụ thuộc) để người đọc không phải tự ghép. Ba hộp Nguồn (Cockburn, Palermo, Martin) giữ link cũ. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG.

## Kết quả bốn gate

~~~
arch-13-hexagonal-onion-clean.md: 12939 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

Số dòng tính trên file thật (kể cả SVG), sau lượt sửa.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký | 7 | 7 |
| quá hạn thanh toán (past_due), huỷ (cancelled) | 9 | 9 |
| SQLite | 11 | 11 |
| module (nạp module) | 31 | 31 |
| đảo chiều phụ thuộc | 34 (tiêu đề 1.3) | 36 |
| phía nghiệp vụ, phía công nghệ | 36 | 36 |
| port, adapter | 38 | 38 |
| adapter SQLite, `adapters/sqlite.ts` | 57 | 57 |
| file khởi động main.ts, `sqliteFailures`, hàm giả | 58 | 58 |
| luồng điều khiển, phụ thuộc mã nguồn | 62 (tiêu đề 1.4) | 68 |
| trình gỡ lỗi (debugger), step into | 69, 71 | 69, 71 |
| import type | 51 (code) | TypeScript, người đọc đã biết |
| Hexagonal, Onion, Clean | 1 (tiêu đề), 94 (câu hỏi 1.5) | 108, 112, 116 |
| ranh giới | 98 | 98 (ranh giới giữa hai phía), 102 |
| cổng thẻ | 102 | 102 |
| phía vào, phía ra | 108 | 108 |
| domain model, phần điều phối | 112 | 112 |
| dependency rule | 116 | 116 |
| entity, use case | 118 | 118 |
| framework, driver | 124 | 124 (trước bảng ở dòng 141) |
| bước nhảy | 148 | 148 |
| script kiểm import | ~180 | cùng dòng |
| CSV | ~190 | cùng dòng |
| dependency injection | 221 | 221 |

Chỗ còn phân vân: năm 2005 / 2008 / 2012 của ba bài gốc lấy từ URL (Palermo, Martin) và mốc phổ biến của bài Cockburn; trang Cockburn không mở lại trong lượt này.

## Lượt sửa sau đọc thử (22/12)

- Ghi chú hình tab "Mã nguồn": chỉ mũi tên import của adapter SQLite cắt đường đứt nét.
- Mục 3: ghi rõ số file, số dòng đếm trên bản đầy đủ (gồm adapter SQLite và `main.ts` không in trong bài); giải thích vì sao phải mở `port.ts` (để biết tham số `failures` là gì) rồi `main.ts`.
- "Bấm đi vào" thành "lệnh step into của trình gỡ lỗi".
- Đoạn Clean tách ba đoạn: luật chung và câu hỏi; entity và use case; dữ liệu qua ranh giới.
- "người đọc" (mục 5) thành "người xem code"; ca CSV viết lại thành "hai chỗ (truy vấn, đoạn xuất) thành ba chỗ (thêm kiểu của port)".
- Giải thích "cổng thẻ" ở 2.1; giải thích framework, driver trước bảng.
- Thống nhất tên: "phía nghiệp vụ / phía công nghệ" (bỏ "bên ngoài", "hạ tầng"; Onion giữ "vòng ngoài cùng" kèm "là phía công nghệ"), "ranh giới" (bỏ "biên").
- Adapter truyền vào ở `main.ts` đặt tên `sqliteFailures`, không trùng hàm `failures` cũ.
- "Hằng đêm" thành "mỗi sáng" cho khớp bài 14.
- Để giữ dưới 13.000 ký tự: gộp ý "không nhảy cóc tầng nào" từ cuối 1.2 vào 2.1, bỏ câu import type ở 1.4, bỏ câu về con số 6 của lục giác, rút gọn vài đáp án.
