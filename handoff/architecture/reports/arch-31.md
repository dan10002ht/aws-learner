# Báo cáo bài 31

Viết lại theo khuôn 22/12. Phần chữ có 12561 ký tự sau khi bỏ SVG. Bỏ lab, lệnh, output, đoạn code `provider.ts`/`consumer-contract.ts` và hộp đoán trước. Giữ: ca đổi `status` thành `state`, bốn phần của contract, tolerant reader (Fowler, Postel; Robinson), ví dụ `held`, expand/contract, không đổi nghĩa `preparing`, consumer-driven contract test, ngân sách 800 ms ra 250 ms mỗi lần gọi, bảng 2 × 3 = 6 cặp với 4 cặp chạy được, ba trường hợp không dùng. Thêm mục 1.4 phân biệt thay đổi tương thích và phá vỡ. Ba hình vẽ lại, đã xem PNG nền trắng bằng rsvg-convert.

Tên thống nhất: kho (bên cung cấp), hàm tra đơn, màn chăm sóc khách, màn kho, bộ kiểm của kho, kỳ vọng.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-31-contract.md (exit 0)
arch-31-contract.md: 12561 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-31-contract.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-31-contract.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Kỳ, luật một kỳ một đơn | 7 | 7 |
| Hàm tra đơn, `status`, `null` | 9 | 9 |
| Màn chăm sóc khách, màn kho | 9 | 9 |
| Contract | 1 (tiêu đề) | 21 |
| Provider, consumer | 23 | 23 |
| Tương thích, phá vỡ | 38 (tiêu đề mục) | 40 |
| Schema | 62 | 62 |
| Tolerant reader | 67 | 67 |
| Consumer-Driven Contracts | 71 (tên bài nguồn) | 117 |
| Expand/contract | 75 | 75, 107–109 |
| Phiên bản contract | 113 | 113 |
| Kỳ vọng | 119 | 119 |
| Gọi đồng bộ, bất đồng bộ | 144 | 144, 148 |
| API | 226 | 226 |

## Còn phân vân

- Phần đồng bộ / bất đồng bộ (phạm vi PLAN) chỉ còn một đoạn trong mục 3, cạnh phép tính hạn chờ; không có ví dụ riêng cho bất đồng bộ.
- Bảng versioning ba câu hỏi của bản cũ rút thành một câu trong 2.2 để vừa độ dài.

## Lượt sửa theo đọc thử (22/12)

Đã sửa theo góp ý: bảng mục 4 dòng 1 màn kho "Bản cũ ✓", các dòng sau "Bản mới ✓"; câu dẫn mục 4 nói cả hai màn lúc đầu đọc `status`, bước chuyển gồm hai lần phát hành (dòng 2, 3); "kho đã nhận yêu cầu" và "đang đóng hàng"; câu lùi bản ở bước 2 thay theo góp ý; 1.2 bước 3 nói rõ đọc ra `undefined` rồi ném lỗi; câu kỳ vọng phải lấy từ bản đang chạy viết lại theo góp ý; "phép kiểm kiểu dữ liệu (schema)"; mục 5 thêm ví dụ dữ liệu lưu theo hình dạng cũ (bộ nhớ đệm, tin trong hàng đợi, bản ghi đã lưu) và nói rõ màu nhãn là giả sử.

Câu bất đồng bộ: tách thành đoạn riêng sau phép tính hạn chờ thay vì cắt, vì PLAN giao phạm vi sync/async cho bài này; Đi sâu vẫn trỏ be-04.

Số ký tự sau sửa: 12870. Dòng thuật ngữ mới: gọi bất đồng bộ 150; `undefined` 15 (giải thích tại chỗ); Schema 62; các dòng khác giữ nguyên.

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-31-contract.md (exit 0)
arch-31-contract.md: 12870 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-31-contract.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-31-contract.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```
