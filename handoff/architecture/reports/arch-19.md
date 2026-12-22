# Báo cáo bài 19

Phần chữ có 12881 ký tự sau khi bỏ SVG. Hai hình (bảng ba cách đếm, hai đường tới `status`) đã render bằng `rsvg-convert -b white` và xem PNG: chữ, khung, đường nối đủ.

Thay đổi chính so với bản cũ: bỏ lab, lệnh, output, hộp đoán trước; mở bằng luật tiệm + cuộc họp 120/96/84; định nghĩa domain, subdomain, mô hình, ngôn ngữ chung ở 1.3; bảng subdomain khác bounded context ở 1.4; hình hai đường `status` vẽ lại bằng tên "Hàm bỏ kỳ / Hàm thu tiền" thay tên hàm lab; mục 4 là bảng năm kỳ, đổi chi tiết "Chi mua 2 túi"; bài tập phân loại subdomain có đủ giả thiết trong đề. Đổi vai "người hỗ trợ khách" thành "nhân viên chăm sóc khách" để không lẫn với "phần hỗ trợ" (supporting).

## Gate

```text
$ python3 handoff/architecture/gate-arch.py lessons/architecture/arch-19-subdomain-ngon-ngu-chung.md
arch-19-subdomain-ngon-ngu-chung.md: 12881 ký tự, 2 svg -> PASS
(exit 0)
$ python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-19-subdomain-ngon-ngu-chung.md
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
(exit 0)
$ python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-19-subdomain-ngon-ngu-chung.md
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
| Đơn giao | 11 | 11 |
| In nhãn, bàn giao | 13 | 13 |
| Ca thứ bảy | 17 | 17 |
| Domain, subdomain | 39 | 39 |
| Mô hình | 43 | 43 |
| Ngôn ngữ chung | 45 | 45 |
| DDD | 53 | 53 |
| Bounded context | 55 | 57 |
| Ngày rang | 79 | 79 |
| Xếp lịch giao | 39 | 81 |
| Cốt lõi / hỗ trợ / phổ thông | 81 | 85 |
| DueCycle, dấu & | 96 | 104 |
| active, past_due | 99 | 104 |
| scheduled, skipped | 104 | 104 |
| Phản ví dụ | 127 | 127 |
| captured | 171 | 171 |
| Thủ tục riêng, mô hình có hành vi | 204 | 204 |

## Còn phân vân

- Bài có hai khái niệm chính; gộp định nghĩa subdomain và ngôn ngữ chung vào một mục 1.3 để giữ 1.4 cho bảng subdomain/bounded context theo yêu cầu.
- Bỏ bảng "mua hay tự viết" của bản cũ để vừa độ dài; ý còn lại trong ba đoạn cốt lõi/hỗ trợ/phổ thông và bài tập ở mục 4.

## Lượt sửa theo đọc thử (22/12)

- Đơn vị thống nhất theo ca: cuộc họp quyết ca thứ bảy cần mấy người, kho phải đóng hết túi còn lại của tuần trong ca đó; năng suất 30 túi/người/ca; 84 túi cần 3 người, lấy nhầm 96 thì gọi thừa người thứ tư.
- Ví dụ `DueCycle` có hậu quả: người sửa sau thêm `if (cycle.status === "skipped") continue;`, điều kiện không bao giờ đúng, kỳ khách đã bỏ vẫn bị thu tiền (kèm ghi chú TypeScript chỉ bắt được nếu `status` khai báo kiểu union).
- Cách sửa đổi thành `type DueCycle = { subscription: Subscription; number: number; price: number }`, vì không đổi tên được trường đến từ `Subscription &`.
- Viết lại đoạn ngày rang (định nghĩa ngày rang, ai báo ai, tiệm dời kỳ và rang mẻ mới), tách câu dồn ở đoạn `&`, bỏ "bộ lập lịch nhân sự".
- Thêm bước in nhãn vào luật ở 1.1, trước chỗ dùng "nhãn đã in".
- Một tên cho subdomain: "xếp lịch giao".
- Câu Ôn lại Bài 11 giải thích "thủ tục riêng" và "mô hình có hành vi" ngay trong đề.
- Cắt hộp Suy luận đứng một mình.
- "Ca" nghĩa tình huống đổi thành "tình huống"; "ca" chỉ còn nghĩa ca làm việc.
- Để vừa độ dài: gộp hai đoạn ở 2.3, rút bài tập ở mục 4 còn một dòng mỗi subdomain (giả thiết trỏ về 2.1).
