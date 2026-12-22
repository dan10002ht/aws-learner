# Bài 41 — Thiết kế lại một app CRUD khác

## 1. Bắt đầu từ ví dụ

### 1.1 Ai được sửa phiếu xe?

Tiệm sửa xe dùng một app **CRUD**, tức là app cho phép tạo, đọc, cập nhật và xoá dữ liệu. Quyền cập nhật cho biết thợ được sửa phiếu. Muốn biết khi nào app phải từ chối một lần sửa, ta cần hỏi thêm luật của tiệm.

Thợ mở phiếu cho từng xe, kể cả xe ghé thẳng không đặt lịch. Tiệm chỉ có một loại lọc dầu. Thợ ghi **tổng số lọc đã lĩnh cho phiếu này**, trừ đi số đã trả.

Trước khi thu tiền, thợ có thể trả lọc còn nguyên về kho. Nếu xin thêm mà kho không đủ, cả phiếu lẫn kho phải giữ nguyên.

### 1.2 Một lần bấm lưu làm mất hai lọc

Đầu ngày kho có 10 lọc, chưa phiếu nào lấy hàng. Thợ chỉ lấy hai lọc cho một xe.

1. Thợ nhập 2 rồi lưu. Phiếu ghi 2, kho còn 8.
2. Thợ chưa thấy màn hình đổi nên bấm lưu lại với số 2. Phiếu vẫn ghi 2, kho còn 6.
3. Thủ kho đếm lại được 8 chiếc trên kệ. Hai chiếc chênh lệch chỉ mất trong sổ.

App hiểu số 2 là “xuất thêm hai chiếc mỗi lần lưu”. Thợ lại muốn nói “tổng trên phiếu là hai chiếc”. Lúc phiếu còn trống, cả hai cách hiểu đều khiến kho xuất hai chiếc nên phải đến lần lưu thứ hai mới thấy lỗi.

### 1.3 Thiết kế lại theo luật nghiệp vụ là gì

**Thiết kế lại theo luật nghiệp vụ là xác định ai được quyết định một việc, họ phải biết gì để quyết định và những dữ liệu nào phải đổi cùng nhau để kết quả đúng với cách tiệm làm việc.**

Hình dung thợ đưa cho thủ kho một phiếu ghi “3 lọc”. Nếu đây là giấy xin lĩnh thêm, thủ kho đưa ba chiếc. Nếu đây là bản sửa của phiếu đã lĩnh hai chiếc, thủ kho phải tìm bản cũ trước khi đưa thêm một chiếc.

Với quy ước ghi tổng của tiệm, app làm theo ba bước.

1. App tìm bản cũ theo mã phiếu rồi đọc số lọc đã lĩnh. Hai xe cùng lấy một loại lọc vẫn có hai mã phiếu riêng.
2. App lấy tổng mới trừ tổng cũ. Số dương là số cần cấp thêm, số âm là số thợ trả lại, số 0 nghĩa là kho không đổi.
3. Nếu đủ hàng, app ghi tổng mới và tồn mới trong **một giao dịch**, nghĩa là hai thay đổi cùng được lưu hoặc cùng bị huỷ. Nếu thiếu hàng, app từ chối trước khi sửa.

### 1.4 Thiết kế lại khác sửa riêng nút lưu thế nào

| Chặn bấm nút lần thứ hai | Đặt luật tại nơi sửa phiếu |
|---|---|
| Màn hình tạm khoá nút khi đang đợi trả lời. | Mỗi yêu cầu đều được so với tổng đã lưu trên phiếu. |
| Mở lại phiếu ở máy khác rồi lưu số 2 vẫn làm kho giảm thêm 2. | Máy khác gửi số 2 khi phiếu đã ghi 2 thì kho xuất thêm 2 − 2 = 0. |

Khoá nút giúp thợ biết máy đang xử lý. Nhưng chỉ nơi đọc được phiếu đã lưu mới phân biệt được lần lưu lại với lần lấy thêm.

### 1.5 Câu hỏi của bài này

Từ lời phàn nàn của tiệm, làm sao viết được tình huống kiểm tra bản thiết kế? Phần nào của app có quyền quyết định từng việc? Cần ghi gì để người sau biết lúc nào nên đổi thiết kế?

## 2. Ý chính

**Với mỗi luật của tiệm, hãy viết một tình huống có kết quả kiểm được, chỉ ra nơi quyết định kết quả đó rồi thử tìm một trường hợp khiến thiết kế sai.**

### 2.1 Hỏi đến khi có thể phân biệt đúng và sai

Mỗi thợ nhận tối đa một xe mỗi giờ tròn, huỷ lịch thì trả lại chỗ. Lễ tân chỉ gọi nhắc lịch còn hiệu lực. Nếu khách hẹn 9 giờ và 10 giờ rồi huỷ 9 giờ, lễ tân vẫn phải nhắc hẹn 10 giờ.

Tiệm tính 50.000 đồng tiền công cộng 30.000 đồng mỗi lọc. Thu xong thì thợ không được sửa phiếu nữa.

Một **kịch bản chất lượng** ghi ai làm gì, trong hoàn cảnh nào, app phải trả lời ra sao và lấy số nào để kết luận đạt. Chẳng hạn, khi thợ còn trống lúc 9 giờ, lễ tân đặt lần lượt hai xe cho thợ ấy. App phải nhận xe đầu, từ chối xe sau và giữ đúng lịch đầu.

Thử một **ca đối chứng**, tức là đổi một điều kiện để kết quả đúng cũng đổi theo. Chuyển xe thứ hai sang một thợ khác đang trống thì phải có hai lịch. Nếu chỉ đòi “không trùng lịch”, một app từ chối mọi lượt đặt cũng đạt.

### 2.2 Lần từ việc đã xảy ra đến người quyết định

**Event storming** là cách cùng người làm việc xếp những việc đã xảy ra theo thời gian, rồi hỏi điều gì dẫn tới từng việc. Trên giấy, ghi riêng **lệnh** (việc ai đó yêu cầu) và **sự kiện** (việc thực sự đã xảy ra). Lệnh “đặt tổng thành ba” có thể dẫn đến hai kết quả.

| Trước khi thợ yêu cầu | Việc đã xảy ra | Đọc lại để xác nhận |
|---|---|---|
| Phiếu giữ 2, kho còn 1 | Kho đã cấp thêm 1, phiếu đã ghi 3 | Phiếu 3, kho 0 |
| Phiếu giữ 2, kho hết | Yêu cầu đã bị từ chối | Phiếu 2, kho 0 |

Ta chia app thành ba phần. Lịch giữ chỗ cho thợ, Nhắc lập danh sách cần gọi, còn Sửa quản lý phiếu, kho và tiền.

**Bounded context** là phạm vi mà một từ và các luật đi kèm có cùng một nghĩa. Với Lịch, “xe” là xe khách dự định mang tới. Với Sửa, đó là xe thực sự nhận tại quầy. Xe ghé thẳng có phiếu sửa dù chưa từng đặt lịch.

### 2.3 Vẽ đúng thứ cần giải thích

**Context map** là bản đồ chỉ ra ai cung cấp dữ liệu và ai dùng. Mũi tên Lịch → Nhắc chỉ chiều cung cấp dữ liệu. Khi cần lập danh sách, Nhắc gọi sang Lịch để hỏi những hẹn nào còn hiệu lực.

Nếu Lịch gặp lỗi, Nhắc phải báo chưa lập được danh sách. Trả danh sách rỗng sẽ khiến lễ tân tưởng đã hết việc.

**C4** là cách vẽ hệ thống ở nhiều mức chi tiết. Mức đầu cho biết ai dùng app. Mức thứ hai vẽ các **container**, tức là chương trình chạy riêng hoặc kho dữ liệu. Từ này trong C4 không có nghĩa là phải dùng Docker.

Một **ADR** là bản ghi một quyết định kiến trúc, lý do chọn và hệ quả phải chịu. Ví dụ, cho mở phiếu độc lập với lịch giúp nhận xe ghé thẳng nhưng thợ có thể gõ nhầm biển xe.

> **Nguồn.** Simon Brown mô tả các mức sơ đồ trong [C4 model](https://c4model.com/). Michael Nygard giải thích vì sao cần ghi cả hệ quả bất lợi trong [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions).

## 3. Con số và một phép tính thử

App cũ tính tiền ở hai nơi. Màn xem phiếu tính 30.000 đồng mỗi lọc, còn quầy thu tính 25.000 đồng. Cả hai cùng cộng 50.000 đồng tiền công.

| Số lọc | Giá báo cũ | Tiền thu cũ | Chênh lệch | Báo và thu theo bảng giá |
|---:|---:|---:|---:|---:|
| 0 | 50.000 | 50.000 | 0 | 50.000 |
| 1 | 80.000 | 75.000 | 5.000 | 80.000 |
| 2 | 110.000 | 100.000 | 10.000 | 110.000 |

Phiếu hai lọc lệch 2 × (30.000 − 25.000) = 10.000 đồng. Phiếu một lọc chỉ lệch một nửa, nên ta loại được giả thuyết quầy giảm cố định 10.000 đồng mỗi phiếu.

Gom hai công thức thành một thì số nơi định nghĩa giá giảm từ 2 xuống 1. Nếu giữ nhầm đơn giá 25.000 đồng, hai màn sẽ khớp tuyệt đối nhưng tiệm vẫn mất 10.000 đồng trên phiếu hai lọc. Vì vậy cần đối chiếu cả hai với bảng giá của chủ tiệm.

> **Chưa đo.** Bảng tính trên ba phiếu giả định. Chưa có số phiếu thực tế mỗi ngày để suy ra tổng thất thu.

## 4. Mô hình hoá từng bước

**Đề bài.** Chủ tiệm báo năm lỗi. Hai xe đặt được cùng một thợ lúc 9 giờ, lịch đã huỷ vẫn có tên trong danh sách nhắc, lưu lại làm mất lọc, quầy thu thiếu tiền và thợ sửa được phiếu đã thu. Hãy làm bốn việc trên giấy.

1. Viết bốn kịch bản phủ cả năm lỗi. Với mỗi kịch bản, ghi rõ phải đọc lại gì sau khi app trả lời.
2. Từ kho 10 lọc, ghi tổng 2, 2, 3, 1 trên một phiếu mới rồi thử một lần thiếu hàng. Thủ kho xác nhận lọc trả còn dùng được.
3. Vẽ bản đồ giữa Lịch, Nhắc và Sửa, rồi vẽ hai mức C4. Giả sử khách gọi điện, nhân viên dùng một ứng dụng Node.js và mọi dữ liệu nằm trong bộ nhớ của ứng dụng.
4. Viết hai ADR về xe ghé thẳng và hai thợ cùng xin chiếc lọc cuối. Ghi phương án bị loại, lý do loại, cái giá và lúc xét lại.

<details>
<summary>Gợi ý nếu chưa biết bắt đầu từ đâu</summary>

Hãy che cột tồn và tự đóng vai thủ kho. Ở từng lượt, thợ thực sự cầm thêm hay trả lại bao nhiêu chiếc? Khi vẽ bản đồ, thử đổi cách ghi lịch huỷ từ một dấu tích sang ngày huỷ và khoanh những nơi cần sửa.

</details>

### Đáp án mẫu

**Bước 1.** Có thể kiểm hai lỗi cuối bằng cùng một phiếu. Mỗi hàng dưới đây bắt đầu với dữ liệu riêng.

| Kịch bản | Thao tác | Kết quả cần thấy |
|---|---|---|
| Đặt chỗ | Đặt hai xe nối tiếp cho cùng thợ lúc 9 giờ | Chỉ nhận xe đầu. Đổi xe sau sang thợ khác đang trống thì nhận cả hai (ca đối chứng) |
| Gọi nhắc | Một khách hẹn 9 và 10 giờ, huỷ 9 giờ | Danh sách còn đúng mã lịch 10 giờ |
| Cấp lọc | Ghi bốn tổng rồi thử lấy quá tồn | Sau mỗi lượt, tồn cộng số trên phiếu bằng 10. Lượt thiếu hàng không đổi bên nào |
| Chốt phiếu | Từ kho 10, cấp 2, báo giá, thu rồi thử giảm xuống 1 | Báo, thu và biên nhận cùng 110.000 đồng. App từ chối sửa, phiếu vẫn 2 và kho vẫn 8 |

**Bước 2.** Thủ kho xác nhận lọc trả còn dùng được. Vì thế ở lượt 4, hai lọc từ phiếu quay về kệ.

| Lượt | Tổng yêu cầu | Thực cấp hoặc nhận lại | Tồn theo app cũ | Tồn đúng |
|---:|---:|---|---:|---:|
| 1 | 2 | Cấp 2 | 8 | 8 |
| 2 | 2 | Không đổi | 6 | 8 |
| 3 | 3 | Cấp 1 | 3 | 7 |
| 4 | 1 | Nhận lại 2 | 2 | 9 |

**Đổi một chi tiết.** Ngay sau lượt 4, một thợ khác mở phiếu mới và xin 10 lọc. Kho chỉ còn 9 nên phải từ chối, phiếu mới vẫn 0. Nếu app đã ghi 10 lên phiếu rồi mới phát hiện thiếu hàng mà không huỷ lần ghi, hai phiếu cộng với kho sẽ thành 1 + 10 + 9 = 20 lọc.

**Bước 3.** Bản đồ dưới đây dùng mũi tên theo chiều cung cấp dữ liệu.

| Quan hệ | Dữ liệu và trách nhiệm |
|---|---|
| Lịch → Nhắc | Lịch chọn hẹn còn hiệu lực, Nhắc lấy mã lịch, khách và giờ hẹn |
| Sửa đứng riêng | Thợ nhập biển xe thực nhận, không cần mã lịch |

Nếu đổi dấu huỷ thành ngày huỷ, chỉ Lịch sửa cách chọn hẹn. Hình C4 đầu tiên cho thấy ba người trực tiếp dùng app.

<svg viewBox="0 0 480 194" role="img" aria-labelledby="arch41-context-t arch41-context-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch41-context-t">C4 mức hệ thống</title>
<desc id="arch41-context-d">Lễ tân đặt và nhắc lịch, thợ sửa phiếu, thu ngân ghi tiền trong cùng một ứng dụng.</desc>
<defs><marker id="arch41-context-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="8" y="8" width="128" height="40" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="72" y="33" fill="currentColor">Lễ tân</text>
<rect x="176" y="8" width="128" height="40" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="33" fill="currentColor">Thợ</text>
<rect x="344" y="8" width="128" height="40" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="408" y="33" fill="currentColor">Thu ngân</text>
<rect x="80" y="122" width="320" height="62" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="148" fill="currentColor">Ứng dụng tiệm sửa xe</text><text x="240" y="168" fill="currentColor">Giữ lịch và quản lý phiếu</text>
<path d="M72 48V89L145 121" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-context-a)"/>
<path d="M240 48V120" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-context-a)"/>
<path d="M408 48V89L335 121" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-context-a)"/>
<text x="116" y="72" fill="currentColor">Đặt, nhắc</text>
<text x="280" y="72" fill="currentColor">Sửa phiếu</text>
<text x="368" y="72" fill="currentColor">Thu tiền</text>
</g>
</svg>

Ở hình thứ hai, nhân viên gửi yêu cầu qua HTTP, dữ liệu ở dạng JSON. Ứng dụng dùng SQL để đọc và ghi vào cơ sở dữ liệu SQLite trong bộ nhớ.

<svg viewBox="0 0 480 267" role="img" aria-labelledby="arch41-container-t arch41-container-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch41-container-t">C4 mức container</title>
<desc id="arch41-container-d">Ba vai trò gọi ứng dụng Node qua HTTP. SQLite nằm trong bộ nhớ tiến trình.</desc>
<defs><marker id="arch41-container-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="80" y="6" width="320" height="38" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="30" fill="currentColor">Lễ tân, thợ, thu ngân</text>
<rect x="12" y="84" width="456" height="175" rx="9" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<rect x="72" y="115" width="336" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="143" fill="currentColor">Ứng dụng Node.js · xử lý yêu cầu</text>
<rect x="72" y="204" width="336" height="41" rx="9" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="229.5" fill="currentColor">SQLite · lịch, phiếu, tồn trong bộ nhớ</text>
<path d="M240 44V113" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-container-a)"/>
<path d="M240 161V202" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-container-a)"/>
<text x="304" y="69" fill="currentColor">HTTP / JSON</text>
<text x="101" y="105" fill="currentColor">Phạm vi ứng dụng</text>
<text x="308" y="188" fill="currentColor">Đọc, ghi SQL</text>
</g>
</svg>

Khi ứng dụng dừng, cả lịch và phiếu đều mất. Nếu tiệm cần giữ biên nhận qua đêm, bản vẽ này chưa đáp ứng được.

**Bước 4.** Hai quyết định dưới đây có thể thay đổi độc lập.

| Quyết định | Phương án loại và lý do | Cái giá và lúc xét lại |
|---|---|---|
| Cho mở phiếu độc lập | Bắt buộc có mã lịch sẽ buộc thợ tạo lịch giả cho xe ghé thẳng | Có thể gõ nhầm biển. Xét liên kết tuỳ chọn khi cần đếm khách vắng |
| Ghi phiếu và kho trong một giao dịch, lần lượt cho từng thợ | Ghi phiếu trước rồi trừ kho sau có thể hứa chiếc cuối cho hai thợ | Các lượt ghi phải chờ nhau. Xét lại khi nhiều tiệm dùng chung kho bên ngoài |

Tự chấm theo thang 8 điểm. Mỗi bước được 0 nếu bỏ trống, 1 nếu chỉ có trường hợp chạy suôn và 2 nếu có đủ bằng chứng. Bốn bằng chứng lần lượt là ca đối chứng, nhánh từ chối, chiều cung cấp dữ liệu kèm hai mức C4 và hai quyết định có mốc xét lại.

## 5. Khi nào không dùng

Nếu chỉ đổi chữ trên nút và dữ liệu app ghi xuống vẫn như cũ, so hai màn trước và sau là đủ. Ý nghĩa thao tác vẫn giữ nguyên.

Nếu mọi người đã thống nhất thế nào là lịch hiệu lực mà một truy vấn quên lọc lịch huỷ, hãy viết phép thử rồi sửa truy vấn. Tách thêm phạm vi sẽ tạo hai nơi phải sửa khi luật đổi.

Nếu chưa ai xác nhận lọc trả có bán lại được, lấy ba phiếu trả thực tế đã ẩn thông tin khách và hỏi thủ kho trước. Một ADR chốt tự động cộng kho lúc này có thể biến hàng hỏng thành hàng bán được.

## 6. Tự kiểm

**1. Vì sao một công thức duy nhất vẫn có thể làm tiệm thất thu?**

<details>
<summary>Đáp án</summary>

Hai màn cùng nhân với 25.000 vẫn khớp nhau. Phải so với bảng giá đã xác nhận, dùng phiếu có ít nhất một lọc.

</details>

**2. Vì sao không lấy mã khách làm khoá của danh sách nhắc?**

<details>
<summary>Đáp án</summary>

Một khách có thể giữ hai giờ. Huỷ một giờ không xoá nghĩa vụ nhắc giờ kia. Mã lịch phân biệt hai lượt.

</details>

**3. Vì sao bản đồ có ba phạm vi mà sơ đồ chạy chỉ có một ứng dụng?**

<details>
<summary>Đáp án</summary>

Quyền giải thích dữ liệu có thể chia giữa các phần cùng chạy trong một ứng dụng. Muốn tách nơi chạy cần thêm lý do như nhu cầu phát hành độc lập.

</details>

**Ôn lại — Bài 20. “Đặt tổng thành ba” và “Đã cấp thêm một” nằm ở đâu trên bảng sự kiện?**

<details>
<summary>Đáp án</summary>

Câu đầu là lệnh của thợ. Câu sau chỉ đặt ở nhánh đủ hàng khi phiếu cũ giữ hai. Nhánh từ chối có cùng lệnh nhưng kết quả khác.

</details>

## 7. Đi sâu

- [[sd-27-hotel-reservation]] — Đọc khi một lượt đặt kéo dài qua nhiều khung giờ và việc so giờ bắt đầu không còn đủ.
- [[sd-08-tradeoff-strategy]] — Đọc khi tiệm cân nhắc mua hệ thống nhắc lịch và bạn cần so chi phí tự làm.
- [[be-05-testing]] — Đọc khi chọn ca nào phải đi qua HTTP để kiểm cả hai màn.

→ **Bài 42 — Chuyển app theo từng bước** — Làm sao sửa năm lỗi mà biết chính xác bước nào đã làm thay đổi kết quả?
