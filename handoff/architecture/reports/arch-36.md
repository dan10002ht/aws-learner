# Báo cáo bài 36

Phần chữ có 12972 ký tự sau khi bỏ SVG. Viết lại theo khuôn 22/12: bỏ lab, lệnh chạy, output, đường dẫn labs, hộp đoán trước. Đã render ba SVG (hai tab ab-toggle và thanh ngưỡng) bằng `rsvg-convert -b white`, xem PNG: chữ và mũi tên hiển thị đủ.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-36-strangler-fig.md (exit 0)
arch-36-strangler-fig.md: 12972 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-36-strangler-fig.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-36-strangler-fig.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Strangler fig | 1 | 24 |
| Gói đăng ký, kỳ, luật một kỳ một đơn | 7 | 7–9 |
| Phần quản lý gói, phần mở đơn, bảng đơn | 5 | 11 |
| Bản cũ, bản mới | 15 | 15 |
| Buổi thu tiền | 17 | 17 |
| Bộ chọn | 24 | 24, 31 |
| Lùi | 24 | 24 |
| Tập lùi | 33 | 33 |
| Branch by abstraction | 38 | 40 |
| Cờ tính năng, phát hành | 69 | 69 |
| Chạy bóng, bảng bóng | 67 (tiêu đề) | 71 |
| `queued`, `preparing` | 108 | 108 |
| Tác dụng phụ | 110 | 110 |
| Băm, ngưỡng | 116 | 116 |
| Ràng buộc duy nhất | 161 | 161 |
| Bảng kê | 171 | 171 |

Một thứ một tên: "bộ chọn" dùng xuyên suốt cả trong SVG (bản cũ ghi `afterCommit`), "bảng đơn"/"bảng bóng" thay cho "Chính"/"Bóng", không còn "Delivery", "điểm chặn", "điểm chọn".

## Giữ, đổi, bỏ so với bản cũ

- Giữ: nguồn Fowler (Strangler Fig, Branch By Abstraction) và Hodgson (Feature Toggles), hình ab-toggle chạy bóng/ghi chung, hình ngưỡng 25 → 24 gói, phép tính 72/148 ≈ 48,6%, ví dụ `preparing`/`queued`, ca bản bóng nhận kết nối chính ra 200 đơn (ghi "đếm trên code mẫu của khoá"), ba trường hợp "khi nào không dùng".
- Thêm: bảng mô hình 6 giai đoạn (bộ chọn gọi ai, ai ghi bảng đơn, bản mới ghi đâu, lùi thế nào).
- Bỏ: lab, `run.ts`, `router.ts`, đoạn code, phần đếm 18 test, chi tiết CPU của bản bóng, tiêu chí xoá dài.

## Phân vân

- 12972 ký tự, sát trần 13.000.
- Tên "bộ chọn" là tên tự đặt cho router; bài 37 dùng lại đúng tên này ở câu Ôn lại.

## Lượt sửa theo đọc thử (22/12)

Gate sau lượt sửa (cả 4 exit 0):

```text
arch-36-strangler-fig.md: 12972 ký tự, 3 svg -> PASS
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
OK: 1 file sạch emoji
git diff --check (exit 0)
```

Đã sửa:
- Câu sai ở mục 4 thay bằng "Ở mọi giai đoạn, mỗi lần mở đơn chỉ đúng một bản ghi vào bảng đơn, nên số đơn luôn bằng số kỳ đã thu."
- "Theo một gói" thành "Theo bảng đơn qua cả quá trình."
- Thống nhất tập lùi ở ba chỗ: 1.3 bước 4 tập lùi trước lần chuyển đầu; bước 5 và mục 4 giữ đường lùi tới hết khoảng thời gian đã hẹn rồi mới gỡ bản cũ; 2.3 giữ nguyên "trước lần chuyển đầu tiên". "Tập lùi" được giải thích ngay ở 1.3.
- Mục 3 nói rõ mỗi lần chạy bắt đầu từ bảng đơn trống.
- 1.4 dùng câu "Vì bản mới nằm sau bộ chọn và chưa được gọi, nhóm gộp được code bản mới vào nhánh chính từng ít một."
- Định nghĩa 1.3 tách thành ba câu như đề xuất, "lùi" được đặt tên ở câu thứ ba.
- 1.5 thay "những kỳ khó ấy" bằng "kỳ khó như ca ba kỳ quá hạn thu cùng buổi ở mục 1.2".
- Giải thích "bảng kê" (file liệt kê mọi kiện gửi trong ngày); dịch `queued` là "đang xếp hàng chờ".
- Tự kiểm 1 đổi thành "Vì sao không đặt bộ chọn ở yêu cầu HTTP chạy buổi thu tiền?", cùng một lý do với 2.1: một yêu cầu chứa nhiều gói, nên chỉ chuyển được cả lô, không chọn được từng gói.
- "Buổi thu tiền" định nghĩa một lần ở 1.2 bước 1; "code mẫu của khoá" thành "code mẫu của khoá học".
- Để giữ dưới 13.000: bỏ dòng "bộ chọn đặt ở đâu" của bảng 1.4, câu "Hai tên này hay đi cùng nhau", câu cuối hộp Nguồn Hodgson, vế "cấm hẳn" trong đáp án Ôn lại; rút hình dung cây sung.

Không sửa: không có mục nào bỏ qua.
