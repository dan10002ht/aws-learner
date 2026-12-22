# Báo cáo bài 38

Phần chữ có 12984 ký tự sau khi bỏ SVG (dưới trần 13.000). Ba hình: cặp ab-toggle "Bản chung / Bản tách" giữ từ bản cũ, đổi tên cho khớp bài 29–30 (Kho, Service kho, Chương trình chính, gọi hàm / qua mạng) và nới khe giữa hai khung để nhãn "qua mạng" không đè viền; hình hai lần chờ 200 ms giữ nguyên số. Đã render từng hình bằng `rsvg-convert -b white` và xem PNG. Lượt sửa đọc thử không đổi SVG.

Bỏ toàn bộ lab, lệnh, output, đường dẫn và hai hộp đoán trước. Số đo lấy từ lab cũ (p95 0,103 / 1,432 ms; 1,371 / 1,531 ms; 100/100; 100 lượt sai cùng một gói) ghi là "đo trên code mẫu của khoá". ATAM, kịch bản chất lượng, điểm nhạy, điểm đánh đổi, rủi ro, không rủi ro, cây tiện ích đều định nghĩa bằng lời thường kèm ví dụ của tiệm.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-38-danh-gia-kien-truc.md (exit 0)
arch-38-danh-gia-kien-truc.md: 12984 ký tự, 3 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-38-danh-gia-kien-truc.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-38-danh-gia-kien-truc.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ, đợt thu | 7 | 7 |
| Lịch, module, service, phát hành | 9 | 9 |
| Trưởng nhóm kho | 17 | 17 |
| Người trực | 18 | 18 |
| Đánh giá kiến trúc | 1 (tiêu đề) | 25 |
| Kịch bản chất lượng, ms | 27 | 27 |
| Kiểm thử (test) | 38 (tiêu đề mục) | 40 |
| ATAM | 111 | 111 |
| Điểm nhạy | 113 | 113 |
| Điểm đánh đổi | 114 | 114 |
| Rủi ro (nghĩa ATAM) | 115 | 115 |
| Không rủi ro (non-risk) | 116 | 116 |
| Cây tiện ích | 120 | 120 |
| Đối soát | 124 | 124 |
| Hẹn giờ | 128 | 128 |
| p95, lượt khởi động | 148 | 148 |
| Biên bản, lệnh bù | 162 | 162 |
| Ràng buộc duy nhất | 172 | 172 |

"Rủi ro" xuất hiện ở dòng 25 theo nghĩa thường của tiếng Việt, nghĩa riêng của ATAM được định nghĩa ở dòng 115.

## Lượt sửa theo đọc thử (22/12)

- "Kho" ba nghĩa: người nói thì đổi thành "trưởng nhóm kho" (1.2, 2.1); phần code giữ "kho" / "service kho".
- Bảng biên bản: hàng "Kho dừng ngay sau khi thu tiền" đổi thành "Mở đơn lỗi ngay sau khi thu tiền", cả hai cột thêm "các gói sau chưa được thu"; cây tiện ích ở 2.2 dùng cùng tên kịch bản.
- 1.1 nêu rõ kỳ thu lỗi được ghi "thu lỗi", không còn chờ thu, để gói huỷ không hiện ngày giao.
- Bộ dữ liệu thử ghi rõ "1.000 gói vừa tạo, chưa thu kỳ nào" (1.3 và bảng mục 4); đáp án details nói vì sao 999 gói còn đúng và khi nào lỗi lan ra gói khác.
- Mục 3: "Đây là một vế của điểm đánh đổi; vế tỉ lệ xác nhận thì phải đo"; "10 lượt khởi động (bỏ, không tính) rồi đo 100 lượt"; giải thích 1,329 ms gồm cả phần ghi tệp vì bản chung giữ đơn trong database đặt trong bộ nhớ (khớp lab cũ: SQLite bộ nhớ, bản tách ghi đơn vào file).
- Hàng "không rủi ro về trùng đơn": "ở bản tách, bảng đơn của service kho buộc…", khớp bài 40.
- Để giữ ≤13.000: bỏ câu tổng kết ở 1.4 và cuối 2.3, rút gọn đoạn "đừng nhân 420 ms", hộp Nguồn.

Không sửa: hình ab-toggle (ghi chú hình đã đúng ý "mở đơn lỗi sau khi lịch đã ghi").
