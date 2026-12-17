# Bài 26

Node 22.23.4, npm test trong arch-26-event (bỏ cảnh báo SQLite và tiêu đề npm).

```text
collect → recordPayment → mail | đơn: 1
lỗi lưu | collect | scheduled | đơn: 0
đúng | collect → save → CyclePaid → deliver → mail | paid | đơn: 1
lỗi đơn | collect → save → CyclePaid | paid | đơn: 0
```

Đảo hai dòng saveAndPublish trên bản sao tạm, npm run sau thoát 1.

```text
lỗi lưu | collect → CyclePaid → deliver → mail | scheduled | đơn: 1
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

1 !== 0
```

Bản gốc chạy lại qua. S3 npm test 28/28, H17 kiểm 500, paid rồi 1 lần trừ, 0 đơn, 1 thư tạo gói, T9 kiểm thứ tự. Đếm tĩnh ba lệnh ghi s2 ở sqlite.recordPayment và 1 + 6 lệnh ghi s3 ở repository.update cộng 1 ở sqlite.deliver. Bảy tên trong DomainEvent, riêng SubscriptionCreated dựng tại application service.

Evans DDD Reference trang 13–14 về sự kiện và service, Fowler trích Evans về tầng ứng dụng, trích đoạn và URL ở tmp/sources/arch-26.md. Chưa có domain service riêng nối nhiều aggregate, transition là hàm chính sách gần vai trò này, phân bổ tiền bù là giả định. Mô phỏng lỗi ghi bằng trigger, chưa đo kill tiến trình hoặc xác suất mất đơn. Đã xem PNG cả hai hình, từng bước và toàn cảnh.

```text
arch-26-domain-event-service.md: 17403 ký tự, 2 svg, 2 nhãn -> PASS
1 file, 0 file lỗi | step-flow 1, auto-anim 0, ab-toggle 0, icon dùng 0
OK: 1 file sạch emoji
git diff --check: exit 0
```

| 26 | Xe sắp rời kho, chạy lại tác vụ vẫn thiếu hàng | Kỳ đã thu không có đơn, người trực chưa biết phải chạy lại việc nào |
