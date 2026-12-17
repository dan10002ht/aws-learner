# Lab — Software Architecture

Một app bán cà phê đặt định kỳ, đi qua nhiều kiến trúc. Cần **Node 22.18 trở lên**, không cần cài package.

| Thư mục | Là gì |
|---|---|
| `s0-crud/` | điểm xuất phát: route và job gọi thẳng database |
| `s1-clean/` | sau chương 2, tách hàm và so hành vi với `s0-crud/` qua HTTP |
| `s2-hexagonal/` | sau chương 3, tách nghiệp vụ khỏi HTTP và SQLite, dùng chung bộ so hành vi của `s1-clean/` |
| `s3-domain/` | sau chương 5, dùng Money, aggregate Subscription và event trong process. Test HTTP cần thư mục s2 bên cạnh. Dùng database mới vì tiền lưu bằng cent. |
| `s4-modular/` | sau chương 6, ba module chung tiến trình. Chạy `node check-boundaries.ts` để kiểm import và SQL, `npm test` cần s3 bên cạnh. |
| `s5-extracted/` | Delivery riêng qua HTTP. Test, tạo dữ liệu s4 và đo cần s4 bên cạnh. |
| `capstone-crud/` và `capstone-crud-dap-an/` | Tiệm sửa xe ở Bài 41–42, xem `LOI.md` ở bản đầu và chạy `npm run ci` ở bản đáp án. |
| `arch-NN-*/` | bài tập nhỏ của riêng bài NN, chạy độc lập |

Trong s4, Subscriptions quản lý plans, subscriptions và cycles, gọi Billing để thu tiền và gọi Delivery sau khi lưu kỳ đã thu. Delivery quản lý deliveries. Billing dùng bảng tạm paid_keys theo kết nối để giữ thời gian sống như cổng giả s3. DB_FILE trỏ tới file SQLite chung cho các bảng bền, mặc định chạy trong bộ nhớ. Chỉ dùng dữ liệu giả trên máy cá nhân.

```bash
cd labs/architecture/s0-crud
npm test          # kiểm hành vi hiện tại
npm start         # http://localhost:4100
```

`node:sqlite` in một dòng `ExperimentalWarning`; cảnh báo này không ảnh hưởng tới lab.

## s5 — tách Delivery

Trong `labs/architecture/s5-extracted`, mở hai terminal, chạy `npm run delivery` (127.0.0.1 cổng 4101) và `npm start` (4100). Dùng hai file khác nhau, mặc định `delivery.sqlite` và `subscriptions.sqlite`. Đổi bằng DELIVERY_FILE ở Delivery, DB_FILE ở app và CLI, DELIVERY_PORT ở cả hai. Dữ liệu giả, chỉ loopback, không xác thực. Database app mới ghi thẳng qua HTTP. Có bảng deliveries từ s4 thì ban đầu vẫn ghi cũ. Dừng mọi bản s4 trước khi bật ghi kép. Chạy `npm test` và `node measure.ts` riêng, tự mở cổng trống và dọn dữ liệu thử.

Gọi đồng bộ sau commit để giữ thứ tự tạo đơn rồi gửi thư và phản ánh lỗi ngay cho job như s4. Mỗi lần chờ tối đa 200 ms theo timer, thử lại một lần sau 20 ms nếu lỗi mạng hoặc 5xx. Nếu vẫn lỗi, kỳ đã thu vẫn là paid. Khởi động lại Delivery đúng file, chạy `node migrate.ts check`, xem dữ liệu rồi `node migrate.ts repair` để bù đơn thiếu theo kỳ paid. Không thu lại, không gửi bù thư. Khi hết lệch mới tiếp tục job cho các kỳ còn lại.

### Chuyển thử trên dữ liệu riêng

Từ s5 chạy trong cùng một shell, để trống cổng 4101. Nếu đã có file s4 thì dùng bản sao nhất quán của nó thay cho seed, bỏ các lệnh sell tạo dữ liệu giả. Lệnh read mô phỏng kho đọc danh sách, s4 không có route đọc đơn cho khách.

```bash
work=$(mktemp -d)
export DB_FILE="$work/shop.sqlite" DELIVERY_FILE="$work/orders.sqlite"
node migrate.ts seed
node src/delivery/server.ts &
pid=$!
# Đợi Delivery báo cổng trước khi chép
node migrate.ts copy
node migrate.ts dual
node migrate.ts sell
node migrate.ts check
node migrate.ts read-new
node migrate.ts read
node migrate.ts contract
kill "$pid"
```

Chạy từng bước, một người điều khiển. Nếu check trả mã 2, dừng chuyển, xem missing (thiếu so với paid), extra (thừa), changed (khác trạng thái), legacyGap (khoá cũ lệch paid), duplicates (dòng cũ lặp). Chạy lại copy để bắt các đơn chen giữa lần chép và dual. Repair chỉ bù thiếu theo luật một kỳ paid một đơn, không tự xoá, gộp hay sửa trạng thái. Kiểm tra lại sau khi ngừng tác vụ thu trong lúc đổi pha. read-new và contract tự kiểm lại dưới khoá ghi SQLite. Trước contract có thể chạy rollback từ read-new để đọc cũ nếu bảng cũ còn đúng. Sau contract giữ bảng cũ để tra cứu, mọi đơn mới chỉ vào Delivery, muốn quay lại cần đồng bộ ngược. Khi đó check chỉ so khoá paid với Delivery. Không dùng cho kho lớn hay nhiều bên cập nhật trạng thái.
