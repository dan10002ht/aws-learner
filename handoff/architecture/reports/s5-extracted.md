# s5-extracted

Chạy từ labs/architecture/s5-extracted. Node 22.23.4 trên Apple M4. npm test (trích nguyên văn).

```text
    ok 17 - sau commit, lỗi tạo đơn không hoàn tác tiền và job không phát lại
ok 1 - đối chiếu s4 và s5 qua HTTP, SQLite, thư và cổng
ok 7 - Delivery slow
ok 8 - Delivery lost
ok 9 - Delivery dead
ok 10 - chặn chuyển khi lệch, bù ba đơn, đổi đọc, quay lại và ngừng ghi cũ
# tests 33
# pass 33
# fail 0
# duration_ms 2709.455875
```

17 kịch bản cùng UUID, đối chiếu từng request cả JSON, HTTP, thư, trừ tiền, gói, lịch và đơn đọc từ kết nối thứ hai. H17 dùng trigger bền bên Delivery do TEMP chỉ có tác dụng trên kết nối của người đặt. Lỗi trả về cố định như fixture s4. Test riêng dừng tiến trình thật, trì hoãn lần ghi đầu 450 ms hoặc cắt socket sau INSERT trước khi trả phản hồi. Hai ca sau thấy 2 POST, 1 đơn, 1 lượt trừ, kể cả sau khi lần ghi chậm về. Hạn mỗi POST 200 ms, chờ 20 ms trước lần thử thứ hai, khoá gói:kỳ được kiểm trên HTTP và UNIQUE trong SQLite. Đồng bộ để giữ thứ tự sau commit rồi mới gửi mail, trả lỗi job ngay khi không xác nhận được.

## Khác s4

| Phép đếm hoặc hành vi | s4 | s5 |
|---|---|---|
| src, test, script gốc kể cả package.json (wc -l) | 532 + 444 + 69 = 1.045 | 618 + 558 + 213 = 1.389 |
| Tiến trình Node phục vụ, file mặc định | 1, trong bộ nhớ | 2, subscriptions.sqlite và delivery.sqlite |
| Lời gọi mạng nội bộ cho 1 kỳ thu thành công, cổng giả | 0 | 1 POST, tối đa 2 nếu thử lại |
| 17 kịch bản HTTP | mốc | 0 khác biệt |
| Khi Delivery chết | không thể dừng riêng | job 500 delivery failed, kỳ paid, thiếu đơn nếu chưa ghi, thiếu thư, dừng phần còn lại của lượt |
| Lỗi ghi bất kỳ | trả chuỗi lỗi SQLite | lỗi Delivery quy về Error: delivery failed |
| Khoá đơn | id tự tăng | id cục bộ có thể đổi khi copy, định danh nghiệp vụ theo gói và kỳ |
| Đọc đơn | không có route khách | CLI read cho kho, không thêm route khách |

node measure.ts, 10 lượt nóng rồi 100 lượt tuần tự, mỗi lượt tạo một gói mới ngoài giờ đo, chỉ kỳ 1 đến hạn. Đo hàm chargeDueCycles, hạng 50 và 95 như Bài 2. Cả hai dùng SQLite trong RAM cho gói, s4 ghi đơn trong RAM, s5 ghi file tạm qua HTTP. Chênh p50 +0,655 ms, p95 +1,329 ms, gồm cả ghi đĩa và phần đổi mã, không phải p95 riêng của mạng hay phân vị của hiệu từng cặp.

```text
v22.23.4 darwin arm64 Apple M4
version p50_ms p95_ms orders
s4 0.090 0.103 110
s5 0.745 1.432 110
```

## Chuyển trên bản sao

seed, copy, dual, dừng Delivery, sell 3, khởi động lại cùng file, check (exit 2), read-new bị chặn, read, repair, read-new, read, sell, check, contract, sell, check. Một số dòng stdout.

```text
sold=3 deliveryErrors=3
paid=5 old=5 new=2 missing=3 extra=0 changed=0 legacyGap=0 duplicates=0 diff=3
source=old orders=5
paid=5 old=5 new=5 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
dual -> read-new
source=new orders=5
paid=6 old=6 new=6 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
read-new -> new
paid=7 old=- new=7 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
```

37. SELECT count(*) ở bảng cũ sau cùng vẫn 6. Dừng writer s4 trước dual, bù khoảng trống copy. Chỉ một người chạy chuyển pha, tạm dừng job thu và chờ hết lượt đang chạy khi chốt. BEGIN IMMEDIATE giữ khoá ghi app cả khi đọc mạng, không có snapshot chung hai kho. Không hỗ trợ hai bên sửa trạng thái, kho lớn hoặc cập nhật/xoá đồng thời. Sau contract bỏ qua bảng cũ, không rollback một bước. Không có tác vụ tự bù hay gửi bù mail. Chỉ dùng dữ liệu giả, loopback không auth, API cũ chưa giới hạn body, có lỗi trả String(e), bảng tạm Billing mất khi restart. Mỗi app phải dùng đúng cặp file.

38. Đo riêng danh sách vì không gọi Delivery. Đừng lấy ngưỡng 5 ms của admin so với job. Sự cố có thể thêm khoảng 420 ms chờ theo timer, không phải cận trên thời gian thực.

41. Đặt câu hỏi ai quyết định một kỳ phải có một đơn, ai được đổi trạng thái và ai sở hữu khoá. Giữ cổng giả tách khỏi kết luận về thanh toán thật.

42. Mốc nghiệm thu từng bước gồm test so hành vi, thử mất phản hồi, kiểm tra cả hai chiều với paid, chặn đổi đọc khi lệch, diễn tập quay về trước contract. Quét import không phát hiện được phụ thuộc HTTP.

Kiểm cuối với hai tiến trình độc lập trên 4100 và 14372, tạo gói qua HTTP rồi POST /jobs/charge trả {"ok":true}. CLI in dòng sau.

```text
paid=1 old=- new=1 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
```

Đã chạy lại npm test 33/33 sau khi ghi rõ kiểu thông báo IPC trong test. TypeScript strict noEmit qua với @types/node@22 ở thư mục tạm, gồm cả lab 38. Bộ type của web thiếu node:sqlite. mr-pattern-scan của Avada chỉ xét JS dưới packages và extensions, không bao phủ lab TypeScript. Đã xem lại chỗ ghi lặp, phạm vi SQL, HTTP và dữ liệu giả thủ công.
