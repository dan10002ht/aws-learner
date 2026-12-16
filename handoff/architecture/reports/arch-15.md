# Bài 15

## Gate

Theo thứ tự gate-arch.py, check-visuals.py, check-emoji.py, git diff --check. Đã render từng SVG bằng rsvg-convert -b white và xem từng PNG.

~~~text
arch-15-nghiep-vu-gap-database.md: 17665 ký tự, 4 svg, 4 nhãn -> PASS
exit=0
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 2, icon dùng 0
exit=0
OK: 1 file sạch emoji
exit=0
diff exit=0
~~~

## Lab trên Node 22.23.4

Theo thứ tự truoc, sau, test, bỏ kiểm changes trên bản sao tạm rồi chạy sau và test, khôi phục rồi chạy lại. Trích stdout, bỏ thời gian và stack.

~~~text
Invalid time value
gói=1, kỳ=0
gói=2, kỳ=6
Đã lưu số túi
Đã lưu thẻ
túi=1, thẻ=B, v=3
Invalid time value
gói=0, kỳ=0
gói=1, kỳ=6
Đã lưu số túi
Gói đã đổi hoặc không còn
túi=3, thẻ=A, v=2
ok 1 - lỗi ở kỳ 4 hoàn tác cả gói và ba kỳ đầu
ok 2 - từ chối bản cũ rồi áp lại riêng yêu cầu đổi thẻ
# pass 2
# fail 0
Invalid time value
gói=0, kỳ=0
gói=1, kỳ=6
Đã lưu số túi
Đã lưu thẻ
túi=3, thẻ=A, v=2
ok 1 - lỗi ở kỳ 4 hoàn tác cả gói và ba kỳ đầu
not ok 2 - từ chối bản cũ rồi áp lại riêng yêu cầu đổi thẻ
  error: 'Missing expected exception (Conflict).'
# pass 1
# fail 1
Invalid time value
gói=0, kỳ=0
gói=1, kỳ=6
Đã lưu số túi
Gói đã đổi hoặc không còn
túi=3, thẻ=A, v=2
ok 1 - lỗi ở kỳ 4 hoàn tác cả gói và ba kỳ đầu
ok 2 - từ chối bản cũ rồi áp lại riêng yêu cầu đổi thẻ
# pass 2
# fail 0
~~~

## Đối chiếu nguồn

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Repository cho truy cập kiểu tập hợp | using a collection-like interface for accessing domain objects. | https://martinfowler.com/eaaCatalog/repository.html |
| Unit of Work theo dõi đối tượng bị tác động | Maintains a list of objects affected by a business transaction | https://martinfowler.com/eaaCatalog/unitOfWork.html |
| Mapper tách hai hình dạng | moves data between objects and a database | https://martinfowler.com/eaaCatalog/dataMapper.html |
| Kiểm và ghi cùng giao dịch | the validation and the updates occur within a single system transaction | https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html |
| Giao dịch ngầm tự chốt | Automatically started transactions are committed when the last SQL statement finishes. | https://www.sqlite.org/lang_transaction.html |
| Giành quyền ghi sớm | IMMEDIATE causes the database connection to start a new write immediately | https://www.sqlite.org/lang_transaction.html |
| SQLite tuần tự hoá bên ghi | There can only be a single writer at a time to an SQLite database. | https://www.sqlite.org/isolation.html |
| Đếm dòng bị tác động | These functions return the number of rows modified, inserted or deleted | https://www.sqlite.org/c3ref/changes.html |

## Đề nghị OPENINGS.md

| 15 | Kiểm kê cuối tháng thiếu kỳ, log không giải thích | Gói còn lại khi ngày sai, hai biểu mẫu đổi số túi và thẻ |

## Giới hạn và chỗ chưa chắc

Lab dùng callback đồng bộ và kiểm soát thứ tự xen kẽ, chưa đo độ trễ hay tỷ lệ tranh chấp. Hai trách nhiệm mapping và repository cùng file. Không triển khai Unit of Work theo dõi đối tượng đầy đủ. Outbox dẫn tới msg-17-saga-outbox.
