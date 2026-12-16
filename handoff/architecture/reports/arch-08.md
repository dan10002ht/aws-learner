# Bài 8

## Gate

~~~text
arch-08-pattern-hanh-vi.md: 17377 ký tự, 2 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check PASS
~~~

## Lab (Node 22.23.4, TypeScript 5.5.3)

~~~text
state pause resume fail pay cancel
active paused missing past_due active cancelled
paused paused missing reject reject cancelled
past_due paused missing past_due active cancelled
cancelled reject missing reject reject cancelled
Thiếu: 4 khác: 3
Kỳ thất bại: 4 thư huỷ: 2 lỗi: 4 cancelled
Đúng 20 ô, mở lại: active
Lượt thu: 3 thư huỷ: 1 lỗi: 3 cancelled
daily 24 48
doubling 12 36
ban đầu=0
undefined null
switch=0
table.ts(10,3): error TS2741: Property 'resume' is missing in type '{ pause: "reject"; fail: "reject"; pay: "reject"; cancel: "reject"; }' but required in type 'Row'.
table=2
đủ ô=0
khôi phục=0
Đúng 20 ô, mở lại: active
Lượt thu: 3 thư huỷ: 1 lỗi: 3 cancelled
daily 24 48
doubling 12 36
~~~

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Pattern phụ thuộc vấn đề và bối cảnh | patterns are a way of achieving certain qualities for given problems and requirements within given contexts. | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| Strategy thuộc LG 03-09 | Template Method and Strategy | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| SCXML xét trạng thái nguồn và sự kiện | T's source state is S or an ancestor of S,and b) T matches E's name | https://www.w3.org/TR/scxml/#transition-enabled |
| Record bắt buộc khoá của kiểu | Constructs an object type whose property keys are Keys and whose property values are Type. | https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type |
| Node không kiểm kiểu khi bỏ kiểu | and no type checking is performed. | https://nodejs.org/api/typescript.html |

## Dòng đề nghị cho OPENINGS.md

| 8 | Mỗi người tự viết phạm vi thay đổi rồi so ba tờ giấy | Mở lại gói đang dừng, lộ đường tạm dừng khi đang nợ |

## Giới hạn và chỗ chưa chắc

Đã chạy cả web/node_modules/.bin/tsc và npx 5.5.3 trên bản sao tạm theo mục 4, kết quả trùng nhau. Xem PNG hình tĩnh, cả bốn bước và toàn cảnh. 4 ô thiếu do chưa có resume trong server.ts, kiểm bằng mã nguồn, không bắn HTTP. 3 ô khác phụ thuộc chính sách chặn lặp và chặn tạm dừng khi đang nợ. Kỳ thứ tư là kiểm riêng theo chuỗi, không cộng thêm vào số ô. Bản sau mô phỏng một gói trong bộ nhớ, chưa tích hợp HTTP, SQLite hay gửi thư. Không khẳng định đã đọc sách GoF. Khi kiểm thêm toàn bộ TS hai lab, bộ @types/node của web thiếu node:sqlite, chạy lại cùng tsc với @types/node@22 cài tạm ngoài repo thì qua. mr-pattern-scan origin/main không bao phủ file .ts của lab.
