# Báo cáo bài 11 — Bốn cách viết nghiệp vụ

Phần chữ có 12796 ký tự sau khi bỏ SVG (trần 13.000). Đã bỏ lab SQLite, lệnh chạy, output, `measure.ts`, hộp đoán trước. Giữ: bảy luật huỷ (nay đánh số 1–7 và nêu đầy đủ ngay mục 1.1), luật thứ tám `shipping` xét sau `charging`, job ghi tắt làm sai luật 6 và 8, nguồn Fowler (catalog PoEAA, Event Sourcing), số dòng 13 → 14 và 31 → 32, chênh 18 dòng, ví dụ tạm dừng/mở lại cho event-sourced, ba trường hợp "khi nào không dùng".

Hình: giữ ab-toggle thủ tục/đối tượng (đổi nhãn thành "Transaction script | Domain model", "Điều phối đọc và ghi" thành "Hàm huỷ" và "Hàm điều phối", "Subscription" thành "Đối tượng gói", "SQLite" thành "Database"); vẽ lại hình cột số dòng với nhãn đặt trên thanh để vừa chữ "Transaction script". Đã render bằng `rsvg-convert -b white` và xem PNG.

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-11-bon-cach-viet-nghiep-vu.md
arch-11-bon-cach-viet-nghiep-vu.md: 12796 ký tự, 3 svg -> PASS
(exit 0)
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-11-bon-cach-viet-nghiep-vu.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
(exit 0)
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-11-bon-cach-viet-nghiep-vu.md
OK: 1 file sạch emoji
(exit 0)
$ git diff --check
(exit 0, không output)
```

## Thuật ngữ

Số dòng tính từ dòng tiêu đề, kể cả dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Cách viết nghiệp vụ | 1 (tiêu đề) | 34 |
| Job ban đêm | 5 (tiêu đề mục) | 20 |
| Gói đăng ký, kỳ | 7 | 7 |
| Luật huỷ 1–7, điều kiện chặn, mã `already` … `ok` | 11 | 11–18 |
| Thời hạn cam kết, `committedUntil` | 15 | 15 |
| Luật 8, `shipping` | 24 | 24 |
| Đường ghi | 30 | 30 |
| Transaction script | 32 (tiêu đề mục) | 36 |
| Domain model | 32 (tiêu đề mục) | 52 |
| Logic nghiệp vụ | 34 | 34 |
| Đối tượng gói, hàm điều phối | 52 | 52 |
| `snapshot` (bản sao dữ liệu) | 58 | 68 |
| Active record | 85 (tiêu đề mục) | 87 |
| Event-sourced domain model, chuỗi thay đổi | 120 (tiêu đề mục) | 124 |
| Trường private | 158 | 160 |
| Biên nhận huỷ, bản chốt | 170 | 170 |
| Coupling | 206 | 206 |

## Còn phân vân

- Số dòng 13/31 lấy từ bản cài đầy đủ của lab cũ, còn code minh hoạ trong bài là bản rút gọn (10 dòng, chưa có luật 8). Bài nay ghi rõ code mục 1.3 là bản rút gọn 11 dòng nên 13 và 31 không đếm lại được từ bài.
- `snapshot` xuất hiện trong code ở dòng 58 trước lời giải thích ở dòng 68 (bước 4 của cơ chế).

## Sau lượt đọc thử của người mới

Đã sửa: dòng 11 thành "gặp điều kiện chặn đầu tiên đúng thì dừng và trả mã tương ứng"; thời hạn cam kết thống nhất theo ngày (`committedUntil`); mục 4 ghi rõ ca 1 đã huỷ nên kỳ 5–6 là "đã huỷ", mô tả sáu kỳ chỉ áp cho ca 2–7; bỏ vế "số ô nhập" khỏi câu ý chính và thêm một câu ở 2.2 (màn huỷ một ô nhập mà cần đọc ba dữ kiện); viết lại ý "có lớp `Subscription` nhưng job không gọi tới"; active record: job xét 1.000 gói chạy 1.000 truy vấn; đáp án tự kiểm 3 dùng gói X và gói Y; mục 5 đổi "lịch sử sửa" thành "các commit đã sửa màn địa chỉ" với luật nhỏ "tối đa 200 ký tự"; giải thích biên nhận huỷ và bản chốt; đoạn nhãn giao hàng nói rõ cách làm (đơn lưu bản sao địa chỉ lúc đóng thùng, màn sửa chỉ đổi cho các kỳ sau); ghi rõ 13 dòng đếm trên bản đầy đủ.

Để giữ dưới 13.000 đã cắt: bảng tóm tắt bốn cách ở cuối 2.3 (bảng 1.4 đã so active record với domain model), phép tính 1/2 = 50% đường ghi, câu chuẩn hoá địa chỉ dùng chung, câu cuối đáp án Ôn lại.
