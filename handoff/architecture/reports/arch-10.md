# Báo cáo bài 10 — Thiết kế interface của module

Phần chữ có 12963 ký tự sau khi bỏ SVG. Đã bỏ lab, lệnh chạy, output, hộp đoán trước, phần kiểm `arguments.length` và cờ thừa `preview`, phần dữ liệu cũ và chi phí tra cứu theo lô. Giữ: hàm `bill` bảy tham số với hai cờ đảo, `collect({ id, number })`, Parnas 1972, Ousterhout chương 6, iSAQB LG 03-07/03-10, bảng chín điều (9 − 6 = 3, 2 × 6 = 12), 18,90 × 100 = 1889,9999999999998 nên làm tròn xuống ra 1.889 (đã chạy lại trong Python để kiểm), bảng đổi sang làm tròn gần nhất 2 so với 0+1, ca `throw` đổi thành `return;` tạo đơn giao cho thẻ bị từ chối.

Hình: giữ hình chín ô (đổi "Nơi gọi" thành "Chỗ gọi" cho khớp chữ); giữ ab-toggle hai nhánh, đổi nhãn "await admin / Dừng giao hàng / Giao kỳ s3/1" thành "Nút Thu ngay chờ collect / Không tạo đơn giao / Tạo đơn giao cho Chi". Đã render bằng `rsvg-convert -b white` và xem PNG.

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-10-interface-module.md
arch-10-interface-module.md: 12963 ký tự, 3 svg -> PASS
(exit 0)
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-10-interface-module.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
(exit 0)
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-10-interface-module.md
OK: 1 file sạch emoji
(exit 0)
$ git diff --check
(exit 0, không output)
```

## Thuật ngữ

Số dòng tính từ dòng tiêu đề, kể cả dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Interface, module | 1 (tiêu đề) | 36–38 |
| Gói đăng ký, kỳ | 7 | 7 |
| Cổng thanh toán | 7 | 7 |
| Cent, luật làm tròn xuống | 9 | 9 |
| `toFlooredCents` | 21 | 21 (chú thích: tính tiền, chưa trừ), 45 |
| Biên lai, đơn giao | 10 | 10 |
| Job buổi sáng, nút Thu ngay | 13 | 13 |
| Cờ | 15 (tiêu đề mục) | 26 |
| Billing | 36 | 36 |
| Chữ ký hàm | 38 | 38 |
| Information hiding | 49 | 49 |
| Độ sâu, module sâu, module nông | 53 (tiêu đề mục) | 55–61 |
| Log | 69 | 69 (nhật ký chương trình), 102 |
| `Declined` | 84 | 94 |
| Transaction | 98 (tiêu đề mục) | 103 |
| Mối quan tâm xuyên suốt | 100 | 100 |
| Người trực sự cố | 102 | 102 |
| `recordPayment`, hàm điều phối | 103 | 103 |
| Đối soát | 105 | 105 |
| Adapter | 235 | 235 |

Chỗ còn lệch: dòng 100 nói "mở transaction" ba dòng trước định nghĩa ở dòng 103 (cùng một mục, ngay dưới tiêu đề có chữ transaction).

## Còn phân vân

- Bảng mục 4 dùng 1.889 cent theo luật làm tròn xuống hiện hành; mục 3 mới nói tới đổi sang 1.890. Hai chỗ nhất quán nhưng người đọc có thể hỏi vì sao không sửa luôn.
- Đã đổi "người gọi" thành "chỗ gọi" ở mọi nơi cho một thứ một tên; câu ý chính vì vậy đọc hơi máy móc.

## Sau lượt đọc thử của người mới

Đã sửa: đổi `chargeWithFlooredCents(c.price, c)` thành `const cents = toFlooredCents(c.price)` ở cả hai đoạn code, có chú thích "tính tiền, chưa trừ" (giả định hàm bài 5 sau khi đổi tên nhận giá và trả số cent; nếu bài 5 vẫn trả object `{ amount, cents }` thì cần khớp lại); log: một lần thu hỏng ra hai dòng chứ không phải ba; "bảy điều" thành bảy tham số kèm chín quy ước (mục 3); hàm điều phối nêu rõ là `recordPayment` chạy sau khi `collect` trả `"paid"`; mục 5 tách hai phương án (billing đọc email nhận biên lai đã lưu, hoặc tham số `receiptTo`); thêm ngữ cảnh "màn xem giá vẫn gọi hàm thu với cờ xem thử"; thêm câu nối ở luật 1, mục 3 và mục 4 rằng bảng dùng luật làm tròn xuống hiện hành.

Để giữ dưới 13.000 đã cắt: câu màn xem giá cuối 2.1 (trùng mục 5), câu cuối hộp Nguồn iSAQB, rút gọn hộp Chưa đo, câu Ousterhout và hình dung quầy giữ đồ.
