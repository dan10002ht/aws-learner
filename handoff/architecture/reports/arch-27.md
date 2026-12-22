# Báo cáo bài 27

Viết lại theo khuôn 22/12. Phần chữ có 12521 ký tự sau khi bỏ SVG. Bỏ toàn bộ lab, lệnh chạy, output, phép đếm dòng s2/s3 và hộp đoán trước. Giữ: Fowler về anemic model, Evans về core domain, ví dụ 1.890 cent giảm 25% ra 14,17 / 14,18, phép đếm 1 + 3 × 3 = 10 câu truy vấn, bảng bốn câu hỏi chọn mức, ba loại test. Ba hình vẽ mới (toggle "Dựng gói | Đọc thẳng", sơ đồ phạm vi bốn loại test), đã xem PNG nền trắng bằng rsvg-convert.

Tên dùng thống nhất: gói, kỳ, aggregate gói, `skip`, `Money`, màn danh sách admin, nút Bỏ kỳ, bộ lưu giả (không dùng "kho giả" để khỏi lẫn với kho giao hàng).

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-27-ddd-bao-nhieu-la-du.md (exit 0)
arch-27-ddd-bao-nhieu-la-du.md: 12521 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-27-ddd-bao-nhieu-la-du.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-27-ddd-bao-nhieu-la-du.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ | 7 | 7 |
| Luật bỏ kỳ (chờ giao, 2 kỳ liền nhau), luật cả lô | 9 | 9, 11 |
| Aggregate, `skip` | 13 | 13 |
| DDD | 1 (tiêu đề) | 29 |
| Transaction script | 35 | 35 |
| Đối tượng giá trị, `Money` | 36 | 36 |
| Anemic domain model | 41 | 41 |
| Bản chiếu (projection) | 45 | 45 |
| Phản mẫu | 47 | 47 |
| Core domain | 117 | 117 |
| Test domain, test use case, test adapter, bộ lưu giả | 128 (nhãn SVG) | 142–144 |
| Transaction | 172 | 172 |
| Active Record | 227 | 227 |

## Còn phân vân

- Nhãn bốn loại test xuất hiện trong hình (dòng 128–138) trước danh sách giải thích (142–144); câu dẫn ngay trước hình báo rằng hình vẽ phần mà mỗi loại test phủ.
- Bỏ phép đếm dòng code s2/s3 (+498 dòng, 77,5% là test) vì gắn với lab; mục 3 thay bằng đếm câu truy vấn và số chỗ giữ luật.

## Lượt sửa theo đọc thử (22/12)

Đã sửa theo góp ý: câu dẫn hình test nay nói hình gom cả đường đọc danh sách lẫn thao tác Bỏ kỳ; câu `UPDATE` nói rõ chỉ kiểm kỳ đang chờ giao, không kiểm gói đang hoạt động và luật 2 kỳ liền; ô bảng "Một điều kiện, kiểm được ngay trên dữ liệu gửi lên"; 1.2 "lấy danh sách mã gói một lần, rồi với từng gói"; đoạn "đừng cộng phiếu" viết lại theo góp ý; câu test domain về làm tròn, câu test qua cả ứng dụng, ô "tốn công dựng đối tượng, nhưng luật vẫn nằm rải rác ở nhiều hàm" thay theo câu góp ý; thêm "(use case: một việc trọn vẹn người dùng yêu cầu)"; câu Ôn lại Bài 11 rút gọn, đáp án sửa cho khớp; mục 5 dùng "số lượng", bỏ "nơi báo giá/ngày bắt đầu" chưa giới thiệu (thay bằng màn báo giá cho khách chưa mua phải chọn ngày giao đầu tiên); đoạn lẻ cuối mục 5 gộp vào trường hợp đầu.

Không sửa: hình test giữ nguyên (chỉ đổi câu dẫn, không đổi ví dụ adapter) vì ví dụ SQL ngày giao kế tiếp đã gắn với mục 2.1.

Số ký tự sau sửa: 12827. Bảng thuật ngữ ở trên đổi dòng: transaction script 35 / 220–225, Active Record 225; các dòng khác giữ nguyên; use case được giải thích ngay dòng 143.

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-27-ddd-bao-nhieu-la-du.md (exit 0)
arch-27-ddd-bao-nhieu-la-du.md: 12827 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-27-ddd-bao-nhieu-la-du.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-27-ddd-bao-nhieu-la-du.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```
