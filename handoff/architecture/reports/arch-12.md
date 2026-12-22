# Bài 12 — Kiểm tra bản viết lại

Phần chữ có 12960 ký tự sau khi bỏ SVG. Bỏ toàn bộ lab, lệnh, output, hộp đoán trước. Giữ ba hình cũ (ab-toggle đóng/mở đường đọc, hình đếm ba hàm), đổi nhãn cho khớp tên dùng trong bài (`pause()`, `setPaused()`, "Hai nút dừng"). Giữ các con số 3→2 import, 1→0 import nhảy cóc, 2/3 hàm chỉ chuyển tiếp, 1/2→2/2 nút qua phép kiểm, 200→409. Bỏ con số 3/16 import của lab vì không dùng lại. Ví dụ đổi từ "gói đã tạm dừng" sang "gói đã huỷ" để thấy hậu quả (gói huỷ có thể bị thu lại). Đã render từng hình bằng `rsvg-convert -b white` và xem PNG.

## Kết quả bốn gate

~~~
arch-12-layered-mvc.md: 12960 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

Số dòng tính trên file thật (kể cả SVG).

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký | 7 | 7 |
| trạng thái active / paused / cancelled | 7 | 7 |
| thư mục ui/ service/ data/ | 15 | 15 |
| get, setPaused | 15 | 15 |
| respond | 24 (code) | 28 |
| mã HTTP 200 / 409 | 28 | 28 |
| tầng (layer) | 35 (tiêu đề 1.3) | 37 |
| chiều phụ thuộc | 35 (tiêu đề 1.3) | 41 |
| phụ thuộc | 43 | 43 |
| phụ thuộc ngược | 44 | 44 |
| tầng đóng, tầng mở, nhảy cóc | 45 | 45 |
| tier | 49 (tiêu đề 1.4) | 53 |
| hàm chỉ chuyển tiếp | 63 (câu hỏi 1.5, cụm tự giải nghĩa) | 79 |
| ô tổng, total(), count() | 79 | 79 |
| MVC, model, view, controller | 100 | 100 (tên file `ui/controller.ts` ở dòng 20 chỉ là đường dẫn) |
| status(id) | 102 | 102 (view của màn chi tiết gói gọi nó) |
| transaction script, domain model | 192 | 192 |

Chỗ còn phân vân: dòng 1.5 nhắc "hàm chỉ chuyển tiếp lời gọi xuống dưới" trước định nghĩa chính thức ở 2.2; cụm này tự giải nghĩa nên giữ.

## Lượt sửa sau đọc thử (22/12)

- 2.1: bỏ "bản trước" và `count`/`total` trước khi giải thích; nói "code ở mục 1.2" và "hàm đọc, ghi như `get`, `setPaused`".
- 2.3: nói thẳng quan hệ MVC với ba tầng (controller, view ở tầng giao diện; model là nghiệp vụ cùng dữ liệu), chỉ ra controller/view/model trong ví dụ. Bỏ câu "bốn kiểu ở Bài 11"; "chương trình hằng đêm" đổi thành "tác vụ chạy tự động mỗi sáng" (khớp bài 13, 14).
- `status(id)` giờ có người gọi: view của màn chi tiết gói.
- Mục 3: "hàm thứ ba" thành `pause`; viết lại câu về tỉ lệ chuyển tiếp.
- Mục 4: ghi rõ bản trước/bản sau là gì; "thôi là" thành "không còn là … nữa".
- Mục 5, ca báo cáo: rút gọn để giữ dưới 13.000 ký tự.
