# Báo cáo bài 37

Phần chữ có 12987 ký tự sau khi bỏ SVG. Viết lại theo khuôn 22/12: bỏ lab, lệnh chạy, output, đường dẫn labs, đoạn code, hộp đoán trước. Đã render hai SVG (step-flow bốn pha, lưới năm kỳ) bằng `rsvg-convert -b white`, xem PNG: chữ hiển thị đủ.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-37-tach-database.md (exit 0)
arch-37-tach-database.md: 12987 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-37-tach-database.md (exit 0)
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-37-tach-database.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ, luật một kỳ một đơn | 7 | 7–9 |
| Phần quản lý gói, kho, bảng đơn, danh sách đóng hàng | 5 | 11 |
| Danh sách kỳ đã trả tiền | 11 | 11 |
| Bảng cũ, bảng mới | 13 | 13 |
| Expand/contract, mở rộng, chuyển, thu gọn | 24 | 26 |
| Ghi kép (ai ghi bảng nào) | 30 | 30 (mô tả trước ở 1.2 bước 2) |
| Đổi đọc | 30 | 30 |
| Đối chiếu | 32 | 32 |
| Khoá đơn | 94 | 94 |
| Transaction | 98 | 98 |
| Tính luỹ đẳng, ràng buộc duy nhất | 108 | 108 |
| Chép lại theo lô, CDC | 116 | 116 |
| Buổi thu tiền | 123 | 123 |

Một thứ một tên: "bảng cũ"/"bảng mới" cả trong SVG (bản cũ ghi "Delivery"), "kho" thay cho "Delivery", "phần quản lý gói" thay cho "bên gửi", "kỳ đã trả tiền" thay cho "kỳ đã thu"/`paid`. Nhãn pha trong step-flow đổi thành "Trước, Mở rộng, Chuyển, Thu gọn" khớp định nghĩa ở 1.3.

## Giữ, đổi, bỏ so với bản cũ

- Giữ: nguồn Parallel Change (Danilo Sato) và AWS Transactional outbox, hình step-flow bốn pha, hình năm kỳ A–E với ba đơn thiếu, phép tính 3/5 = 60%, ví dụ E thiếu F thừa cùng số dòng, khoảng hở giữa chép và ghi kép, khoá (mã gói, số kỳ) thay mã tự tăng, ràng buộc duy nhất, bảng chép theo lô và CDC, ba trường hợp "khi nào không dùng".
- Đổi: mô hình mục 4 đi theo thứ tự đúng (bật ghi kép trước rồi mới chép). Các số 5/5/2, 5/5/5, 6/6/6, 7/6/7 lấy từ lượt chạy lab cũ, ghi "đếm trên code mẫu của khoá"; hai dòng đầu (2/2/0, 2/2/2) suy ra từ thứ tự mới.
- Bỏ: lab, `migrate.ts`, đoạn code ghi kép, `BEGIN IMMEDIATE`, thư báo thu bị lỡ, ví dụ tách kiện.

## Phân vân

- 12987 ký tự, sát trần 13.000.
- Lab cũ chép trước rồi bật ghi kép; bài mới khuyên làm ngược lại. Thứ tự trong bảng mục 4 vì thế không trùng từng bước với lượt chạy lab cũ, dù các con số sau bước 3 khớp.

## Lượt sửa theo đọc thử (22/12)

Gate sau lượt sửa (cả 4 exit 0):

```text
arch-37-tach-database.md: 12987 ký tự, 2 svg -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0)
```

Đã sửa:
- Chép đơn cũ thuộc pha mở rộng: định nghĩa 1.3, đoạn ghi kép và ghi chú bước 2 của hình khớp nhau; pha chuyển chỉ còn là đổi đọc, khớp thứ tự "bật ghi kép trước, chép sau".
- Đơn lọt ở 2.1 đổi thành gói G; F chỉ còn nghĩa đơn lạ thừa ở mục 3.
- Tiêu đề hình thành "Ghi và đọc trước và trong ba pha".
- "khoá": "code mẫu của khoá học"; "khoá" chỉ còn nghĩa key, đặt tên **khoá đơn** cho cặp (mã gói, số kỳ) ở 2.1 và dùng xuyên suốt; "khoá ghi" thành "tạm dừng ghi".
- Bảng mục 4 thêm bước 4 "Kho chạy lại" (bù ở bước 6 cần kho chạy); ô quay về của bước đối chiếu điền "tắt ghi kép"; số bước ở đoạn dưới bảng và details đánh lại.
- Details dùng câu đề xuất "Giữ lại file database cũ vẫn có ích cho điều tra, nhưng từ bước 9 file đó không còn nhận đơn mới, nên không thể đọc lại ngay."
- Tự kiểm 3 thành "Nếu vẫn ghi kép, …". Ý chính đưa tiêu chí "đã đọc nơi mới qua một khoảng thời gian đã hẹn mà không cần quay về". Câu "Trong hình…" chuyển xuống sát hình.
- "Bên có quyền quyết định trạng thái" thành "kho, bên sở hữu trạng thái đơn" (theo bài 30) ở 2.2 và Tự kiểm 1.
- 1.3 nói rõ khi ghi kép: phần quản lý gói ghi bảng cũ, rồi gửi sang kho để kho ghi bảng mới.
- Chốt tên "danh sách kỳ đã trả tiền" (định nghĩa ở 1.1), bỏ "tập kỳ đã trả tiền".
- "Buổi thu tiền" định nghĩa ở lần dùng đầu (2.3).
- Để giữ dưới 13.000: bỏ dòng thứ ba bảng 1.4 (ví dụ E/F, vẫn còn ở mục 3), dòng "Ai ghi ngoài app?" của bảng CDC, câu "kiểm có chưa rồi mới ghi", rút câu 60% và đáp án Tự kiểm 2.

Không sửa: không có mục nào bỏ qua. Tham chiếu "Bài 30" về quyền sở hữu trạng thái đơn là suy từ bài 30 (kho sở hữu đơn), không có câu nào trong bài 30 nói riêng về trạng thái.
