# Sổ bàn giao của tiệm

Node ≥22.18, không cần cài package. Chạy `npm start` ở đây, gọi HTTP tại http://127.0.0.1:4141. Chỉ dùng dữ liệu giả, không xác thực, SQLite trong bộ nhớ mất khi dừng. Một ngày, mỗi lượt chiếm đúng một giờ tròn từ 8 đến 17 giờ, một loại lọc dầu. Mã khách, biển xe và mã thợ gồm 1–16 ký tự A–Z, số hoặc dấu gạch ngang. Khách có thể ghé thẳng. Lịch chỉ giữ chỗ cho thợ, không quản lý việc xe đến hay đã sửa.

`npm test` mở cổng tạm và database mới từng ca. Xem test/http.test.ts để gọi đủ các đường. POST /visits nhận {"customer":"AN","plate":"X1","mechanic":"M1","slot":9}, GET /visits liệt kê lịch hiệu lực, POST /visits/1/cancel huỷ. POST /reminders trả danh sách định nhắc, không gửi tin thật. POST /tickets nhận {"plate":"X1"}. PUT /tickets/1 nhận {"qty":2}, số nguyên 0–10 là tổng mới. GET /tickets/1 xem phiếu, GET /stock xem tồn, POST /tickets/1/pay ghi nhận tiền mặt.

| Test | Quan sát cũ được ghim | Chủ tiệm yêu cầu |
|---|---|---|
| L1 | Hai xe khác nhau đặt thợ M1 lúc 9 đều được 201 | Lượt sau 409, giữ đúng lịch đầu. Huỷ thì nhả chỗ. |
| L2 | Huỷ lịch 1 vẫn nhắc cả 1 và 2 | Chỉ nhắc lịch 2 còn hiệu lực, kể cả khi trùng khách. |
| L3 | Tồn 10, ghi 2 rồi 2, 3, 1 còn lần lượt 8, 6, 3, 2 | Còn 8, 8, 7, 9. Thiếu kho thì từ chối cả lần sửa. |
| L4 | Hai lọc báo 110.000 đồng nhưng thu và lưu 100.000 | Công 50.000 đồng cộng 30.000 đồng mỗi lọc ở cả hai màn. |
| L5 | Đã thu vẫn đổi được từ 2 xuống 1, kho còn 7 | Từ chối 409, kho còn 8, giữ nguyên phiếu và biên nhận. |

Hai test đầu ghi hành vi cần giữ. Năm test còn lại mô tả lỗi, chỉ đổi kỳ vọng từng test sau khi đối chiếu cột cuối.
