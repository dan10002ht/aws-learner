# Báo cáo bài 21

Phần chữ có 12891 ký tự sau khi bỏ SVG. Hai hình đã render bằng `rsvg-convert -b white` và xem PNG: "Hai mô hình của gói S7" (giữ, bỏ chữ thừa giữa mũi tên) và "Test nào bị kéo theo khi thêm credit" (vẽ lại rộng 560 để ghi đủ "Test Thu tiền / Test Giao hàng / Kiểu Thu tiền / Kiểu Giao hàng").

Thay đổi chính: bỏ lab, lệnh, output, hộp đoán trước; nêu luật "kỳ đã thu thì phải được giao" ở 1.1; ca in lại nhãn kỳ 2 bị chặn theo bốn bước kèm kiểu `Subscription` sáu trường; định nghĩa mô hình rồi bounded context, thông điệp `Paid` ở 1.3; bảng bounded context khác subdomain ở 1.4; tách rõ ranh giới mô hình / ranh giới sở hữu / module / service ở 2.2; mục 3 đếm trường và chỗ phải sửa (14 so với 8, 4 so với 3, hợp hai yêu cầu 5 so với 6); mục 4 bảng ba bước chung/tách, đổi chi tiết "khách đổi địa chỉ". Một tên xuyên suốt: "Thu tiền", "Giao hàng" (không dùng "kho"), "khoản được trừ" cho `credit`.

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-21-bounded-context.md
arch-21-bounded-context.md: 12891 ký tự, 2 svg -> PASS
(exit 0)
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-21-bounded-context.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
(exit 0)
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-21-bounded-context.md
OK: 1 file sạch emoji
(exit 0)
$ git diff --check
(exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ | 7 | 7 |
| Cổng thanh toán, kế toán | 9 | 9 |
| past_due, active | 9 | 9 |
| Subscription (sáu trường) | 21 | 27 |
| credit, khoản được trừ | 36 | 36 |
| Mô hình | 40 | 40 |
| Bounded context | 38 | 42 |
| Thông điệp | 46 | 46 |
| Paid | 50 | 50 |
| Sự kiện (nối Bài 20) | 50 | 50 |
| Subdomain | 74 | 76 |
| hold, RetryPaused, ParcelHeld | 99 | 99 |
| Người nghiệm thu | 103 | 103 |
| Lịch xe | 110 | 110 |
| Ranh giới sở hữu | 112 | 112 |
| Module, service | 114 | 114 |
| zone | 151 | 151 |
| Quầy bán tại tiệm | 192 | 192 |
| Lệnh (Ôn lại Bài 20) | 225 | 230 |

## Còn phân vân

- Bỏ cột "test bên kia phải chạy lại" của bảng cũ vì nó phụ thuộc quy tắc chọn test của lab; giữ cột trường phải điền và chỗ phải sửa.
- Ý "lưu bản địa chỉ lúc chốt đơn" của bản cũ chuyển thành bài "đổi một chi tiết" ở mục 4, không còn là đoạn riêng ở 2.3.

## Lượt sửa theo đọc thử (22/12)

- Mục 3 so cả hai cột khi phát hành chung: chỗ phải sửa 5 so với 6, trường test phải điền 16 so với 9; kết luận dựa trên cả hai. Đáp án Tự kiểm 3 cập nhật theo.
- "Đổi một chi tiết" viết lại theo nhãn cũ (nhoè, ghi 12 Lê Lợi, túi chưa gửi) và nhãn in lại; bỏ "kiện đầu". Thay "chốt đơn" bằng "lúc thu tiền kỳ đó".
- Màu `#f59e0b` gọi là cam, khớp bài 20.
- 1.3 thêm câu nối: `Paid` là sự kiện theo nghĩa Bài 20, thông điệp là cách sự kiện đi qua ranh giới.
- Giải thích "người nghiệm thu", "lịch xe của bên vận chuyển", "quầy bán tại tiệm" và lý do số điện thoại làm lệch mã.
- Cột "tách" của câu hỏi đầu ở 2.2 nói cụ thể: Thu tiền xong khi cổng xác nhận, Giao hàng vẫn phải in nhãn và gửi.
- 2.1 có tên thông điệp mẫu `RetryPaused`, `ParcelHeld`.
- Bảng 1.4 rút còn hai hàng, trỏ sang bảng đầy đủ ở Bài 19.
- Để vừa độ dài: rút đoạn sở hữu, mục 5 "Cắt nhỏ hơn một quyết định", bỏ link [[msg-16-cqrs]].
