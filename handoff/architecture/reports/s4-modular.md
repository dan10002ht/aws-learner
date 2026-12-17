# s4-modular — một tiến trình, ba module

Chạy ở labs/architecture/s4-modular, có s3-domain bên cạnh. Node 22.23.4, không cài package. Đã chạy lần lượt npm start trên s3 và s4, mỗi lần GET /admin/subscriptions tại 127.0.0.1:4100 trả 200 và []. npm test s3 qua 28/28, s4 qua 29/29. Output đầy đủ của s4 ở cuối.

## Đối chiếu

| Phần | s3 | s4 |
|---|---|---|
| Lịch, gói, bỏ kỳ | app, domain, adapters | bên trong subscriptions, sở hữu plans, subscriptions, cycles |
| Thu | app/charge và gateway với Set | Subscriptions chọn kỳ, tính giá, ghi kết quả. Billing nhận token, cent, khoá và gọi gateway, nhớ thành công trong TEMP paid_keys |
| Giao | store.deliver trong adapters/sqlite | delivery/api.ts sở hữu DDL và INSERT deliveries |
| Thư | app/events và adapters/mailer | thuộc Subscriptions vì cả 7 loại event và địa chỉ đều ở đó, chưa có người gửi thứ hai |
| Đối chiếu HTTP | sửa kỳ vọng tại các chỗ s2 khác s3 | cùng 17 kịch bản, deepEqual nguyên trạng sau từng request, gồm mã HTTP, JSON, thư, lượt trừ tiền, 3 bảng động cả version và amount_cents |
| src | 15 file, 512 dòng | 18 file, 532 dòng |
| test | 6 file, 497 dòng | 7 file, 444 dòng |
| Script kiểm và package.json | 30 dòng | 69 dòng |
| Tổng kể cả dòng trắng | 1.039 | 1.045 |

Test khởi động hai main trên hai cổng tự chọn, thay randomUUID cho cùng id. Chỉ test mới đọc nhiều bảng và quan sát mảng giả trực tiếp. Chưa so mọi đầu vào. Không có JOIN xuyên module để bỏ trong s3. Câu duy nhất JOIN subscriptions với plans, truy vấn con đọc cycles, đều thuộc Subscriptions. Giữ nguyên 1 lần prepare khi admin xem 3 gói ở cả hai bản. Thay phần ghi đơn trong store chung bằng hàm deliver(id, number). Không đọc ngược lịch hay số tiền.

## Đồ thị và đường gọi

```text
subscriptions -> billing, delivery
billing -> -
delivery -> -
```

main và http chỉ nhập subscriptions/api.ts. Ba module có hai cạnh import. subscriptions/api.ts tạo hai hàm bằng factory công khai, truyền vào các port. Gọi collect để chờ kết quả trước khi đổi lịch. Sau commit, sự kiện nội bộ CyclePaid khiến afterCommit gọi trực tiếp deliver rồi gửi thư. Delivery chỉ biết hai tham số, không import kiểu event. Không có hàng đợi. Cả ba dùng cùng DatabaseSync, chung file nếu đặt DB_FILE, mặc định :memory:. Bảng tạm riêng theo kết nối để mất khoá khi restart giống Set trong s3 một kết nối. Không dùng chung khoá giữa nhiều kết nối. Đây là phần dài hơn chưa đáng nếu chỉ cần giả lập cổng, Set đủ dùng. Thêm factory ở Subscriptions còn khiến khởi tạo phải biết cả hai module dù chỉ cần xem lịch.

## Mốc cho từng bài

- 28. Đổi trạng thái ban đầu của đơn từ preparing sang queued. grep -rilE 'deliver|preparing' src cho 4 file mỗi bên. Tìm riêng deliveries hoặc preparing cho 1 file mỗi bên. File đó chứa DDL của 4 bảng ở s3, 1 ở s4. Test delivery riêng chạy với 1 bảng. Đừng hứa giảm số file.
- 29. Delivery có 1 hàm nghiệp vụ, 0 import sang module khác, vẫn có 1 bên gọi đồng bộ. H17 cho thấy lỗi của nó vẫn trả 500 cho job. Chưa đo tải, thời gian phát hành hay chi phí tách.
- 30. Muốn minh hoạ bỏ JOIN hãy thêm yêu cầu đếm đơn theo gói ở bản sao, so JOIN deliveries với API lấy theo lô. Không gán JOIN giả cho s3.
- 31. deliver nhận id và số kỳ, trả void, có thể ném lỗi. collect nhận 3 tham số và trả Promise chứa ok, mất phản hồi khác từ chối. H16 chạy lại có 1 lượt trừ, 1 đơn.
- 36. Có thể đổi hàm được tiêm vào afterCommit tại subscriptions/api.ts. Nếu chuyển sang gọi mạng phải đổi cả Deliver và await trước mail, tránh ghi hai lần.
- 37. deliveries có id INTEGER PRIMARY KEY, subscription_id, cycle_number, status. Chưa có UNIQUE theo cặp gói/kỳ. So cả số bản ghi mỗi cặp và trạng thái, giữ cả đơn cũ khi chuyển.
- 38. H17 ép INSERT lỗi, kỳ paid, chạy lại vẫn 1 lần trừ, 0 đơn, 1 thư tạo gói. Dùng chung tiến trình, database, deploy, không scale riêng. Giao và mail ngoài transaction. Chưa có phục hồi sau mất sự kiện. HTTP loopback giữ hạn chế s3 gồm thiếu auth, validation chưa đủ và 500 trả String(e), chỉ dùng dữ liệu giả.

## Phá trên bản sao tạm

Mỗi lượt thêm một dòng rồi chạy node check-boundaries.ts, cả bốn exit 1. Khôi phục từng file, cuối cùng exit 0 và in đồ thị trên.

| File | Dòng thêm | stderr |
|---|---|---|
| delivery/api.ts | `import "../billing/gateway.ts";` | src/delivery/api.ts: import nội bộ ../billing/gateway.ts |
| delivery/api.ts | `import "../subscriptions/api.ts";` | Vòng phụ thuộc: subscriptions -> delivery -> subscriptions |
| delivery/api.ts | `const sql = "SELECT * FROM paid_keys";` | src/delivery/api.ts: bảng paid_keys thuộc billing |
| billing/api.ts | `const sql = "SELECT * FROM paid_keys JOIN main.deliveries ON 1";` | src/billing/api.ts: bảng deliveries thuộc delivery |

Kiểm tĩnh theo quy ước import đường dẫn tương đối và SQL literal trong src, tên bảng khai báo trong Map. Không phân tích cú pháp hoàn chỉnh, có thể báo nhầm do comment, alias, bỏ lọt SQL ghép động hoặc bảng mới chưa khai báo. Không thay quyền truy cập database.

## npm test trên Node 22.23.4

```text
> test
> node check-boundaries.ts && node --test test/*.test.ts

subscriptions -> billing, delivery
billing -> -
delivery -> -
TAP version 13
# (node:85921) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: đối chiếu s3 và s4 qua HTTP, SQLite, thư và cổng
    # Subtest: giữ lỗi đầu vào, bỏ kỳ hợp lệ, huỷ tay, lịch và mail
    ok 1 - giữ lỗi đầu vào, bỏ kỳ hợp lệ, huỷ tay, lịch và mail
      ---
      duration_ms: 73.4115
      type: 'test'
      ...
    # Subtest: admin không thể nối ba kỳ, cả lô giữ nguyên
    ok 2 - admin không thể nối ba kỳ, cả lô giữ nguyên
      ---
      duration_ms: 8.787125
      type: 'test'
      ...
    # Subtest: admin không bỏ kỳ khi paused
    ok 3 - admin không bỏ kỳ khi paused
      ---
      duration_ms: 12.200541
      type: 'test'
      ...
    # Subtest: pause và cancel lặp không gửi thư trùng
    ok 4 - pause và cancel lặp không gửi thư trùng
      ---
      duration_ms: 3.833125
      type: 'test'
      ...
    # Subtest: resume mở lại sau pause
    ok 5 - resume mở lại sau pause
      ---
      duration_ms: 6.694542
      type: 'test'
      ...
    # Subtest: không pause gói past_due
    ok 6 - không pause gói past_due
      ---
      duration_ms: 6.486542
      type: 'test'
      ...
    # Subtest: từ chối startDate=bad không để gói mồ côi
    ok 7 - từ chối startDate=bad không để gói mồ côi
      ---
      duration_ms: 2.194542
      type: 'test'
      ...
    # Subtest: từ chối startDate=2030-02-30 không để gói mồ côi
    ok 8 - từ chối startDate=2030-02-30 không để gói mồ côi
      ---
      duration_ms: 2.802875
      type: 'test'
      ...
    # Subtest: từ chối quantity=1.5 không để gói mồ côi
    ok 9 - từ chối quantity=1.5 không để gói mồ côi
      ---
      duration_ms: 1.033708
      type: 'test'
      ...
    # Subtest: từ chối discountPercent=101 không để gói mồ côi
    ok 10 - từ chối discountPercent=101 không để gói mồ côi
      ---
      duration_ms: 1.663291
      type: 'test'
      ...
    # Subtest: hai màn hình và cổng cùng giá, admin đọc một câu SQL
    ok 11 - hai màn hình và cổng cùng giá, admin đọc một câu SQL
      ---
      duration_ms: 19.368416
      type: 'test'
      ...
    # Subtest: giữ thứ tự nhiều kỳ, thay thẻ rồi thử lại và chạy lại job
    ok 12 - giữ thứ tự nhiều kỳ, thay thẻ rồi thử lại và chạy lại job
      ---
      duration_ms: 17.750541
      type: 'test'
      ...
    # Subtest: từ chối cùng kỳ ba lần huỷ mọi kỳ còn chờ
    ok 13 - từ chối cùng kỳ ba lần huỷ mọi kỳ còn chờ
      ---
      duration_ms: 7.875334
      type: 'test'
      ...
    # Subtest: bốn kỳ quá hạn chỉ thu ba lần, huỷ một lần
    ok 14 - bốn kỳ quá hạn chỉ thu ba lần, huỷ một lần
      ---
      duration_ms: 3.77625
      type: 'test'
      ...
    # Subtest: lỗi ghi sau thu, chạy lại không trừ tiền lần hai
    ok 15 - lỗi ghi sau thu, chạy lại không trừ tiền lần hai
      ---
      duration_ms: 8.12875
      type: 'test'
      ...
    # Subtest: mất phản hồi sau thu, thử lại cùng khoá chỉ giao một đơn
    ok 16 - mất phản hồi sau thu, thử lại cùng khoá chỉ giao một đơn
      ---
      duration_ms: 3.087583
      type: 'test'
      ...
    # Subtest: sau commit, lỗi tạo đơn không hoàn tác tiền và job không phát lại
    ok 17 - sau commit, lỗi tạo đơn không hoàn tác tiền và job không phát lại
      ---
      duration_ms: 6.9465
      type: 'test'
      ...
    1..17
ok 1 - đối chiếu s3 và s4 qua HTTP, SQLite, thư và cổng
  ---
  duration_ms: 213.281708
  type: 'test'
  ...
# (node:85922) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: mở đơn chỉ cần mã gói và số kỳ, không cần bảng thu tiền hay lịch
ok 2 - mở đơn chỉ cần mã gói và số kỳ, không cần bảng thu tiền hay lịch
  ---
  duration_ms: 2.674208
  type: 'test'
  ...
# Subtest: Money làm tròn nửa cent lên đúng một lần sau khi nhân số lượng
ok 3 - Money làm tròn nửa cent lên đúng một lần sau khi nhân số lượng
  ---
  duration_ms: 0.522083
  type: 'test'
  ...
# Subtest: bỏ kỳ giữa bị chặn, snapshot hai chiều tách biệt
ok 4 - bỏ kỳ giữa bị chặn, snapshot hai chiều tách biệt
  ---
  duration_ms: 1.198583
  type: 'test'
  ...
# Subtest: chỉ mở lại từ paused, không thu gói tạm dừng hay đã huỷ
ok 5 - chỉ mở lại từ paused, không thu gói tạm dừng hay đã huỷ
  ---
  duration_ms: 0.255917
  type: 'test'
  ...
# Subtest: past_due không cho pause, thu lại được thì xoá bộ đếm
ok 6 - past_due không cho pause, thu lại được thì xoá bộ đếm
  ---
  duration_ms: 0.11775
  type: 'test'
  ...
# (node:85924) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: hai kết nối sửa kỳ khác nhau vẫn xung đột version tại root
ok 7 - hai kết nối sửa kỳ khác nhau vẫn xung đột version tại root
  ---
  duration_ms: 5.885917
  type: 'test'
  ...
# Subtest: lỗi ghi kỳ 4 rollback cả tạo mới lẫn cập nhật version và các kỳ đầu
ok 8 - lỗi ghi kỳ 4 rollback cả tạo mới lẫn cập nhật version và các kỳ đầu
  ---
  duration_ms: 5.443958
  type: 'test'
  ...
# Subtest: kỳ 1 và 6 độc lập vẫn xung đột, đọc lại thì lưu được
ok 9 - kỳ 1 và 6 độc lập vẫn xung đột, đọc lại thì lưu được
  ---
  duration_ms: 3.217542
  type: 'test'
  ...
# Subtest: chốt trước khi giao và gửi mail, lỗi lưu không phát event
ok 10 - chốt trước khi giao và gửi mail, lỗi lưu không phát event
  ---
  duration_ms: 5.224041
  type: 'test'
  ...
# Subtest: lỗi mạng giữ nguyên gói, hoãn kỳ sau và vẫn thu gói khác
ok 11 - lỗi mạng giữ nguyên gói, hoãn kỳ sau và vẫn thu gói khác
  ---
  duration_ms: 1.314167
  type: 'test'
  ...
# Subtest: huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ
ok 12 - huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ
  ---
  duration_ms: 1.034334
  type: 'test'
  ...
1..12
# tests 29
# suites 0
# pass 29
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 343.278458
```
