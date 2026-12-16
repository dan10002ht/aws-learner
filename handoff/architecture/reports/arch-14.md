# Bài 14

## Gate

Chạy gate-arch.py, check-visuals.py, check-emoji.py theo brief trên riêng bài, rồi git diff --check (exit 0, không in gì). Đã render cả ba SVG bằng rsvg-convert -b white và xem PNG.

```text
arch-14-dung-hexagonal.md: 17129 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

## Lab trên Node 22.23.4

Trích output thực, bỏ cảnh báo SQLite và stack trace. Bước hỏng chạy trong bản sao mktemp.

```text
9 src/status.ts
       5 src/mailer.ts
      22 src/pricing.ts
      53 src/jobs/charge.ts
       8 src/gateway.ts
      31 src/server.ts
      40 src/db.ts
      29 src/routes/admin.ts
     101 src/routes/subscriptions.ts
     298 total
1..6
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 140.06125
       9 src/app/status.ts
      22 src/app/pricing.ts
      23 src/app/admin.ts
      18 src/app/types.ts
      93 src/app/subscriptions.ts
      31 src/app/ports.ts
      26 src/app/charge.ts
      17 src/main.ts
       5 src/adapters/mailer.ts
      54 src/adapters/http.ts
      98 src/adapters/sqlite.ts
       8 src/adapters/gateway.ts
     404 total
1..6
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 140.646125
s1-clean/src/jobs/charge.ts:18:function recordPayment(cycle: DueCycle, amount: number) {
s1-clean/src/jobs/charge.ts:22:  db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, ?)")
s1-clean/src/jobs/charge.ts:44:      recordPayment(cycle, amount);
s2-hexagonal/src/app/charge.ts:7:export function billing(store: Billing, collect: CollectPayment, notify: Notify) {
s2-hexagonal/src/app/charge.ts:14:        store.recordPayment(cycle, amount);
s2-hexagonal/src/app/ports.ts:30:  recordPayment(cycle: DueCycle, amount: number): void;
s2-hexagonal/src/main.ts:10:export const { db, store } = openStore(process.env.DB_FILE ?? ":memory:");
s2-hexagonal/src/main.ts:14:  billing(store, chargeCard, sendMail),
s2-hexagonal/src/adapters/sqlite.ts:6:export function openStore(filename: string) {
s2-hexagonal/src/adapters/sqlite.ts:78:    recordPayment(cycle, amount) {
s2-hexagonal/src/adapters/sqlite.ts:82:      db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, ?)")
Cent đã yêu cầu: 1889, 1889
Thứ tự giao: 1, 2
Thư: Đã thu tiền kỳ 1 | Đã thu tiền kỳ 2
# SQLite 1, 2
# Demo 1, 2
# pass 3
# fail 0
src/app không đổi
--- bản hỏng ---
# pass 1
# fail 0
contract=1
# SQLite 1, 2
# Demo 2, 1
not ok 2 - kho demo trả kỳ theo số
# pass 1
# fail 1
Cent đã yêu cầu: 1889, 1889
Thứ tự giao: 2, 1
Thư: Đã thu tiền kỳ 2 | Đã thu tiền kỳ 1
--- khôi phục ---
# SQLite 1, 2
# Demo 1, 2
# pass 3
# fail 0
Cent đã yêu cầu: 1889, 1889
Thứ tự giao: 1, 2
Thư: Đã thu tiền kỳ 1 | Đã thu tiền kỳ 2
src/app không đổi
use-cases [57.110208, 58.913834, 60.020875, 58.747125, 58.581875, 58.924, 60.902125] 58.913834
behavior [141.827584, 138.144625, 140.978334, 138.901334, 140.65575, 140.416542, 139.947875] 140.416542
# pass 5
# fail 0
    not ok 3 - hai màn hình, N+1, thu nhiều kỳ theo thứ tự và chạy lại
    not ok 5 - thử lại thành công sau khi thay thẻ
    not ok 7 - ghi kỳ thất bại sau khi thu tiền, chạy lại thu trùng
not ok 1 - s2-hexagonal giữ hành vi HTTP, SQLite, mail và thanh toán của s0
# pass 4
# fail 4
src khôi phục
1..6
# tests 13
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 141.966834
```

## Đối chiếu nguồn

Mệnh đề | Trích nguyên văn tiếng Anh | URL
---|---|---
Nhiều adapter cho cùng port | There will typically be multiple adapters for any one port | https://alistair.cockburn.us/hexagonal-architecture/
Có thể dùng kho thay thế | adapter to a "mock" database, one that sits in memory | https://alistair.cockburn.us/hexagonal-architecture/
Đối chiếu bản giả với bên được mô phỏng | These check that all the calls against your test doubles return the same results as a call to the external service would. | https://martinfowler.com/bliki/ContractTest.html

## Đề nghị OPENINGS.md

| 14 | Còn một giờ đến buổi demo ngoại tuyến | Chưa có tài khoản cổng thẻ, dữ liệu nạp kỳ 2 trước kỳ 1, cần kiểm thứ tự đơn và thư |

## Giới hạn và chỗ chưa chắc

Đối chiếu reports/s2-hexagonal.md với wc -l, grep và test chạy lại. Đếm 19 và 26 khai báo import, trong đó nghiệp vụ ra adapter là 3 + 2 + 1 = 6 và 0. Đường đọc đủ 1 và 4 file tính cả chữ ký và nơi nối. Output trên gồm thêm trung vị 7 lượt mỗi bộ (ms), rồi phép thử độc lập đổi số kỳ ghi đơn thành cycle.number + 1 ở bản sao SQLite, sau đó khôi phục. Test cha hỏng theo 3 ca con. Không suy chi phí mỗi request từ hai bộ khác nhau.

Chỉ mô phỏng Billing cho một gói, hai kỳ, không kết luận tương đương đa gói hay mọi lỗi. Cả s1 và s2 đều có cổng và thư giả. Bản demo chạy bằng điểm khởi động riêng trong arch-14-adapter-moi, diff -ru src/app rỗng. Có sẵn trong server lab là thiếu xác thực, trả thông báo lỗi thô, không dùng dữ liệu thật. Không sửa các bản gốc. Không đo thời gian người đọc lần code.

Cả hai lab qua TypeScript 5.9.3 strict, noEmit, erasableSyntaxOnly với @types/node 22 cài tạm. mr-pattern-scan origin/main xét 0 file do file mới chưa track, đã soát tay và kiểm đoạn trích TypeScript với mã nguồn.
