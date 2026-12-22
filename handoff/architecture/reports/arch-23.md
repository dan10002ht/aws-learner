# Bài 23 — Kiểm tra bản viết lại (khuôn 22/12)

Phần chữ có 12857 ký tự sau khi bỏ SVG (sau lượt sửa theo đọc thử). Có 3 hình, giữ từ bản cũ: hai gói S1/S2 cùng một mức tiền mỗi kỳ (giờ cùng "6 kỳ chờ giao"), và ab-toggle "Từng túi | Cả kỳ" (nhãn "Túi 1 / Túi 2", `desc` khớp từng tab). Đã trích từng `<svg>`, render `rsvg-convert -b white` và xem PNG: chữ nằm trong khung, không đè đường.

Giữ từ bản cũ: ca giảm 25% ra ba con số 14,17 / 14,18 / 1.417, giá trị trung gian `14.1749999999999989`, 1.417,5 sau khi nhân 100, hai nguyên nhân tách riêng (sai số biểu diễn và cách bỏ phần lẻ), 2.836 so với 2.835 cent khi hai túi, bảng 600 cặp (221 / 234, 0 / 0) và phép 234 − 221 = 13 với ví dụ 1.806 cent, `===` khác so `cents`, kỳ hạn 28 ngày / 1 tháng, địa chỉ "nhà" là entity còn địa chỉ trên nhãn là value object, bảng 3 câu hỏi, ba trường hợp khi nào không dùng, nguồn Evans. Bỏ: lab, lệnh chạy, output, đường dẫn s2/s3, hộp đoán trước, `BigInt` và phép đọc phần trăm từ chuỗi (thay bằng `Money` ≤12 dòng chỉ nhận phần trăm nguyên, có ghi chú bản đầy đủ dùng phần nghìn), đoạn chuyển dữ liệu cũ và JSON `25.0000000000000001`, ca cuối tháng 31/1.

Kiểm số bằng Node trước khi viết: `18.9*0.75` → `14.1749999999999989`, `toFixed(2)` → `14.17`, `Math.round(x*100)/100` → `14.18`, `Math.floor(x*100)` → `1417`; `18.06*0.75` cho 13.54 / 13.54 / 1354. Lớp `Money` trong bài chạy thử: `total(1,25)` 1418, `total(2,25)` 2835, `total(1,0)` 1890, 1806 giảm 25% ra 1355, nhân một túi với 2 ra 2836, `sale === saved` false, so `cents` true. Số 600 cặp lấy từ report lab cũ, không chạy lại.

## Kết quả bốn gate

~~~
arch-23-value-object-entity.md: 12857 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không output
~~~

## Thuật ngữ

Số dòng tính từ dòng tiêu đề, kể cả dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ, cent | 7 | 7 |
| luật tính tiền (làm tròn một lần trên tổng cả kỳ, nửa cent làm tròn lên) | 11 | 11 |
| màn khách, màn admin, việc thu tiền | 13 | 13 |
| `toFixed`, `Math.round`, `Math.floor` | 22–24 (code) | 27–29 |
| số thực dấu phẩy động (floating point) | 27 | 27 |
| value object | 1 (tiêu đề) | 35 |
| bất biến | 35 | 35, lý do ở 64 |
| `Money` | 39 | 39 |
| `isSafeInteger` | 45 (code) | 58 |
| `readonly`, `Object.freeze` | 43, 47 (code) | 64 |
| entity | 1 (tiêu đề) | 68 |
| kỳ hạn giao | 94 (bảng ví dụ) | 155 |
| sổ địa chỉ, mục "nhà" | 94 (bảng ví dụ) | 161 |
| `roundCents`, `totalCents` | 145 | 145 |
| `===` trên object | 151 | 151 |
| phạm vi của mã | 171 | 171 |
| phần nghìn | 175 | 175 |
| anti-corruption layer (Ôn lại) | 250 | 250 |

## Tự đọc lại như người mới (lượt đầu)

- Định nghĩa value object thêm chữ "(bất biến)" vì mục sau dùng từ này.
- Giải thích `isSafeInteger` bằng lời ở bước 1 của mục 1.3.
- Thống nhất "việc thu tiền" cho nơi gửi số cent sang cổng.
- Câu Ôn lại đổi sang Bài 22 và tự đủ dữ kiện.

## Lượt sửa theo đọc thử (22/12)

| Góp ý | Đã sửa |
|---|---|
| Lỗ lập luận: 2.1 nói `roundCents` không ngăn được, mục 4 cho thấy `Money` cũng hỏng khi nơi gọi tự nhân | 2.1 nói thẳng: hàm dùng chung đủ tham số `totalCents(price, qty, pct)` cũng che được lỗi làm tròn; chỉ `roundCents(x)` mới để nơi gọi tự chọn. Lợi thật của `Money`: constructor chặn số đô lẻ ngay lúc tạo, phép tính đi kèm kiểu nên khó tự viết phép khác; và thừa nhận nó không ngăn nơi gọi ghép sai (trỏ mục 4). Câu hỏi 1.5 đổi thành "được gì so với một hàm dùng chung, và không che được gì?" |
| Hình hai gói "giống hệt" mà 6 / 5 kỳ | S2 cũng "6 kỳ chờ giao" |
| Luật :11 | "Chỉ làm tròn về cent nguyên một lần, trên tổng của cả kỳ; đúng nửa cent thì làm tròn lên." |
| ab-note :141 | "Mỗi túi lẻ nửa cent và được làm tròn lên riêng, nên hai túi thừa tổng cộng một cent." |
| Mục 5 báo cáo :210 | "Báo cáo chỉ nên in số cent đã thu … Nếu gọi lại `Money.total` thì báo cáo tính lại tiền kỳ cũ theo giá hiện tại và có thể in sai số đã thu." |
| :64 bất biến | Thêm "Object giá 1.890 cent được dùng chung cho mọi gói." |
| :169 "phạm vi" | "Mã, trong cùng phạm vi (mã gói S1 chỉ có nghĩa trong app của tiệm)" |

Để giữ dưới 13.000 ký tự, cắt chỗ trùng: câu cuối đáp án mục 4 (ý đã chuyển lên 2.1), giải thích lượt 2–3 ở mục 4, đoạn kỳ hạn gộp còn hai câu, câu "mức giảm trên phiếu" ở mục 5, link Đi sâu `arch-24` (còn 3 link).

## Chỗ còn phân vân

- "Kỳ hạn giao" và "sổ địa chỉ" xuất hiện trong bảng ví dụ ở 1.4 trước khi được nói kỹ ở mục 2; cả hai là từ thường nên để nguyên.
- Bảng 600 cặp đo trên `Money` bản đầy đủ (nhận 12,5%), code trong bài là bản rút gọn; bài có một câu nói rõ.
