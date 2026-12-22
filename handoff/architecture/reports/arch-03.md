# Bài 3 — Kiểm tra bản viết lại

Phần chữ có 12968 ký tự sau khi bỏ SVG. Đã render từng hình (2 tab của ab-toggle và lưới 15 cặp) bằng `rsvg-convert -b white` và xem PNG.

Thay đổi chính so với bản cũ: bỏ hộp đoán trước, lab Git/`pairs.ts`/`imports.ts` và output. Phép đếm cặp cùng sửa và commit định dạng lại code chuyển thành mô hình ở mục 4. Giữ con số 1.890 cent, 14,18, Ca/Ce/I của `pricing.ts`, bảng 10 so với 5 lượt sửa, hai hình và nguồn iSAQB, Shopify, JDepend. Bỏ mục 2.3 bảng "gom hay để riêng" vì trùng mục 5; bỏ đoạn JDepend 0/0 vì chỉ phục vụ lab.

Sau lượt đọc thử: thêm đơn vị USD cho 18,90; viết lại câu nối coupling và cohesion (mỗi file vừa làm việc chính vừa giữ bản sao luật giảm giá); dựng bối cảnh "bước tính giá riêng lưu vào database" trước khi nói tới thông báo; giải thích tên "độ bất ổn"; "lịch sử dựng lại" → "lịch sử giả định của ví dụ"; viết lại ca test nhãn (test phải tự viết sẵn chuỗi đúng) và đáp án câu 1 (giá mới chảy sang `charge.ts` lúc chạy nhưng file không bị sửa). Để bù độ dài, cắt hai câu nối thừa và rút gọn mục 7.

## Kết quả bốn gate

Theo thứ tự gate-arch, check-visuals, check-emoji và git diff --check.

~~~
arch-03-coupling-cohesion.md: 12968 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check — exit 0, không có output
~~~

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| gói đăng ký, kỳ | 7 | 7 |
| mức giảm | 7 | 7 |
| màn xem giá (`preview.ts`), phần thu tiền (`charge.ts`), `plan.ts` | 9 | 11 |
| coupling | 1 (tiêu đề) | 35–45 |
| module | 49 | 49 |
| cohesion | 1 (tiêu đề) | 49–57 |
| phụ thuộc tĩnh | 73 | 73 |
| temporal coupling (phụ thuộc thứ tự) | 76 | 76 |
| thông báo (thay cho gọi hàm trực tiếp) | 80 | 80 |
| change locality | 88 | 88 |
| `pricing.ts` | 90 | 90 |
| afferent coupling (Ca), efferent coupling (Ce) | 137 | 137 |
| độ bất ổn (instability, I) | 139 | 139–145 |
| cặp cùng sửa | 164 | 164 |
| kịch bản chất lượng (Ôn lại Bài 2) | 252 | 252 |
