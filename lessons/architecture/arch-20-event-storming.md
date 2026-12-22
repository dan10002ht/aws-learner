# Bài 20 — Event storming

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm cà phê và hai cách một gói bị huỷ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Một **tác vụ thu tiền** chạy tự động, bình thường mỗi ngày một lần: nó lấy danh sách các kỳ đã đến hạn và còn "chờ giao", rồi thu tiền từng kỳ qua **cổng thanh toán**, tức dịch vụ bên ngoài trừ tiền thẻ của khách (gọi tắt là cổng). Kho chỉ đóng túi cho kỳ đã thu được tiền.

Một gói có thể bị huỷ theo hai đường, với các luật sau:

- **Khách huỷ:** khách gọi lên xin ngừng. Gói chuyển sang đã huỷ, và mọi kỳ còn chờ giao cũng chuyển sang đã huỷ.
- **Huỷ do thu lỗi** (thu lỗi nghĩa là ngân hàng từ chối thẻ): mỗi lần thu lỗi, gói chuyển sang đang nợ và tiệm gửi thư báo thu lỗi. Khi một gói thu lỗi tổng cộng 3 lần, gói bị huỷ và tiệm gửi thư báo huỷ thay cho thư báo thu lỗi.

Luật thứ hai không nói gì về các kỳ còn chờ giao. Chỗ thiếu này là đầu mối của bài.

### 1.2 Hai tờ giấy cùng ghi "Đã huỷ gói"

Tiệm họp để tìm vì sao kho vẫn đóng túi cho vài gói đã huỷ. Mỗi người dán lên tường một tờ giấy nhớ ghi việc mình thấy.

1. Nhân viên chăm sóc khách dán "Đã huỷ gói" ngay sau lúc khách gọi lên xin ngừng.
2. Người thu tiền dán một tờ "Đã huỷ gói" khác, ngay sau lần thu lỗi thứ ba.
3. Người kho mở hai gói đó ra xem. Gói thứ nhất có các kỳ còn lại đã huỷ. Gói thứ hai đã huỷ, nhưng các kỳ còn lại vẫn "chờ giao", và kỳ 4 của nó còn được thu tiền thành công ngay sau lúc huỷ. Kỳ đã thu tiền thì kho đóng túi, nên một gói đã huỷ vẫn có túi lên xe.

Hai tờ ghi cùng một chữ, nhưng hậu quả cho kho khác nhau. Gộp chúng vì "trùng nhau" là mất đúng câu hỏi cần hỏi.

### 1.3 Event storming là gì

**Event storming là một buổi làm việc trong đó những người hiểu các phần khác nhau của nghiệp vụ cùng dán lên tường những việc đã xảy ra, xếp theo thời gian, để tìm chỗ họ hiểu khác nhau.** Cách làm này do Alberto Brandolini đưa ra năm 2013.

Hình dung như dựng lại một vụ việc: mỗi nhân chứng kể phần mình thấy, cả nhóm ghép thành một dòng thời gian, và chỗ hai lời kể không khớp là chỗ đáng hỏi nhất.

Một buổi thường đi qua năm bước:

1. Mỗi người dán tự do các **sự kiện**: việc đã xảy ra mà nghiệp vụ quan tâm, viết ở thì quá khứ, như "Thu kỳ 3 đã lỗi".
2. Chọn một gói cụ thể, nhờ một người kể từ trái sang phải. Dời giấy cho đúng thứ tự thời gian.
3. Đi ngược từ mỗi sự kiện, hỏi ai hay cái gì đã gây ra nó, rồi dán thêm các loại giấy giải thích ở bảng dưới.
4. Chỗ nào còn bất đồng hoặc thiếu dữ kiện thì dán một **điểm nóng**, viết thành câu hỏi kiểm được.
5. Nhìn cả bức tường, khoanh lại từng cụm giấy cùng trả lời một câu hỏi và do cùng một nhóm người giải thích, ví dụ cụm "thu tiền" và cụm "đóng túi". Đường khoanh giữa hai cụm là **ranh giới ứng viên**: một đường chia tạm, để thử xem hai cụm có giao được cho hai bên chịu trách nhiệm riêng không.

| Loại giấy | Màu | Là gì | Ví dụ |
|---|---|---|---|
| Sự kiện | Cam | Việc đã xảy ra, thì quá khứ | Đã huỷ gói |
| Lệnh | Xanh dương | Yêu cầu làm một việc, có thể bị từ chối | Huỷ gói |
| Người thực hiện | Vàng | Vai trò đưa ra lệnh | Khách, nhân viên chăm sóc khách |
| Chính sách | Tím | Luật "khi có sự kiện X thì làm Y" | Khi thu lỗi đủ 3 lần thì huỷ gói |
| Hệ thống ngoài | Hồng | Bên ngoài mà tiệm phải nhờ hoặc chờ | Cổng thanh toán |
| Điểm nóng | Đỏ | Câu hỏi còn mở, kèm người trả lời được | Kỳ còn chờ giao có bị huỷ theo không? |

Màu chỉ là quy ước, nên luôn viết thêm tên loại lên giấy.

### 1.4 Sự kiện khác lệnh thế nào

Hai loại này hay bị viết lẫn vì cùng nói về một việc.

| Lệnh | Sự kiện |
|---|---|
| Một yêu cầu, chưa chắc thành: "Huỷ gói" | Một việc đã xong: "Đã huỷ gói" |
| Có thể bị từ chối, ví dụ khách đọc nhầm mã gói | Không bị từ chối, vì nó đã xảy ra |
| Gắn với người hoặc chính sách gửi ra | Là thứ người khác dựa vào để làm bước tiếp theo |

### 1.5 Câu hỏi của bài này

Làm sao biến một bức tường đầy giấy thành câu trả lời cho kho: gói huỷ do thu lỗi thì kỳ tới có đóng túi không, và ai quyết? Đường khoanh trên tường nói được gì, và chưa nói được gì, về việc chia phần mềm?

## 2. Ý chính

**Xếp các việc đã xảy ra theo thời gian rồi đi ngược hỏi ai quyết định từng việc: chỗ hai lời kể vênh nhau là chỗ phải hỏi, còn chỗ quyền quyết định đổi tay là ứng viên cho một ranh giới.**

### 2.1 Viết sự kiện cho đúng và giữ cả hai tờ huỷ

Một sự kiện tốt có chủ thể và kết quả cụ thể. "Thu kỳ 3 đã lỗi" giúp người trực biết cần gọi khách đổi thẻ. "Đã cập nhật bảng gói" cũng là việc đã xảy ra, nhưng không ai biết nên chúc mừng khách hay hỏi về thẻ.

Với hai tờ "Đã huỷ gói" ở 1.2, đừng gộp. Đi ngược từ mỗi tờ, dán thêm thứ đã gây ra nó, rồi dán điều xảy ra với các kỳ còn lại. Hình dưới là kết quả, được xoay dọc cho vừa trang: thời gian chạy từ trên xuống, thay cho từ trái sang phải như trên tường.

<svg viewBox="0 0 480 322" role="img" aria-labelledby="arch20-a-t arch20-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch20-a-t">Hai đường dẫn tới Đã huỷ gói</title><desc id="arch20-a-d">Cột trái: khách gửi lệnh huỷ gói, gói huỷ, kỳ còn lại huỷ theo. Cột phải: thu lỗi lần 3, chính sách huỷ, gói huỷ, điểm nóng về kỳ còn lại.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="120" y="20">Khách huỷ</text><text x="360" y="20">Huỷ do thu lỗi</text>
<path d="M240 6V316" stroke="currentColor" stroke-dasharray="4 5" fill="none"/>
<path d="M120 79V104M120 153V178M120 227V252M360 79V104M360 153V178M360 227V252" stroke="currentColor" fill="none"/>
<path d="M114 98l6 6 6 -6M114 172l6 6 6 -6M114 246l6 6 6 -6M354 98l6 6 6 -6M354 172l6 6 6 -6M354 246l6 6 6 -6" stroke="currentColor" fill="none"/>
<rect x="10" y="33" width="220" height="46" rx="5" fill="#fde047" fill-opacity="0.5" stroke="currentColor"/><text x="120" y="61">Người · Khách</text>
<rect x="10" y="107" width="220" height="46" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="120" y="135">Lệnh · Huỷ gói</text>
<rect x="10" y="181" width="220" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="120" y="209">Sự kiện · Đã huỷ gói</text>
<rect x="10" y="255" width="220" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="120" y="283">Sự kiện · Đã huỷ kỳ còn lại</text>
<rect x="250" y="33" width="220" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="360" y="61">Sự kiện · Thu lỗi lần 3</text>
<rect x="250" y="107" width="220" height="46" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="360" y="135">Chính sách · Đủ 3 lần thì huỷ</text>
<rect x="250" y="181" width="220" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="360" y="209">Sự kiện · Đã huỷ gói</text>
<rect x="250" y="255" width="220" height="46" rx="5" fill="#ef4444" fill-opacity="0.18" stroke="currentColor"/><text x="360" y="283">Điểm nóng · Kỳ còn lại?</text>
</g>
</svg>

Cột phải kết thúc bằng một điểm nóng, vì luật "đủ 3 lần thì huỷ" không nói gì về kỳ còn chờ giao. Viết nó thành câu hỏi kiểm được, kèm người trả lời được (chủ tiệm) và một gói cụ thể để mở ra xem.

> **Nguồn.** [Trang chính thức](https://www.eventstorming.com/) và [trang sách](https://www.eventstorming.com/book/) (mốc 2013). Trong [bài viết gốc](https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html), Brandolini lưu ý cách tổ chức đã đổi so với lần mô tả đầu.

### 2.2 Từ bức tường tới ranh giới ứng viên

Khi dòng thời gian đã đủ, tìm chỗ một chữ đổi nghĩa. Người thu tiền nói "xong" khi cổng xác nhận đã thu. Người kho nói "xong" khi túi đã bàn giao cho bên vận chuyển. Giữa hai chữ "xong" có một **chỗ nối**: kết quả của bên thu tiền trở thành đầu vào của kho.

Ở chỗ nối, kiểm ba dấu hiệu bằng một tình huống ngoại lệ. Mỗi ngày đến một giờ cố định, kho **chốt danh sách**, tức in danh sách các túi phải đóng trong ngày; kỳ nào thu xong sau giờ đó thì thường để hôm sau. Tình huống: cổng báo đã thu kỳ 2 của một gói lúc 15:05, năm phút sau giờ chốt.

| Hỏi tại chỗ định chia | Nghiêng về tách | Nghiêng về giữ chung |
|---|---|---|
| Chữ "xong" của kỳ 2 cần mấy bằng chứng? | Hai: thu tiền cần mã giao dịch của cổng, kho cần túi đã bàn giao cho bên vận chuyển | Một: cả hai chỉ cần biết cổng đã thu |
| Ai quyết kỳ 2 đóng hôm nay hay hôm sau? | Người kho quyết một mình, bên thu tiền chỉ báo đã thu | Phải hỏi cả người thu tiền lẫn người kho |
| Kỳ 2 chờ tới hôm sau được không? | Được, miễn có người theo dõi các kỳ đang chờ | Không, vì tiệm đã hứa giao trong ngày lúc thu tiền |

> **Suy luận.** Bảng chỉ chọn chỗ cần hỏi sâu hơn. Một đường khoanh trên tường chưa đủ để tách thành hai chương trình; Bài 21 bàn ranh giới trong phần mềm.

### 2.3 Không gom được mọi người thì bắt đầu từ đâu

Một người vẫn dựng được bản nháp cho một gói: code cho biết chương trình **có thể** đi đường nào, nhật ký chạy (log) cho biết lần đó nó **đã** đi đường nào, thư khách gửi cho biết khách thấy gì. Nhưng code có thể chứa chính lỗi cần tìm, nên giữ riêng "phần mềm đã làm gì" với "tiệm muốn làm gì" cho tới khi người có quyền quyết định xác nhận.

## 3. Con số và một phép tính thử

Mục này trả lời câu hỏi ở 1.2: vì sao gói đã huỷ vẫn có túi lên xe. Lấy một gói giao hằng tuần bắt đầu ngày 01/01/2026, nên kỳ 1 đến kỳ 4 đến hạn vào các ngày 1, 8, 15, 22. Giả sử tác vụ thu tiền bị tắt từ đầu tháng và chỉ được bật lại một lần. Xét hai tình huống, mỗi tình huống là một gói riêng như trên: tình huống A bật lại ngày 15, tình huống B bật lại ngày 22.

Tác vụ này đọc danh sách kỳ đến hạn **một lần** lúc bắt đầu, kèm trạng thái gói lúc đó, rồi thu lần lượt từng kỳ trong danh sách. Ngày 15 danh sách có 3 kỳ, ngày 22 có 4 kỳ (ngày 1 + 3 × 7 = 22). Thẻ lỗi ở kỳ 1 đến kỳ 3. Dòng cuối của bảng xét thêm trường hợp khách nạp tiền vào thẻ ngay trước lần thu kỳ 4.

| Quan sát trong một lần chạy | Tình huống A, ngày 15 | Tình huống B, ngày 22 |
|---|---:|---:|
| Kỳ trong danh sách | 3 | 4 |
| Lần thu (kỳ 1 đến 3 lỗi) | 3 | 4 |
| Lần thu sau khi gói đã huỷ | 0 | 1 |
| Thư báo huỷ gửi đi | 1 | 2 |
| Kỳ còn chờ giao sau lần chạy | 3 | 2 |
| Túi đóng sai, nếu lần thu kỳ 4 thành công | 0 | 1 |

Ở tình huống B, kỳ 4 vẫn được thu vì danh sách đọc từ đầu còn ghi gói đang hoạt động. Nếu thẻ vẫn lỗi, lần lỗi thứ tư lại thoả "đủ 3 lần", nên gói bị huỷ lần nữa và khách nhận thư huỷ thứ hai. Nếu khách vừa nạp tiền, lần thu thành công, kỳ 4 thành "đã thu" và kho đóng 1 túi cho một gói đã huỷ: đó là chuyện ở 1.2.

> **Chưa đo.** Đây là phép đếm trên một gói giả định. Chưa đo số gói thật có từ 4 kỳ quá hạn trở lên trong một lần chạy.

## 4. Mô hình hoá từng bước

Dán tình huống B (thẻ lỗi cả bốn lần) lên tường, mỗi bước một tờ, theo đúng thứ tự xảy ra:

| Bước | Tờ dán | Loại | Gói sau bước này | Thư gửi |
|---:|---|---|---|---|
| 1 | Thu kỳ 1 đã lỗi | Sự kiện | đang nợ | báo thu lỗi |
| 2 | Thu kỳ 2 đã lỗi | Sự kiện | đang nợ | báo thu lỗi |
| 3 | Thu kỳ 3 đã lỗi | Sự kiện | đang nợ | |
| 4 | Đủ 3 lần thì huỷ | Chính sách | | |
| 5 | Đã huỷ gói | Sự kiện | đã huỷ | báo huỷ |
| 6 | Kỳ 4 đã nằm sẵn trong danh sách, ai dừng nó? | Điểm nóng | | |
| 7 | Thu kỳ 4 đã lỗi | Sự kiện | đã huỷ | báo huỷ lần hai |

Điểm nóng ở bước 6 chỉ hiện ra khi các tờ xếp đúng thứ tự. Nhìn mỗi kết quả cuối, gói đã huỷ, thì không thấy một lần thu xảy ra **sau** khi huỷ.

**Đổi một chi tiết.** Giờ thẻ thu được. Tác vụ thu tiền gửi yêu cầu thu kỳ 1, cổng báo đã thu, nhưng bước ghi "kỳ 1 đã trả tiền" vào lịch, tức bảng trạng thái các kỳ của gói, bị lỗi. Lần chạy sau, lịch vẫn thấy kỳ 1 đến hạn, nên tác vụ thu tiền thu lại. Khách bị thu hai lần cho một kỳ. Bấm từng bước để xem.

<step-flow>
<svg viewBox="0 0 360 301" role="img" aria-labelledby="arch20-b-t arch20-b-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch20-b-t">Một kỳ bị thu hai lần</title><desc id="arch20-b-d">Thời gian đi xuống dưới. Tác vụ thu tiền tới cổng hai lần, chỉ một lần ghi vào lịch thành công.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="0" y="6" width="114" height="35" rx="5" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="57" y="29" font-size="13">Tác vụ thu tiền</text><rect x="128" y="6" width="104" height="35" rx="5" fill="#ec4899" fill-opacity="0.15" stroke="currentColor"/><text x="180" y="29">Cổng</text><rect x="251" y="6" width="104" height="35" rx="5" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="303" y="29">Lịch</text><path d="M57 41V291M180 41V69M180 105V193M180 229V291M303 41V131M303 167V255" stroke="currentColor" fill="none"/>
<defs><marker id="arch20-b-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g data-step="1">
<path d="M57 87H141" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="78">Thu kỳ 1</text><rect x="143" y="69" width="74" height="36" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="180" y="92">Đã thu</text>
</g>
<g data-step="2">
<path d="M57 149H264" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="140">Ghi kỳ 1</text><rect x="266" y="131" width="74" height="36" rx="5" fill="#ef4444" fill-opacity="0.15" stroke="currentColor"/><text x="303" y="154">Lỗi ghi</text>
</g>
<g data-step="3">
<path d="M57 211H141" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="202">Thu kỳ 1</text><rect x="143" y="193" width="74" height="36" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="180" y="216">Đã thu</text>
</g>
<g data-step="4">
<path d="M57 273H264" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="264">Ghi kỳ 1</text><rect x="266" y="255" width="74" height="36" rx="5" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="303" y="278">Đã ghi</text>
</g>
</g>
</svg>
<step-note data-step="1">Cổng thu tiền thành công. Tiền đã rời tài khoản khách.</step-note>
<step-note data-step="2">Ghi vào lịch bị lỗi, nên lịch vẫn coi kỳ 1 là đến hạn.</step-note>
<step-note data-step="3">Lần chạy sau, tác vụ thu tiền chọn lại kỳ 1 vì lịch không có dấu vết đã trả tiền.</step-note>
<step-note data-step="4">Lịch ghi một lần trả tiền, nhưng cổng đã thu hai lần. Phải đối chiếu với cổng mới thấy.</step-note>
</step-flow>

Vì vậy "Cổng đã thu" và "Kỳ đã ghi trả tiền" phải là hai tờ sự kiện riêng; gộp thành "Đã thu tiền" thì không ai thấy chỗ lỗi ghi xảy ra.

<details>
<summary>Ai phải kiểm gì để lần thu lại không lấy tiền khách thêm lần nữa?</summary>

Tác vụ thu tiền gửi kèm mỗi lần thu một mã cố định cho kỳ đó, ví dụ mã gói cộng số kỳ. Cổng nhớ các mã đã thu; nhận lại cùng mã thì trả kết quả lần trước thay vì thu tiếp. Mã đó gọi là **idempotency key**. Nó không phải chính sách (không có sự kiện nào kích hoạt nó) mà là quy ước giữa tác vụ thu tiền và cổng, nên người cần xác nhận là bên vận hành cổng.

</details>

## 5. Khi nào không dùng

**Sửa một việc không đổi thứ tự hay quyền quyết định.** Sửa lỗi chính tả trong thư báo huỷ thì tìm chỗ tạo thư là đủ.

**Mọi người đã thống nhất thứ tự, chỉ nghi một nhánh code chạy sai.** Viết một test với đúng đầu vào đó, ví dụ gói có 4 kỳ quá hạn. Một lần chạy test phân xử nhanh hơn mười tờ giấy.

**Câu hỏi là về tốc độ.** Tác vụ thu tiền chạy chậm thì đo thời gian từng truy vấn; giấy trên tường không đo được mili giây.

## 6. Tự kiểm

**1. Vì sao không gộp hai tờ "Đã huỷ gói" ở 1.2 dù chúng ghi cùng một chữ?**

<details>
<summary>Đáp án</summary>

Hai tờ đến từ hai nguyên nhân khác nhau và để lại các kỳ còn chờ giao ở hai trạng thái khác nhau. Gộp sớm làm mất điểm nóng mà kho cần trả lời: có đóng túi kỳ tới không.

</details>

**2. Ở tình huống B, thẻ lỗi cả bốn lần và gói chỉ bị huỷ một lần về mặt nghiệp vụ. Vì sao khách lại nhận hai thư báo huỷ?**

<details>
<summary>Đáp án</summary>

Tác vụ thu tiền đọc danh sách 4 kỳ cùng trạng thái gói một lần lúc bắt đầu. Sau khi huỷ ở kỳ 3, danh sách vẫn ghi gói đang hoạt động nên kỳ 4 bị thu. Lần lỗi thứ tư lại thoả "đủ 3 lần", và chính sách huỷ chạy lần nữa.

</details>

**3. Người thu tiền và người kho chốt việc ở hai giờ khác nhau. Vì sao điều đó chưa đủ để tách thành hai phần riêng?**

<details>
<summary>Đáp án</summary>

Khác giờ chốt mới là một dấu hiệu. Phải hỏi thêm: kỳ đã thu có chờ tới hôm sau được không, và ai chịu trách nhiệm khi túi đi trễ. Nếu một người phải xét cả hai vế mới quyết được thì nên giữ chung.

</details>

**Ôn lại — Bài 19. Phản ví dụ là gì, và dùng phản ví dụ nào để kiểm nghĩa của "đã thu tiền"?**

<details>
<summary>Đáp án</summary>

Phản ví dụ là tình huống giống hệt, chỉ đổi một chi tiết, mà có thể phải cho kết luận khác. Với "đã thu tiền", lấy tình huống cổng đã thu nhưng lịch chưa ghi được, như ở mục 4. Hỏi người thu tiền và người kho xem họ dựa vào bằng chứng nào để coi là đã thu.

</details>

## 7. Đi sâu

- [[ds-21-idempotency]] — cách thử lại một yêu cầu mà không thu tiền thêm lần nữa.
- [[sd-28-payment-system]] — đối chiếu sổ của tiệm với sổ của cổng thanh toán.
- [[msg-14-event-driven]] — khi một bên muốn nhận tin ngay lúc bên kia có sự kiện mới.

→ **Bài 21 — Bounded context** — từ đường khoanh trên tường sang ranh giới trong phần mềm, nơi chữ "gói" giữ được một nghĩa khi đi từ thu tiền sang giao hàng.
