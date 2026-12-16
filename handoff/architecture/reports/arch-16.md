# Bài 16

## Gate

Theo thứ tự gate-arch.py, check-visuals.py, check-emoji.py, git diff --check. Đã render từng SVG bằng rsvg-convert -b white và xem từng PNG.

~~~text
arch-16-vertical-slice.md: 17736 ký tự, 3 svg, 4 nhãn -> PASS
exit=0
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
exit=0
OK: 1 file sạch emoji
exit=0
diff exit=0
~~~

## Lab trên Node 22.23.4

Theo thứ tự truoc, sau, do, git diff --no-index --numstat, test, đổi ngưỡng preview lên 3 ở bản sao tạm rồi chạy sau và test, khôi phục rồi chạy lại. Trích stdout, bỏ thời gian và stack.

~~~text
tang: ok, kỳ 2=skipped, lý do=—
tang: lý do trống ở kỳ 4 → ok
slice: ok, kỳ 2=skipped, lý do=—
slice: lý do trống ở kỳ 4 → ok
đã bỏ 1 và 3, thử kỳ 2: xem trước=limit, lưu=limit
tang: ok, kỳ 2=skipped, lý do=đi vắng
tang: lý do trống ở kỳ 4 → invalid
slice: ok, kỳ 2=skipped, lý do=đi vắng
slice: lý do trống ở kỳ 4 → invalid
đã bỏ 1 và 3, thử kỳ 2: xem trước=limit, lưu=limit
tang: 5 file, +10 -7, tổng 17
slice: 2 file, +5 -2, tổng 7
3	1	{truoc => sau}/tang/adapters/http.ts
3	3	{truoc => sau}/tang/adapters/sqlite.ts
1	1	{truoc => sau}/tang/app/ports.ts
2	2	{truoc => sau}/tang/app/subscriptions.ts
1	0	{truoc => sau}/tang/schema.sql
1	0	{truoc => sau}/slice/schema.sql
4	2	{truoc => sau}/slice/skip/post.ts
ok 1 - tang giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng
ok 2 - slice giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng
ok 3 - xem trước và lưu cùng áp dụng giới hạn hai kỳ
# pass 3
# fail 0
tang: ok, kỳ 2=skipped, lý do=đi vắng
tang: lý do trống ở kỳ 4 → invalid
slice: ok, kỳ 2=skipped, lý do=đi vắng
slice: lý do trống ở kỳ 4 → invalid
đã bỏ 1 và 3, thử kỳ 2: xem trước=ok, lưu=limit
ok 1 - tang giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng
ok 2 - slice giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng
not ok 3 - xem trước và lưu cùng áp dụng giới hạn hai kỳ
    'ok' !== 'limit'
# pass 2
# fail 1
tang: ok, kỳ 2=skipped, lý do=đi vắng
tang: lý do trống ở kỳ 4 → invalid
slice: ok, kỳ 2=skipped, lý do=đi vắng
slice: lý do trống ở kỳ 4 → invalid
đã bỏ 1 và 3, thử kỳ 2: xem trước=limit, lưu=limit
ok 1 - tang giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng
ok 2 - slice giữ nguyên kỳ khi lý do sai, lưu lý do đã cắt khoảng trắng
ok 3 - xem trước và lưu cùng áp dụng giới hạn hai kỳ
# pass 3
# fail 0
~~~

## Đối chiếu nguồn

| Mệnh đề | Trích nguyên văn tiếng Anh | URL |
|---|---|---|
| Đơn vị tổ chức là từng yêu cầu | I treat each request as a distinct use case in how to approach its code. | https://www.jimmybogard.com/vertical-slice-architecture/ |
| Giảm phụ thuộc giữa slice | Minimize coupling between slices, and maximize coupling in a slice. | https://www.jimmybogard.com/vertical-slice-architecture/ |
| Có thể chọn cách viết nghiệp vụ theo từng yêu cầu | no longer need to be an application-wide choice. | https://www.jimmybogard.com/vertical-slice-architecture/ |
| Đòi hỏi năng lực refactor | it does assume that your team understands code smells and refactoring. | https://www.jimmybogard.com/vertical-slice-architecture/ |

## Đề nghị OPENINGS.md

| 16 | Sổ tay ngày đầu nhận việc, ghi thứ tự mở file | Đưa lý do bỏ kỳ từ đầu vào đến câu ghi, màn xem trước và lưu lệch luật |

## Giới hạn và chỗ chưa chắc

Hai bản rút gọn từ s2, gọi trực tiếp hàm bằng dữ liệu mẫu nội bộ, không chạy HTTP hay đo cạnh tranh. Bản slice gọi trực tiếp SQLite, không thể quy hết chênh lệch cho cách gom thư mục. Chưa đo thời gian làm việc. Việc kết hợp cổng riêng với slice là suy luận của bài. mr-pattern-scan trên origin/master và origin/main thấy 0 file vì các file mới chưa được Git theo dõi, đã soát riêng các bản sao có chủ ý.
