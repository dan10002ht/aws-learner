# Bài 5 — Kiểm tra bản viết lại

Phần chữ có 12985 ký tự sau khi bỏ SVG. Đã render hai hình bằng `rsvg-convert -b white` và xem PNG. Đã chạy lại bằng Node các con số dấu phẩy động trong bài: 18,9 × 0,75 = 14.174999999999999, `toFixed(2)` = "14.17", × 100 = 1417.5, `Math.round` → 14,18, `Math.floor` → 1417. Gói 18,90 không giảm, floor so với round theo số túi: 1 túi 1889/1890, 2 túi 3779/3780, 3 túi 5670/5670, 4 túi 7559/7560, 5 túi 9450/9450. Số dòng 28 → 16 và 33 → 53 đã đếm lại trên `labs/architecture/s0-crud` và `s1-clean` (chỉ đọc).

Thay đổi chính so với bản cũ: bỏ hộp đoán trước, lab `merge.ts`/`read.ts`, lệnh và output test. Ca "gom cả cách làm tròn" chuyển thành mô hình ở mục 4. Giữ bảng bốn smell, bảng xếp hạng, bảng 3→1 nơi / 28→16 / 33→53 dòng, hai hình, nguồn Fowler và Ousterhout. Bỏ đoạn `recordFailure`/`recordPayment` (lấn sang Bài 6–7).

Sau lượt đọc thử: sửa câu "mọi kỳ không giảm giá bị thu thêm 1 cent" thành số liệu 1–5 túi ở trên, và dùng nó làm bằng chứng lỗi dấu phẩy động khó đoán. Mục 5 về `multiply` sửa cho khớp code (số 100 nằm ở `scale`). Đổi `chargeWithFlooredCents` thành `toFlooredCents`; ghi rõ `amount` là số tiền sau giảm chưa làm tròn; viết "so với một tên chung như `calculate`". Lưu ý: tên mới khác tên trong `labs/architecture/s1-clean/src/pricing.ts`; bài không còn trỏ sang lab. Thêm một câu nối với Bài 3 (ở đó tính trên số nguyên cent rồi làm tròn một lần nên ra 1.418). Câu ý chính tách thành ba câu. "Thứ tự" → "thứ tự ưu tiên"; "câu ghi database lỗi" → "lệnh ghi database bị lỗi". Mysterious Name đổi ví dụ sang `total` (chuỗi ở màn khách, số ở màn admin) có trong code của bài. Mục 5 "hai luật tình cờ giống nhau" dùng màn khách và phần thu tiền. Luật giảm theo số túi được ghi là giả định. Để bù độ dài: bỏ hàng thứ ba của bảng xếp hạng và vài câu nối.

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-05-clean-code-smell.md: 12985 ký tự, 2 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ, mức giảm | 7 | 7–9 |
| màn khách, màn admin, phần thu tiền, cổng thanh toán, cent | 11 | 11 |
| dấu phẩy động | 33 | 33 |
| clean code | 1 (tiêu đề) | 42 |
| code smell | 1 (tiêu đề) | 44–50 |
| trùng code, trùng kiến thức | 54 (tiêu đề mục) | 58–64 |
| `PERCENT_SCALE`, `CENTS_PER_UNIT` | 61 | 61 |
| Shotgun Surgery, Long Function, Primitive Obsession, Mysterious Name | 80–83 | 80–83 (cột "Dấu hiệu") |
| `discountedAmount`, `pricing.ts` | 113 | 113 |
| `toFlooredCents`, `amount`, `cents` | 115 | 115 |
| bản dọn | 152 | 152 |
| coupling (Ôn lại Bài 3) | 225 | 225 |
