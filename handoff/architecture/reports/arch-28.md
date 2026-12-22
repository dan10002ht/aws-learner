# Báo cáo bài 28

Viết lại theo khuôn 22/12. Phần chữ có 12745 ký tự sau khi bỏ SVG. Bỏ lab, lệnh, output, đường dẫn và hộp đoán trước. Giữ: Shopify (chia theo nghiệp vụ, hơn nửa thành phần phụ thuộc nhau, có vòng), Fowler Monolith First, đồ thị một chiều / có vòng, phạm vi transaction khi ghi đơn lỗi, con số 20 / 512 ≈ 3,9%, ba trường hợp không dùng. Thêm bảng 1.4 so monolith thường, modular monolith và microservices. Ba hình vẽ lại, đã xem PNG nền trắng bằng rsvg-convert.

Tên các phần thống nhất với bài 29, 30: quản lý gói, thu tiền, kho (cả trong SVG). Không dùng Subscriptions/Billing/Delivery. "Phần" dùng ở 1.1–1.2, mục 1.3 nói rõ ba phần nay là ba module.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-28-modular-monolith.md (exit 0)
arch-28-modular-monolith.md: 12745 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-28-modular-monolith.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-28-modular-monolith.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Kỳ, cổng thẻ | 7 | 7 |
| Luật một kỳ thu thành công một đơn | 9 | 9 |
| Quản lý gói, thu tiền, kho | 11 | 11 |
| Module, API công khai | 25 | 25 |
| Modular monolith, phụ thuộc một chiều | 1 (tiêu đề) | 27 |
| Monolith, microservices | 40 (tiêu đề mục) | 42 |
| Tầng | 63 (tiêu đề mục) | 65 |
| Đồ thị phụ thuộc | 69 (tiêu đề mục) | 71 |
| Gói đang nợ | 88 (SVG) | 105 |
| Vòng phụ thuộc | 105 | 105 |
| Script kiểm ranh giới | 111 | 111 |
| Transaction | 115 | 115 |
| Outbox | 178 | 178 |
| Idempotency (tính luỹ đẳng) | 178 | 178 |
| Bounded context | 224 | 224 |

## Còn phân vân

- Tab "Thêm vòng" có nhãn "xem gói đang nợ" trước đoạn giải thích "gói đang nợ" ở dòng 105 (đoạn ngay dưới hình).
- Con số 20 / 512 ≈ 3,9% được ghi là "trên code mẫu của khoá"; người nhảy thẳng vào bài không thấy code đó. Giữ vì là số đo thật duy nhất về cái giá của việc chia.
- Bỏ đoạn "thứ tự gọi: thu tiền không gọi kho ngay" và đoạn bounded context ở 2.1 để vừa giới hạn độ dài; bounded context còn một câu trong đáp án Ôn lại.

## Lượt sửa theo đọc thử (22/12)

Đã sửa theo góp ý: câu sau bảng 1.4 nói ví dụ 1.2 là hệ quả của cột đầu, hai cột sau chặn được chỉ khi API trả quyết định (trỏ Tự kiểm 1); bước 4 mục 2.3 và các chỗ "lần quét sau" (mục 4, Tự kiểm 3) nói rõ chủ thể là việc thu tiền của quản lý gói, tìm kỳ đến hạn chưa trả để thu; hình phạm vi transaction đánh số 1, 2, 3 trên hộp và thêm chú thích "mũi tên ở đây là thứ tự các bước, không phải lời gọi" (đã render lại, nới hộp giữa cho chữ không chạm viền); lệnh giữ hàng đổi thành "giữ các đơn chưa xuất của gói này", ví dụ đơn kỳ 2 nếu chưa lên xe; định nghĩa một chiều đổi thành "đi theo các lời gọi từ một module không bao giờ quay về chính nó"; số 512 lên 532 (không tính test); đoạn tầng và đoạn script kiểm ranh giới thay theo câu góp ý; trường hợp "đường chia cắt ngang một luật" thành ví dụ module màn khách / module màn admin; cắt câu lạc trong đáp án Ôn lại; thống nhất "bảng gói / bảng kỳ" (1.1, 1.3 bước 2, 2.2, mục 3), dòng bảng mục 3 thành "Phần phải sửa"; 1.2 giải thích vì sao test kho phải dựng bảng gói, bảng kỳ (kho JOIN lần thử với hai bảng đó).

Cắt để giữ ≤13.000: nguồn Monolith First (lệch khỏi 2.3, góp ý cho phép cắt), câu "một hàm TypeScript đã có thể là API", câu "hai hàm chưa chắc gọi nhau vô hạn". "Lịch" vẫn dùng như khái niệm nghiệp vụ (xét lịch, sáu kỳ của gói), còn tên bảng luôn là "bảng kỳ".

Số ký tự sau sửa: 12938. Dòng thuật ngữ mới: JOIN 21 (giải thích tại chỗ); outbox, idempotency 177; bounded context 223; script kiểm ranh giới 111 / 200; các dòng khác giữ nguyên.

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-28-modular-monolith.md (exit 0)
arch-28-modular-monolith.md: 12938 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-28-modular-monolith.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-28-modular-monolith.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```
