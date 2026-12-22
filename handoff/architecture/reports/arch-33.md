# Báo cáo bài 33

Phần chữ có 12938 ký tự sau khi bỏ SVG. Viết lại theo khuôn 22/12: bỏ hai hộp đoán trước, toàn bộ phần lab (lệnh, output, `server.ts`, giới hạn hàng 4, bản sao tạm), bài tập ghép năm ca và hình hàng đợi giới hạn của lab. Giữ ab-toggle "Làm tại chỗ | Có worker" (đổi "Dựng nhãn" thành "Tạo nhãn", "Nhận" thành "Ghi", "Chờ luồng web" thành "Khách chờ", "Yêu cầu xem gói tới" thành "Khách mở trang xem gói" cho khớp chữ trong bài). Giữ các hộp Nguồn (Azure styles, Azure Web-Queue-Worker, Richards & Ford ch.13, AWS SOA, Richards bài 166, AWS Lambda), giữ phép tính hàng tồn nhưng đổi số cho khớp giả định 50 ms/nhãn. Số đo p95 43,60 / 0,69 ms của lab cũ bị bỏ vì lab không còn; mục 3 thay bằng phép tính trên mô hình và ghi "Chưa đo". Đã render hai SVG bằng `rsvg-convert -b white` và xem PNG.

**Chọn style.** Bài đi sâu web-queue-worker (mục 1, 3, 4), mỗi style service-based và serverless có một mục con với định nghĩa lời thường, khi nào dùng và cái giá. Bài nói rõ bỏ qua SOA và space-based, mỗi style một câu lý do bỏ (app chỉ có một hệ thống; tiệm chưa gần mức tải cần dữ liệu trong bộ nhớ nhiều máy) và giữ link nguồn của hai style đó.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-33-cac-style-con-lai.md (exit 0)
arch-33-cac-style-con-lai.md: 12938 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-33-cac-style-con-lai.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 1, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-33-cac-style-con-lai.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG. Cập nhật sau lượt sửa đọc thử.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Style (tiêu đề) | 1 | 28 |
| App liền khối, microservices | 7 (trỏ tới 1.5) | 53 |
| Gói đăng ký, kỳ, nút In lô, nhãn, ms | 9 | 9 |
| Hai yêu cầu (20 ms cho 95/100 lần, 2 phút) | 13 | 13–14 |
| Luồng | 18 | 18 |
| Style kiến trúc | 26 | 28 |
| Web-queue-worker, web, hàng đợi, worker | 26 | 30–34 |
| Mã lô | 38 | 38 |
| Service, phát hành | 53 | 53 |
| Service-based, serverless (gọi tên trong câu liệt kê) | 59 | 59 (một cụm), 111 và 121 (định nghĩa đủ) |
| SOA, space-based | 59 | 59 |
| p95 | 131 | 131 |
| Lưu bền, idempotent | 161 | 161 |
| Mã vận đơn | 172 | 172 |
| Chỉ mục (index) | 174 | 174 |
| Module | 176 | 176 |
| Tenant / chuỗi quán, phiên đăng nhập (câu Ôn lại) | 207 | 207, 212 |

## Tự soát

- Một tên xuyên suốt: "tạo nhãn" (bỏ "dựng nhãn"), "hàng đợi", "worker", "web", "mã lô", "nút In lô", "trang xem gói"; SVG dùng cùng chữ.
- Hai yêu cầu nghiệp vụ nêu ở 1.1 trước ca 1.2; mô hình mục 3 và 4 dùng đúng 50 ms/nhãn, lô 20 nhãn.
- Phân vân: dòng 57 gọi tên service-based và serverless kèm một cụm mô tả trước khi có định nghĩa đầy đủ ở 2.2 và 2.3; giữ vì câu đó là bản đồ của mục 2.

## Lượt sửa theo đọc thử (22/12)

- Mở bài (1.1) thêm một câu: bài xem các cách tổ chức ngoài app liền khối và microservices. 1.5 định nghĩa cả hai ("app liền khối, tức cả app là một chương trình phát hành một lần", "microservices, tức app chia nhiều service nhỏ, mỗi service phát hành riêng") và nói "còn lại" là ngoài hai style đó.
- Câu ý chính đổi khung thành "chỗ tắc hoặc chỗ tốn"; serverless trong câu liệt kê ghi "máy ngồi chờ việc mà mình vẫn trả tiền".
- SVG tab "Có worker": ô "Tạo nhãn" của worker dời sang x=172 (sau khi ô "Ghi" kết thúc ở x=168), mũi tên đổi thành đường gấp từ ô Ghi xuống đầu ô worker. Đã render lại và xem PNG.
- Mục 3: thêm bối cảnh "tiệm mở thêm nhiều quán, giờ cao điểm các quán cùng bấm In lô" cho 30 nhãn/giây trong 5 phút.
- Mục 4: "bộ nhớ của chương trình worker"; đáp án details viết lại theo góp ý.
- Mục 5: giải thích "mã vận đơn".
- Để giữ dưới 13.000 ký tự, cắt: "Bếp nấu theo thứ tự phiếu", câu "Không có việc thì không có máy nào chạy", rút gọn câu cái giá ở 2.1, một vế Lý do ở mục 5 và một vế đáp án câu 2.
- Không có góp ý nào bị bỏ qua. Ghi chú: mũi tên gấp trong hình vẫn cắt qua vạch đứng "Khách mở trang xem gói"; giữ vì vạch đó cần chạy hết chiều cao để đánh dấu thời điểm.
