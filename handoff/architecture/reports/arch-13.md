# Bài 13

## Gate

Chạy gate-arch.py, check-visuals.py, check-emoji.py theo brief trên riêng bài, rồi git diff --check (exit 0, không in gì). Đã render cả ba SVG bằng rsvg-convert -b white và xem PNG.

```text
arch-13-hexagonal-onion-clean.md: 17053 ký tự, 3 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
```

## Lab trên Node 22.23.4

Trích output thực, bỏ cảnh báo SQLite và stack trace. Bước hỏng chạy trong bản sao mktemp.

```text
a past_due
b cancelled
Error: Test cấm nạp SQLite
a past_due
b cancelled
2/2 ca qua, không nạp SQLite
adapters/sqlite.ts -> node:sqlite
app/failure.ts -> ../adapters/sqlite.ts
main.ts -> ./app/failure.ts
truoc 3 file, 19 dòng
adapters/sqlite.ts -type-> ../app/port.ts
adapters/sqlite.ts -> node:sqlite
app/failure.ts -type-> ./port.ts
main.ts -> ./app/failure.ts
main.ts -> ./adapters/sqlite.ts
sau 4 file, 22 dòng
--- bản hỏng ---
2/2 ca qua, không nạp SQLite
adapters/sqlite.ts -> node:sqlite
app/failure.ts -> ../adapters/sqlite.ts
main.ts -> ./app/failure.ts
truoc 3 file, 19 dòng
adapters/sqlite.ts -type-> ./port.ts
adapters/sqlite.ts -> node:sqlite
app/failure.ts -type-> ../adapters/port.ts
Sai chiều: app/failure.ts ../adapters/port.ts
main.ts -> ./app/failure.ts
main.ts -> ./adapters/sqlite.ts
sau 4 file, 22 dòng
exit 1
--- khôi phục ---
adapters/sqlite.ts -> node:sqlite
app/failure.ts -> ../adapters/sqlite.ts
main.ts -> ./app/failure.ts
truoc 3 file, 19 dòng
adapters/sqlite.ts -type-> ../app/port.ts
adapters/sqlite.ts -> node:sqlite
app/failure.ts -type-> ./port.ts
main.ts -> ./app/failure.ts
main.ts -> ./adapters/sqlite.ts
sau 4 file, 22 dòng
2/2 ca qua, không nạp SQLite
a past_due
b cancelled
```

## Đối chiếu nguồn

Mệnh đề | Trích nguyên văn tiếng Anh | URL
---|---|---
Port theo mục đích | A port identifies a purposeful conversation. | https://alistair.cockburn.us/hexagonal-architecture/
Xác định phía theo người khởi xướng | The distinction between primary and secondary lies in who triggers or is in charge of the conversation. | https://alistair.cockburn.us/hexagonal-architecture/
Onion đặt mô hình vào tâm | In the very center we see the Domain Model | https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/
Chiều phụ thuộc | In other words, all coupling is toward the center. | https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/
Clean phân biệt luật chung và luật ứng dụng | Entities encapsulate Enterprise wide business rules. / The software in this layer contains application specific business rules. | https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
Luật import | This rule says that source code dependencies can only point inwards. | https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
Không đưa dòng DB qua biên | We don’t want to pass that row structure inwards across a boundary. | https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html

## Đề nghị OPENINGS.md

| 13 | Ba bài viết, ba người bảo vệ ba hình | Cả ba bản code đều cho SQLite import kiểu của ứng dụng khi tính trạng thái sau thu lỗi |

## Giới hạn và chỗ chưa chắc

Số bước nhảy là đường đọc đủ kiểu và nơi nối, chưa đo thời gian. Regex chỉ xét cú pháp lab. Test chặn node:sqlite trước khi mở DB, không kiểm nghĩa số trả về. Số dòng và hành vi đo bằng imports.ts và test.ts trong arch-13-dao-chieu. Bài 12 theo PLAN.

Cả hai lab qua TypeScript 5.9.3 strict, noEmit, erasableSyntaxOnly với @types/node 22 cài tạm. mr-pattern-scan origin/main xét 0 file do file mới chưa track, đã soát tay và kiểm đoạn trích TypeScript với mã nguồn.
