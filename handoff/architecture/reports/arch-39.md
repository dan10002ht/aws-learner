# Báo cáo bài 39

Phần chữ có 12965 ký tự sau khi bỏ SVG (dưới trần 13.000). Hai hình giữ từ bản cũ: "cùng 12.000 ... hai cách đến" và thanh p95 900 / 230 / ngưỡng 300 ms, đổi "ảnh" thành "nhãn". Đã render từng hình bằng `rsvg-convert -b white` và xem PNG. Lượt sửa đọc thử không đổi SVG.

Ba tình huống của bản cũ (lớp học, định giá–kho, kết xuất ảnh) được đặt vào chuỗi cà phê: nhóm bán gói (50 suất, bán thành 51), nhóm kho (giá cuối trên phiếu, 7/10 lần đổi giá phải sửa), nhóm nhãn (tạo nhãn chạy chung máy với màn tra cứu). Giữ nguyên các phép tính bài tập và ba nguồn Segment, Prime Video, Shopify kèm phạm vi không suy ra được. Bỏ lab check.ts và lệnh chạy; còn một ADR mẫu rút gọn trong details ở mục 4.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-39-chon-kien-truc.md (exit 0)
arch-39-chon-kien-truc.md: 12965 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-39-chon-kien-truc.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-39-chon-kien-truc.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)
```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Gói đăng ký, kỳ, chuỗi nhiều quán | 7 | 7 |
| Suất | 9 | 9 |
| Phát hành | 13 | 13 |
| Microservices, service | 17 | 17 |
| Lực | 23 (tiêu đề mục) | 25 |
| Giao dịch | 42 | 42 |
| Module | 43 | 43 |
| Cụm máy | 44 | 44 |
| API | 58 | 58 |
| Định luật Conway | 60 | 60 |
| Thử tải, kịch bản chất lượng, p95, ms | 62 | 62 |
| Hàng chờ | 79 | 79 |
| Đích nhận | 87 | 87 |
| Modular monolith | 89 | 89 |
| ADR | 95 | 95 |

## Lượt sửa theo đọc thử (22/12)

- Lỗi bán 51 suất gán lại đúng nguyên nhân (hai lần mua chen nhau): bảng 1.4 hàng giao dịch ("trừ suất có điều kiện và ghi đơn trong cùng một lần, kể cả khi hai lần mua chen nhau"), bảng mục 4 hàng 1, đáp án tự kiểm 3 theo câu gợi ý.
- 1.1 thêm bối cảnh quy mô: tiệm đã thành chuỗi nhiều quán (Bài 33), gói 50 suất nhiều khách cùng chờ giờ mở bán, đầu tháng các quán cùng khuyến mãi nên đợt tạo nhãn chung dồn 12.000 nhãn trong một phút. Phép tính giữ nguyên.
- Ví dụ xe ở 1.3 thay bằng "40 thùng là bắt buộc, ít xăng chỉ là lực".
- ADR mẫu: quyết định có điều kiện "chọn cụm riêng chỉ khi phép thử giới hạn CPU trượt", nói rõ vẫn cùng chương trình, chỉ chạy thêm một bản trên cụm riêng nhận việc tạo nhãn; giới hạn CPU chuyển sang "Chưa loại". Ô kết luận cột Nhãn đổi thành "thử giới hạn CPU trước; trượt thì chạy trên cụm riêng".
- Câu mở mục 4 viết lại theo gợi ý (hàng 1 cần giao dịch thì giữ chung).
- Mục 3: 180 giây "vừa chạm ngưỡng 3 phút, chậm thêm một chút là trượt".
- Kịch bản chất lượng ở 2.1, đoạn Conway viết lại theo gợi ý; hàng 4 bảng mục 4 nêu rõ nhóm nào trả chi phí.
- "Kho": người thì "nhóm kho", code thì "phần kho" (1.1, 1.2, 2.1, bảng, mục 5, tự kiểm 2).
- Mục 5 bỏ "dời dữ liệu sang database khác", thay bằng lý do "một chỗ gọi sai sửa trong một buổi".
- Để giữ ≤13.000: bỏ câu "ba chuyện ba nguyên nhân", câu tổng kết sau bảng 1.4, đoạn "hỏi thứ gì bị tính tiền" ở 2.2, rút gọn đoạn "đổi một chi tiết" và vài câu ở mục 3.

Không sửa: giữ chữ "giao dịch" (đã định nghĩa ở 1.4) thay cho "transaction" trong câu gợi ý, để một thứ một tên trong bài.
