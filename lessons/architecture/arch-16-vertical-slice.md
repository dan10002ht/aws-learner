# Bài 16 — Vertical slice

## 1. Tình huống

Việc đầu tiên bạn mới vào nhóm nhận là thêm lý do khi khách bỏ qua một kỳ giao cà phê. Bạn ấy ghi lại từng file phải mở theo thứ tự để cuối ngày viết hướng dẫn cho người vào sau. Dòng đầu là `adapters/http.ts`, tiếp đến `app/subscriptions.ts`, `app/ports.ts`, `adapters/sqlite.ts`, cuối cùng là `schema.sql`. Bên cạnh tên file thứ ba bạn ấy ghi chú “chỉ để thêm một tham số”, rồi quay lại file đầu xem mình đã đặt tên tham số là gì. Nếu tháng tới cửa hàng lại muốn hỏi thêm khách định nhận hàng trở lại vào ngày nào, có cách nào để người nhận việc lần sau đỡ phải lần theo cả danh sách này?

## ⏸ Dừng lại — đoán trước

Bạn có một buổi để thử cách sắp xếp mới trên bản sao. Kết quả nào giúp nhóm quyết định có nên áp dụng tiếp cho các tính năng khác?

- A. Di chuyển cả năm file vào một thư mục và đếm lại số thư mục ở gốc.
- B. Giữ nguyên yêu cầu và cách kiểm kết quả, đo phần code phải sửa ở mỗi cách rồi thử đổi một luật có hai nơi cùng dùng.
- C. Chọn cách có ít file nhất trong toàn bộ ứng dụng sau khi thêm lý do.

## 2. Cơ chế

### 2.1 Đi theo đường thay đổi

Chọn B. Nếu chuyển nguyên năm file vào cùng thư mục thì đường dẫn ngắn hơn nhưng người mới vẫn phải mở từng file để truyền lý do qua. Ngược lại, tách riêng một file test có thể làm tổng số file tăng mà người nhận việc tìm được ngay các trường hợp phải giữ. Muốn so sánh, trước hết phải biết chính xác người đó được giao thay đổi điều gì.

Giả sử cửa hàng cần phân biệt khách đi vắng với khách còn nhiều cà phê. Mỗi lần bỏ kỳ, khách phải nhập lý do. Bỏ khoảng trắng hai đầu rồi mà không còn chữ nào thì từ chối và giữ nguyên kỳ. Khi nhận, lưu phần đã cắt khoảng trắng vào đúng kỳ vừa bỏ. Hai lần bỏ của cùng một gói có thể vì hai lý do khác nhau, nên ta sẽ thêm cột vào bảng kỳ. Màn xem trước chỉ trả lời lịch có cho phép bỏ kỳ hay không, khách chưa cần gõ gì ở đó.

Trong cách gom theo tầng của Bài 12, ta tìm chỗ đọc đầu vào cạnh những chỗ đọc đầu vào khác. Tìm phép kiểm nghiệp vụ trong phần ứng dụng, rồi tìm câu ghi cạnh các câu ghi khác. Cách này thuận tiện nếu hôm nay bạn cần xem tất cả đường HTTP đang xử lý cùng một kiểu lỗi ra sao. Khi khách muốn thêm một trường đi từ đầu vào tới nơi lưu, đường cần lần theo lại cắt ngang các nhóm đó.

**Vertical slice gom các phần thường đổi cùng một yêu cầu vào một đơn vị tính năng, để người sửa có thể lần từ đầu vào đến kết quả mà ít phải sửa sang tính năng khác.**

Một slice, hay lát cắt dọc, có thể nhỏ như “bỏ một kỳ”. Tên “quản lý gói” vẫn chứa nhiều yêu cầu thay đổi độc lập như tạm dừng, đổi thẻ và huỷ gói.

Nhìn ba ô xanh trong hình. Ở cả hai cách, khách vẫn nhập lý do và database vẫn phải lưu. Khi chuyển tab, hãy đếm số khung tím chứa ba ô ấy. Hình diễn tả cách chia trách nhiệm, chưa đếm file của bản chạy.

<ab-toggle data-labels="Theo tầng|Theo tính năng">
<svg viewBox="0 0 480 228" role="img" aria-labelledby="arch16-a0-t arch16-a0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch16-a0-t">Ranh giới nhóm code</title><desc id="arch16-a0-d">Ba phần sửa thuộc ba hàng khác nhau.</desc>
<text x="167" y="23">Bỏ kỳ</text><text x="53" y="70">Đầu vào</text><rect x="109" y="35" width="356" height="57" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="287" y="23">Tạm dừng</text><text x="53" y="131">Nghiệp vụ</text><rect x="109" y="96" width="356" height="57" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="407" y="23">Huỷ gói</text><text x="53" y="192">Lưu trữ</text><rect x="109" y="157" width="356" height="57" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="119" y="43" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="69">Đọc lý do</text><circle cx="287" cy="64" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="64" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="104" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="130">Kiểm tra</text><circle cx="287" cy="125" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="125" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="165" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="191">Ghi lý do</text><circle cx="287" cy="186" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="186" r="7" fill="currentColor" opacity="0.4"/>
</svg>
<svg viewBox="0 0 480 228" role="img" aria-labelledby="arch16-a1-t arch16-a1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch16-a1-t">Ranh giới nhóm code</title><desc id="arch16-a1-d">Ba phần sửa nằm trong cùng cột bỏ kỳ.</desc>
<text x="167" y="23">Bỏ kỳ</text><text x="53" y="70">Đầu vào</text><rect x="109" y="35" width="116" height="181" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="287" y="23">Tạm dừng</text><text x="53" y="131">Nghiệp vụ</text><rect x="229" y="35" width="116" height="181" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><text x="407" y="23">Huỷ gói</text><text x="53" y="192">Lưu trữ</text><rect x="349" y="35" width="116" height="181" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="119" y="43" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="69">Đọc lý do</text><circle cx="287" cy="64" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="64" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="104" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="130">Kiểm tra</text><circle cx="287" cy="125" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="125" r="7" fill="currentColor" opacity="0.4"/><rect x="119" y="165" width="96" height="41" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="167" y="191">Ghi lý do</text><circle cx="287" cy="186" r="7" fill="currentColor" opacity="0.4"/><circle cx="407" cy="186" r="7" fill="currentColor" opacity="0.4"/>
</svg>
<ab-note>Đọc theo hàng để tìm mọi chỗ ghi dữ liệu. Thêm lý do bỏ kỳ chạm cả ba hàng.</ab-note>
<ab-note>Đọc theo cột để theo một yêu cầu. Các chấm xám thuộc hai tính năng giữ nguyên.</ab-note>
</ab-toggle>

Bài 3 gọi mức độ các phần cần đổi cùng nhau đã nằm gần nhau là change locality. Muốn đo trong repo đang làm, lấy một số thay đổi đã lên phiên bản, mỗi thay đổi đáp ứng một yêu cầu. Gạt riêng lần đổi định dạng hàng loạt và lần chuyển thư mục. Với mỗi yêu cầu, ghi tên các file đã sửa, đánh dấu phần nào phục vụ trực tiếp tính năng, phần nào dùng chung với tính năng khác. Đừng bỏ qua file dùng chung chỉ vì nó nằm ngoài thư mục bạn đang muốn đánh giá.

> **Nguồn.** Trong [Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/), Jimmy Bogard chọn từng yêu cầu làm đơn vị tổ chức code, từ giao diện đến phía xử lý, và muốn giảm phụ thuộc giữa các lát cắt. Lab chỉ đo phần backend, từ hàm nhận đầu vào đến SQLite. Cách đếm file và dòng dưới đây là phép thử của bài.

### 2.2 Một slice có cần đủ các tầng?

Trong bản `tang`, đọc dòng cuối của hàm nhận yêu cầu sau khi thêm lý do.

```ts
  return skipCycle(store(db), id, number, reason);
```

Hàm `skipCycle` nhận lý do, kiểm tra gói và lịch rồi chuyển lý do sang `store.skip`. Kiểu `Store` phải mô tả lời gọi mới. Cuối đường đi, adapter SQLite mới dùng chuỗi ấy làm tham số của câu ghi. Tách như vậy có ích cho người muốn chạy luật bỏ kỳ với một kho dữ liệu giả. Nhưng nếu câu hỏi khi sửa chỉ là “chuỗi nào được ghi xuống?”, ta phải lần qua ba tên hàm mới đối chiếu được giá trị ở hai đầu.

Sang `sau/slice/skip/post.ts`, tìm hai đầu của cùng đường đi. Đoạn giữa vẫn kiểm trạng thái và số kỳ liên tiếp.

```ts
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason) return "invalid";
  // …
  db.prepare("UPDATE cycles SET status = 'skipped', reason = ? WHERE subscription_id = ? AND number = ?")
    .run(reason, id, number);
```

Ở đây một hàm thực hiện tuần tự các bước cho một yêu cầu. Đó là cách viết transaction script của Bài 11. Tên kiểu viết ấy không tự mở transaction trong database. Lab chỉ có một người thao tác tại một thời điểm. Nếu hai người cùng sửa lịch, phải quay lại Bài 15 để bảo vệ quyết định dựa trên các kỳ vừa đọc. Đưa câu đọc và câu ghi vào cùng file không thay đổi khoảng thời gian giữa chúng.

Đổi sang yêu cầu “liệt kê các lý do trong tuần”. Nếu một truy vấn nhóm theo lý do đã trả đủ số liệu cho màn nội bộ, có thể viết thẳng truy vấn và kiểm bằng vài dòng dữ liệu mẫu. Bắt màn ấy khởi tạo đầy đủ một gói và chạy qua luật bỏ kỳ còn khiến nó khó hiển thị các dòng cũ chưa có lý do. Cùng ứng dụng ấy, luồng thu tiền phải phân biệt thẻ bị từ chối với trường hợp đang chờ kết quả. Ở đó ta có lý do để giữ máy trạng thái và cổng thanh toán riêng cho các phép thử.

> **Nguồn.** Bogard đề nghị bắt đầu từ cách viết đơn giản rồi refactor khi thấy dấu hiệu trong code, đồng thời lưu ý nhóm phải biết nhận ra lúc cần làm việc ấy. Bài 11 cho ta các cách viết để chọn. Chọn cách nào còn phụ thuộc phần nào thường xuyên thay đổi trong từng yêu cầu.

#### ⏸ Dừng lại — đoán trước

Màn xem trước và nút xác nhận đều cần biết kỳ 2 có thể bỏ hay không. Màn xem trước chưa có lý do, nút xác nhận bắt buộc có. Nếu tách một phần để cả hai cùng dùng, bạn chọn phần nào?

- A. Cho xem trước gọi luôn hàm ghi với một lý do giả rồi hoàn tác.
- B. Chỉ dùng chung số 2, còn mỗi bên tự tính thế nào là liên tiếp.
- C. Dùng chung phép xét lịch và kỳ đang chọn, giữ việc nhận lý do và ghi dữ liệu ở phía xác nhận.

### 2.3 Hai chỗ giống nhau có phải đổi cùng nhau?

Chọn C. Xét lịch đã bỏ kỳ 1 và 3. Khi chọn kỳ 2, người xem trước và người xác nhận đều phải tính được một chuỗi dài ba nếu lịch chưa đổi. Dùng chung mỗi ngưỡng 2 vẫn để ngỏ khả năng một bên chỉ đếm lùi. Còn gọi hàm ghi để xem trước buộc thao tác chỉ đọc phải biết cả cách tạo lý do, quyền ghi và cách hoàn tác.

Thử đặt câu hỏi ngược cho hai đoạn code trông giống nhau. Có yêu cầu hợp lệ nào khiến đoạn này cần đổi mà đoạn kia vẫn phải giữ nguyên không? Hai màn cùng gọi `trim` hôm nay, nhưng ngày mai ghi chú giao hàng có thể cần giữ khoảng thụt đầu dòng. Cứ để mỗi màn xử lý chuỗi của mình.

Với phép xét lịch, hãy đưa cùng dữ liệu cho người phụ trách nghiệp vụ rồi hỏi có cho phép xem trước báo được bỏ trong khi xác nhận báo vượt giới hạn hay không. Nếu câu trả lời là không, hai nơi có cùng lý do để đổi. Khi đó nên để một nơi sở hữu phép xét này. Đầu vào là trạng thái gói, lịch và số kỳ. Đầu ra cho biết được phép hay bị chặn vì điều gì. Mỗi bên tự chọn cách lấy dữ liệu và trình bày kết quả. Cả hai phải gọi phép xét, kể cả khi người dùng đi thẳng tới bước lưu.

Có một ngoại lệ quan trọng khi chẩn đoán. Nếu người khác vừa bỏ kỳ 3 sau khi khách xem trước, lần xác nhận phải xét lại trên lịch mới và có thể từ chối. Vì vậy lúc viết test tìm luật bị lệch, phải giữ nguyên cả lịch lẫn kỳ được chọn giữa hai lời gọi. Lab cố ý để hai bản sao phép xét cho bạn phá một bên trong điều kiện ấy.

Đến đây có thể quay lại sơ đồ hexagonal ở Bài 13 và 14. Câu hỏi của sơ đồ đó là phần quyết định nghiệp vụ phải biết gì về HTTP và database, chiều phụ thuộc đi về đâu. Câu hỏi của vertical slice là khi đổi một yêu cầu, những phần nào nên nằm cùng nhau. Nhìn cây thư mục chỉ trả lời được một phần câu hỏi thứ hai. Muốn trả lời câu đầu phải mở các dòng `import` và xem kiểu nào xuất hiện trong tham số.

Chẳng hạn, đặt hàm xử lý, cổng lưu lịch và adapter SQLite của riêng việc bỏ kỳ vào cùng thư mục `skip`. Hàm xử lý vẫn chỉ nhận cổng do phía nghiệp vụ định nghĩa. Adapter phụ thuộc vào kiểu của cổng đó. Khi cần đổi lý do, người mới tìm trong một thư mục. Khi cần kiểm luật mà không mở SQLite, người ấy vẫn truyền được một bản giả. Số file cần sửa có thể giữ nguyên. Điều đổi được là nơi tìm và phạm vi các nơi dùng cổng.

> **Suy luận.** Bogard phê bình việc ép mọi yêu cầu đi qua cùng chuỗi lớp. Giữ cổng ở riêng slice cần thay thế hạ tầng là cách kết hợp của bài. Bản `slice` dùng để đo bên dưới gọi thẳng SQLite, nên nó đã bỏ cả một phần chi phí truyền tham số qua cổng.

## 3. Con số và một phép tính thử

So hai mốc `truoc` và `sau` trong từng cách tổ chức. Cả hai thêm cùng một cột, từ chối cùng đầu vào trống và lưu cùng chuỗi đã cắt khoảng trắng. Đếm file có khác biệt và số dòng thêm cộng số dòng xoá theo Git. Thay một dòng cũ bằng một dòng mới được tính hai lần vì người review phải nhìn cả hai phiên bản. Bộ chạy và test nằm ngoài hai mốc, dùng cho cả hai cách.

| Phần phải sửa để thêm lý do | Theo tầng | Theo slice |
|---|---|---|
| Code xử lý, kể cả câu SQL | 4 file, thêm 9, xoá 7 | 1 file, thêm 4, xoá 2 |
| Cấu trúc bảng | 1 file, thêm 1 | 1 file, thêm 1 |
| Tổng | 5 file, 17 dòng thay đổi | 2 file, 7 dòng thay đổi |

<svg viewBox="0 0 480 160" role="img" aria-labelledby="arch16-b-t arch16-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch16-b-t">Số dòng thêm và xoá</title><desc id="arch16-b-d">Mỗi ô là một dòng thay đổi. Theo tầng có mười dòng thêm và bảy dòng xoá. Slice có năm dòng thêm và hai dòng xoá.</desc>
<text x="58" y="43">Theo tầng</text><rect x="113" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="121.5" y="42">+</text><rect x="134" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="142.5" y="42">+</text><rect x="155" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="163.5" y="42">+</text><rect x="176" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="184.5" y="42">+</text><rect x="197" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="205.5" y="42">+</text><rect x="218" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="226.5" y="42">+</text><rect x="239" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="247.5" y="42">+</text><rect x="260" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="268.5" y="42">+</text><rect x="281" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="289.5" y="42">+</text><rect x="302" y="20" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="310.5" y="42">+</text><rect x="323" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="331.5" y="42">−</text><rect x="344" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="352.5" y="42">−</text><rect x="365" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="373.5" y="42">−</text><rect x="386" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="394.5" y="42">−</text><rect x="407" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="415.5" y="42">−</text><rect x="428" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="436.5" y="42">−</text><rect x="449" y="20" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="457.5" y="42">−</text><text x="58" y="97">Slice</text><rect x="113" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="121.5" y="96">+</text><rect x="134" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="142.5" y="96">+</text><rect x="155" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="163.5" y="96">+</text><rect x="176" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="184.5" y="96">+</text><rect x="197" y="74" width="17" height="34" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="205.5" y="96">+</text><rect x="218" y="74" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="226.5" y="96">−</text><rect x="239" y="74" width="17" height="34" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="247.5" y="96">−</text><text x="240" y="141">Mỗi ô ứng với một dòng thêm hoặc xoá</text>
</svg>

Kiểm lại hàng trên của hình bằng cách đi theo sổ tay người mới. HTTP thêm ba dòng, xoá một. Hàm nghiệp vụ thay hai dòng, tức thêm hai và xoá hai. Kiểu cổng thay một dòng. Adapter SQLite thay ba dòng. Cộng cả cột mới được 4 + 4 + 2 + 6 + 1 = 17. Bên slice, hai dòng mới xử lý chuỗi, hai dòng thay câu ghi và tham số, một dòng thêm cột, tổng cộng 2 + 4 + 1 = 7.

Bây giờ giả sử chỉ chuyển bốn file TypeScript của bản theo tầng vào một thư mục riêng cho tính năng, giữ nguyên các lời gọi và so hai mốc sau khi đã chuyển. Bỏ qua phần chỉnh đường dẫn import, bạn vẫn phải sửa bốn file và thêm cột như trước. Phần chênh mười dòng trong lab có cả tác dụng của việc bỏ các bước chuyển tiếp. Không thể lấy mười dòng ấy làm mức tiết kiệm cho một đợt chuyển thư mục.

> **Chưa đo.** Lab chưa đo thời gian người mới tìm code, thời gian review hay số lỗi sau phát hành.

## 4. Thực hành

Dùng Node từ 22.18 và Git. Từ gốc repo, vào lab riêng. Bản `tang` được rút từ bản sao của `s2-hexagonal`. Để bạn chạy cả hai cách trên cùng dữ liệu, lab bỏ máy chủ HTTP và mail, gọi thẳng hàm `post` rồi đọc lại SQLite trong bộ nhớ. Mỗi lần mở dữ liệu mẫu có một gói đang hoạt động và sáu kỳ.

```bash
cd labs/architecture/arch-16-slice
npm run -s truoc
```

```text
tang: ok, kỳ 2=skipped, lý do=—
tang: lý do trống ở kỳ 4 → ok
slice: ok, kỳ 2=skipped, lý do=—
slice: lý do trống ở kỳ 4 → ok
đã bỏ 1 và 3, thử kỳ 2: xem trước=limit, lưu=limit
```

Trong `demo.ts`, tìm chuỗi có khoảng trắng hai đầu gửi cho kỳ 2. Dấu gạch dài trong kết quả do bộ chạy in khi chưa có giá trị lý do. Kỳ 4 cách kỳ 2 một kỳ còn chờ giao, nên ta kiểm được đầu vào trống mà không vướng giới hạn ba kỳ liền nhau. Dòng cuối dùng một lịch mới, đã bỏ kỳ 1 và 3.

**Lần theo yêu cầu.** Mở `truoc/tang/adapters/http.ts` rồi tìm lời gọi `skipCycle` trong `app/subscriptions.ts`. Từ `store.skip`, đi tới kiểu `Store` trong `app/ports.ts` rồi tìm phần thực hiện ở `adapters/sqlite.ts`. Cuối cùng mở `schema.sql`. Ghi ra giấy xem lý do phải đi qua những chữ ký nào. Sang `truoc/slice/skip/post.ts`, đánh dấu chỗ cần đọc lý do và chỗ phải thêm tham số vào câu SQL.

```bash
npm run -s sau
npm run -s do
npm test
```

```text
tang: ok, kỳ 2=skipped, lý do=đi vắng
tang: lý do trống ở kỳ 4 → invalid
slice: ok, kỳ 2=skipped, lý do=đi vắng
slice: lý do trống ở kỳ 4 → invalid
đã bỏ 1 và 3, thử kỳ 2: xem trước=limit, lưu=limit
tang: 5 file, +10 -7, tổng 17
slice: 2 file, +5 -2, tổng 7
```

Muốn kiểm từng số hạng, chạy hai lệnh sau. Hai cột đầu là số dòng thêm và xoá. `--no-index` so hai cây file trên đĩa, nên bạn có thể chạy cả ngoài repo. Git trả mã 1 khi tìm thấy khác biệt, đó cũng là kết quả mà `count.ts` đợi.

```bash
git diff --no-index --numstat truoc/tang sau/tang
git diff --no-index --numstat truoc/slice sau/slice
```

Không thấy `preview/check.ts` trong kết quả là đúng. Việc nhập lý do chưa xảy ra ở màn xem trước. Nhưng nếu cửa hàng đổi số kỳ tối đa, file này có nằm ngoài thay đổi được nữa không?

**Cố ý làm hỏng.** Tạo bản sao tạm của cả lab và giữ nguyên terminal để còn dùng lại biến `LAB`.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Khi đường dẫn kết thúc bằng `/copy` trong thư mục tạm, mở `sau/slice/preview/check.ts`. Chỉ đổi `consecutive > 2` thành `consecutive > 3` ở file này. Giữ nguyên `sau/slice/skip/post.ts`. Dự đoán hai từ sau dấu bằng ở dòng cuối, rồi chạy lại.

```bash
npm run -s sau
npm test
```

Bốn dòng về lý do giữ nguyên. Dòng cuối đổi thành

```text
đã bỏ 1 và 3, thử kỳ 2: xem trước=ok, lưu=limit
```

**Tự tìm.** Vì sao hai test lưu lý do vẫn qua? Thử tìm chỗ cả hai slice đếm kỳ ở bên phải. Nếu chỉ đặt ngưỡng vào một hằng dùng chung, bạn còn có thể làm test thứ ba đỏ bằng cách nào khác?

<details>
<summary>Đối chiếu phép tính trên cùng một lịch</summary>

Hai test đầu chưa tạo chuỗi dài ba. Test thứ ba thử cả lịch đã bỏ kỳ 1 và lịch đã bỏ kỳ 1 với 3. Trên lịch sau, khi chọn kỳ 2, mỗi bên đều đếm 1 + 1 + 1 = 3. Màn xem trước vừa được phép nhận ba, còn thao tác lưu chỉ nhận hai. Test báo `'ok' !== 'limit'` ngay khi so dự đoán của màn xem trước với luật đã cho.

Kể cả đưa cả hai ngưỡng về 2, nếu một bên bỏ vòng lặp đi sang phải thì bên đó chỉ tính 1 + 1 = 2. Dùng chung phép quyết định sẽ loại bỏ cả hai cách trôi lệch. Giữ ca này trong test để phát hiện một đường gọi mới quên dùng phép quyết định ấy.

</details>

**Khôi phục.** Chép lại đúng file đã sửa, kiểm hai bên đều trả `limit` và ba test đều qua. Bản gốc vẫn giữ hai bản sao của luật để làm lại thí nghiệm.

```bash
cp "$LAB/sau/slice/preview/check.ts" "$WORK/copy/sau/slice/preview/check.ts"
npm run -s sau
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

Trước khi chuyển một module, đọc lại các thay đổi gần đây và chọn vài yêu cầu đại diện.

| Câu hỏi cần kiểm | Nghiêng về giữ phần chung | Nghiêng về tách theo yêu cầu |
|---|---|---|
| Những file nào hay đổi cùng nhau? | Cùng bộ chuyển đổi cho nhiều màn | Đầu vào, xử lý và câu ghi của một màn |
| Hai nơi có được phép trả lời khác nhau trên cùng dữ liệu? | Phải cùng tuân một chính sách | Từng nơi có tiêu chí riêng |
| Khi thay cách lưu, phải kiểm lại đâu? | Mọi nơi cùng dùng một định dạng | Chỉ một tính năng sở hữu dữ liệu đó |

Nếu cả ứng dụng chỉ có một biểu mẫu và một truy vấn tra cứu, người mới đã tìm được cả hai ngay trong một module. Giữ hai hàm có tên rõ nghĩa ở đó. Chẻ thêm thư mục và bộ đăng ký cho từng yêu cầu chưa giúp thu hẹp phần phải đọc.

Nếu lịch sử sửa lỗi cho thấy mọi kênh đều phải đổi cùng cách tính phí, giữ một hàm tính phí cùng bộ test dùng chung. Có thể tách cách nhận yêu cầu từng kênh sau này. Cho mỗi kênh viết lại công thức ngay từ đầu sẽ buộc người sửa lần sau phải chứng minh từng bản cho cùng kết quả.

Nếu công việc sắp tới chủ yếu là thay định dạng lưu ngày cho mọi màn, gom phép đổi định dạng ở một adapter trước. Một bài kiểm tra đọc dữ liệu cũ rồi ghi theo định dạng mới có thể chạy ngay ở đó. Rải các phép đổi vào từng slice khiến người làm chuyển đổi phải tìm đủ cả những màn ít được mở.

Ngay khi chọn chia dọc, vẫn còn chi phí đọc nhiều cách viết và tìm những luật giống nhau đã bắt đầu lệch. Cột `reason` cũng tồn tại lâu hơn lần sửa code. Các kỳ đã bỏ trước đây chưa có lý do, các bản ứng dụng cũ còn có thể gửi yêu cầu trống. Cần thống nhất cách hiển thị “chưa ghi nhận” và thời điểm buộc bên gửi nâng cấp. Nếu cứ đổi cột thành bắt buộc ngay, cả kỳ đang chờ giao cũng chưa có lý do để điền.

## 6. Tự kiểm

**1. Vì sao đổi tên thư mục thành tên tính năng có thể giúp tìm code mà số dòng sửa vẫn giữ nguyên?**

<details>
<summary>Đáp án</summary>

Tên mới chỉ cho người đọc nơi bắt đầu. Nếu lời gọi vẫn đi qua từng chữ ký cũ thì một tham số mới vẫn phải đi đủ quãng đường ấy.

</details>

**2. Vì sao không nên cho thao tác lưu tin luôn kết quả của màn xem trước dù đã dùng chung phép xét lịch?**

<details>
<summary>Đáp án</summary>

Hai lần gọi có thể nhìn thấy hai lịch khác nhau. Cần kiểm lại dữ liệu lúc lưu và bảo vệ lần ghi trước thay đổi đồng thời. Khách cũng có thể gửi yêu cầu lưu mà chưa từng mở màn xem trước.

</details>

**3. Vì sao một slice có thể giữ cổng lưu trữ dù slice bên cạnh gọi thẳng SQLite?**

<details>
<summary>Đáp án</summary>

Một bên có thể cần thử nhiều tình huống lỗi qua cổng giả, bên kia chỉ cần chạy một truy vấn với dữ liệu mẫu. Nhu cầu kiểm thử và thay thế phụ thuộc khác nhau dù cả hai đều gom code theo yêu cầu.

</details>

**Ôn lại — Bài 15. Một câu cập nhật có điều kiện phiên bản chạy không ném lỗi. Đã đủ để báo lưu thành công chưa?**

<details>
<summary>Đáp án</summary>

Chưa. Cần kiểm số dòng bị tác động. Nếu kỳ vọng một dòng mà không có dòng nào khớp, bản đọc có thể đã cũ hoặc dữ liệu đã bị xoá. Nếu còn các lệnh trong cùng giao dịch, phải đợi chốt thành công.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi muốn chọn phép thử cho luật thuần và phép thử cần SQLite.
- [[be-01-api-design]] — Đọc khi phải thêm trường bắt buộc trong lúc bên gọi cũ vẫn đang hoạt động.
- [[msg-16-cqrs]] — Đọc khi cách lấy dữ liệu để hiển thị bắt đầu khác với cách xử lý một thay đổi.

→ **Bài 17 — CQRS ngay trong code** — Khi màn danh sách cần thêm số kỳ đã bỏ, vì sao kiểu dữ liệu dùng để tạo gói cũng phải đổi theo?
