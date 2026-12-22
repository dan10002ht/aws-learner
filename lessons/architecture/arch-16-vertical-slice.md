# Bài 16 — Vertical slice

## 1. Bắt đầu từ ví dụ

### 1.1 App và yêu cầu mới

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Khách được bỏ một kỳ, với hai luật: chỉ bỏ được kỳ còn đang chờ giao khi gói đang hoạt động, và một gói không được bỏ quá 2 kỳ liền nhau.

Tiệm muốn biết vì sao khách bỏ kỳ, nên đưa ra yêu cầu mới:

1. Mỗi lần bỏ kỳ, khách phải nhập lý do, ví dụ "đi vắng" hay "còn nhiều cà phê".
2. Cắt khoảng trắng ở hai đầu rồi mà lý do không còn chữ nào thì từ chối, kỳ giữ nguyên.
3. Lý do đã cắt khoảng trắng được lưu vào đúng kỳ vừa bỏ, nên bảng kỳ cần thêm một cột.

Code hiện tại được **gom theo tầng**: code chia theo vai trò kỹ thuật thành ba tầng. Tầng đầu vào nhận request HTTP, tầng nghiệp vụ giữ luật, tầng lưu trữ đọc ghi database SQLite. Thư mục `adapters/` chứa code đầu vào và lưu trữ, `app/` chứa nghiệp vụ. File `app/ports.ts` khai báo interface `Store`, tức danh sách các hàm lưu trữ mà tầng nghiệp vụ cần, để tầng này không phải biết SQLite.

### 1.2 Một tham số đi qua năm file

Một bạn mới vào nhóm nhận việc thêm lý do. Bạn ấy ghi lại từng file phải mở theo thứ tự:

1. `adapters/http.ts`: đọc lý do từ request rồi truyền vào hàm nghiệp vụ.
2. `app/subscriptions.ts`: hàm `skipCycle` nhận thêm tham số lý do, kiểm lý do trống, rồi chuyển tiếp xuống hàm lưu.
3. `app/ports.ts`: thêm tham số vào hàm `skip` của interface `Store`. Bạn ấy ghi chú bên cạnh: "chỉ để thêm một tham số".
4. `adapters/sqlite.ts`: câu `UPDATE` ghi thêm cột lý do.
5. `schema.sql`: thêm cột `reason` vào bảng kỳ.

Năm file này trải qua cả ba tầng. Muốn trả lời câu "chuỗi nào được ghi xuống database?", bạn ấy phải đối chiếu tên tham số qua ba chữ ký hàm.

### 1.3 Vertical slice là gì

**Vertical slice (lát cắt dọc) là cách gom code theo từng tính năng: mọi phần một yêu cầu cần, từ chỗ nhận đầu vào tới câu ghi database, nằm cùng một chỗ.** Mỗi slice là một tính năng nhỏ, như "bỏ một kỳ" hay "tạm dừng gói". Một mảng rộng như "quản lý gói" thì chưa phải một slice, vì nó chứa nhiều yêu cầu đổi độc lập với nhau.

Có thể hình dung tủ hồ sơ. Xếp theo loại giấy thì mọi hoá đơn một ngăn, mọi hợp đồng một ngăn. Xếp theo khách thì mỗi khách một bìa đủ cả hoá đơn lẫn hợp đồng, và sửa hồ sơ một khách chỉ phải mở một bìa.

Với yêu cầu thêm lý do, slice "bỏ kỳ" là thư mục `skip/`. File `skip/post.ts` làm tuần tự từng bước:

1. Đọc lý do từ request và cắt khoảng trắng.
2. Lý do trống thì trả lỗi, không ghi gì.
3. Đọc trạng thái gói và lịch, kiểm luật bỏ kỳ.
4. Ghi trạng thái "đã bỏ" và lý do vào kỳ.

```ts
const reason = typeof body.reason === "string" ? body.reason.trim() : "";
if (!reason) return "invalid";
// … kiểm gói đang hoạt động, kỳ đang chờ, không bỏ quá 2 kỳ liền nhau
db.prepare("UPDATE cycles SET status = 'skipped', reason = ? WHERE subscription_id = ? AND number = ?")
  .run(reason, id, number);
```

Hai đầu của đường đi, chỗ đọc lý do và chỗ ghi lý do, nằm cách nhau vài dòng. Trong hình, ba ô xanh là ba phần phải sửa, khung tím là một nhóm code. Chuyển tab và đếm số khung tím chứa ba ô ấy.

<ab-toggle data-labels="Theo tầng|Theo tính năng">
<svg viewBox="0 0 480 228" role="img" aria-labelledby="arch16-a0-t arch16-a0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch16-a0-t">Ranh giới nhóm code</title><desc id="arch16-a0-d">Ba phần sửa thuộc ba hàng khác nhau.</desc>
<text x="167" y="23">Bỏ kỳ</text><text x="53" y="70">Đầu vào</text><rect x="109" y="35" width="356" height="57" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="287" y="23">Tạm dừng</text><text x="53" y="131">Nghiệp vụ</text><rect x="109" y="96" width="356" height="57" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="407" y="23">Huỷ gói</text><text x="53" y="192">Lưu trữ</text><rect x="109" y="157" width="356" height="57" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="119" y="43" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="69">Đọc lý do</text><circle cx="287" cy="64" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="64" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="104" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="130">Kiểm tra</text><circle cx="287" cy="125" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="125" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="165" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="191">Ghi lý do</text><circle cx="287" cy="186" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="186" r="7" fill="currentColor" opacity="0.4"/>
</svg>
<svg viewBox="0 0 480 228" role="img" aria-labelledby="arch16-a1-t arch16-a1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch16-a1-t">Ranh giới nhóm code</title><desc id="arch16-a1-d">Ba phần sửa nằm trong cùng cột bỏ kỳ.</desc>
<text x="167" y="23">Bỏ kỳ</text><text x="53" y="70">Đầu vào</text><rect x="109" y="35" width="116" height="181" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="287" y="23">Tạm dừng</text><text x="53" y="131">Nghiệp vụ</text><rect x="229" y="35" width="116" height="181" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="407" y="23">Huỷ gói</text><text x="53" y="192">Lưu trữ</text><rect x="349" y="35" width="116" height="181" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="119" y="43" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="69">Đọc lý do</text><circle cx="287" cy="64" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="64" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="104" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="130">Kiểm tra</text><circle cx="287" cy="125" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="125" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="165" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="191">Ghi lý do</text><circle cx="287" cy="186" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="186" r="7" fill="currentColor" opacity="0.4"/>
</svg>
<ab-note>Ba ô xanh nằm trong ba khung tím, mỗi tầng một khung. Thêm lý do bỏ kỳ chạm cả ba tầng.</ab-note>
<ab-note>Ba ô xanh nằm trong một khung tím, cột Bỏ kỳ. Chấm xám là code của tạm dừng và huỷ gói, giữ nguyên.</ab-note>
</ab-toggle>

### 1.4 Gom theo tính năng khác gom theo tầng thế nào

| | Gom theo tầng | Gom theo tính năng (slice) |
|---|---|---|
| Một thư mục chứa | Mọi code cùng vai trò: mọi chỗ nhận HTTP, mọi câu SQL | Mọi code của một yêu cầu: nhận, kiểm, ghi |
| Dễ trả lời câu hỏi | "Mọi đường HTTP xử lý lỗi thế nào?" | "Thêm lý do bỏ kỳ phải sửa đâu?" |
| Thêm lý do bỏ kỳ chạm | Cả 3 tầng, 5 file | 1 thư mục và file cấu trúc bảng |

Chuyển nguyên năm file ở mục 1.2 vào một thư mục `skip/` thì chưa phải slice. Đường dẫn ngắn hơn, nhưng lý do vẫn phải đi qua ba chữ ký hàm, nên vẫn sửa bốn file code như cũ. Slice đổi cách các phần gọi nhau, không chỉ đổi chỗ đặt file.

Slice cũng không đối nghịch với kiến trúc hexagonal (Bài 13, 14). Hexagonal buộc phần nghiệp vụ chỉ dùng interface do chính nó khai báo, không biết HTTP hay SQLite. Slice chỉ quyết định phần nào nằm cạnh nhau, nên một slice vẫn có thể giữ interface `Store` riêng.

### 1.5 Câu hỏi của bài này

Bên trong một slice có phải chia đủ ba tầng không? Hai slice cùng cần một luật thì dùng chung hay mỗi bên một bản? Và khi nào gom theo tầng vẫn tốt hơn?

## 2. Ý chính

**Đặt những phần thường đổi cùng một yêu cầu vào cùng một chỗ, và chỉ dùng chung code giữa hai tính năng khi chúng buộc phải đổi cùng nhau.** Đơn vị để đo là một yêu cầu thay đổi thật, không phải cây thư mục.

### 2.1 Đo bằng đường đi của một thay đổi

Bài 3 đặt tên **change locality** cho mức độ mà những phần phải đổi cùng nhau được đặt gần nhau. Muốn đo nó, lấy vài yêu cầu đã lên bản chạy thật và ghi tên các file đã sửa cho mỗi yêu cầu, kể cả file dùng chung nằm ngoài thư mục tính năng. Bỏ ra ngoài những lần đổi định dạng hàng loạt hay chuyển thư mục, vì chúng không đáp ứng yêu cầu nào.

Nếu phần lớn yêu cầu chạm cả ba tầng, gom theo tầng đang bắt người sửa đi đường vòng. Nếu phần lớn chỉ chạm một tầng, như đổi cách ghi log cho mọi đường HTTP, gom theo tầng đang làm đúng việc.

> **Nguồn.** Trong [Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/), Jimmy Bogard chọn từng yêu cầu làm đơn vị tổ chức code, từ giao diện tới phía xử lý, và muốn giảm phụ thuộc giữa các slice. Cách đếm file và dòng ở mục 3 là phép thử của bài.

### 2.2 Bên trong slice, mỗi tính năng chọn cách viết riêng

Slice "bỏ kỳ" ở mục 1.3 là một **transaction script**: một hàm làm tuần tự các bước cho một yêu cầu (Bài 11). Cái tên không có nghĩa là hàm tự mở transaction, tức nhóm câu ghi được database chốt cùng nhau.

Các slice khác có thể chọn khác. Màn nội bộ "lý do bỏ kỳ trong tuần" chỉ cần một câu SQL nhóm theo lý do, không cần dựng gói và chạy luật bỏ kỳ. Ngược lại, slice thu tiền phải phân biệt thẻ bị từ chối với lần thu đang chờ kết quả. Ở đó đáng giữ interface cho cổng thanh toán (dịch vụ bên ngoài trừ tiền thẻ), để test thay cổng thật bằng một bản giả trả về từng loại lỗi.

> **Nguồn.** Bogard đề nghị bắt đầu từ cách viết đơn giản rồi refactor khi code cho thấy dấu hiệu cần. Giữ interface ở riêng slice cần thay hạ tầng là cách kết hợp của bài.

### 2.3 Hai đoạn giống nhau chưa chắc phải dùng chung

Tiệm có một **màn xem trước**: khi khách mở lịch, màn hình đánh dấu kỳ nào bỏ được, chưa cần gõ lý do. Khi khách bấm **xác nhận** bỏ kỳ, slice "bỏ kỳ" kiểm luật lần nữa rồi mới ghi. Hai nơi cùng phải trả lời một câu: kỳ này có bỏ được không.

Để quyết định có dùng chung code không, hỏi ngược lại: có yêu cầu hợp lệ nào khiến đoạn này phải đổi mà đoạn kia vẫn giữ nguyên không?

- **Cắt khoảng trắng.** Hôm nay màn bỏ kỳ và màn ghi chú giao hàng cùng gọi `trim`. Mai ghi chú giao hàng có thể cần giữ khoảng thụt đầu dòng. Hai nơi có lý do đổi khác nhau, nên mỗi nơi tự xử lý chuỗi của mình.
- **Luật bỏ kỳ.** Hỏi người phụ trách nghiệp vụ: có được phép để màn xem trước báo "bỏ được" trong khi xác nhận báo "bị chặn", trên cùng một lịch không? Câu trả lời là không. Vậy hai nơi phải đổi cùng nhau, và luật nên có một chủ.

Chủ đó là một hàm quyết định: nhận trạng thái gói, lịch và số kỳ, trả về "được" hoặc "bị chặn vì lý do gì". Màn xem trước và slice "bỏ kỳ" đều gọi hàm này. Mỗi bên vẫn tự lấy dữ liệu và tự trình bày kết quả.

## 3. Con số và một phép tính thử

Đếm trên code mẫu của khoá, cả hai cách cùng thêm một cột, cùng từ chối lý do trống, cùng lưu chuỗi đã cắt khoảng trắng. Đếm số dòng thêm cộng số dòng xoá. Một dòng bị thay tính hai lần, vì người review phải đọc cả bản cũ lẫn bản mới.

| Phần phải sửa để thêm lý do | Gom theo tầng | Gom theo tính năng |
|---|---|---|
| Code xử lý, kể cả câu SQL | 4 file, thêm 9, xoá 7 | 1 file, thêm 4, xoá 2 |
| Cấu trúc bảng | 1 file, thêm 1 | 1 file, thêm 1 |
| Tổng | 5 file, 17 dòng thay đổi | 2 file, 7 dòng thay đổi |

<svg viewBox="0 0 480 160" role="img" aria-labelledby="arch16-b-t arch16-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch16-b-t">Số dòng thêm và xoá</title><desc id="arch16-b-d">Mỗi ô là một dòng thay đổi. Theo tầng có mười dòng thêm và bảy dòng xoá. Theo tính năng có năm dòng thêm và hai dòng xoá.</desc>
<text x="58" y="43">Theo tầng</text><rect x="113" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="121.5" y="42">+</text><rect x="134" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="142.5" y="42">+</text><rect x="155" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="163.5" y="42">+</text><rect x="176" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="184.5" y="42">+</text><rect x="197" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="205.5" y="42">+</text><rect x="218" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="226.5" y="42">+</text><rect x="239" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="247.5" y="42">+</text><rect x="260" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="268.5" y="42">+</text><rect x="281" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="289.5" y="42">+</text><rect x="302" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="310.5" y="42">+</text><rect x="323" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="331.5" y="42">−</text><rect x="344" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="352.5" y="42">−</text><rect x="365" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="373.5" y="42">−</text><rect x="386" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="394.5" y="42">−</text><rect x="407" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="415.5" y="42">−</text><rect x="428" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="436.5" y="42">−</text><rect x="449" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="457.5" y="42">−</text><text x="58" y="97">Theo tính năng</text><rect x="113" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="121.5" y="96">+</text><rect x="134" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="142.5" y="96">+</text><rect x="155" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="163.5" y="96">+</text><rect x="176" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="184.5" y="96">+</text><rect x="197" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="205.5" y="96">+</text><rect x="218" y="74" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="226.5" y="96">−</text><rect x="239" y="74" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="247.5" y="96">−</text><text x="240" y="141">Mỗi ô ứng với một dòng thêm hoặc xoá</text>
</svg>

Cộng theo từng file của cách gom theo tầng: HTTP thêm 3 xoá 1, hàm nghiệp vụ thay 2 dòng, interface `Store` thay 1 dòng, câu ghi SQLite thay 3 dòng, cột mới thêm 1. Tổng là 4 + 4 + 2 + 6 + 1 = 17. Bên slice: 2 dòng mới xử lý chuỗi, 2 dòng thay câu ghi và tham số, 1 dòng thêm cột, tổng 2 + 4 + 1 = 7.

Chênh lệch 10 dòng này không đến từ việc chuyển thư mục: chuyển bốn file code vào một thư mục mà giữ nguyên lời gọi thì vẫn sửa bốn file. Phần lớn số dòng tiết kiệm đến từ việc slice gọi thẳng SQLite, bỏ các bước chuyển tiếp tham số qua interface. Slice nào giữ interface `Store` thì phải chịu lại một phần số dòng này, đổi lấy việc test được bằng bản giả.

> **Chưa đo.** Đây là phép đếm dòng trên code mẫu. Chưa đo thời gian người mới tìm code, thời gian review hay số lỗi sau khi phát hành.

## 4. Mô hình hoá từng bước

Lịch đang có kỳ 1 và kỳ 3 đã bỏ, các kỳ khác đang chờ giao. Khách chọn kỳ 2. Hàm quyết định đếm như sau:

| Bước | Việc | Kết quả |
|---:|---|---|
| 1 | Đếm các kỳ đã bỏ liền ngay trước kỳ 2 | 1 (kỳ 1) |
| 2 | Đếm các kỳ đã bỏ liền ngay sau kỳ 2 | 1 (kỳ 3) |
| 3 | Cộng thêm chính kỳ 2 | 1 + 1 + 1 = 3 |
| 4 | So với giới hạn 2 kỳ liền nhau | 3 > 2, bị chặn |

Khi màn xem trước và slice "bỏ kỳ" cùng gọi hàm này, cả hai đều trả "bị chặn". Màn xem trước không cho khách bấm vào kỳ 2.

**Đổi một chi tiết.** Giả sử luật không có một chủ, mỗi nơi giữ một bản sao. Một người sửa bản sao ở màn xem trước và vô tình đổi giới hạn thành 3. Màn xem trước báo "bỏ được", khách gõ lý do, bấm xác nhận, và bị từ chối. Nếu chỉ đưa số 2 vào một hằng dùng chung thì vẫn chưa đủ. Một bản sao có thể chỉ đếm các kỳ đứng trước (bỏ bước 2), được 1 + 1 = 2, và lại báo "bỏ được". Phải dùng chung cả phép đếm, không chỉ con số giới hạn.

<details>
<summary>Đã dùng chung hàm quyết định, vì sao bước xác nhận vẫn phải kiểm lại?</summary>

Màn xem trước và bước xác nhận có thể nhìn thấy hai lịch khác nhau. Khách mở màn xem trước khi chỉ có kỳ 1 và 3 đã bỏ, thấy kỳ 5 bỏ được. Ngay sau đó người khác bỏ kỳ 4. Lúc khách xác nhận kỳ 5, kỳ 3, 4, 5 thành 3 kỳ liền, nên bước xác nhận tính trên lịch mới phải từ chối. Khách cũng có thể gửi thẳng request xác nhận mà chưa từng mở màn xem trước.

</details>

## 5. Khi nào không dùng

**App chỉ có một biểu mẫu và một truy vấn tra cứu.** Người mới tìm được cả hai ngay trong một module. Giữ hai hàm có tên rõ nghĩa ở đó. Chẻ thêm thư mục cho từng yêu cầu không làm phần phải đọc nhỏ đi.

**Mọi kênh bán luôn phải đổi cùng một cách tính phí.** Lịch sử sửa lỗi cho thấy kênh web, app và quầy luôn sửa phí cùng lúc. Giữ một hàm tính phí và một bộ test dùng chung. Cho mỗi slice tự viết công thức sẽ buộc người sửa lần sau chứng minh ba bản cho cùng kết quả.

**Việc sắp tới chủ yếu là đổi định dạng lưu ngày cho mọi màn.** Gom phép đổi định dạng vào một chỗ trong tầng lưu trữ trước, kèm một test đọc dữ liệu cũ rồi ghi theo định dạng mới. Rải phép đổi vào từng slice khiến người làm phải tìm đủ cả những màn ít ai mở.

## 6. Tự kiểm

**1. Vì sao đổi tên thư mục thành tên tính năng có thể giúp tìm code mà số dòng phải sửa vẫn giữ nguyên?**

<details>
<summary>Đáp án</summary>

Tên mới chỉ cho người đọc biết bắt đầu từ đâu. Nếu lời gọi vẫn đi qua từng chữ ký cũ thì tham số mới vẫn phải đi đủ quãng đường ấy, qua đủ bốn file code.

</details>

**2. Vì sao dùng chung một hằng số `2` chưa đủ giữ màn xem trước và bước xác nhận trả lời giống nhau?**

<details>
<summary>Đáp án</summary>

Luật gồm cả cách đếm: đếm kỳ đã bỏ liền trước, liền sau, rồi cộng chính kỳ được chọn. Một bản chỉ đếm phía trước vẫn dùng đúng số 2 mà ra kết quả khác. Phải dùng chung cả hàm quyết định.

</details>

**3. Vì sao một slice có thể giữ interface lưu trữ trong khi slice bên cạnh gọi thẳng SQLite?**

<details>
<summary>Đáp án</summary>

Slice thu tiền cần thử nhiều loại lỗi của cổng thanh toán qua một bản giả. Slice báo cáo lý do chỉ cần chạy một truy vấn với vài dòng dữ liệu mẫu. Nhu cầu test và thay hạ tầng của mỗi tính năng khác nhau, dù cả hai đều gom code theo yêu cầu.

</details>

**Ôn lại — Bài 15. App lưu gói bằng câu `UPDATE ... WHERE id = ? AND version = 1` để phát hiện người khác đã sửa trước. Câu chạy xong không báo lỗi. Đã đủ để báo lưu thành công chưa?**

<details>
<summary>Đáp án</summary>

Chưa. Cột `version` tăng sau mỗi lần sửa. Nếu nó đã lên 2, câu `UPDATE` vẫn chạy bình thường nhưng sửa 0 dòng. Phải kiểm số dòng bị sửa: kỳ vọng 1 mà được 0 thì bản đọc đã cũ hoặc dữ liệu đã bị xoá.

</details>

## 7. Đi sâu

- [[be-05-testing]] — chọn loại test cho luật thuần và loại test cần chạy với SQLite.
- [[be-01-api-design]] — thêm một trường bắt buộc khi bản app cũ vẫn đang gửi request.
- [[msg-16-cqrs]] — khi cách lấy dữ liệu để hiển thị bắt đầu khác hẳn cách xử lý một thay đổi.

→ **Bài 17 — CQRS ngay trong code** — màn danh sách cần thêm cột "số kỳ đã bỏ", vì sao kiểu dữ liệu dùng để tạo gói cũng bị kéo theo?
