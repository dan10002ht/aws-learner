# Bài 27

Đọc lại Bài 26 trước khi viết. Node 22.23.4, npm test tại arch-27-go-ddd (bỏ tiêu đề npm, cảnh báo SQLite).

```text
qua gói | prepare: 10 | a/2030-01-14/18.9 b/2030-01-07/14.18 c/null/18.9
đọc thẳng | prepare: 1 | a/2030-01-14/18.9 b/2030-01-07/14.18 c/null/18.9
gói | chặn kỳ 2
admin | skipped scheduled skipped scheduled scheduled scheduled
```

Đổi skip sang direct trên bản sao tạm, npm test thoát 1 sau hai dòng danh sách không đổi.

```text
gói | chặn kỳ 2
admin | skipped skipped skipped scheduled skipped scheduled
AssertionError [ERR_ASSERTION]: admin phải chặn cả lô
```

Bản gốc chạy lại qua. Thử thêm trên bản sao khác nới run > 2 thành run > 6, skip.ts và test domain s3 cùng báo Missing expected exception (TooManySkips). Bản gốc s2 13/13, s3 28/28. Đếm wc -l gồm dòng trắng, s2 src 12/404, test 2/111, gốc 2/26, s3 src 15/512, test 6/497, gốc 2/30. Không tính compare.ts mượn từ s1. Đường đọc từ app/admin.ts tới giá và ngày 3 file cả hai, bỏ kỳ 2 lên 3 file. H11 7 xuống 1 lần prepare khác bản đề nghị trong lab 10 xuống 1. Cùng app/admin.ts 23 dòng mỗi bên.

Fowler Anemic Domain Model về service ôm hết luật và chi phí ánh xạ, Evans Core Domain về ưu tiên nguồn lực, trích và URL ở tmp/sources/arch-27.md. Chưa đo thời gian, biến động luật thực tế hay dữ liệu lỗi lịch sử. So sánh 3 gói hợp lệ, chỉ bản trước trong lab dựng lại gói, s3 đã đọc trực tiếp. Đã xem PNG hai tab và biểu đồ. Hai lab qua tsc strict noEmit với @types/node 26.6.6 từ cache vì web có kiểu Node 20 thiếu node:sqlite. mr-pattern-scan origin/main không thấy file chưa commit, đã rà trực tiếp.

```text
arch-27-ddd-bao-nhieu-la-du.md: 17626 ký tự, 3 svg, 3 nhãn -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check: exit 0
```

| 27 | Người mới tự nguyện viết lại màn danh sách cho thống nhất | Dựng lại sáu kỳ cho từng hàng admin dù năm trường hiển thị không đổi |
