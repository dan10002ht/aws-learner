# Báo cáo bài 30

Phần chữ có 12461 ký tự sau khi bỏ SVG. Đã xem từng hình PNG nền trắng bằng rsvg-convert, chữ và mũi tên hiển thị đầy đủ.

## Gate

```text
python3 handoff/architecture/gate-arch.py lessons/architecture/arch-30-*.md (exit 0)
arch-30-ai-so-huu-du-lieu.md: 12461 ký tự, 2 svg -> PASS
python3 handoff/architecture/tools/check-visuals.py lessons/architecture/arch-30-*.md (exit 0)
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
python3 handoff/aws-hub/check-emoji.py lessons/architecture/arch-30-*.md (exit 0)
OK: 1 file sạch emoji
git diff --check (exit 0)

```

## Thuật ngữ

Tính từ dòng tiêu đề, kể cả các dòng SVG.

| Thuật ngữ | Dòng xuất hiện đầu | Dòng giải thích |
|---|---:|---:|
| Sở hữu dữ liệu | 1 | 23–31 |
| Gói đăng ký, kỳ | 7 | 7 |
| LEFT JOIN, COUNT, INNER JOIN | 13 | 13 |
| Quyền chỉ đọc | 17 | 17, 41 |
| Dịch vụ (service), database per service | 53 | 53–55 |
| Schema | 55 | 55 |
| Giao dịch | 62 | 62 |
| Khoá ngoại | 63 | 63 |
| API, API composition | 71 | 71–73, 89–91 |
| subscriptions, deliveries, A₁ | 73 | 73 |
| Hỏi theo lô | 90 | 90 |
| Bản sao đọc (read model), sự kiện | 103 | 103 |
| Số lần sửa trên từng đơn | 105 | 105 |
| Nhất quán sau | 107 | 107 |
| CQRS | 130 | 130 |
| SQL | 134 | 134 |
| N+1 | 144 | 144 |
| Số thứ tự chung của thông báo | 171 | 171 |
| Thời điểm chốt | 173 | 173, 210 |
| Bảng ảo (view) | 183 | 183 |
| Distributed monolith | 219 | 219 |

## Sau phản biện

Đã làm rõ chủ màn hình và lịch, cách đếm cả gói chưa có đơn, quyền truy cập, cách giữ mã gói và cách chọn mười gói. Đã tách hai loại số thứ tự, giải thích cách phát hiện mất tin cuối và cách so từng cặp mã ở cùng thời điểm. Không kết luận mất hẳn tin 41 khi nhận 42 vì tin có thể đến sai thứ tự. Đã xem cả ba bước của hình động.
