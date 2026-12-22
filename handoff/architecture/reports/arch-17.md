# Bài 17 — Kiểm tra bản viết lại

Phần chữ có 12866 ký tự sau khi bỏ SVG. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG (hai đường ghi/đọc trên một database, kỳ 2 và kỳ 3 đổi chỗ khi xếp theo ngày).

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-17-cqrs-trong-code.md: 12866 ký tự, 2 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check (bài và report này) — exit 0, không có output
git diff --check (cả repo) — exit 2, chỉ do trailing whitespace ở arch-20-event-storming.md dòng 130, ngoài phạm vi
~~~

## Thuật ngữ

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký | 7 | 7 |
| kỳ | 7 | 7 |
| dời ngày giao | 7 | 7 |
| `Subscription` | 9 | 9 |
| job thu tiền | 12 | 12 |
| `store`, `adminTotalRounded` | 20, 25 (code) | 30 |
| CQRS | 1 | 45 |
| command, query | 36 | 40, 41 |
| CQS | 43 | 43 |
| mô hình | 45 | 45 |
| đường ghi, đường đọc, màn đọc | 45 | 45 |
| event sourcing | 69 | 75 |
| bảng đọc | 75 | 75 |
| truy vấn con | 91 | 91 |
| `scheduled` | 91 | 91 |
| `admin_total`, `quantity`, `discount_percent` | 95 (code) | 102 |
| `skipped` | 106 | 106 |
| transaction | 120 | 120 |
| N+1 truy vấn | 127 | 127 |
| p95 | 129 | 129 |
| kế hoạch thực thi, chỉ mục | 137 | 137 |

## Ghi chú

- Mục 1.4 có bảng 3 cột: CQRS trong code / tách database đọc và ghi / event sourcing.
- Bảng p95 giữ số đo của bản lab cũ (SQLite trong bộ nhớ, Node 22); bỏ tên máy, hộp "Chưa đo" nêu phần chưa đo.

## Lượt sửa theo đọc thử (22/12)

- 2.2: ví dụ đổi thành gói bỏ 1, 3, 5 (bỏ thêm kỳ 6 được) và 1, 4, 5 (bị chặn vì 4, 5, 6).
- Luật dời ngày giao giới thiệu ở 1.1. §4 nói nghĩa "kỳ chờ có số nhỏ nhất" do bản cũ và test chốt, thừa nhận 20/01 nghe hợp lý hơn, và tách đổi nghĩa thành yêu cầu riêng. Thêm ngày gốc 13/01 của kỳ 2.
- So sánh JOIN: gói còn 5 kỳ ra 5 dòng, gói đã huỷ biến mất; truy vấn con trả một giá trị hoặc null.
- "giảm 2.001 lần" thành "từ 2.001 xuống 1".
- Câu "kết quả của thời điểm đã qua" chuyển vào gạch đầu dòng cập nhật sau.
- SVG arch17-due thêm nhãn "Xếp theo số kỳ" (viewBox cao 223), đã render lại.
- Định nghĩa màn đọc viết lại; câu dẫn danh sách 3 mục đổi thành "hai đường đi riêng nhưng gặp nhau ở database".
- Giải thích `adminTotalRounded` ở 1.2, `admin_total` = hàm đó đăng ký với SQLite, giải thích `quantity`/`discount_percent`.
- Chốt một tên "bảng đọc" cho 1.4, 1.5, 2.3 và Đi sâu.
- Bỏ chữ "ba cột" ở mục 5.
- Để vừa 13.000 ký tự: bỏ câu N+1 ở 1.2 (mục 3 đã có), rút gọn details §4, câu ghi đè ở 2.2, hộp Chưa đo.
