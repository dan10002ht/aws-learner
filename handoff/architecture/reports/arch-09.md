# Báo cáo bài 9 — Pattern bọc ranh giới

Phần chữ có 12907 ký tự sau khi bỏ SVG (trần 13.000, hơi quá mức nhắm 12.500). Đã bỏ toàn bộ lab, lệnh chạy, output, hộp đoán trước, mở bài "Chọn B". Giữ: ví dụ cổng A đổi `cents` sang `amount`, adapter B dịch lỗi `Refused`, mã lỗi `D05` lọt ra ngoài, factory ở composition root, bảng đếm file 2 so với 1, ca thử lại thu hai lần 1.890 × 2 = 3.780, nguồn Fowler (Gateway) và AWS Builders' Library. Cắt: phép đo thời gian decorator 800/200/100 ms, ví dụ 425/5 cent, bảng câu hỏi review, phần dữ liệu cũ trong hàng đợi.

Hình: giữ ab-toggle "Gọi thẳng | Qua adapter" (đổi nhãn renew/resumeDebt thành Gia hạn/Trả nợ, adaptA thành Adapter A); giữ sơ đồ thời gian thử lại nhưng đổi từ step-flow sang SVG tĩnh để bớt chữ step-note, nhãn "retry" thành "Decorator thử lại", mũi tên hết hạn chờ vẽ đứt. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG.

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-09-pattern-ranh-gioi.md
arch-09-pattern-ranh-gioi.md: 12907 ký tự, 3 svg -> PASS
(exit 0)
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-09-pattern-ranh-gioi.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
(exit 0)
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-09-pattern-ranh-gioi.md
OK: 1 file sạch emoji
(exit 0)
$ git diff --check
(exit 0, không output)
```

## Thuật ngữ

Số dòng tính từ dòng tiêu đề, kể cả dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Pattern | 1 (tiêu đề) | 49 |
| Gói đăng ký, kỳ | 7 | 7 |
| Cổng thanh toán | 5 (tiêu đề mục) | 7 |
| Mã thẻ (`token`), cent, cổng A | 7 | 9 |
| Gia hạn, trả nợ, "nợ" (`past_due`) | 11 | 11–12 |
| API | 16 | 16 |
| Thu trước nhiều kỳ | 27 | 27 |
| Lớp bọc | 31 (tiêu đề mục) | 33 |
| Interface | 37 | 37 |
| `Charge` | 37 | 37–40, 47 |
| Adapter, adapter A | 49 | 49 |
| Facade | 51 (tiêu đề mục) | 53 |
| Cổng B | 72 | 72 |
| Mã `D05` | 88 | 88 |
| Proxy, decorator | 92 (tiêu đề mục) | 96–97 |
| Hết hạn chờ | 97 | 97 |
| Chữ ký hàm | 99 | 99 |
| Decorator thử lại | 101 | 101 |
| Factory | 103 (tiêu đề mục) | 105 |
| Composition root | 113 | 113 |
| Sổ thu | 160 | 160 |
| Mã lần thu, tính luỹ đẳng, khoá idempotency | 183 | 183 |
| Đối soát | 188 | 188 (trong câu: so với sổ của cổng) |
| Coupling | 236 | 236 |

"log", "import", "nhánh" coi là từ quen với dev backend, không giải thích.

## Còn phân vân

- 12907 ký tự, sát trần. Nếu cần xuống 12.500 thì cắt tiếp mục 5 trường hợp facade.
- Bảng mục 4 và hình thời gian ngay trên nói cùng một chuỗi bốn bước; giữ cả hai vì brief đòi bảng từng lượt, hình là hình cũ còn khớp.

## Sau lượt đọc thử của người mới

Đã sửa: giải thích `D05` là mã "thẻ hết tiền" và giả định adapter A trả nguyên mã gốc ra ngoài; tiêu đề 2.3 thành "Factory tạo đúng adapter ở một chỗ"; "màn xem biên lai phải gọi ba hàm"; viết lại câu adapter/facade cùng đổi interface; viết lại câu lỗi sai định dạng thành "lỗi do chính code của tiệm gửi số tiền sai định dạng"; ví dụ "mua hai món" thay bằng hai gói cùng giá 18,90 thu cùng ngày bằng một thẻ; giải thích "thu trước nhiều kỳ"; mục 5 ghi rõ trường hợp thứ hai nói về facade "lấy biên lai của kỳ"; thêm câu `Charge` chỉ báo kết quả lần thu, trạng thái kỳ và gói do gia hạn quyết định.

Để giữ dưới 13.000 đã cắt: câu "cả hai chỗ chỉ cần biết một điều", link ds-22, câu thừa trong đáp án Ôn lại và trong khối details mục 4, rút gọn hình dung ổ chuyển và đáp án tự kiểm 1.
