# Kiểu mở bài đã dùng — đọc trước khi viết câu mở, chọn tổ hợp CHƯA dùng, thêm dòng cho bài mình

| Bài | Câu mở (90 ký tự đầu) |
|---|---|
| hub-01 | 09:12, job kiểm kê `inventory` báo tìm thấy 0 máy trong khi dashboard của đội vận hành vẫn |
| hub-02 | Email dự báo chi AWS vượt 40 USD trong tháng tới hộp thư của người vừa nghỉ phép. Khi thư  |
| hub-03 | `Unexpected AWS account: got 111122223333, expected 444455556666` hiện trong terminal khi  |
| hub-04 | “Gửi 300 GB báo cáo sang đối tác mỗi tháng thì mình cần duyệt bao nhiêu tiền mạng?” trưởng |
| hub-05 | Lúc 09:40, một nhóm vừa chuyển job `MetricsReader` sang role dành riêng cho tác vụ đọc báo |
| hub-06 | “Kiểm giúp lần đối soát thử, job chưa vào được bước đọc,” một đồng nghiệp nhắn khi chạy `R |
| hub-07 | Hai giờ sáng, job xuất báo cáo dừng ở bước tải `daily/ready.csv` từ S3. Log của worker `Re |
| hub-08 | Điểm khôi phục prod cho đợt nâng cấp tối nay đã biến mất khỏi danh sách snapshot. Manifest |
| hub-09 | Lúc 09:17, worker `invoice-dispatch` bắt đầu báo `connect timeout` khi gọi API nội bộ tại  |
| hub-10 | Phí xử lý dữ liệu của NAT tăng thêm 27 USD sau khi nhóm chuyển job `catalog-import` sang s |
| hub-11 | Trang trạng thái bản phát hành trả HTTP 403 cho file `/status.txt` ngay sau khi nhóm đổi C |
| hub-12 | “Máy thay thế đã lên, nhưng worker chưa nhận việc”, người bàn giao nhắn sau khi pipeline d |
| hub-13 | Đội `quote-preview` đổi đường dẫn probe trước đợt phát hành. Trang `/` vẫn trả 200 qua ALB |
| hub-14 | “Giữ bản cũ phục vụ qua ca sáng,” lead nhắn sau khi xem lịch sử deploy của `catalog-web`.  |
| hub-15 | “Cậu thấy 202 rồi, sao bản xem trước vẫn chưa có?” đồng nghiệp hỏi khi kiểm job `render-pr |
| hub-16 | Báo cáo đối soát `exports/2026-11-30/ready.csv` tải được khi người trực kiểm thử, nhưng đế |
| hub-17 | “Database đã báo available, sao worker vẫn báo lỗi?” Ca bảo trì vừa chuyển writer PostgreS |
| hub-18 | Trên bản đồ đường ống, cảnh báo số 42 đổi từ xám sang đỏ dù đội hiện trường đã xử lý xong. |
| hub-19 | Cùng tuyến xe buýt `north`, trang quản lý chỉ hành khách ra cổng C còn bảng xem trước của  |
| hub-20 | Hai dòng sổ cùng ghi `export-418` sau khi khách bấm xuất báo cáo đúng một lần. API chỉ pub |
| hub-21 | “Có nên gửi lại cả 40 lượt đăng ký, hay chỉ xử lý những lượt chưa phát được lịch?” lead hỏ |
| hub-22 | Bản thử nghiệm của trang lập báo giá qua đủ 24 lượt smoke test từ terminal, rồi nút xem tr |
| hub-23 | `deploy-thumbnail: apply=failed stack=UPDATE_ROLLBACK_COMPLETE` là dòng cuối của job CI. Đ |
| hub-24 | Chín phút âm thanh bị chép phụ đề hai lần trong buổi chạy thử. Lượt dựng kéo dài 80 giây,  |
| hub-25 | Lịch sử deploy ghi lượt kiểm staging số 417 đã thành công từ nhánh `feature/new-parser`. L |
| hub-26 | Một khách gửi hai ảnh chụp cùng bản đồ công viên: ảnh PNG mở được, ảnh SVG báo lỗi. (Tin khách hàng · bản đồ công viên · hồi quy SVG khi Lambda canary nhận 25% lượt) |
| hub-27 | Trong đoạn ghi âm bàn giao ca bán vé hòa nhạc, người trực đọc sáu mã yêu cầu hỗ trợ rồi ng… (Bản ghi âm ca trực · bán vé hòa nhạc · hết hạn giữ chỗ bị che bởi metric tổng) |
| hub-30 | Trong bản nhận xét PR của đài phát thanh, một reviewer khoanh vào biểu đồ của `cue-publisher`. | Review PR | Đài phát thanh, tiến trình giữ credential cũ qua rotation |
| hub-28 | Phòng số 3 của triển lãm mang nhãn tiếng Việt, nhưng tai nghe lại phát bản giới thiệu mặc định. | Nhãn phòng trái với âm thanh | Thiếu hàng định tuyến DynamoDB |
| hub-31 | Máy in của phòng thiết bị đã nhả biên nhận `loan-105` trước khi ứng dụng đặt mượn gặp sự cố. | Biên nhận giấy | Phòng thiết bị, bảng phục hồi thiếu một lượt mượn |

Kiểu đã dùng nhiều (tránh): "Lúc HH:MM", chuỗi lỗi trong backtick, "Dashboard của X hiện", "Phiếu ... ghi", email dự báo chi phí. Bối cảnh đã dày: kho/đóng gói, job export báo cáo, job dọn xoá nhầm.
Gợi ý chưa dùng: tin nhắn khách hàng/CS, kết quả pentest/audit, ticket on-call bị escalate, đoạn postmortem, PR review comment, bảng so sánh trước/sau migration, câu hỏi phỏng vấn, con số lạ trong Cost Explorer.

| hub-32 | Bút đỏ của kế toán khoanh đúng một dòng trên bản in chi phí số hoá bản đồ địa hình. | Dấu bút trên bản in / phí volume rời máy ở Region phụ |
| hub-33 | Mẫu kính M-014 đã nằm trong ngăn chờ kiểm, nhưng màn hình tra cứu vẫn báo chưa có hồ sơ. | Mẫu vật đối chiếu màn hình / kiểm định kính / lệch field ở biên API–workflow |
| hub-29 | Bên lề bảng lịch tưới có một phép chia viết tay: 960 đầu đo, chia hai giây, bằng 480. | Phép tính viết tay bên lề | Nhà kính, các cột xám theo nhịp đọc CloudWatch |

| hub-34 | Cảnh hai dừng để người nhắc thoại viết tay tên đạo cụ lên kịch bản. | Ngắt cảnh sân khấu | Nhà hát, code nhận traffic trước migration mở rộng schema |
