# Bài 7 — Kiểm tra bản viết lại (khuôn 22/12)

Phần chữ có 12964 ký tự sau khi bỏ SVG. Có 3 hình: ab-toggle "Import thẳng | Truyền qua tham số" và "Hai đường ra khỏi await". Đã trích từng `<svg>`, render bằng `rsvg-convert -b white` và xem PNG: chữ, khung, mũi tên đủ, không tràn. Đổi nhãn hình từ tên file lab (`main.ts`, `before.ts`, `after.ts`, `alpha và mail`) sang tên dùng trong bài (Nơi khởi chạy, Hàm thu tiền, Cổng A); thêm mũi tên đứt "kiểu" từ cổng A về hàm thu tiền để hình khớp với giải thích DIP ở mục 2.1.

Giữ từ bản cũ: ca test hết giờ chờ không đưa được cổng giả vào, ba cách vá sai, kiểu `Gateway`/`Mailer`, DIP/ISP/SRP trên cùng chỗ nối, composition root, cổng ném lỗi khi từ chối mà vẫn khớp kiểu (LSP, contract test), OCP theo hướng nào, bảng đếm file 1/0/1 và phép 4 × 1, ca ba khách, ba trường hợp không dùng, nguồn Martin/Fowler/iSAQB. Bỏ: toàn bộ lab, lệnh, output, `sed`/`tsc`/`diff`, hộp đoán trước, tên alpha/beta. Thêm: định nghĩa DI bằng lời thường, bảng 1.4 DI khác dependency inversion, bảng tóm năm chữ SOLID, bảng từng khách cổng A/cổng B ở mục 4.

## Kết quả bốn gate

~~~
arch-07-solid-di.md: 12964 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check exit 0
~~~

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| dependency injection (DI) | 1 (tiêu đề) | 26 |
| SOLID | 1 (tiêu đề), 47 | 64 (dòng 47 nói "năm nguyên lý gọi chung là SOLID ở mục 2") |
| gói đăng ký, kỳ | 7 | 7 |
| cổng thanh toán (cổng) | 5 (tiêu đề mục) | 7 |
| thẻ bị từ chối, bộ đếm lỗi, luật huỷ gói, ngưỡng huỷ | 10 | 10 |
| mã từ chối | 12 | 12 |
| cổng giả | 14 (tiêu đề mục) | 18 |
| hết giờ chờ, quy ước "từ chối trả `{ ok: false }`, hết giờ chờ ném lỗi" | 16 | 16 |
| ghi đè cổng của module | 20 | 20 |
| file luật | 22 | 22 |
| phụ thuộc (dependency) | 26 | 26 |
| composition root, nơi khởi chạy | 30 | 30 |
| dependency inversion (DIP) | 45 (tiêu đề mục) | 47, 76 |
| chỗ nối | 47 | 47 |
| SRP, OCP, LSP, ISP | 68–71 (bảng) | 68–71, rồi 76–80, 119, 123 |
| chữ ký (của hàm) | 119 | 119 |
| contract test | 119 | 119 |
| bản ghi quyết định (ADR) | 199 | 199 |

Coi là dev TypeScript đã biết, không giải thích: `import`, `async`/`await`, `Promise`, kiểu, tham số, test.

## Tự đọc lại như người mới

- "container" (dễ hiểu nhầm là Docker) đổi thành "thư viện DI".
- "ngưỡng huỷ" dùng ở bảng SOLID trước khi giải thích: thêm định nghĩa ngay ở luật 1.1.
- "file chứa luật huỷ gói" / "file luật" / "file chứa luật thu tiền" thống nhất: định nghĩa "file luật" ở dòng 22, các chỗ sau dùng tên này.
- "SOLID" ở 1.4 xuất hiện trước định nghĩa mục 2: viết lại thành "năm nguyên lý gọi chung là SOLID ở mục 2".
- "chữ ký" giải thích là số tham số và kiểu trả về.

## Sau lượt đọc thử của người mới

Đã sửa:
- Mục 4 "Đổi một chi tiết" hết mâu thuẫn với mục 3: phần đúng là không cộng bộ đếm, không gửi thư thu lỗi; còn việc dừng cả vòng lặp (khách 3 không được thu) là cái giá giống cổng B, xử lý bằng cách bắt lỗi theo từng kỳ, đánh dấu "chưa rõ kết quả" rồi đi tiếp. Đáp án details sửa theo.
- 1.3 ghi rõ hàm còn ghi bộ đếm và huỷ gói vào database, bài chỉ xét hai phụ thuộc ra ngoài.
- Một tên "nơi khởi chạy": định nghĩa cùng "composition root" ngay đầu đoạn ba bước, bỏ "file khởi chạy", hàng bảng mục 3 đổi thành "Nơi khởi chạy phải sửa". Ba bước DI đưa ra danh sách ngoài code, code không còn comment đánh số.
- "chỗ nối" định nghĩa ở lần đầu (1.4).
- "mã từ chối" định nghĩa ở 1.1, trước bảng SOLID.
- Quy ước "từ chối trả `{ ok: false }`, hết giờ chờ ném lỗi" nêu ở đầu 1.2, trước khi cổng giả dùng tới; 2.2 trỏ lại quy ước này.
- Viết lại cách vá thứ hai ở 1.2 (ghi đè cổng mà module `gateway` xuất ra) và đoạn S ở 2.1.
- Hình: nhãn "gọi" đổi thành "import" ở cả hai tab, câu dẫn hình đổi thành "phải import tên từ file kia"; ab-note tab 2 sửa theo. Đã render lại và xem PNG.

Cắt để giữ dưới 13.000 ký tự: đoạn cuối 1.4 rút còn một câu, câu "không cần thư viện DI", câu "đội duyệt mọi file như nhau" ở mục 3, rút gọn hình dung thợ pha cà phê và vài đáp án.
