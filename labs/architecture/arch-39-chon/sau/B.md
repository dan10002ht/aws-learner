# 002 — Chia module giá và kho

## Context
Hai nhóm dùng chung lịch phát hành, 7/10 lần đổi giá sửa kho, 8 ngày công.

## Decision
Giữ một bản phát hành, kho chỉ hỏi giá qua API nội bộ của module giá.

## Status
proposed

## Consequences
Kho bỏ truy vấn trực tiếp. Hai nhóm vẫn phải phối hợp ngày phát hành.

## Loại
Dịch vụ riêng cần người vận hành, không có giờ trực tăng thêm. Giữ nguyên sẽ còn truy vấn xuyên bảng.

## Xem lại
Hai nhóm xem 10 thay đổi giá kế tiếp, mở lại nếu hơn 1 lần phải sửa kho.
