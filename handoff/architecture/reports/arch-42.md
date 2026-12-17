# Bài 42 — Kết quả kiểm

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-42-chuyen-tung-buoc.md
arch-42-chuyen-tung-buoc.md: 17627 ký tự, 3 svg, 4 nhãn -> PASS
exit 0
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-42-chuyen-tung-buoc.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
exit 0
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-42-chuyen-tung-buoc.md
OK: 1 file sạch emoji
exit 0
$ git diff --check
exit 0
```

Đã render hai trạng thái tồn kho và đồ thị import bằng `rsvg-convert -b white` và xem từng PNG. Đã soát khoảng trắng cả file mới vì `git diff --check` bỏ qua file chưa track. `mr-pattern-scan` với origin/master và origin/main đều báo 0 file, công cụ chỉ nhắm JS trong packages và extensions. Đã đối chiếu thủ công hai bản TypeScript, giữ HTTP và dữ liệu test giống nhau để chạy độc lập. Server chỉ lắng nghe loopback, SQL dùng tham số, giới hạn thân yêu cầu, không trả chi tiết lỗi nội bộ.

## Lab trên Node 22.23.4

Đã khởi động cả hai bản riêng bằng `npm start`, gọi GET /stock và dừng từng server. Đáp án chạy `npm run ci`. Trích output sau khi bỏ thời gian.

```text
http://127.0.0.1:4141
{"leftover":10}
Đúng chiều import và chủ bảng trong SQL tĩnh.
ok 1 - khác thợ hoặc khác giờ vẫn nhận, huỷ thì đặt lại được
ok 2 - thiếu hàng và số âm đều giữ nguyên kho lẫn phiếu
ok 3 - L1 cùng thợ cùng giờ
ok 4 - L2 danh sách nhắc sau khi huỷ
ok 5 - L3 lưu lại 2 rồi tăng lên 3 và giảm về 1
ok 6 - L4 giá báo, tiền thu và biên nhận
ok 7 - L5 lưu số lượng sau khi thu
ok 8 - lỗi ở câu ghi phiếu hoàn tác cả phần đã trừ kho
# tests 8
# pass 8
# fail 0
```

Trên bản sao CRUD, chép riêng test/http.test.ts của đáp án rồi chạy `npm test`.

```text
not ok 3 - L1 cùng thợ cùng giờ
not ok 4 - L2 danh sách nhắc sau khi huỷ
not ok 5 - L3 lưu lại 2 rồi tăng lên 3 và giảm về 1
not ok 6 - L4 giá báo, tiền thu và biên nhận
not ok 7 - L5 lưu số lượng sau khi thu
# pass 2
# fail 5
```

Thử riêng trên bản sao tạm khác, tách hai hàm giá giữ nguyên đơn giá, đổi lần lượt một test rồi sửa code tương ứng. Kết quả tổng hợp từ `node --test test/http.test.ts`.

| Mốc | Sau đổi kỳ vọng | Sau sửa |
|---|---|---|
| Tách hai phép tính | Giữ nguyên | 7/7 |
| L4 | 6/7, hỏng ca 6 | 7/7 |
| L5 | 6/7, hỏng ca 7 | 7/7 |
| L3 | 6/7, hỏng ca 5 | 7/7 |
| L1 | 6/7, hỏng ca 3 | 7/7 |
| L2 | 6/7, hỏng ca 4 | 7/7 |
| Thay src bằng bản module | Giữ nguyên | 7/7 |

Trên bản sao đáp án, nối import price từ ../workshop/rules.ts vào src/reminders/api.ts. Test riêng vẫn xanh, CI trả 1. Khôi phục file, nối truy vấn tĩnh SELECT qty FROM tickets, script trả 1. Khôi phục lần nữa và chạy CI.

```text
# pass 8
# fail 0
src/reminders/api.ts: import nội bộ ../workshop/rules.ts
exit=1
src/reminders/api.ts: bảng tickets thuộc workshop
exit=1
# tests 8
# suites 0
# pass 8
# fail 0
```

## So sánh

Dùng `find src -name '*.ts' -exec wc -l {} +` trong từng bản. Chỉ đếm ứng dụng, có dòng trống. Số lỗi lấy từ cùng bộ test HTTP của đáp án.

| Đo | CRUD | Đáp án |
|---|---|---|
| File src | 3 | 7 |
| Dòng src | 90 | 178 |
| Dòng routes.ts | 61 | 46 |
| Lỗi trong LOI.md | 5 | 0 |
| Test riêng từng bản | 7/7 | 8/8 |

## Nguồn đã mở

| Mệnh đề | Trích nguyên văn hoặc bằng chứng | Nguồn |
|---|---|---|
| Refactor giữ hành vi quan sát được | without changing its observable behavior. | [Martin Fowler](https://martinfowler.com/bliki/DefinitionOfRefactoring.html) |
| Fitness function đánh giá đặc tính kiến trúc | An architectural fitness function provides an objective integrity assessment of some architectural characteristic(s). | [Ford, Parsons, Kua](https://nealford.com/books/buildingevolutionaryarchitectures.html) |
| Ghi phiếu lỗi thì kho được hoàn tác | Trigger chặn cập nhật, tồn 10, phiếu 0, thử lại tồn 8 | capstone-crud-dap-an/test/transaction.test.ts |

Ghi nguồn trong report theo phạm vi ghi của dispatch.

## Dòng đề nghị cho OPENINGS.md

| 42 | Lịch mở cửa không có tuần nghỉ để viết lại | Thu ngân vẫn tính tay và thợ báo hết lọc dù còn hàng, cần chọn phần giao trước |

## Chỗ chưa chắc

Chưa đo gián đoạn thực, tải đồng thời hay chuyển dữ liệu bền. SQLite trong bộ nhớ không mô phỏng giữ dữ liệu qua khởi động lại. Quét import và SQL tĩnh chỉ áp dụng cú pháp của lab. Giữ kho và thu tiền trong Xưởng vì chưa có bên cấp hàng khác và chỉ thu tiền mặt.
