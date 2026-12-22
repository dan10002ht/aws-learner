# Bài 26 — Kiểm tra bản viết lại (khuôn 22/12)

Phần chữ có 12936 ký tự sau khi bỏ SVG (sau lượt sửa theo đọc thử). Có 1 hình: step-flow bốn mốc của một lần thu (giữ từ bản cũ, nhãn "Việc thu tiền / Cổng / Database / Thư", "trừ tiền / lưu gói, sáu kỳ / ghi đơn giao / gửi thư"). Bỏ hình "Ai quyết định và ai thực hiện" vì toàn tên hàm lab. Đã trích `<svg>`, render `rsvg-convert -b white` và xem PNG: nhãn không đè đường, "Việc thu tiền" canh trái để không tràn mép.

Giữ từ bản cũ: ca kỳ đã thu mà thiếu đơn, chạy lại vẫn không có đơn vì chỉ chọn kỳ chờ thu / thu lỗi; đoạn `record` trả `CyclePaid` / `SubscriptionCancelled` / `PaymentDeclined`; lý do gói chọn tên event; `saveAndPublish` hai dòng và ca đảo thứ tự; ví dụ domain service chia tiền bù; phép thử "bỏ mạng và database"; đếm 3 so với 8 câu ghi, đơn còn thiếu 1 ở cả hai cách; ba trường hợp khi nào không dùng; nguồn Evans tr. 13–14. Bỏ: lab, lệnh, output, H17, trigger, `BEGIN IMMEDIATE`, hộp đoán trước, hộp "Suy luận". Thêm: 1.4 domain event khác integration event, 1.5 application service khác domain service, 2.2 transactional outbox giải thích bằng ví dụ.

## Kết quả bốn gate

~~~
arch-26-domain-event-service.md: 12936 ký tự, 1 svg -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không output
~~~

## Thuật ngữ

Số dòng tính từ dòng tiêu đề, kể cả dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ, ba trạng thái kỳ | 7 | 7 |
| việc thu tiền | 9 | 9 |
| đơn giao, luật 1 | 11 | 11 |
| bộ đếm lỗi, thư thu lỗi / thư huỷ, luật 2 | 12 | 12 |
| Giao hàng (phần app), aggregate | 14 | 14 |
| domain event | 1 (tiêu đề) | 29 |
| lệnh (khác event) | 31 | 31 |
| `record`, `payment: Money \| null` | 33 | 33, 36 (chữ ký) |
| `#applyResult` | 39 (code) | 39 (chú thích) |
| `CyclePaid`, `SubscriptionCancelled`, `PaymentDeclined` | 29, 40–42 | 29, 46 |
| listener | 53 | 53 |
| integration event, message | 55 (tiêu đề mục) | 57 |
| application service, `chargeDueCycles`, `saveAndPublish` | 1 (tiêu đề), 69 | 69 |
| domain service | 1 (tiêu đề) | 71 |
| value object | 71 | 71 |
| transaction | 90 | 90 |
| khoá lạc quan, phiên bản gói | 99 | 99 |
| idempotency (khoá chống trùng khi gọi cổng) | 99 | 99 |
| transactional outbox | 130 | 130 |
| nhất quán sau (eventual consistency) | 213 | 213 |

Coi là dev đã biết: database, Kafka, RabbitMQ, hàng đợi, class, `await`.

## Tự đọc lại như người mới (lượt đầu)

- "Phiên bản" trong bảng 1.4 (phiên bản message) trùng chữ với "phiên bản gói": đổi thành "giữ chạy được cho bên nhận cũ".
- "Kho" và "Giao hàng" tách nghĩa: kho là nơi đóng hàng, Giao hàng là phần app quản lý đơn (nêu ở 1.1).

## Lượt sửa theo đọc thử (22/12)

| Góp ý | Đã sửa |
|---|---|
| `repo.save(sub)` thiếu `await` | `await repo.save(sub);` và thêm câu "Thiếu `await` ở dòng đầu, listener có thể chạy trước khi lưu xong." |
| Lưu bị từ chối sau khi cổng đã trừ tiền → trừ tiền hai lần | 2.1 thêm: ở cả hai thứ tự, lưu bị từ chối thì kỳ vẫn chờ thu, sáng mai gọi cổng lần nữa và khách bị trừ hai lần; chặn bằng khoá chống trùng (mã gói + số kỳ) gửi kèm mỗi lần gọi cổng (idempotency, trỏ Đi sâu ds-21). Mục 4 "Đổi một chi tiết" nêu cả trừ tiền hai lần lẫn 2 đơn |
| "listener đang cầm gói" mâu thuẫn `publish(sub.id, sub.email, event)` | Đổi thành `publish(sub, event)` (đưa kèm cả gói); 1.4 viết "listener nhận kèm cả gói (mục 2.1) và tự lấy mã gói, địa chỉ, số túi" |
| Cột "Hàm làm hết" mà ghi 2 nơi biết ngưỡng | Cách cũ tả lại: "hàm thu tiền ghi kỳ, ghi gói, ghi đơn rồi gọi hàm gửi thư; cả hai hàm cùng tự đọc bộ đếm lỗi"; cột đổi tên "Cách cũ", ô "2 (hàm thu tiền, hàm gửi thư)" |
| `repo` vs `store`; chữ ký `record` | Đoạn code dùng `store` (mục 2.3 cũ) đã bỏ, chỉ còn `repo`. Code `record` mở bằng chữ ký `record(number: number, today: string, payment: Money \| null): DomainEvent` (code 9 dòng) |
| Luật 2 nêu trước thư thu lỗi | "Mỗi lần thu lỗi, bộ đếm lỗi của gói tăng 1 và khách nhận thư báo thu lỗi. Lần thứ 3 thì huỷ gói và gửi thư huỷ thay cho thư thu lỗi." |
| "Sau bước 2" mơ hồ | "Sau khi lưu gói (bước 2 trong hình)" |
| Câu sau bảng mục 4 | "Event tạo ở lượt 2 chỉ nằm trong bộ nhớ, nên mất ngay khi câu ghi đơn ở lượt 4 lỗi; lượt 5 không còn gì để ghi đơn." |
| "dải xanh"; transaction dùng trước khi giải thích | "dải xanh lá" ở chữ và step-note; định nghĩa transaction chuyển lên câu đầu 2.1, trước đoạn code |
| Một tên | `desc` SVG "lịch" → "sáu kỳ"; nhãn SVG "lưu gói, sáu kỳ"; cột SVG "Việc thu tiền". 1.5 nói một lần: việc thu tiền là application service, trong code là `chargeDueCycles`, dùng hàm phụ `saveAndPublish` |
| :125 đơn giao là aggregate riêng | 2.2: "Đơn giao là một aggregate riêng (Bài 25 để nó ngoài gói, chỉ giữ mã gói và số kỳ), nên cách này phá quy ước…" |

Để giữ dưới 13.000 ký tự, cắt chỗ trùng: bỏ hẳn mục 2.3 cũ (vòng lặp `chargeDueCycles` lặp lại ý của 1.5; câu "không phải hàm nào ngoài class cũng là domain service" chuyển vào 1.5), bỏ hàng "Thử bằng" của bảng 1.5, rút mục 3, hộp Nguồn, các trường hợp ở mục 5, đáp án tự kiểm.

## Chỗ còn phân vân

- Chỉ còn 1 hình; thêm hình sẽ không cắt được chữ đủ để giữ dưới 13000.
- Ví dụ domain service (chia tiền bù) là yêu cầu giả định; bài nói rõ đây là ví dụ.
- Câu Ôn lại vẫn nói "theo quy ước mỗi lần lưu chỉ sửa một aggregate", còn 2.2 có ngoại lệ ghi đơn cùng transaction và nói rõ là phá quy ước; tôi để nguyên vì hai chỗ không mâu thuẫn.
- 12936 ký tự, sát trần 13000.
