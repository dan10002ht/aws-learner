# Bài 22 — Kiểm tra bản viết lại (khuôn 22/12)

Phần chữ có 12821 ký tự sau khi bỏ SVG (sau lượt sửa theo đọc thử). Có 3 hình: ab-toggle "Đọc thẳng | Có ACL" (giữ từ bản cũ, nhãn "Cổng · bên trên", "Thu tiền · bên dưới", "Bộ đếm lỗi", "Màn chăm sóc khách", "dữ liệu cổng / kết luận"), và hình các đường dịch từ dữ liệu cổng sang "Kết luận của Thu tiền". Đã trích từng `<svg>`, render `rsvg-convert -b white` và xem PNG: chữ không đè đường, không tràn khung.

Giữ từ bản cũ: ca `posted` làm bộ đếm 2 → 3, I7, 18.90 / 18.09 (chênh 81 cent), 2 file → 1 file, bảng 8 kiểu quan hệ của Evans (rút còn 2 cột), phân biệt `pending` / `unknown`, ca làm hỏng `unknown` → `failed` mà vẫn có cảnh báo, ba trường hợp khi nào không dùng, nguồn DDD Reference tr. 28–37. Bỏ: toàn bộ lab, lệnh chạy, output, hộp đoán trước, nhánh tranh chấp (dispute, cắt cho gọn phạm vi), hộp "Suy luận". Thêm: ba luật của Thu tiền nêu trước ở 1.1, hình dung dòng sông (bên trên/bên dưới) và người phiên dịch (ACL), bảng ACL khác adapter.

## Kết quả bốn gate

~~~
arch-22-context-map-acl.md: 12821 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không output
~~~

## Thuật ngữ

Số dòng tính từ dòng tiêu đề, kể cả dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ | 7 | 7 |
| cổng thanh toán (cổng) | 7 | 7 |
| Thu tiền (phần app, gồm bộ đếm lỗi và màn chăm sóc khách) | 9 | 9 |
| bộ đếm lỗi, luật huỷ gói khi chạm 3 | 12 | 12–13 |
| `authorized`, `processing`, `declined`, `captured`, `GatewayPayment` | 15 | 15 |
| `posted` | 29 | 29 (chưa rõ nghĩa), 32 (cổng xác nhận) |
| bounded context | 36 | 36 |
| context map | 1 (tiêu đề) | 38 |
| upstream / downstream (bên trên / bên dưới) | 40 | 40 |
| anti-corruption layer (ACL) | 1 (tiêu đề) | 50 |
| kết luận (`Outcome`: paid, failed, pending, unknown) và chữ hiện trên màn | 54 | 54 |
| `notifyReconciler`, người đối chiếu | 61 (code) | 61 (chú thích), 66 |
| `toCents` | 60 (code) | 66 |
| adapter | 68 (tiêu đề mục) | 70 |
| Partnership … Separate ways | 94–101 | 94–101 (bảng) |
| open host service, published language áp vào cổng | 103 | 103 |
| conformist, separate ways (dùng lại ở mục 5) | 239, 243 | 97, 101 |
| `isSuccess` | 198 | 198 |

Coi là dev đã biết: API, HTTP, cent, test.

## Tự đọc lại như người mới (lượt đầu)

- "Kho" ở mục 5 và Đi sâu đổi thành "Giao hàng" để một thứ một tên với 1.3.
- Bước 5 bản đầu ghi "cho thu lại I7" — sai, `posted` đã là tiền đã chuyển; đổi thành "xử lý lại I7"; link ds-21 viết lại theo ca gửi lại yêu cầu thu vì lỗi mạng.
- Thêm một câu giải thích `toCents` và một câu nêu kiểu `GatewayPayment` trước khi code dùng.

## Lượt sửa theo đọc thử (22/12)

| Góp ý | Đã sửa |
|---|---|
| Adapter "đổi cách gọi" mà ví dụ là đổi định dạng | 1.5 định nghĩa: "đổi hình thức (kiểu dữ liệu, tên hàm, cách gọi) … nhưng giữ nguyên nghĩa"; ô bảng "Đổi hình thức, giữ nguyên nghĩa" |
| ab-note tab 1 | "Nếu chỉ sửa chữ hiện trên màn chăm sóc khách thì bộ đếm lỗi vẫn đọc thẳng dữ liệu cổng, nên lỗi huỷ oan vẫn còn." |
| Chưa đo 2 file → 1 | "Con số 2 file xuống 1 chỉ là đếm trên ví dụ này, nơi có hai chỗ dùng dữ liệu cổng." |
| Separate ways "hai bên" là ai | "Giữa Giao hàng và Cổng, chọn separate ways: Giao hàng không nối thẳng với Cổng, chỉ nhận mã gói và số kỳ đã thu từ Thu tiền." |
| Gọi tên open host service / published language | Thêm "(tức open host service kèm published language)" ở 2.1 |
| Cổng không phải vùng "của app" | 1.3: "ba vùng liên quan: Cổng (thuộc công ty bên ngoài), Thu tiền và Giao hàng" |
| Bên dưới lúc "Thu tiền", lúc "Tiệm" | Thống nhất "Thu tiền" cho bên dưới ở chữ, câu hỏi tự kiểm 1, nhãn khung SVG ("Thu tiền · bên dưới"), tiêu đề cột SVG ("Kết luận của Thu tiền"), `desc`. 1.1 nói rõ Thu tiền gồm bộ đếm lỗi và màn chăm sóc khách. "Tiệm" chỉ còn ở nghĩa doanh nghiệp (tiệm cà phê, người của tiệm) và hình dung người phiên dịch |
| `unknown` / `failed` hiện chữ gì | 1.4 thêm: màn hiện bốn kết luận thành "Đã thu", "Bị từ chối", "Đang chờ", "Cần đối chiếu" |
| `alert(...)` dễ nhầm hàm trình duyệt | Đổi thành `notifyReconciler(...)` |
| Rút "1.890 cent + đúng giá kỳ" | "`captured` + số tiền bằng giá kỳ thành `paid`" |

Để giữ dưới 13.000 ký tự, cắt chỗ trùng: đoạn "Dịch đủ nghĩa là…" cuối 2.3 (ý đã có ở 1.4), rút đáp án câu 3 và trường hợp conformist ở mục 5.

## Chỗ còn phân vân

- Bỏ nhánh tranh chấp (dispute) của bản cũ để giảm khái niệm.
- 12821 ký tự, dưới trần 13000 nhưng trên mức nhắm 12500.
