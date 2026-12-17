# s3-domain — gói cà phê sau chương 5

Trong `labs/architecture/s3-domain`, chạy `npm test` với thư mục s2 bên cạnh. `npm start` dùng SQLite trong bộ nhớ nếu không đặt DB_FILE. Chạy thật trên Node 22.23.4, GET /admin/subscriptions tại 127.0.0.1:4100 trả 200 và `[]`. Dùng file mới nếu muốn lưu lâu. Không có migration cho schema s2.

## Khác s2

H là số subtest HTTP bên dưới, T là số test cấp ngoài. Bộ so trong s1 chỉ xuất compareWithOriginal, đóng cứng s0 và đòi giống hoàn toàn. Test ở đây dùng lại kỹ thuật thay listen và randomUUID, chạy hai main thật với cùng mã gói. Sau từng request, test sửa đúng phần dự kiến khác trên bản sao kết quả s2 rồi deepEqual với s3, gồm status HTTP, JSON, ba bảng, thư và lượt trừ tiền. Khi so DB, bỏ cột version mới và đổi amount_cents về đơn vị cũ. H4, H11 và T6 kiểm trực tiếp dữ liệu mới. Phạm vi kết luận là 17 kịch bản, không bao phủ mọi đầu vào HTTP.

| Lỗi cũ hoặc hành vi s2 | Hành vi s3 | Test chứng minh |
|---|---|---|
| Weekly 18,90 bị thu 1889 cent. Giảm 25% khách thấy 14.17, admin 14.18, cổng 1417. DB ghi amount chưa làm tròn | 1890 cent. Khi giảm còn 1418 cent, JSON khách vẫn là chuỗi "14.18", admin và cycles[].amount là số 14.18. plans.price_cents và cycles.amount_cents dùng INTEGER | H11 hai màn hình và cổng, T2 Money |
| Số túi 1,5 và giảm 101% vẫn tạo được gói | 400 bad quantity hoặc bad discount. Số túi nguyên dương an toàn, giảm 0–100%, kết quả vượt miền cent an toàn bị từ chối | H9–10, T2 |
| Admin ghi qua hai phía đã bỏ, kể cả khi paused | Cả hai đường gọi skip. Vượt hai kỳ hoặc gói không active thì 409, cả lô không ghi. Admin vẫn bỏ qua số trùng, kỳ thiếu và kỳ không còn scheduled, không gửi thư hộ khách | H1–3, T3 bỏ kỳ giữa |
| Thiếu mở lại | POST /subscriptions/:id/resume từ paused trả 200 {"ok":true}, active và một thư. Trạng thái khác trả 409, thiếu gói trả 404 | H5 resume, T4 |
| Chấp nhận pause khi past_due | 409, giữ nợ và bộ đếm theo bảng bài 8 | H6, T5 |
| Pause hoặc cancel lặp gửi hai thư | Lặp vẫn 200, không lưu, không phát event. Tạo rồi pause hai lần và cancel hai lần chỉ có 3 thư, version 3 | H4, T4 |
| Sau lần từ chối thứ ba còn kỳ scheduled | Cùng đường huỷ thủ công, giữ lịch sử failed, paid, skipped và huỷ hết scheduled | H1, H13, T11 |
| Bốn kỳ quá hạn, cổng từ chối, đếm 4 lỗi và 2 thư huỷ | Đọc lại root theo từng ứng viên. 3 lượt, 3 lỗi, 1 thư huỷ. Kỳ 4–6 cancelled | H14, T11 |
| Ngày sai gây 500 và gói rỗng, 30/02 bị Date tự dời sang tháng 3 | 400 bad start date trước khi lưu, chỉ nhận ngày lịch YYYY-MM-DD. Chuỗi có giờ cũng bị từ chối | H7–8 |
| Ghi rời, có thể mất thay đổi hoặc còn nửa lịch | Một transaction, version root khởi đầu 1. Bản cũ ném Conflict, HTTP ánh xạ 409. Lỗi ở kỳ 4 hoàn tác cả root và các kỳ đầu | T6–8 SQLite hai kết nối |
| Cổng đã trừ, ghi kỳ lỗi, chạy lại trừ lần hai | Cổng giả nhớ thành công theo id:số_kỳ, trả lại thành công khi gửi lại khoá. Từ chối không ghi vào tập đã thu, nên vẫn thử lại được | H12 thay thẻ, H15 lỗi ghi |
| Promise cổng bị reject làm dừng cả job | Chưa rõ kết quả thì hoãn phần còn lại của riêng gói đến lần chạy kế, giữ nguyên trạng thái, không thư. Token giả lost_response trừ tiền rồi ném lỗi lần đầu. Job trả 200 như khi hoàn tất vòng quét | T10 port giả, H16 mất phản hồi |
| Admin đọc 1 + 2N câu SQL | Một SELECT có JOIN và truy vấn con lấy nextDue. Ba gói từ 7 xuống 1 lần prepare, JSON giữ nguyên | H11 |

H1 và H12 so nguyên trạng với s2, gồm cả đổi thẻ, thứ tự nhiều kỳ, chạy lại và huỷ tay. H17 giữ một giới hạn cũ sau khi thu. S2 không mô phỏng mất phản hồi qua token, nên H16 so với thẻ thành công của s2. T10 mới là phép thử ép cổng ném lỗi với hai gói.

## Gợi ý số liệu cho tác giả

**Bài 23.** Money bất biến, một loại tiền. Chọn làm tròn gần nhất, đúng nửa cent thì lên để giữ giá admin ở điểm giữa và tránh thiên lệch luôn cắt xuống. Với số không âm, cộng nửa mẫu rồi chia nguyên. Tỷ lệ giảm được tách từ biểu diễn thập phân của số JS thành phân số, phép nhân và chia dùng BigInt. Một túi cho (1890 × 75 + 50) div 100 = 1418. Hai túi cho 2835, làm tròn từng túi rồi nhân đôi sẽ thu thừa 1 cent. Chỉ định dạng khi xuất. Money không lấy lại được độ chính xác đã mất trước lúc JSON thành number.

**Bài 25.** T6 đo total_changes tăng 7 khi bỏ một kỳ, gồm 1 root và 6 UPDATE kỳ, kể cả dòng giữ nguyên. T6 và T8 đều xếp hai lần đọc trước hai lần lưu, mỗi cặp có 1/2 lần lưu đầu xung đột. Khi kỳ 1 đã bỏ, A bỏ 2, B bỏ 3, đọc lại khiến B gặp TooManySkips. Khi A bỏ 1, B bỏ 6, đọc lại B lưu được. Đây là hai lịch chạy cố định, chưa đo tỷ lệ xung đột của tải thật hay bản tách nhỏ. Snapshot sau save vẫn giữ version đã đọc, cần get mới cho lệnh kế tiếp.

**Bài 26.** Cổng chạy trước transaction ghi. get đọc root và lịch có ORDER BY trong cùng transaction đọc ngắn. save dùng BEGIN IMMEDIATE, ghi root kèm kiểm phiên bản khi sửa, ghi cả sáu kỳ rồi COMMIT hoặc ROLLBACK. saveAndPublish mới gọi afterCommit với id, email và event. Không giữ khoá lúc chờ cổng hay mail. T9 ghi nhận collect → save → deliver → mail, còn khi save lỗi chỉ có collect. Có 7 loại event, không tạo bus.

| Event | Nơi tạo | Bên nhận sau commit |
|---|---|---|
| SubscriptionCreated | app/subscriptions.createSubscription | mail xác nhận |
| CycleSkipped | Subscription.skip | mail cho thao tác khách. Admin dùng cùng luật, bỏ qua kết quả event để giữ chế độ im lặng |
| SubscriptionPaused, SubscriptionResumed | Subscription.change | mail theo thay đổi |
| SubscriptionCancelled | change khi khách huỷ hoặc record khi đủ 3 lỗi | một thư theo reason, không thêm thư từ chối |
| PaymentDeclined | Subscription.record khi chưa đủ 3 lỗi | mail thu lỗi |
| CyclePaid | Subscription.record khi cổng trả ok | store.deliver tạo đơn preparing rồi mail báo thu |

afterCommit là hàm trong process. Chết sau COMMIT trước deliver thì mất đơn và thư. Chết sau deliver thì có đơn nhưng mất thư. H17 dùng trigger làm INSERT đơn lỗi, HTTP 500, job tiếp theo vẫn 1 lượt thu, 0 đơn, chỉ 1 thư lúc tạo gói. Kỳ đã paid nên không có lượt phát lại. Mảng outbox trong mailer chỉ để quan sát thư giả, không phải transactional outbox. Không có broker.

**Bài 27 và 28.** Admin đọc thẳng projection 5 trường JSON, không dựng 6 đối tượng kỳ cho mỗi gói. Phần ghi vẫn phải qua root. app/admin.ts cùng 23 dòng ở hai bản. Với một màn chỉ đọc, thêm entity riêng cho hàng admin hay lớp cơ sở sẽ không bảo vệ thêm luật nào. Phần chưa đáng ở s3 là chi phí sao chép cả lịch khi job chỉ cần thẻ và giá, rồi ghi 7 dòng ngay cả khi pause chỉ đổi một trường. Việc đi qua event và bảng tiêu đề để gửi một thư tạm dừng cũng dài hơn gọi trực tiếp. Điểm tách cho s4 là deliver(id, number), còn main đang nối chung một store và SQLite đang giữ cả deliveries.

## Giới hạn và lỗi phát hiện thêm

- H8–10 cho thấy s2 nhận ngày không tồn tại, số túi lẻ và chiết khấu vượt giá. Đã chặn ở s3.
- Cổng giả chỉ nhớ khoá thành công trong RAM. Restart sau thu trước save có thể thu trùng. Trong lúc chờ cổng, yêu cầu khác có thể huỷ gói, save gặp Conflict dù tiền đã bị trừ. Chưa có đối soát hoặc hoàn tiền. Mọi exception từ collect đều coi là chưa rõ, có thể che lỗi lập trình trong adapter. Lỗi lưu và lỗi listener vẫn truyền ra ngoài.
- Lab dùng loopback, chỉ dùng dữ liệu giả. Giới hạn có sẵn gồm thiếu auth, kiểm body chưa đầy đủ và 500 còn trả String(e). Constructor từ chối lịch thiếu hoặc sai thứ tự và lịch vi phạm luật, cần rà dữ liệu trước khi chuyển từ s2.
- Script import đọc chuỗi tĩnh như s2, không phân giải đường dẫn ghép lúc chạy. mr-pattern-scan origin/main báo 0 file vì lab mới chưa commit, đã rà riêng các file.

## Số dòng

Đếm wc -l gồm dòng trắng. S2 dùng thêm compare.ts từ s1, nằm ngoài cả hai tổng.

| Phần | s2 | s3 | Chênh |
|---|---:|---:|---:|
| src | 404 | 512 | +108 (26,7%) |
| test | 111 | 497 | +386 |
| check-imports.ts và package.json | 26 | 30 | +4 |
| Tổng | 541 | 1039 | +498 |

```text
s3-domain/
  check-imports.ts 20
  package.json 10
  src/
    main.ts 19
    adapters/
      gateway.ts 11
      http.ts 63
      mailer.ts 5
      repository.ts 55
      sqlite.ts 50
    app/
      admin.ts 23
      charge.ts 26
      events.ts 28
      ports.ts 19
      subscriptions.ts 50
    domain/
      errors.ts 1
      money.ts 27
      state.ts 24
      subscription.ts 111
  test/
    behavior.test.ts 232
    domain.test.ts 57
    fixture.ts 11
    http.ts 62
    sqlite.test.ts 75
    use-cases.test.ts 60
```

## Phá luật trên bản sao tạm

Mỗi hàng chạy npm test trên bản sao mới cạnh s2, đều exit 1. Số fail gồm test cha khi subtest HTTP hỏng.

| Thay đổi | Kết quả |
|---|---|
| Nới run > 2 thành run > 6 | 5 fail, T3 và T6 thiếu TooManySkips, H1–2 sai lịch |
| Bỏ AND version = ? và tham số tương ứng | 2 fail, T6 và T8 thiếu Conflict |
| Bỏ cộng nửa mẫu, cắt xuống | 3 fail, T2 và H11 |
| Chuyển publish lên trước save | 6 fail, T9–10 và H15–17 |
| catch gán result = { ok: false } | 3 fail, T10 và H16 |
| domain/money.ts import node:sqlite | src/domain/money.ts không được phụ thuộc vào node:sqlite |
| app/admin.ts import ../adapters/http.ts | src/app/admin.ts không được phụ thuộc vào ../adapters/http.ts |
| app/charge.ts import node:http | src/app/charge.ts không được phụ thuộc vào node:http |

## Output thật

Node 22.18.0 chạy npm test qua 28/28, duration_ms 202.359458. Kiểm riêng TypeScript 5.9.3 strict, noEmit, erasableSyntaxOnly với @types/node 26.6.6 từ cache qua. Lab không cài dependency. Dưới đây là npm test trên Node 22.23.4.

```text
> test
> node check-imports.ts && node --test test/*.test.ts

TAP version 13
# (node:94413) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: đối chiếu s2 và s3 qua HTTP, SQLite, thư và cổng
    # Subtest: giữ lỗi đầu vào, bỏ kỳ hợp lệ, huỷ tay, lịch và mail
    ok 1 - giữ lỗi đầu vào, bỏ kỳ hợp lệ, huỷ tay, lịch và mail
      ---
      duration_ms: 30.814792
      type: 'test'
      ...
    # Subtest: admin không thể nối ba kỳ, cả lô giữ nguyên
    ok 2 - admin không thể nối ba kỳ, cả lô giữ nguyên
      ---
      duration_ms: 4.886667
      type: 'test'
      ...
    # Subtest: admin không bỏ kỳ khi paused
    ok 3 - admin không bỏ kỳ khi paused
      ---
      duration_ms: 3.20525
      type: 'test'
      ...
    # Subtest: pause và cancel lặp không gửi thư trùng
    ok 4 - pause và cancel lặp không gửi thư trùng
      ---
      duration_ms: 3.490333
      type: 'test'
      ...
    # Subtest: resume mở lại sau pause
    ok 5 - resume mở lại sau pause
      ---
      duration_ms: 3.330416
      type: 'test'
      ...
    # Subtest: không pause gói past_due
    ok 6 - không pause gói past_due
      ---
      duration_ms: 2.187334
      type: 'test'
      ...
    # Subtest: từ chối startDate=bad không để gói mồ côi
    ok 7 - từ chối startDate=bad không để gói mồ côi
      ---
      duration_ms: 0.776625
      type: 'test'
      ...
    # Subtest: từ chối startDate=2030-02-30 không để gói mồ côi
    ok 8 - từ chối startDate=2030-02-30 không để gói mồ côi
      ---
      duration_ms: 0.812042
      type: 'test'
      ...
    # Subtest: từ chối quantity=1.5 không để gói mồ côi
    ok 9 - từ chối quantity=1.5 không để gói mồ côi
      ---
      duration_ms: 0.822417
      type: 'test'
      ...
    # Subtest: từ chối discountPercent=101 không để gói mồ côi
    ok 10 - từ chối discountPercent=101 không để gói mồ côi
      ---
      duration_ms: 0.780791
      type: 'test'
      ...
    # Subtest: hai màn hình và cổng cùng giá, admin đọc một câu SQL
    ok 11 - hai màn hình và cổng cùng giá, admin đọc một câu SQL
      ---
      duration_ms: 7.135125
      type: 'test'
      ...
    # Subtest: giữ thứ tự nhiều kỳ, thay thẻ rồi thử lại và chạy lại job
    ok 12 - giữ thứ tự nhiều kỳ, thay thẻ rồi thử lại và chạy lại job
      ---
      duration_ms: 5.382542
      type: 'test'
      ...
    # Subtest: từ chối cùng kỳ ba lần huỷ mọi kỳ còn chờ
    ok 13 - từ chối cùng kỳ ba lần huỷ mọi kỳ còn chờ
      ---
      duration_ms: 2.917958
      type: 'test'
      ...
    # Subtest: bốn kỳ quá hạn chỉ thu ba lần, huỷ một lần
    ok 14 - bốn kỳ quá hạn chỉ thu ba lần, huỷ một lần
      ---
      duration_ms: 2.075167
      type: 'test'
      ...
    # Subtest: lỗi ghi sau thu, chạy lại không trừ tiền lần hai
    ok 15 - lỗi ghi sau thu, chạy lại không trừ tiền lần hai
      ---
      duration_ms: 3.314542
      type: 'test'
      ...
    # Subtest: mất phản hồi sau thu, thử lại cùng khoá chỉ giao một đơn
    ok 16 - mất phản hồi sau thu, thử lại cùng khoá chỉ giao một đơn
      ---
      duration_ms: 1.943125
      type: 'test'
      ...
    # Subtest: sau commit, lỗi tạo đơn không hoàn tác tiền và job không phát lại
    ok 17 - sau commit, lỗi tạo đơn không hoàn tác tiền và job không phát lại
      ---
      duration_ms: 2.008042
      type: 'test'
      ...
    1..17
ok 1 - đối chiếu s2 và s3 qua HTTP, SQLite, thư và cổng
  ---
  duration_ms: 91.052125
  type: 'test'
  ...
# Subtest: Money làm tròn nửa cent lên đúng một lần sau khi nhân số lượng
ok 2 - Money làm tròn nửa cent lên đúng một lần sau khi nhân số lượng
  ---
  duration_ms: 0.749125
  type: 'test'
  ...
# Subtest: bỏ kỳ giữa bị chặn, snapshot hai chiều tách biệt
ok 3 - bỏ kỳ giữa bị chặn, snapshot hai chiều tách biệt
  ---
  duration_ms: 0.970459
  type: 'test'
  ...
# Subtest: chỉ mở lại từ paused, không thu gói tạm dừng hay đã huỷ
ok 4 - chỉ mở lại từ paused, không thu gói tạm dừng hay đã huỷ
  ---
  duration_ms: 0.227083
  type: 'test'
  ...
# Subtest: past_due không cho pause, thu lại được thì xoá bộ đếm
ok 5 - past_due không cho pause, thu lại được thì xoá bộ đếm
  ---
  duration_ms: 0.105125
  type: 'test'
  ...
# (node:94415) ExperimentalWarning: SQLite is an experimental feature and might change at any time
# (Use `node --trace-warnings ...` to show where the warning was created)
# Subtest: hai kết nối sửa kỳ khác nhau vẫn xung đột version tại root
ok 6 - hai kết nối sửa kỳ khác nhau vẫn xung đột version tại root
  ---
  duration_ms: 5.612917
  type: 'test'
  ...
# Subtest: lỗi ghi kỳ 4 rollback cả tạo mới lẫn cập nhật version và các kỳ đầu
ok 7 - lỗi ghi kỳ 4 rollback cả tạo mới lẫn cập nhật version và các kỳ đầu
  ---
  duration_ms: 4.570791
  type: 'test'
  ...
# Subtest: kỳ 1 và 6 độc lập vẫn xung đột, đọc lại thì lưu được
ok 8 - kỳ 1 và 6 độc lập vẫn xung đột, đọc lại thì lưu được
  ---
  duration_ms: 3.238708
  type: 'test'
  ...
# Subtest: chốt trước khi giao và gửi mail, lỗi lưu không phát event
ok 9 - chốt trước khi giao và gửi mail, lỗi lưu không phát event
  ---
  duration_ms: 2.598834
  type: 'test'
  ...
# Subtest: lỗi mạng giữ nguyên gói, hoãn kỳ sau và vẫn thu gói khác
ok 10 - lỗi mạng giữ nguyên gói, hoãn kỳ sau và vẫn thu gói khác
  ---
  duration_ms: 0.375375
  type: 'test'
  ...
# Subtest: huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ
ok 11 - huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ
  ---
  duration_ms: 0.532375
  type: 'test'
  ...
1..11
# tests 28
# suites 0
# pass 28
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 167.265917
```
