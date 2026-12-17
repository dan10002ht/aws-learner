# Bài 31

Đề nghị OPENINGS.md

| 31 | Test xanh chiều thứ sáu, màn trắng sáng thứ hai | Delivery đổi tên trường, màn kho đọc được còn chăm sóc khách mất trạng thái |

Đã xem 3 PNG rsvg nền trắng. Hai tab ở §2.2 so đường đọc, hình §2.3 cho thấy nơi hai kỳ vọng gặp phản hồi thật. S4 gốc npm test 29/29. Bản sao api.ts giữ nguyên, lookup là phần thêm. 4/6 cặp đọc được đo bằng demo.ts. verify.ts final old exit 1 như dự kiến.

Giới hạn kiểm chứng gồm dữ liệu giả mỗi cặp tối đa một đơn, không có UI hay mạng thật. Chưa đo độ trễ. Bên gọi tự chọn tập kỳ vọng. Bài 30 chưa có khi đọc, câu ôn bám PLAN. Không sửa nguồn s4 hay OPENINGS.md.

## Gate

```text
arch-31-contract.md: 17444 ký tự, 3 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check PASS
```

## Chạy nguyên các khối sh trong bài, gồm phá và khôi phục ở thư mục tạm

```text
before old PASS
final old FAIL S7/2 cần status=preparing

> test
> node verify.ts before old && node verify.ts expand both && node verify.ts final new

before old PASS
expand old PASS
expand new PASS
final new PASS
before {"status":"preparing"}
old PREPARING / Chưa có đơn
new Thiếu hoặc sai state
expand {"status":"preparing","state":"preparing"}
old PREPARING / Chưa có đơn
new PREPARING / Chưa có đơn
final {"state":"preparing"}
old Thiếu hoặc sai status
new PREPARING / Chưa có đơn
final {"state":"preparing"}
old Chưa có đơn / Chưa có đơn
new PREPARING / Chưa có đơn
final {"state":"preparing"}
old Thiếu hoặc sai status
new PREPARING / Chưa có đơn
expand old PASS
expand new PASS
```

## Nguồn

Mệnh đề | Trích nguyên văn | URL
---|---|---
Chỉ đọc phần cần | If you're consuming an XML file, then only take the elements you need, ignore anything you don't. | https://martinfowler.com/bliki/TolerantReader.html
Gửi test cho bên cung cấp | A good way to do this is to send them the reader and its tests, so they can use them in their build process to detect potential breakages. | https://martinfowler.com/bliki/TolerantReader.html
Kỳ vọng riêng của bên đọc | They express a subset of the system's business function capabilities in terms of the consumer's expectations of the provider contract. | https://martinfowler.com/articles/consumerDrivenContracts.html
