# Báo cáo bài 20

Phần chữ có 12922 ký tự sau khi bỏ SVG. Hai hình đã render bằng `rsvg-convert -b white` và xem PNG: hình hai cột "Khách huỷ / Huỷ do thu lỗi" (vẽ lại, thêm tờ Người, tờ kết quả kỳ còn lại và điểm nóng) và step-flow bốn bước "một kỳ bị thu hai lần" (giữ, đổi nhãn thành "Tác vụ thu tiền / Cổng / Lịch").

Thay đổi chính: bỏ lab, lệnh, output, trigger, hộp đoán trước; nêu hai luật huỷ ở 1.1 trước khi dùng; định nghĩa event storming + năm bước + bảng sáu loại giấy ở 1.3; bảng lệnh khác sự kiện ở 1.4; mục 3 giữ ca ngày 15/22 (3 so với 4 kỳ, 1 so với 2 thư huỷ) nhưng nói rõ cơ chế đọc danh sách một lần; mục 4 dán ca ngày 22 từng tờ, đổi chi tiết sang "thu được nhưng ghi lỗi", gọi tên idempotency key một lần trong `<details>`. Một tên xuyên suốt: "tác vụ thu tiền", "Khách huỷ", "Huỷ do thu lỗi", "chính sách" (không dùng "luật" trên giấy), "lịch" chỉ nghĩa bảng trạng thái các kỳ.

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-20-event-storming.md
arch-20-event-storming.md: 12922 ký tự, 2 svg -> PASS
(exit 0)
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-20-event-storming.md
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
(exit 0)
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-20-event-storming.md
OK: 1 file sạch emoji
(exit 0)
$ git diff --check
(exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ | 7 | 7 |
| Tác vụ thu tiền | 7 | 7 |
| Cổng thanh toán (cổng) | 7 | 7 |
| Thu lỗi | 12 | 12 |
| Đang nợ | 12 | 12 |
| Event storming | 26 | 28 |
| Sự kiện | 34 | 34 |
| Điểm nóng | 37 | 37 |
| Ranh giới ứng viên | 38 | 38 |
| Lệnh, người thực hiện, chính sách, hệ thống ngoài | 43 | 46 |
| Chỗ nối | 99 | 99 |
| Chốt danh sách | 101 | 101 |
| Nhật ký chạy (log) | 113 | 113 |
| Lịch (bảng trạng thái các kỳ) | 150 | 150 |
| Idempotency key | 187 | 187 |
| Phản ví dụ | 228 | 233 |

## Còn phân vân

- Luật "thu lỗi tổng cộng 3 lần trên một gói" theo LAB-DOMAIN (đếm trên gói, không theo kỳ). Bản cũ có điểm nóng về cách đếm "lần"; đã bỏ để bài không lan sang hai câu hỏi.
- Bảng mục 3 giữ số đo của lab cũ (3/4 kỳ, 1/2 thư huỷ, kỳ còn chờ giao 3/2) nhưng trình bày như phép đếm trên mô hình; hộp "Chưa đo" nói rõ chưa đo trên gói thật.

## Lượt sửa theo đọc thử (22/12)

- 1.1 nêu cơ chế: tác vụ thu tiền chọn kỳ "chờ giao" đã đến hạn, kho chỉ đóng túi cho kỳ đã thu. 1.2 nói rõ kỳ 4 của gói huỷ do thu lỗi vẫn được thu tiền ngay sau lúc huỷ, nên mới có túi lên xe; mục 3 giải thích vì sao (danh sách đọc một lần) và thêm dòng "Túi đóng sai, nếu lần thu kỳ 4 thành công: 0 / 1".
- Idempotency key không còn gọi là chính sách; ghi rõ đó là quy ước giữa tác vụ thu tiền và cổng, không có sự kiện kích hoạt.
- Bảng ở 2.2 áp đúng vào tình huống "cổng báo đã thu kỳ 2 lúc 15:05, năm phút sau giờ chốt"; bỏ "chữ ký nhận hàng", bằng chứng phía kho là túi đã bàn giao cho bên vận chuyển. Giải thích "chốt danh sách" ngay tại chỗ.
- Hình hai cột ghi chú là được xoay dọc (thời gian từ trên xuống).
- "Ca A/B" đổi thành "tình huống A/B"; mọi chỗ "ca" nghĩa là tình huống đã đổi, bài không còn chữ "ca". "Chỗ bàn giao việc" đổi thành "chỗ nối", "bàn giao" chỉ còn nghĩa giao túi cho bên vận chuyển.
- "Cổng thanh toán" định nghĩa ở lần đầu (dòng 7), các chỗ sau gọi "cổng".
- Thống nhất tên: "người thu tiền", "nhân viên chăm sóc khách", "thu lỗi" (định nghĩa: ngân hàng từ chối thẻ); "từ chối" chỉ còn dùng cho lệnh.
- Viết lại bước 5 của 1.3 (khoanh cụm) và đoạn mở mục 3 (hai tình huống, mỗi tình huống một gói riêng).
- Để vừa 13.000 ký tự: gộp mục 2.3 còn một đoạn, bỏ link [[arch-19-subdomain-ngon-ngu-chung]] ở Đi sâu, rút gọn vài câu ở mục 5 và Tự kiểm.
