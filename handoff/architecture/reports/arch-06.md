# Bài 6 — Kiểm tra bản viết lại (khuôn 22/12)

Phần chữ có 12983 ký tự sau khi bỏ SVG. Có 3 hình (bốn nơi nhìn thấy một lần thu tiền; ab-toggle thứ tự thư "Gửi ngay | Gom rồi gửi"). Đã trích từng `<svg>`, render bằng `rsvg-convert -b white` và xem PNG: chữ, khung, đường nối đủ, không tràn.

Giữ từ bản cũ: ca lệch 1.889/1.890 cent, định nghĩa Fowler, characterization test của Feathers, bảng câu hỏi trước khi giữ một bước (rút còn 3 hàng), bảng 5 bước với số dòng 28→16 và 8/8 test, ca `push`/`pop` làm đảo thư, ba trường hợp "khi nào không dùng". Bỏ: toàn bộ lab, lệnh chạy, output, đường dẫn, hộp đoán trước, ca trigger chặn ghi, phép tính 3.778/3.780 cent (không dùng lại). Thêm: phép tính `18.9 * 100 = 1889,9999999999998` (đã chạy thử bằng node), bảng bộ đếm lỗi đọc lại so với số cũ khi 3 kỳ bị từ chối trong một lần chạy (lỗi có thật trong hàm thu tiền gốc).

## Kết quả bốn gate

~~~
arch-06-refactor-an-toan.md: 12983 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check exit 0
~~~

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| refactor | 1 (tiêu đề) | 34 |
| gói đăng ký, kỳ | 7 | 7 |
| cổng thanh toán (cổng), cent | 9 | 9 |
| trạng thái quá hạn, bộ đếm lỗi, luật thu lỗi lần thứ 3 thì huỷ gói | 14 | 14 |
| luật không bỏ quá 2 kỳ liền nhau, gói tạm dừng không bị thu | 14 | 14 (dùng ở 139) |
| `Math.floor`, `Math.round` | 22 (code) | 25 |
| hành vi quan sát được | 34 | 34 |
| `chargeDue` (điểm vào) | 76 | 76 |
| characterization test | 80 | 82 |
| mốc (giá trị ghi lại làm chuẩn so) | 84 | 84 |
| `createSubscription`, cổng giả `gateway`, hộp thư giả `mailbox` | 86 | 86 |
| số thực dấu phẩy động (floating point) | 125 | 125 (lý do 1.889 được hẹn ở dòng 84 "mục 3") |
| `push`, `pop` | 157 | 157 |
| `shift` | 183 | 183 |

Thuật ngữ coi là dev đã biết, không giải thích: HTTP, database, commit, diff, test.

## Tự đọc lại như người mới

- Đổi "người trực" (chưa giải thích) thành "nhóm dev".
- "kỳ quá hạn" dễ lẫn với "gói ở trạng thái quá hạn": đổi thành "kỳ đến hạn"; "quá hạn" chỉ dùng cho trạng thái gói.
- Luật huỷ gói viết thống nhất "thu lỗi lần thứ 3 thì huỷ gói" ở cả 4 chỗ.
- "cổng" trong SVG khớp với "cổng thanh toán (gọi tắt là cổng)" ở 1.1.

## Sau lượt đọc thử của người mới

Đã sửa:
- Nêu hai luật "không bỏ quá 2 kỳ liền nhau" và "gói tạm dừng không bị thu" ở 1.1, trước khi bảng 8 test dùng tới.
- Test "thẻ bị từ chối ba lần": nói rõ cùng kỳ 1 bị từ chối ở ba lần chạy liền nhau, kỳ 2 đến 6 vẫn chờ thu, và vì sao trông như lỗi (gói huỷ mà các kỳ còn lại không huỷ theo).
- Nói rõ test mẫu ở 2.2 là bản rút gọn của characterization test thứ nhất trong 8 test.
- 1.2: floor sang round chỉ làm số cent tăng hoặc giữ nguyên, nên cái chưa biết là gói nào bị thu thêm và thêm bao nhiêu.
- 1.4 đổi "đúng hơn" thành "có thể đúng hơn", khớp với "có thể sai nghiệp vụ" ở 2.2.
- Hình arch06a: ô database ghi thêm "1 đơn giao" (ô cao hơn, hai dòng); đã render lại và xem PNG.
- Thêm câu trước code 2.2 giải thích `createSubscription`, cổng giả `gateway`, hộp thư giả `mailbox`; chú thích 2030-01-07 là ngày kỳ 1 đến hạn.
- 2.1 viết lại: test phải gọi đúng điểm vào `chargeDue`, không gọi hàm con chỉ bản mới có.
- "câu ghi" thành "lệnh ghi", "chặn" thành "làm hỏng lệnh ghi" ở mục 4 và khối details.
- Đáp án Ôn lại Bài 5 viết lại cho rõ ý.
- Sửa thêm: "ba kỳ quá hạn" trong hộp Chưa đo đổi thành "ba kỳ cùng đến hạn".

Cắt để giữ dưới 13.000 ký tự: đoạn ở mục 3 về test chạy ba lần (đáp án Tự kiểm 2 đã nói), câu "Gom thư là đổi thứ tự..." trong details, vế sau câu commit ở 2.3, mô tả dài của hai link Đi sâu.
