# 001 — Giữ một ứng dụng

## Context
3 người, 20 yêu cầu/s, 2 ngày công, không thêm giờ trực. Một suất chỉ được xác nhận một lần.

## Decision
Ghi đăng ký và trừ suất có điều kiện trong cùng giao dịch.

## Status
proposed

## Consequences
Một chỗ khôi phục, dừng ứng dụng thì dừng cả hai thao tác.

## Loại
Tách dịch vụ giữ suất sẽ phải xử lý cả trường hợp đã trừ mà mất phản hồi.

## Xem lại
Nhóm đăng ký kiểm sau 2 tuần hoặc ngay khi thử 100 yêu cầu cho ra hơn 1 xác nhận.
