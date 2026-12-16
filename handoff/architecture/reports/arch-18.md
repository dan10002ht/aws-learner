# Bài 18

## Gate và hình

```text
arch-18-pipeline-plugin.md: 16462 ký tự, 3 svg, 4 nhãn -> PASS
exit 0
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
exit 0
OK: 1 file sạch emoji
exit 0
git diff --check exit 0
```

Đã xem ba PNG từ rsvg-convert -b white. §2.1 có ab-toggle so hai thứ tự theo độ dài thanh tiền còn lại. §2.2 có hình tĩnh đường ra và về qua biên plugin. Không mở trình duyệt.

## Lab

Node 22.23.4, npm run -s truoc, npm run -s sau và npm test -s.

```text
Tổng (cent) 1325
member 2000 - 200 = 1800
coupon 1800 - 300 = 1500
pickup 1500 - 100 = 1400
refill 1400 - 50 = 1350
points 1350 - 25 = 1325
Tổng (cent) 1325
Khớp 64 phép so với bản trước.
member 1800
coupon 1700
Theo thứ tự đã chọn 1325
Đã chặn kết quả sai, lỗi và quá hạn trước bước tiếp.
```

Bản sao tạm, patch -p1 < sixth.patch, diff -u "$LAB/core.ts" core.ts không có dòng khác, exit 0. Diff campaign.ts chỉ có ba dòng +/- sau.

```diff
+  ["festival", (cents) => cents - 125],
-export const order = ["member", "coupon", "pickup", "refill", "points"];
+export const order = ["member", "coupon", "pickup", "refill", "points", "festival"];
```

node sau.ts và node verify.ts --six.

```text
member 2000 - 200 = 1800
coupon 1800 - 300 = 1500
pickup 1500 - 100 = 1400
refill 1400 - 50 = 1350
points 1350 - 25 = 1325
festival 1325 - 125 = 1200
Tổng (cent) 1200
Khớp 64 phép so với bản trước.
member 1800
coupon 1700
Theo thứ tự đã chọn 1200
Đã chặn kết quả sai, lỗi và quá hạn trước bước tiếp.
```

Đảo thứ tự trong order, giữ nguyên registry. Ở bản năm dòng tổng 1355. Ở bản sáu dòng node sau.ts và node verify.ts --six in như dưới rồi assert đỏ với 1230 !== 1200.

```text
coupon 2000 - 300 = 1700
member 1700 - 170 = 1530
pickup 1530 - 100 = 1430
refill 1430 - 50 = 1380
points 1380 - 25 = 1355
festival 1355 - 125 = 1230
Tổng (cent) 1230
Khớp 64 phép so với bản trước.
member 1800
coupon 1700
Theo thứ tự đã chọn 1230
```

Khôi phục campaign.ts. Trích node negative.ts trước, sau khi bỏ after < 0 và khi khôi phục core.ts. npm test -s đỏ ở rejectBad rồi xanh sau khi khôi phục.

```text
coupon: không thể tính giá
Tổng (cent) -200
AssertionError [ERR_ASSERTION]: Missing expected rejection.
coupon: không thể tính giá
Khớp 64 phép so với bản trước.
member 1800
coupon 1700
Theo thứ tự đã chọn 1325
Đã chặn kết quả sai, lỗi và quá hạn trước bước tiếp.
```

## Nguồn và giới hạn

- [Microsoft](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters) — filter và pipe có thể chạy cùng tiến trình. Lab dùng cùng kiểu cent.
- [Richards, chương 3, đoạn Topology công khai](https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ch03.html) — lõi và plugin.
- [Node.js](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop) — luồng bận không phục vụ được việc khác. Trích nguyên văn ở tmp/sources/arch-18.md.
- Không chạy code ngoài, không có UI cho marketing. Hạn chờ của lab áp dụng cho từng bước, Promise.race không dừng hàm đồng bộ giữ luồng. Test chờ dùng Promise không hoàn tất. 64 phép so tương đương chỉ xét 32 tập theo thứ tự chuẩn ở hai mức giá, thêm test riêng cho cấu hình phát hành. Chưa đo chi phí thời gian khi tách plugin.

## OPENINGS.md

| 18 | Kéo đổi thứ tự hai dòng trong bảng tính | Năm khoản giảm đổi tổng dù từng công thức đúng, marketing muốn tự thêm dòng thứ sáu |
