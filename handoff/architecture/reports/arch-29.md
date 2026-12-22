# Báo cáo bài 29

Phần chữ có 12159 ký tự sau khi bỏ SVG. Đã xem từng hình PNG nền trắng bằng rsvg-convert, chữ và mũi tên hiển thị đầy đủ.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-29-*.md (exit 0)
arch-29-khi-nao-tach-service.md: 12159 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-29-*.md (exit 0)
1 file, 0 file lỗi | step-flow 0, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-29-*.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)

```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Service | 1 | 23–31 |
| Gói đăng ký, kỳ | 7 | 7 |
| Lịch | 9 | 9 |
| Phát hành | 23 | 23 |
| API | 30 | 30 |
| Gọi đồng bộ | 31 | 31–33 |
| Module | 35 | 37–45 |
| Phát hành độc lập | 57 | 57 |
| Mở rộng riêng | 63 | 63 |
| Cô lập lỗi | 64 | 64 |
| Quay lui | 65 | 65 |
| Người trực (on-call), mã yêu cầu, nhật ký (log) | 68 | 68 |
| Định luật Conway | 74 | 74 |
| Inverse Conway | 76 | 76 |
| Cột trạng thái status | 82 | 82 |
| Distributed monolith | 99 | 97–99 |
| ms | 105 | 105 |
| Giao dịch, outbox | 137 | 137 |
| Tính luỹ đẳng (idempotency) | 153 | 153 |

## Sau phản biện

Đã phân biệt việc thu tiếp với việc mở đúng một đơn, nêu giả định không mất phản hồi và cách chống trùng. Đã thống nhất tên trong chữ và hình, giải thích quyền đổi cột, hai lần bàn giao, cách tổ chức nhóm và chi phí vận hành. Bảng điểm dùng nhóm trực có sẵn và chi phí mỗi lượt chờ. Lược phân bố thời gian và phép tính lỗi lượt thứ ba để tập trung vào hai lượt của ví dụ.
