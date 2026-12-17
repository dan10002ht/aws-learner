# Xin hai ngày công thử tách Delivery trên dữ liệu giả

## Vấn đề
Trong 4 tuần, 6/8 bản sửa giao hàng chờ lịch phát hành chung, mỗi bản chờ trung bình 3 giờ. Kho muốn tự phát hành mà mỗi kỳ đã thu vẫn có đúng một đơn trong 5 phút.

## Phương án
Thử đổi lịch chung trước. So với chạy Delivery riêng trên cùng 100 kỳ giả, gồm 10 kỳ cũ. Chọn lịch chung nếu cả 8 bản phát hành thử đều chờ tối đa 1 giờ và đủ đơn.

## Chi phí
Xin 2 ngày công từ quỹ 10 ngày, chưa chuyển đơn thật. Nếu tách, dự toán cả đợt 8 ngày công gồm phần thử, sau đó thêm 120 USD và 4 giờ trực mỗi tháng.

## Rủi ro
Mất phản hồi có thể làm giao hai lần. Nhóm kho so từng cặp mã gói và số kỳ với danh sách đã thu. Dừng ngay khi trùng, hoặc khi quá 5 phút còn thiếu đơn.

## Cách đảo lại
Trưởng ca dừng nơi nhận mới, kiểm yêu cầu đang xử lý và đối chiếu đơn đã tạo. Chỉ gửi lại kỳ chắc chắn thiếu qua đường cũ. Giữ riêng kỳ chưa rõ để kho xác nhận.

## Câu hỏi mở
Ai ở kho có quyền xác nhận kỳ chưa rõ ngoài giờ? Trưởng kho cần chốt trước khi xin chuyển bất kỳ đơn thật nào.
