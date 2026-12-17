# 003 — Chạy kết xuất ảnh riêng

## Context
Hai nhóm trực riêng, đỉnh 200 ảnh/s, p95 tra cứu 900 ms so với yêu cầu dưới 300 ms.

## Decision
Triển khai dịch vụ kết xuất trên cụm riêng theo giao kèo hiện có.

## Status
proposed

## Consequences
Thử riêng đạt 230 ms. Dự chi 12 ngày công, 320 USD và 6 giờ mỗi tháng, phải theo dõi ảnh chờ.

## Loại
Giữ chung máy đã trượt ngưỡng. Chia thư mục vẫn dùng chung CPU.

## Xem lại
Nhóm ảnh kiểm sau đỉnh đầu tiên và cuối tháng, mở lại nếu p95 từ 300 ms hoặc vượt 400 USD hay 8 giờ/tháng.
