# s1-clean — báo cáo cho tác giả bài 5 và 6

## Phạm vi và số đo

Đếm dòng vật lý gồm cả dòng trắng và comment trong file TypeScript. Đếm hàm qua AST TypeScript 5.9.3. Cột “mọi hàm” tính cả arrow function và callback có thân. Cột “khai báo” chỉ tính function declaration.

| Phạm vi | Dòng s0 → s1 | Mọi hàm s0 → s1 | Khai báo s0 → s1 |
|---|---:|---:|---:|
| src/ | 194 → 298 | 16 → 28 | 11 → 22 |
| jobs/charge.ts | 33 → 53 | 1 → 4 | 1 → 4 |
| riêng chargeDueCycles | 28 → 16 | 1 → 1 | 1 → 1 |
| routes/subscriptions.ts | 69 → 101 | 8 → 12 | 5 → 9 |
| routes/admin.ts | 27 → 29 | 2 → 3 | 2 → 2 |
| test/ | 45 → 236 | 9 → 30 | 0 → 4 |
| src/ và test/ | 239 → 534 | 25 → 58 | 11 → 26 |

## Smell và điểm dừng

| File s0 trong src/ | Trước | Sau trong s1 |
|---|---|---|
| routes/subscriptions.ts, routes/admin.ts, jobs/charge.ts | Công thức lặp, khó phân biệt đơn vị và cách làm tròn | pricing.ts dùng chung discountedAmount. customerTotalFixed trả chuỗi, adminTotalRounded trả số, chargeWithFlooredCents trả cả amount gốc cho SQLite và cents cho cổng |
| jobs/charge.ts | Một hàm vừa lấy dữ liệu vừa xử lý hai nhánh ghi | dueCycles đọc một lần, recordPayment ghi kỳ và đơn giao, recordFailure đọc lại bộ đếm rồi ghi trạng thái. chargeDueCycles vẫn gọi trực tiếp cổng và mail theo thứ tự |
| routes/subscriptions.ts | skipCycle trộn kiểm chuỗi kỳ với SQL và mail | exceedsSkipLimit thuần, xét cả hai phía. Admin vẫn bỏ qua luật |
| routes/subscriptions.ts | Tạo lịch nằm trong route tạo, lặp truy vấn | scheduleCycles, orderedCycles và findSubscription. Route vẫn gọi SQLite trực tiếp |
| db.ts, routes/*.ts, jobs/charge.ts, server.ts | any ở hàng SQLite và JSON | Plan, Subscription, Cycle, DueCycle, CreateBody và body kiểu unknown được ép kiểu theo route. Không thêm kiểm tra runtime |
| routes/*.ts, jobs/charge.ts | Chuỗi trạng thái, ngưỡng và đơn vị rải rác | status.ts và các hằng tại nơi tính lịch, tính giá, đếm lỗi, đếm kỳ bỏ |

## Kiểm chứng

Chạy `npm test` ở từng thư mục với DB_FILE=:memory: trên Node 22.23.4. s1 cũng qua 13/13 trên Node 22.18.0. `npm start` tại s1 trả [] cho GET /admin/subscriptions trên 127.0.0.1:4100. TypeScript strict, noEmit, erasableSyntaxOnly với @types/node 22 ở thư mục tạm đã qua. Không thêm dependency vào lab. mr-pattern-scan với origin/main báo 0 file vì chỉ xét JavaScript ở packages và extensions. Đã rà TypeScript thủ công.

test/behavior.test.ts chạy hai HTTP server thật trên cổng tạm, mỗi bản dùng SQLite riêng. UUID được tạo theo cùng thứ tự. Mỗi bước so HTTP status, JSON, subscriptions, cycles, deliveries, toàn bộ outbox và charges theo thứ tự. Cổng giả chỉ lưu cents của giao dịch thành công. Thẻ bị từ chối được kiểm qua bộ đếm, trạng thái và mail. Test đếm cả truy vấn plan và ngày tới hạn cho ba dòng admin. Trigger SQLite chặn ghi sau khi thu giúp tái hiện lần thu trùng. Test giữ nguyên việc thiếu resume, chênh lệch 14.17/14.18, mức thu 1889, admin bỏ quá giới hạn và các kỳ chưa huỷ sau ba lần lỗi.

Mỗi phép dưới đây dùng một bản sao tạm mới của cả hai thư mục, chỉ thay một chỗ ở s1. Chạy riêng `node --test test/behavior.test.ts`. Cả năm lần đều exit 1 với ERR_ASSERTION. Số ca tính theo bảy subtest, bỏ qua test cha.

| Thay đổi | Ca thất bại |
|---|---|
| pricing.ts đổi Math.floor thành Math.round khi thu | 3, 5, 7 |
| pricing.ts đổi Math.round thành Math.floor ở admin | 2, 3 |
| mailer.ts đổi outbox.push thành outbox.unshift | 1 đến 7 |
| jobs/charge.ts ghi cycle.number + 1 vào deliveries | 3, 5, 7 |
| routes/subscriptions.ts tăng MAX_CONSECUTIVE_SKIPS từ 2 lên 3 | 2 |

## Phát hiện thêm trong s0, giữ nguyên ở s1

- Tạo weekly ngày 2030-01-07 với card_declined, chạy job ngày 2030-01-28 một lần. Bốn kỳ được đọc cùng lúc với trạng thái active. Sau khi huỷ ở kỳ ba, kỳ bốn vẫn chạy. Đo được failed_count = 4 và hai mail huỷ.
- Tạo với startDate = "bad" và các trường khác hợp lệ. SQLite đã thêm subscription trước khi toISOString ném RangeError. HTTP 500, còn một subscription không có kỳ.
- Giới hạn sẵn có của lab local theo checklist bảo mật S3/S6. Server chưa xác thực các route, trả String(e) khi lỗi và không kiểm đầy đủ JSON đầu vào. Giữ địa chỉ loopback và tham số SQL, chỉ dùng dữ liệu giả.

## Output npm test

### s0-crud

```text
> test
> node --test test/*.test.ts

TAP version 13
# (node:88696) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: tạo subscription sinh 6 kỳ cách nhau 7 ngày
ok 1 - tạo subscription sinh 6 kỳ cách nhau 7 ngày
  ---
  duration_ms: 1.470792
  type: 'test'
  ...
# Subtest: khách không bỏ được kỳ thứ ba liền nhau
ok 2 - khách không bỏ được kỳ thứ ba liền nhau
  ---
  duration_ms: 0.264875
  type: 'test'
  ...
# Subtest: thu tiền kỳ tới hạn
ok 3 - thu tiền kỳ tới hạn
  ---
  duration_ms: 0.688667
  type: 'test'
  ...
# Subtest: thu lỗi 3 lần thì huỷ
ok 4 - thu lỗi 3 lần thì huỷ
  ---
  duration_ms: 0.64025
  type: 'test'
  ...
# Subtest: đang tạm dừng thì không thu tiền
ok 5 - đang tạm dừng thì không thu tiền
  ---
  duration_ms: 0.21
  type: 'test'
  ...
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 64.472541
```

### s1-clean

```text
> test
> node --test test/*.test.ts

TAP version 13
# (node:88749) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: tạo subscription sinh 6 kỳ cách nhau 7 ngày
ok 1 - tạo subscription sinh 6 kỳ cách nhau 7 ngày
  ---
  duration_ms: 1.856084
  type: 'test'
  ...
# Subtest: khách không bỏ được kỳ thứ ba liền nhau
ok 2 - khách không bỏ được kỳ thứ ba liền nhau
  ---
  duration_ms: 0.334541
  type: 'test'
  ...
# Subtest: thu tiền kỳ tới hạn
ok 3 - thu tiền kỳ tới hạn
  ---
  duration_ms: 0.296458
  type: 'test'
  ...
# Subtest: thu lỗi 3 lần thì huỷ
ok 4 - thu lỗi 3 lần thì huỷ
  ---
  duration_ms: 0.591042
  type: 'test'
  ...
# Subtest: đang tạm dừng thì không thu tiền
ok 5 - đang tạm dừng thì không thu tiền
  ---
  duration_ms: 0.233709
  type: 'test'
  ...
# (node:88750) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: s1 giữ hành vi HTTP, SQLite, mail và thanh toán của s0
    # Subtest: dữ liệu sai, không tìm thấy, chưa có resume
    ok 1 - dữ liệu sai, không tìm thấy, chưa có resume
      ---
      duration_ms: 33.498542
      type: 'test'
      ...
    # Subtest: khách bỏ kỳ từ hai phía, admin bỏ vượt giới hạn và huỷ thủ công
    ok 2 - khách bỏ kỳ từ hai phía, admin bỏ vượt giới hạn và huỷ thủ công
      ---
      duration_ms: 11.459708
      type: 'test'
      ...
    # Subtest: hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại
    ok 3 - hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại
      ---
      duration_ms: 10.859625
      type: 'test'
      ...
    # Subtest: ba lần từ chối vẫn để các kỳ sau scheduled
    ok 4 - ba lần từ chối vẫn để các kỳ sau scheduled
      ---
      duration_ms: 4.767291
      type: 'test'
      ...
    # Subtest: thử lại thành công sau khi thay thẻ
    ok 5 - thử lại thành công sau khi thay thẻ
      ---
      duration_ms: 3.706083
      type: 'test'
      ...
    # Subtest: bốn kỳ cùng quá hạn khi thẻ bị từ chối
    ok 6 - bốn kỳ cùng quá hạn khi thẻ bị từ chối
      ---
      duration_ms: 1.713417
      type: 'test'
      ...
    # Subtest: ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng
    ok 7 - ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng
      ---
      duration_ms: 2.345708
      type: 'test'
      ...
    1..7
ok 6 - s1 giữ hành vi HTTP, SQLite, mail và thanh toán của s0
  ---
  duration_ms: 82.859416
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
# duration_ms 149.870167
```
