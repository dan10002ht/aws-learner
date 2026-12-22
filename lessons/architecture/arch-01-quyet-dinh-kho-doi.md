# Bài 1 — Kiến trúc là những quyết định khó đổi

## 1. Bắt đầu từ ví dụ

### 1.1 Gói đã huỷ thì lịch còn gì?

Tiệm cà phê bán **gói đăng ký**. An mua một gói giao mỗi tuần một túi. Tiệm ghi sẵn sáu lần dự kiến thu tiền vào lịch riêng của An, mỗi lần gọi là một **kỳ**. Nếu kỳ đầu là ngày 06/01 thì kỳ thứ hai là ngày 13/01.

Mỗi kỳ ban đầu đều **chờ thu**. Đến hạn, nếu thẻ bị từ chối, tiệm ghi **thu lỗi** để thử lại sau. Thu được tiền thì tiệm đánh dấu kỳ đã trả tiền và mới lập đơn giao hàng. Khách cũng có thể bỏ qua một kỳ, tức là kỳ đó tiệm sẽ không thu tiền và không giao cà phê.

Có hai cách để gói kết thúc sớm. **Khách huỷ** bằng cách bấm nút trên trang quản lý gói. Nếu số lần thu lỗi của gói lên tới ba, chương trình thu tiền **tự động huỷ** gói. Tiệm muốn áp dụng cùng một luật cho cả hai cách từ hôm nay.

> Khi huỷ gói, đổi mọi kỳ đang chờ thu hoặc thu lỗi thành đã huỷ. Giữ nguyên kỳ đã trả tiền, kỳ đã bỏ qua và các đơn giao đã tạo.

### 1.2 Hai gói đều đã huỷ nhưng lịch lại khác nhau

An và Bình đều bắt đầu ngày 06/01. Hôm ấy thẻ của cả hai đều bị từ chối. Cùng xem app hiện tại xử lý thế nào khi chỉ có kỳ đầu đến hạn.

1. Sau lần thu lỗi đầu tiên, An bấm huỷ. App ghi gói đã huỷ và đổi năm kỳ đang chờ thành đã huỷ. Kỳ 1 vẫn ghi thu lỗi.
2. Bình để tiệm thử lại hai lần nữa. Đến lần lỗi thứ ba, chương trình thu tiền ghi gói đã huỷ rồi gửi thư cho Bình. Cả sáu kỳ vẫn nguyên như trước khi huỷ.
3. Nhân viên mở danh sách gói. App lấy ngày của kỳ chờ đầu tiên làm ngày giao tới, nên bên cạnh gói đã huỷ của Bình vẫn hiện 13/01.

Cả hai khách đều nhận được thư báo huỷ, nhưng lịch của An vẫn còn một kỳ thu lỗi, còn lịch của Bình có thêm năm kỳ chờ thu. Theo luật mới, cả sáu kỳ của mỗi gói đều phải ghi “đã huỷ”.

### 1.3 Kiến trúc phần mềm là gì

**Kiến trúc phần mềm là cách ta chia công việc cho các phần của chương trình và quy định chúng phối hợp với nhau ra sao.** Trong bài này, ta nhận ra những quyết định quan trọng bằng cách hỏi xem đổi chúng về sau sẽ tốn công ở đâu.

Hình dung tiệm có hai ca làm. Ca sáng nhận điện thoại của khách, ca tối thu tiền. Nếu mỗi ca tự ghi cách xử lý lịch vào sổ tay riêng, chủ tiệm phải tìm và sửa cả hai cuốn mỗi lần đổi luật. Tiệm có thể giao cho một người **đóng lịch**, nghĩa là chuyển các kỳ chờ thu và thu lỗi sang “đã huỷ”. Khi ấy cả hai ca chỉ cần mang phiếu đến cho người đó.

Trong app, ta cũng có thể giao việc đóng lịch cho một hàm chung. Khi ấy một lần huỷ diễn ra như sau.

1. Phần nhận yêu cầu của khách hoặc phần thu tiền xác định **khi nào** cần huỷ. Chỉ phần thu tiền phải đếm đến lần lỗi thứ ba.
2. Bên quyết định huỷ đưa mã gói cho hàm chung. Hàm này ghi gói đã huỷ và chọn **những kỳ nào** của đúng gói đó cần chuyển thành đã huỷ.
3. Bên gọi gửi thư theo lý do huỷ. An đọc được lời xác nhận yêu cầu của mình, còn Bình biết tiệm không thu được tiền.

Lần sau tiệm đổi cách xử lý kỳ lỗi, người sửa chỉ cần tìm một nơi quyết định việc đó. Đổi số lần thử thu hay sửa nội dung thư vẫn là việc riêng của từng bên.

### 1.4 Kiến trúc khác thiết kế thế nào

**Thiết kế** là việc chọn cách chương trình thực hiện một yêu cầu. Kiến trúc là phần thiết kế có hệ quả đủ lớn để những người cùng làm app cần hiểu và thống nhất với nhau.

| Tiêu chí | Quyết định thiết kế trong một chỗ | Quyết định kiến trúc của app này |
|---|---|---|
| Câu hỏi cần trả lời | Thư cho An dùng tiêu đề “Đã huỷ” hay “Đã huỷ gói cà phê”? | Ai quyết định kỳ nào phải đóng khi huỷ gói? |
| Ai phải thống nhất | Người viết thư có thể tự đổi câu chữ. | Người làm trang quản lý gói cho khách và người viết chương trình thu tiền phải thống nhất cách đóng lịch. |
| Nếu muốn quay về bản cũ | Nếu quay về tiêu đề cũ, các thư gửi từ lần sau sẽ dùng lại câu cũ. | Nếu quay về code cũ, ta vẫn không biết kỳ nào từng thu lỗi vì chữ “đã huỷ” đã ghi đè lên cả “thu lỗi” lẫn “chờ thu”. |

### 1.5 Câu hỏi của bài này

Làm sao tìm đủ những chỗ phải sửa khi tiệm đổi luật huỷ? Nếu đưa hàm xử lý khi khách huỷ và hàm thu tiền có thể tự động huỷ gói vào cùng một file, lần đổi luật sau có bớt việc không?

## 2. Ý chính

**Muốn biết một quyết định khó đổi đến đâu, hãy đếm những nơi phải cùng hiểu một luật, hỏi ai cần thống nhất và xem dữ liệu nào đã ghi sẽ phải sửa lại.**

### 2.1 Tìm từ việc làm cho luật có hiệu lực

Luật của tiệm bắt đầu bằng “khi huỷ gói”. Vì thế ta tìm mọi nơi có thể ghi **gói** thành đã huỷ, rồi ở từng nơi xem chuyện gì xảy ra với lịch. Nếu tìm những chỗ đã ghi **kỳ** thành đã huỷ, ta chỉ thấy trường hợp của An. Phần thu tiền của Bình chưa hề có câu ghi ấy.

Hình dưới cho thấy cách app hiện tại chia việc. File `server.ts` chuyển yêu cầu tới phần phục vụ khách, phần dành cho nhân viên hoặc phần thu tiền. Cả ba có thể sửa lịch (`cycles`), còn phần thu tiền có thể tạo đơn giao (`deliveries`).

<svg viewBox="0 0 480 232" role="img" aria-labelledby="arch01-map-t arch01-map-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch01-map-t">Những nơi cùng ghi vào lịch</title>
<desc id="arch01-map-d">Cả ba phần đều ghi vào lịch. Chỉ chương trình thu tiền tạo đơn giao.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<path d="M240 44V63H80V84M240 63V84M240 63H400V84M80 124V154H240V181M240 124V154H372V124M416 124V181" stroke="currentColor" fill="none" stroke-width="2"/>
<rect x="168" y="6" width="144" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="30">server.ts</text>
<rect x="5" y="84" width="150" height="40" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="80" y="109">subscriptions.ts</text>
<rect x="165" y="84" width="150" height="40" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="109">admin.ts</text>
<rect x="325" y="84" width="150" height="40" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="400" y="109">charge.ts</text>
<rect x="165" y="181" width="150" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="206">cycles</text><rect x="345" y="181" width="130" height="40" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="410" y="206">deliveries</text>
</g>
</svg>

| File | Việc liên quan đến lịch | Khi đổi luật huỷ |
|---|---|---|
| `subscriptions.ts` | Khách huỷ thì app chỉ đóng kỳ chờ | Sửa để đóng cả kỳ lỗi |
| `charge.ts` | Thu lỗi lần thứ ba thì app chỉ huỷ gói | Bổ sung việc đóng lịch |
| `admin.ts` | Nhân viên có thể bỏ kỳ và xem ngày giao tới | Kiểm tra ngày 13/01 đã biến mất, giữ nguyên cách tìm ngày |

File thứ ba giúp ta thấy hậu quả của việc sửa hai file đầu. Nếu chỉ giấu ngày trên danh sách gói mà nhân viên xem, lịch của Bình vẫn còn năm kỳ đang chờ.

### 2.2 Đếm riêng số nơi quyết định và số trường hợp phải thử

Giả sử ta sửa cả hai chỗ theo luật mới. Một tháng sau, tiệm muốn để nguyên kỳ thu lỗi khi huỷ gói, không chuyển thành đã huỷ nữa. Lần này, ta phải sửa bao nhiêu điều kiện chọn kỳ?

| Cách tổ chức sau lần sửa đầu | Số file chứa điều kiện chọn kỳ | Số điều kiện phải sửa lần sau | Số cách huỷ cần thử |
|---|---:|---:|---:|
| Mỗi cách huỷ tự chọn kỳ trong file riêng | 2 | 2 | 2 |
| Đặt hai hàm cạnh nhau trong một file, mỗi hàm tự chọn kỳ | 1 | 2 | 2 |
| Cả hai gọi một hàm tự chọn kỳ theo mã gói | 1 | 1 | 2 |

Cột cuối vẫn là hai vì mỗi bên có thể quên gọi hàm chung. Nếu hàm chung chỉ nhận danh sách kỳ do bên gọi chọn sẵn, người sửa vẫn phải đổi hai điều kiện ở ngoài hàm.

### 2.3 Hỏi người cần đọc lại lịch

Cuối tháng, nhân viên có thể cần so từng lần thu tiền với thông báo của ngân hàng. Việc so hai bên xem có khớp nhau gọi là **đối soát**. Nếu kỳ thu lỗi và kỳ chờ cùng đổi thành đã huỷ, chỉ nhìn lịch mới thì nhân viên không biết ngân hàng từng từ chối kỳ nào. Tổng số lần lỗi của gói cũng không cho biết điều đó.

Nếu nhân viên cần biết kỳ nào từng bị từ chối, ta giữ nguyên “thu lỗi” trong dữ liệu và chỉ hiện “đã huỷ” trên lịch khách xem. Nếu không ai cần tra lại, ghi đè trạng thái là đủ. Trong ví dụ này, tiệm xác nhận không cần tra lại và chọn ghi đè cho những lần huỷ từ hôm nay.

> **Nguồn.** [iSAQB, LG 01-01, 01-03 và 01-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) mô tả các phần của hệ thống, quan hệ giữa chúng và trách nhiệm làm rõ yêu cầu. [Martin Fowler kể lại trao đổi với Ralph Johnson](https://martinfowler.com/architecture/) về phần thiết kế mà mọi người cần hiểu chung và điều gì đủ quan trọng để quan tâm.

Chi phí đổi lại chỉ là một cách nhận ra quyết định quan trọng. Có việc chỉ cần sửa một dòng mà hậu quả nếu sai vẫn rất lớn, chẳng hạn cho phép khách huỷ gói của người khác.

## 3. Con số và một phép tính thử

Mỗi hàng trong hình là lịch một gói sau khi huỷ. Chuyển từ “Ban đầu” sang “Luật mới” để xem những kỳ nào phải đổi thêm.

<ab-toggle data-labels="Ban đầu|Luật mới">
<svg viewBox="0 0 480 166" role="img" aria-labelledby="arch01-state0-t arch01-state0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch01-state0-t">Trạng thái sáu kỳ lúc đầu</title>
<desc id="arch01-state0-d">Khách huỷ thì còn một kỳ lỗi. Khi chương trình tự động huỷ, lịch còn một kỳ lỗi và năm kỳ chờ.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<text x="146" y="20">1</text><text x="202" y="20">2</text><text x="258" y="20">3</text><text x="314" y="20">4</text><text x="370" y="20">5</text><text x="426" y="20">6</text><text x="58" y="56">Khách huỷ</text><rect x="123" y="32" width="46" height="38" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="56">L</text><rect x="179" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="56">H</text><rect x="235" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="56">H</text><rect x="291" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="56">H</text><rect x="347" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="56">H</text><rect x="403" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="56">H</text>
<text x="58" y="105">Tự động huỷ</text><rect x="123" y="81" width="46" height="38" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="105">L</text><rect x="179" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="105">C</text><rect x="235" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="105">C</text><rect x="291" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="105">C</text><rect x="347" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="105">C</text><rect x="403" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="105">C</text><text x="240" y="151">L = thu lỗi · C = chờ · H = đã huỷ</text>
</g>
</svg>
<svg viewBox="0 0 480 166" role="img" aria-labelledby="arch01-state1-t arch01-state1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch01-state1-t">Trạng thái sáu kỳ theo luật mới</title>
<desc id="arch01-state1-d">H là huỷ, L là lỗi, C là chờ. Cả hai hàng đều huỷ hết.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<text x="146" y="20">1</text><text x="202" y="20">2</text><text x="258" y="20">3</text><text x="314" y="20">4</text><text x="370" y="20">5</text><text x="426" y="20">6</text><text x="58" y="56">Khách huỷ</text><rect x="123" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="56">H</text><rect x="179" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="56">H</text><rect x="235" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="56">H</text><rect x="291" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="56">H</text><rect x="347" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="56">H</text><rect x="403" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="56">H</text>
<text x="58" y="105">Tự động huỷ</text><rect x="123" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="105">H</text><rect x="179" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="105">H</text><rect x="235" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="105">H</text><rect x="291" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="105">H</text><rect x="347" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="105">H</text><rect x="403" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="105">H</text><text x="240" y="151">L = thu lỗi · C = chờ · H = đã huỷ</text>
</g>
</svg>
<ab-note>Hàng trên là gói An bấm huỷ. Hàng dưới là gói của Bình do chương trình thu tiền tự động huỷ.</ab-note>
<ab-note>Cả hai lịch đều đóng đủ sáu kỳ vì chưa kỳ nào được trả tiền hoặc bỏ qua.</ab-note>
</ab-toggle>

Lịch của An còn một kỳ lỗi. Lịch của Bình còn một kỳ lỗi và năm kỳ chờ. Vậy số kỳ phải đổi thêm là **1 + (1 + 5) = 7 trên 12 kỳ**, dù ngay từ đầu đã có 2/2 gói mang trạng thái đúng.

Nếu giữ cách chia file hiện tại và sửa trực tiếp từng nơi, ta có hai ước tính cho hai yêu cầu độc lập.

| Yêu cầu | Trước | Sau | Số file nguồn cần sửa |
|---|---|---|---:|
| Đổi tiêu đề thư An nhận | Đã huỷ | Đã huỷ gói cà phê | 1 |
| Đóng lịch theo luật mới | 5/12 kỳ đã huỷ | 12/12 kỳ đã huỷ | 2 |

> **Chưa đo.** Hai file không cho biết thời gian sửa có gấp đôi hay không. Ta chưa tính thời gian hỏi người đối soát, kiểm tra lịch cũ hay xét trường hợp nhiều kỳ cùng quá hạn.

## 4. Mô hình hoá từng bước

Hai lịch trên đều kết thúc với sáu kỳ đã huỷ. Một hàm cứ xoá hết trạng thái cũ và ghi sáu chữ “đã huỷ” cũng qua được cả hai ví dụ. Muốn kiểm tra phần **giữ nguyên** của luật, ta cần một lịch khác.

Giả sử Chi đã trả tiền kỳ 1 và bỏ qua kỳ 2. Đến kỳ 3, thẻ bị từ chối ba lần. Các kỳ 4–6 chưa đến hạn.

| Lượt | Việc vừa xảy ra | Kỳ 1 | Kỳ 2 | Kỳ 3 | Kỳ 4–6 |
|---:|---|---|---|---|---|
| 1 | Trước khi thu kỳ 3 | Đã trả | Bỏ qua | Chờ | Chờ |
| 2 | Thu kỳ 3 lỗi hai lần | Đã trả | Bỏ qua | Lỗi | Chờ |
| 3 | Ghi nhận lần lỗi thứ ba | Đã trả | Bỏ qua | Lỗi | Chờ |
| 4 | Hàm huỷ gói đóng lịch | Đã trả | Bỏ qua | Đã huỷ | Đã huỷ |

Hàm chung chỉ đổi bốn kỳ. Đơn giao từ kỳ 1 vẫn còn, nên nhân viên có thể tra lại túi cà phê Chi đã trả tiền.

**Đổi một chi tiết.** Phần thu tiền biết đây là lần lỗi thứ ba, nhưng gọi hàm huỷ trước rồi mới ghi kết quả thu lỗi vào kỳ 3. Lần ghi sau cùng này đè chữ “đã huỷ” của kỳ 3 bằng “thu lỗi”. Gói đã huỷ, lịch vẫn sai một kỳ.

<details>
<summary>Chỉ kiểm tra ngày giao tới có phát hiện được lỗi này không?</summary>

Không. Nhân viên chỉ thấy ngày của kỳ đang chờ, mà cả lịch đúng lẫn lịch sai đều không còn kỳ chờ. Cần so cả sáu trạng thái với hàng cuối của bảng, kể cả hai kỳ phải giữ nguyên.

</details>

## 5. Khi nào không dùng

**Câu chữ chỉ xuất hiện trong một thư.** Nếu không có phần nào dựa vào tiêu đề để quyết định bước tiếp theo, cứ sửa nơi tạo thư rồi đọc lại. Thêm một hàm dùng chung chưa giúp giảm số nơi phải sửa.

**Hai cách huỷ có quy định riêng.** Nếu tiệm bắt buộc giữ kỳ lỗi khi tự động huỷ nhưng cho phép đóng kỳ lỗi khi khách yêu cầu, hãy ghi rõ hai ví dụ và giữ riêng phần chọn kỳ. Ép hai bên dùng một điều kiện sẽ làm sai một trong hai lịch.

**Nhiều file cùng sinh từ một mô tả.** Ví dụ, tiệm dùng OpenAPI để mô tả các trường dữ liệu mà app trả về cho mỗi gói. Nếu công cụ dựa vào mô tả đó để tạo mười file, ta chỉ cần sửa mô tả gốc, tạo lại các file rồi kiểm tra nơi đọc dữ liệu. Cả mười file đều lấy quy định về ngày giao từ một chỗ.

## 6. Tự kiểm

**1. Vì sao tìm nơi huỷ kỳ lại bỏ sót trường hợp của Bình?**

<details>
<summary>Đáp án</summary>

Phần thu tiền chỉ huỷ gói. Tìm từ nơi huỷ gói mới thấy nó còn thiếu toàn bộ việc đóng lịch.

</details>

**2. Vì sao vẫn phải thử cả hai cách huỷ sau khi đã đưa việc đóng lịch vào một hàm?**

<details>
<summary>Đáp án</summary>

Một bên có thể quên gọi hàm hoặc ghi đè kết quả sau khi hàm chạy xong. Thử riêng hàm chung không phát hiện được hai lỗi đó.

</details>

**3. Vì sao đổi lại code cũ chưa đủ để khôi phục lịch trước khi huỷ?**

<details>
<summary>Đáp án</summary>

Kỳ chờ và kỳ lỗi đều đã thành kỳ huỷ. Nếu không lưu lịch sử ở đâu khác thì không còn đủ thông tin để phân biệt chúng.

</details>

**Ôn lại — Bài 1. Đưa hai hàm vào cùng file và giữ nguyên thân hàm thì lần đổi luật sau bớt được việc gì?**

<details>
<summary>Đáp án</summary>

Người sửa mở một file thay vì hai. Họ vẫn phải sửa hai điều kiện và thử cả hai cách huỷ.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Cách biến việc đối chiếu sáu kỳ thành phép kiểm tra tự động.
- [[be-04-async-jobs]] — Điều gì xảy ra khi chương trình thu tiền chạy lại sau một lần gián đoạn?
- [[sd-08-tradeoff-strategy]] — Cách so hai phương án cùng cho lịch đúng nhưng tốn công khác nhau khi vận hành.

→ **Bài 2 — Biến "nhanh, ổn định" thành thứ đo được** — Làm sao kiểm tra lời hứa “lần sau đổi luật huỷ sẽ ít tốn công hơn”?
