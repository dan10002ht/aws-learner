# Bài 7

## Gate

~~~text
arch-07-solid-di.md: 17556 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check PASS
~~~

## Lab (Node 22.23.4, TypeScript 5.5.3)

~~~text
alpha/1200 alpha/1200 alpha/1200
active past_due active mail: 3
alpha/1200 alpha/1200 alpha/1200
active past_due active mail: 3
alpha PASS
beta PASS
timeout: lỗi tới bên gọi, 0 lần từ chối, 0 thư
before.ts
1
after.ts
0
main.ts
1
beta/1200 beta/1200 beta/1200
active past_due active mail: 3
beta/1200 beta/1200 beta/1200
active past_due active mail: 3
tsc=0
Dừng: declined
beta/1200 beta/1200
active active active mail: 1
job=1
alpha PASS
beta FAIL: declined
contract=1
beta/1200 beta/1200 beta/1200
active past_due active mail: 3
alpha PASS
beta PASS
timeout: lỗi tới bên gọi, 0 lần từ chối, 0 thư
~~~

## Mệnh đề và nguồn

| Mệnh đề | Trích nguyên văn | URL |
|---|---|---|
| Cần biết cả giới hạn SOLID | Software architects know the benefits and limitations of the SOLID principles: | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| DIP qua trừu tượng | Dependency inversion principle by means of interfaces or similar abstractions | https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html |
| SRP tách theo lý do thay đổi | Separate those things that change for different reasons. | https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html |
| DI tách khâu lắp ghép | a separate assembler module to inject the implementation into the lister. | https://martinfowler.com/articles/injection.html |
| Node bỏ kiểu | and no type checking is performed. | https://nodejs.org/api/typescript.html |

## Dòng đề nghị cho OPENINGS.md

| 7 | Test viết được tên rồi mắc ở dữ liệu | Cổng giả có từ chối thẻ nhưng không có mất phản hồi |

## Giới hạn và chỗ chưa chắc

Chạy trên bản sao tạm theo mục 4, dùng web/node_modules/.bin/tsc cho after.ts và services.ts. Đã xem cả ba PNG. Đổi cổng có sẵn chỉ chuyển chỗ sửa một dòng. Hai ca contract ở 1.200 cent không chứng minh hai cổng giống nhau trên mọi đầu vào. Timeout mô phỏng sau khi hết giờ, không đo mạng hay xử lý giao dịch chưa rõ. Lab rút phần quyết định từ s1-clean/src/jobs/charge.ts, bỏ SQL, giá và giao hàng.
