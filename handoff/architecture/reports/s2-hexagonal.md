# s2-hexagonal — số liệu cho bài 14

Theo [bài gốc của Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture), mỗi port mô tả một cuộc hội thoại có mục đích. HTTP dịch yêu cầu thành lời gọi hàm. Test có thể gọi đúng hàm đó trực tiếp. Ở chiều ra, một adapter SQLite đáp ứng ba nhu cầu lưu trữ. Chỉ main.ts chọn các bản triển khai và mở server.

## Từ s1 sang s2

Đếm dòng vật lý bằng wc -l, gồm cả comment và dòng trắng. Đường dẫn tương đối từ src/. Cột cuối có file dùng chung nhiều hàng nên chỉ cộng mỗi file một lần ở dòng tổng.

| File s1 | Dòng s1 | Đích trong s2 và số dòng |
|---|---:|---|
| routes/subscriptions.ts | 101 | app/subscriptions.ts 93, SQL sang adapters/sqlite.ts, mã phản hồi sang adapters/http.ts |
| routes/admin.ts | 29 | app/admin.ts 23, SQL sang adapters/sqlite.ts |
| jobs/charge.ts | 53 | app/charge.ts 26, đọc và ghi sang adapters/sqlite.ts |
| db.ts | 40 | app/types.ts 18, adapters/sqlite.ts 98 gồm cả SQL từ ba file trên |
| server.ts | 31 | adapters/http.ts 54 và main.ts 17 |
| gateway.ts, mailer.ts | 8 + 5 | adapters/gateway.ts 8, adapters/mailer.ts 5 |
| pricing.ts, status.ts | 22 + 9 | app/pricing.ts 22, app/status.ts 9 |
| Chưa có hợp đồng riêng | 0 | app/ports.ts 31 |
| Tổng src/ | 298 dòng, 9 file | 404 dòng, 12 file (+106 dòng, 35,6%) |

Đếm mỗi khai báo import một lần, kể cả import type. Để so được hai bản, xếp routes, jobs, pricing, status của s1 vào nhóm nghiệp vụ, server, db, gateway, mailer vào nhóm adapter. S1 còn SQL và mã HTTP ngay trong nghiệp vụ nên số import chỉ phản ánh phụ thuộc giữa file.

| Chiều import | s1 | s2 |
|---|---:|---:|
| Nghiệp vụ → adapter | 6 | 0 |
| Nghiệp vụ → Node (crypto) | 1 | 0 |
| Adapter → nghiệp vụ | 3 | 6 (5 chỉ kiểu, 1 runtime) |
| Nội bộ nghiệp vụ | 7 | 10 |
| Adapter → Node | 2 | 2 |
| main → nghiệp vụ / adapter / Node | 0 / 0 / 0 | 3 / 4 / 1 |
| Tổng | 19 | 26 |

Muốn tìm câu INSERT đơn giao từ job, ở s1 chỉ mở jobs/charge.ts. Ở s2 lần theo app/charge.ts → app/ports.ts → main.ts → adapters/sqlite.ts, tổng cộng 4 file nếu kiểm cả hợp đồng và nơi nối. Riêng phần HTTP và khởi động tăng từ 31 lên 71 dòng. Các chuỗi lỗi trong app phải khớp với switch của HTTP, lỗi chưa phân loại sẽ rơi vào 409. Hình dạng dữ liệu vẫn dùng tên trường như failed_count để giữ nguyên JSON và tránh dựng mapper trước bài 15.

## Port phía ra

| Port | Mục đích và lý do thay được |
|---|---|
| Subscriptions | Lưu đăng ký, lịch và trạng thái của khách. Test dùng một đăng ký và mảng kỳ để kiểm giới hạn bỏ liên tiếp. |
| Administration | Liệt kê, tra kỳ tới và bỏ các kỳ scheduled. Dùng lại find và plan. Admin giữ cách bỏ kỳ riêng và N+1. |
| Billing | Đọc các kỳ tới hạn một lần, đọc lại bộ đếm, ghi kết quả thu. Test quan sát thứ tự ghi mà không cần trigger. recordPayment vẫn ghi ba câu riêng, có thể hỏng giữa chừng. |
| CollectPayment | Thu theo token và cent. Test phân biệt thẻ bị từ chối với Promise bị reject do mạng. |
| Notify | Báo khách theo địa chỉ và tiêu đề. Test quan sát thứ tự gửi so với ghi. |
| NewId | Cấp mã đăng ký. main dùng randomUUID, test trả sub-1. |

Không thêm interface cho đầu vào vì các hàm use case đã là API gọi trực tiếp được. Ngày chạy job là tham số. Tính giá và kiểm chuỗi kỳ là hàm thuần. Ghi đơn giao đi cùng kết quả thu thành công, chưa cần adapter riêng. Giữ nguyên thứ tự ghi, không thêm transaction, khoá, retry hay domain event.

## Kiểm chứng

Chạy ở từng thư mục trên Node 22.23.4. npm start tại s1 và s2 với DB_FILE=:memory: trả HTTP 200 và [] khi GET /admin/subscriptions trên 127.0.0.1:4100. S2 cũng qua check-imports.ts và 13/13 trên Node 22.18.0. TypeScript 5.9.3 strict, noEmit, erasableSyntaxOnly qua với @types/node 22 cài ở thư mục tạm. mr-pattern-scan origin/main xét 0 file, đã rà TypeScript thủ công.

Bộ dùng chung ở s1-clean/test/compare.ts khởi động s0 và bản được chọn, so status, JSON, ba bảng dữ liệu, outbox và charges sau từng bước. S2 cần cả hai thư mục bên cạnh để chạy bộ này. Riêng test/use-cases.test.ts chỉ import app và công cụ test của Node.

| Phép đo tại s2, 7 lần chạy riêng từng file | Test qua port | Test qua HTTP |
|---|---:|---:|
| Lệnh sau node --test | test/use-cases.test.ts | test/behavior.test.ts |
| Kịch bản | 5 | 7 và 1 test cha |
| Trung vị # duration_ms | 58,373 | 139,626 |
| Min – max (ms) | 54,681 – 60,668 | 136,049 – 141,458 |

Thời gian gồm chi phí khởi động test runner. Hai bộ khác số ca và phạm vi nên không suy ra độ trễ của một request từ chênh lệch này. Test qua port dài 108 dòng so với 45 dòng test/app.test.ts của s1, gồm cả hai bộ giả. Script kiểm import thêm 16 dòng.

Mỗi hàng dưới chạy trên bản sao tạm mới của ba thư mục. Năm hàng đầu chạy node --test test/behavior.test.ts, đều exit 1 với ERR_ASSERTION, cùng tập ca thất bại như s1. Đánh số theo subtest trong output bên dưới.

| Thay đổi duy nhất ở s2 | Ca thất bại |
|---|---|
| app/pricing.ts đổi Math.floor thành Math.round khi thu | 3, 5, 7 |
| app/pricing.ts đổi Math.round thành Math.floor ở admin | 2, 3 |
| adapters/mailer.ts đổi outbox.push thành outbox.unshift | 1–7 |
| adapters/sqlite.ts ghi cycle.number + 1 khi tạo delivery | 3, 5, 7 |
| app/subscriptions.ts tăng MAX_CONSECUTIVE_SKIPS lên 3 | 2 |
| Thêm import { DatabaseSync } from 'node:sqlite' vào app/charge.ts | node check-imports.ts exit 1, in `src/app/charge.ts không được phụ thuộc vào node:sqlite` |

Script quét chuỗi đường dẫn tĩnh bằng biểu thức chính quy, có thể khớp cả comment và không phân giải đường dẫn ghép lúc chạy.

## Phát hiện thêm, giữ nguyên

Tạo weekly rồi gọi pause, pause, cancel, cancel trên cùng đăng ký. Cả bốn POST tại s1 và s2 đều trả 200 với {"ok":true}. Kiểm tra outbox trực tiếp ở s0, s1 và s2 cho cùng năm tiêu đề `['Đã đặt định kỳ', 'Đã tạm dừng', 'Đã tạm dừng', 'Đã huỷ', 'Đã huỷ']`. Lặp cùng thao tác gửi mail trùng dù trạng thái không đổi.

Các giới hạn cũ S3/S6 vẫn còn. Lab chỉ nghe loopback, không xác thực, chưa kiểm đầy đủ đầu vào và trả String(e) khi lỗi. Chỉ dùng dữ liệu giả.

## Output npm test

### s1-clean (phần tổng kết)

```text
1..6
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 142.241083
```

### s2-hexagonal

```text
> test
> node check-imports.ts && node --test test/*.test.ts

TAP version 13
# (node:49174) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: s2-hexagonal giữ hành vi HTTP, SQLite, mail và thanh toán của s0
    # Subtest: dữ liệu sai, không tìm thấy, chưa có resume
    ok 1 - dữ liệu sai, không tìm thấy, chưa có resume
      ---
      duration_ms: 32.432167
      type: 'test'
      ...
    # Subtest: khách bỏ kỳ từ hai phía, admin bỏ vượt giới hạn và huỷ thủ công
    ok 2 - khách bỏ kỳ từ hai phía, admin bỏ vượt giới hạn và huỷ thủ công
      ---
      duration_ms: 11.148459
      type: 'test'
      ...
    # Subtest: hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại
    ok 3 - hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại
      ---
      duration_ms: 10.577291
      type: 'test'
      ...
    # Subtest: ba lần từ chối vẫn để các kỳ sau scheduled
    ok 4 - ba lần từ chối vẫn để các kỳ sau scheduled
      ---
      duration_ms: 4.032875
      type: 'test'
      ...
    # Subtest: thử lại thành công sau khi thay thẻ
    ok 5 - thử lại thành công sau khi thay thẻ
      ---
      duration_ms: 3.428458
      type: 'test'
      ...
    # Subtest: bốn kỳ cùng quá hạn khi thẻ bị từ chối
    ok 6 - bốn kỳ cùng quá hạn khi thẻ bị từ chối
      ---
      duration_ms: 1.659791
      type: 'test'
      ...
    # Subtest: ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng
    ok 7 - ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng
      ---
      duration_ms: 2.326792
      type: 'test'
      ...
    1..7
ok 1 - s2-hexagonal giữ hành vi HTTP, SQLite, mail và thanh toán của s0
  ---
  duration_ms: 77.928875
  type: 'test'
  ...
# Subtest: mã xác định, lịch sáu kỳ và hai cách làm tròn
ok 2 - mã xác định, lịch sáu kỳ và hai cách làm tròn
  ---
  duration_ms: 1.404709
  type: 'test'
  ...
# Subtest: khách bị chặn ở kỳ giữa, admin vẫn bỏ được kỳ đó
ok 3 - khách bị chặn ở kỳ giữa, admin vẫn bỏ được kỳ đó
  ---
  duration_ms: 0.259542
  type: 'test'
  ...
# Subtest: thu trước, ghi kết quả rồi mới báo khách
ok 4 - thu trước, ghi kết quả rồi mới báo khách
  ---
  duration_ms: 0.215792
  type: 'test'
  ...
# Subtest: thẻ bị từ chối lần thứ ba dẫn tới huỷ
ok 5 - thẻ bị từ chối lần thứ ba dẫn tới huỷ
  ---
  duration_ms: 0.081292
  type: 'test'
  ...
# Subtest: lỗi mạng truyền ra ngoài, không ghi, không gửi mail và không thu kỳ sau
ok 6 - lỗi mạng truyền ra ngoài, không ghi, không gửi mail và không thu kỳ sau
  ---
  duration_ms: 0.205042
  type: 'test'
  ...
1..6
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 142.744083
```
