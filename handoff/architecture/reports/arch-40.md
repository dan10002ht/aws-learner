# Báo cáo bài 40

Phần chữ có 12953 ký tự sau khi bỏ SVG (dưới trần 13.000). Hai hình giữ từ bản cũ: "ba kỳ đã thu, ba đơn nhưng giao sai" và "quỹ mười ngày công". Đã render từng hình bằng `rsvg-convert -b white` và xem PNG. Lượt sửa đọc thử không đổi SVG.

Mục 3 đếm thứ đếm được (việc xin chốt, phương án, mục RFC, rủi ro có người dừng, phản biện đã lường trước) rồi giữ hai phép tính của bản cũ (18 giờ chờ; 7 và 13 ngày công trên quỹ 10; 720 USD, 24 giờ trực). Năm câu phản biện thành bảng từng lượt ở mục 4; RFC mẫu trong details. Bỏ check.ts, giới hạn 300 đơn vị và mọi lệnh chạy.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-40-trinh-bay-bao-ve.md (exit 0)
arch-40-trinh-bay-bao-ve.md: 12953 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-40-trinh-bay-bao-ve.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-40-trinh-bay-bao-ve.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ | 7 | 7 |
| Module, phát hành | 9 | 9 |
| Service, ngày công | 11 | 11 |
| RFC | 21 (tiêu đề mục) | 23 |
| ADR | 36 (tiêu đề mục) | 38 |
| iSAQB | 62 | 62 |
| Đối soát | 64 | 64 |
| Ba loại phản biện: dữ kiện, giá trị, rủi ro | 87 | 91–93 |
| Giờ trực, người trực | 119 | 119 |
| Trưởng kho | 125 | 125 |
| Trưởng ca | 132 | 132 |

## Lượt sửa theo đọc thử (22/12)

- Câu 4 / ràng buộc một đơn mỗi cặp: nói rõ bảng đơn của module kho hiện nay chưa có, chỉ bản tách ở Bài 38 có; phép thử lượt 4 chạy sau khi thêm ràng buộc (sửa cả ô trả lời lượt 4). Bài 38 sửa tương ứng.
- RFC mẫu, mục Phương án: 2 ngày dựng service kho tối thiểu và khung giờ riêng; thời gian chờ đo bằng 8 lần phát hành thật trong 2 tuần, 100 kỳ giả chỉ kiểm đủ đơn. Lượt 2 bỏ chữ "thử".
- 1.1 thêm câu "Bài này siết luật trước giờ xe chạy của Bài 38 thành 5 phút để có mốc đo" và câu nhân viên kho phải xử lý tay lỗi trong lúc chờ.
- Bảng Đếm: "1 (Phương án, chỉ nêu lợi ích)". Giữ bảng vì brief yêu cầu mục 3 đếm thứ đếm được.
- Tiêu đề ở 2.1 và tiêu đề RFC mẫu thống nhất: "Xin 2 ngày công thử xem có giảm thời gian chờ bản sửa kho xuống tối đa 1 giờ được không".
- Lượt 1 trả lời theo gợi ý (8 bản, hai mốc); "kỳ chưa rõ" → "kỳ không biết đã có đơn hay chưa"; mục 5 "chờ viết RFC sáu mục rồi xin ý kiến".
- Bảng mục 4 thêm cột "Người hỏi" (trưởng nhóm 1–3, trưởng kho 4, người trực 5); trưởng kho được giải thích là người phụ trách kho hàng.
- "Kho": người thì "nhóm kho" / "nhân viên kho" / "trưởng kho", code thì "phần kho".
- Để giữ ≤13.000: bỏ câu cuối 1.4, câu cuối 2.3, câu "bản đề xuất chỉ là bước giữa", rút gọn 1.2, "đổi một chi tiết".

Không sửa: không cắt bảng Đếm ở mục 3 (lý do ở trên).
