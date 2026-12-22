# Bài 8 — Kiểm tra bản viết lại (khuôn 22/12)

Phần chữ có 12975 ký tự sau khi bỏ SVG. Có 2 hình: sơ đồ các đường chuyển trạng thái chính, và step-flow 4 bước "Đọc 1 lần | Đọc lại" cho 4 kỳ đến hạn. Đã trích từng `<svg>`, render bằng `rsvg-convert -b white` và xem PNG: chữ, khung, mũi tên, đường đứt đủ, không tràn. Đổi nhãn hàng "s1 đầu lô" / "Xét lại" thành "Đọc 1 lần" / "Đọc lại" (khớp chữ trong bài), "lỗi thứ ba" thành "thu lỗi lần 3", ô kỳ 4 "dừng" thành "chặn" (khớp tên ô trong bảng).

Giữ từ bản cũ: yêu cầu mở lại gói tạm dừng, điều kiện tạm dừng chỉ chặn `cancelled`, bảng 4 trạng thái × 5 sự kiện, hàm `transition` (rút còn 9 dòng), `null` khác tên cũ, State pattern so với bảng, ca 4 kỳ đọc trạng thái một lần đầu (step-flow), kiểu `Delay` của Strategy, Observer, Command, bảng đếm 4 + 2 + 1 = 7 ô và 13/20 ô khớp, giờ thử lại 24/48 và 12/36, ca thêm `expired` với `Record` so với `switch` có `default`, ba trường hợp không dùng, nguồn SCXML và iSAQB. Bỏ: toàn bộ lab, lệnh, output, `check_types`, hộp đoán trước, bảng câu hỏi chọn pattern 4 hàng (ý đã nằm trong câu Ý chính và mục 5), đoạn "giữ kết quả mới nhất theo mã gói khi duyệt cả cửa hàng", đoạn dữ liệu cũ `paused` có `failed_count > 0`.

## Kết quả bốn gate

~~~
arch-08-pattern-hanh-vi.md: 12975 ký tự, 2 svg -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check exit 0
~~~

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| pattern | 1 (tiêu đề) | 32 |
| gói đăng ký, kỳ, cổng thanh toán (cổng) | 7 | 7 |
| `active`, `paused`, `past_due`, `cancelled` | 9–12 | 9–12 |
| bộ đếm lỗi, luật thu lỗi lần thứ 3 thì huỷ gói | 14 | 14 |
| máy trạng thái | 30 (tiêu đề mục) | 34 |
| sự kiện (`pause`, `resume`, `fail`, `pay`, `cancel`) | 34 | 34 |
| ô "chặn" | 40 | 40 |
| ô "xét bộ đếm" | 50 | 50, rồi 78 |
| Strategy | 59 (tiêu đề mục) | 61 |
| Observer, Command | 70 | 70, rồi 143, 145 |
| `"reject"`, `"failure"` trong code | 78 | 78 |
| State pattern | 96 | 96 |
| đọc 1 lần / đọc lại (trạng thái đọc một lần, bộ đếm đọc lại) | 102 | 102, 108 |
| dependency injection | 141 | 141 |
| `expired` | 176 | 176 |
| contract test | 230 (Ôn lại) | 230 |

Coi là dev TypeScript đã biết: API, HTTP 409, `Record`, `switch`/`default`, kiểu `never`, truy vấn database.

## Tự đọc lại như người mới

- Bản đầu dùng "Strategy" làm ví dụ cho định nghĩa pattern trước khi giải thích Strategy: bỏ ví dụ đó.
- Câu Ý chính dùng Observer, Command trước mục 2.3: thêm định nghĩa một câu cho từng pattern ở 1.5.
- "cổng" xuất hiện ở 2.2 mà chưa định nghĩa: thêm "cổng thanh toán (gọi tắt là cổng)" vào 1.1.
- Bảng 20 ô dùng "xét bộ đếm" trước khi giải thích: thêm câu giải thích ngay trước bảng.
- Câu sau hình ở 1.3 bản đầu tự rối ("chặn ... vì ... cũng là chặn"): viết lại thành một ý.
- "Hai chiều độc lập" ở mục 5 đổi thành "Hai thông tin độc lập".

## Sau lượt đọc thử của người mới

Đã sửa:
- 2.2 nêu rõ giả định: trạng thái gói đọc một lần ở đầu, còn bộ đếm lỗi đọc lại trước mỗi kỳ bị từ chối (như Bài 6); nếu bộ đếm cũng chỉ đọc một lần thì ra 1, 1, 1, 1 và gói không bao giờ bị huỷ. Bước 3 ghi bộ đếm lên 4. `desc` của hình step-flow sửa theo.
- Step-note 1–2: hàng trên vẫn tra `active`, hàng dưới tra `past_due`, cả hai ô đều cho thu.
- Đoạn sau step-flow: trước khi gọi cổng chưa biết kết quả, nên chỉ bỏ qua kỳ khi cả ô "thu lỗi" lẫn "thu được" ở hàng hiện tại đều là chặn (hàng `paused`, `cancelled`).
- Câu dưới hình 1.3: "Hình vẽ các đường chính, bỏ đường huỷ và các vòng quay về chính trạng thái đó".
- `transition` trả `{ ...sub, status, failures }` cho khớp kiểu `Sub`.
- 1.2 viết lại: "Đội sản phẩm"; ba người, ba việc; việc của người lo hàm thu tiền đổi thành "xếp lại lịch thu khi gói chạy tiếp" (không còn trái với `paused` = không thu).
- Đoạn về `null` tách hai đoạn: lượt chuyển hợp lệ không đổi tên vẫn phải gửi thư; bị chặn thì không lưu, không gửi.
- Bảng 1.4 hàng đầu có đủ chủ ngữ.
- Code Strategy chú thích `now` tính bằng giờ.

Cắt để giữ dưới 13.000 ký tự: đoạn "Đếm ô chưa đủ" ở mục 3 rút còn một câu, bỏ câu "biết tên giúp nói một từ", câu giả định trong hộp Nguồn SCXML, câu cuối đoạn Command, vế "đọc cả cột phải mở bốn class" của State pattern, rút gọn details và mô tả link Đi sâu.
