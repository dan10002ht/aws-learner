# Bài 20

## Gate

Chạy gate-arch.py, check-visuals.py, check-emoji.py trên riêng bài và git diff --check (exit 0, không in gì). Đã xem PNG của cả hai hình bằng rsvg-convert -b white gồm bốn bước và toàn cảnh trùng bước cuối. mr-pattern-scan origin/main thấy 0 file vì file mới chưa được Git theo dõi.

```text
arch-20-event-storming.md: 17654 ký tự, 2 svg, 2 nhãn -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
```

## Lab

Node 22.23.4, npm run --silent truoc, sau, thu. Chạy lại sau trên bản sao mktemp khi thay dòng in trong rows.forEach bằng “Đã UPDATE subscriptions” rồi chép lại file gốc. Chỉ ghi stdout.

```text
Kỳ 1 thu lỗi | past_due | Thu tiền không thành công
Kỳ 2 thu lỗi | past_due | Thu tiền không thành công
Kỳ 3 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Gói: cancelled | lỗi: 3 | charges: 0 | outbox: 3
Kỳ: failed failed failed scheduled scheduled scheduled
Kỳ 1 thu lỗi | past_due | Thu tiền không thành công
Kỳ 2 thu lỗi | past_due | Thu tiền không thành công
Kỳ 3 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Kỳ 4 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Gói: cancelled | lỗi: 4 | charges: 0 | outbox: 4
Kỳ: failed failed failed failed scheduled scheduled
Gói: active | lỗi: 0 | charges: 1 | outbox: 0
Kỳ: scheduled scheduled scheduled scheduled scheduled scheduled
Gói: active | lỗi: 0 | charges: 2 | outbox: 1
Kỳ: paid scheduled scheduled scheduled scheduled scheduled
--- Bản hỏng ---
Đã UPDATE subscriptions
Đã UPDATE subscriptions
Đã UPDATE subscriptions
Đã UPDATE subscriptions
Gói: cancelled | lỗi: 4 | charges: 0 | outbox: 4
Kỳ: failed failed failed failed scheduled scheduled
--- Khôi phục ---
Kỳ 1 thu lỗi | past_due | Thu tiền không thành công
Kỳ 2 thu lỗi | past_due | Thu tiền không thành công
Kỳ 3 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Kỳ 4 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Gói: cancelled | lỗi: 4 | charges: 0 | outbox: 4
Kỳ: failed failed failed failed scheduled scheduled
```

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Cùng khám phá nghiệp vụ | EventStorming is a flexible workshop format for collaborative exploration of complex business domains. | https://www.eventstorming.com/ |
| Brandolini khởi xướng năm 2013 | In 2013, Alberto came up with the EventStorming idea. | https://www.eventstorming.com/book/ |
| Sự kiện có nghĩa với nghiệp vụ | A Domain Event is something meaningful happened in the domain. | https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html |
| Dán sự kiện theo thời gian | Place all of them on your modeling surface (the convention is to use orange stickies for this purpose) according to a timeline. | https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html |

s0-crud/src/jobs/charge.ts đọc danh sách một lần, đọc lại bộ đếm mỗi lần lỗi và gọi cổng trước khi ghi kỳ. gateway.ts chỉ ghi khoản thu thành công, mailer.ts giữ thư trong bộ nhớ. routes/subscriptions.ts huỷ cả kỳ scheduled khi khách tự huỷ.

## Đề nghị cho OPENINGS.md

| 20 | Hai tờ giấy nhớ trùng chữ trên tường | Khách yêu cầu huỷ và thu lỗi đủ ba lần cho cùng trạng thái gói nhưng lịch còn lại khác nhau |

## Chỗ chưa chắc

Màu giấy, bảng quyết định và cách làm một mình là cách áp dụng của bài. Không suy ra thư đã tới khách từ outbox. Ca chặn ghi là lỗi chủ động tạo ở SQLite trong bộ nhớ, cổng giả không đại diện cổng thật.
