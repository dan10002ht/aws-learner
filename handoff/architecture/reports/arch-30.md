# Bài 30 — Ai sở hữu dữ liệu

## Đề nghị cho OPENINGS.md

| 30 | Câu JOIN cũ ngừng chạy sau ngày đổi database | Màn hỗ trợ cần trạng thái đơn cùng gói, người phụ trách xin quyền chỉ đọc bảng kho |

## Gate

Đã chạy gate-arch.py, check-visuals.py, check-emoji.py và git diff --check theo brief. File mới chưa được Git theo dõi nên đã quét riêng khoảng trắng cuối dòng. mr-pattern-scan không xét TypeScript trong labs (0 file khớp). Đã chạy check-svg.mjs trên bản sao chỉ chứa hai bài, render nền trắng bằng rsvg-convert và xem PNG kể cả từng bước và toàn cảnh.

```text
arch-30-ai-so-huu-du-lieu.md: 17792 ký tự, 2 svg, 4 nhãn -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
diff=0
✓ 4 inline SVG đều render OK và có <title>.
```

## Lab Node 22.23.4

node run.ts --before in ba dòng đầu của lab. npm test kiểm cả mã thoát 1 và thông báo báo sai bảng của script s4, sau đó kiểm bản mới. Trên bản sao tạm chạy node run.ts --individual rồi khôi phục bằng npm test. Trích stdout và stderr, bỏ cảnh báo SQLite và phần cuối stack trace. test, broken, restored là mã thoát ghi bằng echo.

```text
> test
> node --no-warnings run.ts

join sql=1 A=2 B=1 C=0
no such table: deliveries
src/subscriptions/support.ts: bảng deliveries thuộc delivery
subscriptions -> billing, delivery
billing -> -
delivery -> -
api t=0 sql=2 A=2 B=1 C=0
Delivery calls=1
view t=0 sql=1 A=1 B=1 C=0
view t=29 sql=1 A=1 B=1 C=0
view t=30 sql=1 A=2 B=1 C=0
replay sql=1 A=2 B=1 C=0
test=0
broken=1
join sql=1 A=2 B=1 C=0
no such table: deliveries
src/subscriptions/support.ts: bảng deliveries thuộc delivery
subscriptions -> billing, delivery
billing -> -
delivery -> -
api t=0 sql=4 A=2 B=1 C=0
Delivery calls=3
node:internal/modules/run_main:123
    triggerUncaughtException(
    ^

AssertionError [ERR_ASSERTION]: Vượt một lần gọi kho cho một trang

3 !== 1

restored=0
```

## Mệnh đề và nguồn

Mệnh đề | Trích nguyên văn tiếng Anh | URL
---|---|---
Dữ liệu riêng | Keep each microservice’s persistent data private to that service and accessible only via its API. | https://microservices.io/patterns/data/database-per-service.html
Có thể chung máy chủ | Private-tables-per-service | https://microservices.io/patterns/data/database-per-service.html
Ghép qua API | Invoke the services that own the data and perform an in-memory join | https://microservices.io/patterns/data/api-composition.html
Giá ghép lô lớn | Some queries would result in inefficient, in-memory joins of large datasets. | https://microservices.io/patterns/data/api-composition.html
Bản đọc | Define a queryable replica that is kept up to date by subscribing to events published by the services that own the data. | https://microservices.io/patterns/data/cqrs.html

## Giới hạn và chỗ chưa chắc

JOIN xuyên module do join.ts thêm, s3 và s4 gốc không có câu này. Hai kết nối SQLite trong bộ nhớ, lời gọi hàm theo lô và mốc thời gian mô phỏng. Bộ đếm đo prepare khi đọc. Dữ liệu mẫu chỉ có trường cần cho truy vấn. Bảng order_copy mới chưa được khai báo trong Map của script s4 nên script không bảo vệ bảng này. Lab chỉ đếm đơn tạo mới, không xử lý đổi trạng thái, mất sự kiện hay khôi phục nguồn thật. Ngưỡng 20 giây là giả định.
