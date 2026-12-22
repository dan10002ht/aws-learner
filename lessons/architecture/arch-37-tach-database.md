# Bài 37 — Tách database

## 1. Bắt đầu từ ví dụ

### 1.1 Bảng đơn phải sang database của kho

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền của kỳ đó, và tiệm giữ một luật:

> Mỗi kỳ thu tiền thành công phải có đúng một đơn giao hàng.

**Phần quản lý gói** thu tiền và ghi kỳ đã trả tiền vào bảng kỳ của nó. Các kỳ đang ở trạng thái đã trả tiền trong bảng kỳ gọi là **danh sách kỳ đã trả tiền**. Sau đó nó nhờ **kho** mở đơn. Đơn nằm trong **bảng đơn**, nơi nhân viên kho lấy **danh sách đóng hàng** mỗi sáng. Hiện bảng đơn vẫn nằm chung database với bảng gói và bảng kỳ.

Kho đã chạy thành chương trình riêng (Bài 29), và nhóm muốn kho giữ dữ liệu của mình trong database riêng (Bài 30). Việc tiếp theo là chuyển bảng đơn sang đó trong khi tiệm vẫn bán hằng ngày. Trong bài, **bảng cũ** là bảng đơn trong database chung, **bảng mới** là bảng đơn trong database riêng của kho.

### 1.2 Lần chuyển thử đầu tiên mất ba đơn

1. Bảng cũ có 2 đơn, của gói A và B. Lệnh chép đọc cả 2 rồi ghi sang bảng mới, báo "đã chép 2".
2. Nhóm sửa app: từ giờ mỗi đơn mới được ghi vào bảng cũ, rồi gửi sang kho để ghi vào bảng mới.
3. Kho tắt vài phút để sửa lỗi. Đúng lúc đó gói C, D, E trả tiền kỳ 1. Ba đơn được ghi vào bảng cũ, nhưng gửi sang kho đều lỗi. Kỳ của cả ba vẫn được lưu là đã trả tiền.
4. Kho chạy lại. Nhóm đổi danh sách đóng hàng sang đọc bảng mới. Danh sách có 2 đơn.

Ba khách đã trả tiền mà không có tên trên danh sách đóng hàng. Bật lại đường đọc bảng cũ thì cả 5 đơn hiện ra. Lần sau, trước khi đổi danh sách sang bảng mới, phải kiểm điều gì?

### 1.3 Expand/contract là gì

**Expand/contract là cách đổi nơi lưu dữ liệu mà không dừng app, bằng ba pha: mở rộng (thêm nơi mới, cho nó nhận dữ liệu mới và chép dữ liệu cũ sang, trong khi nơi cũ vẫn phục vụ), chuyển (đưa người đọc sang nơi mới), rồi thu gọn (bỏ nơi cũ khi không còn ai cần nó).**

Hình dung tiệm đổi sang sổ ghi đơn mới mà vẫn bán. Đơn mới được ghi vào cả hai quyển, trang cũ được chép dần sang. Khi hai quyển khớp, nhân viên mới tra sổ mới, và sổ cũ được giữ thêm một thời gian phòng khi phải quay lại.

Với bảng đơn, pha mở rộng gồm hai việc. Việc đầu là **ghi kép**: mỗi khi có đơn mới, phần quản lý gói ghi vào bảng cũ, rồi gửi sang kho để kho ghi vào bảng mới, như bước 2 ở mục 1.2. Việc sau là chép các đơn cũ sang bảng mới. Pha chuyển là đổi danh sách đóng hàng sang đọc bảng mới, gọi tắt là **đổi đọc**.

Chuyển sang pha sau cần một bước kiểm gọi là **đối chiếu**: dựng danh sách những đơn đáng lẽ phải có từ một nguồn khác, rồi so từng dòng với từng bảng để tìm đơn thiếu, đơn thừa và đơn sai trạng thái. Với luật ở mục 1.1, nguồn đó là danh sách kỳ đã trả tiền: mỗi kỳ trong đó phải có đúng một đơn.

Trong hình, dải ngang phủ những bảng nhận đơn mới ở mỗi pha, chấm tròn là nơi danh sách đóng hàng đọc.

<step-flow>
<svg viewBox="0 0 460 196" role="img" aria-labelledby="arch37-move-t arch37-move-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch37-move-t">Ghi và đọc trước và trong ba pha</title>
<desc id="arch37-move-d">Dải ngang là những bảng nhận đơn mới. Chấm tròn là nơi danh sách đóng hàng đọc.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="60" y="26">Pha</text><text x="194" y="26">Bảng cũ</text><text x="360" y="26">Bảng mới</text>
<path d="M194 40V181 M360 40V181" stroke="currentColor" stroke-dasharray="3 5"/>
<g data-step="1">
<text x="60" y="61">Trước</text>
<rect x="121" y="42" width="146" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="194" cy="56" r="6"/>
</g>
<g data-step="2">
<text x="60" y="97">Mở rộng</text>
<rect x="121" y="78" width="312" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="194" cy="92" r="6"/>
</g>
<g data-step="3">
<text x="60" y="133">Chuyển</text>
<rect x="121" y="114" width="312" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="360" cy="128" r="6"/>
</g>
<g data-step="4">
<text x="60" y="169">Thu gọn</text>
<rect x="287" y="150" width="146" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="360" cy="164" r="6"/>
</g>
</g>
</svg>
<step-note data-step="1">Chỉ bảng cũ nhận đơn mới, danh sách đóng hàng đọc bảng cũ.</step-note>
<step-note data-step="2">Mở rộng: ghi kép đưa đơn mới vào cả hai bảng, đơn cũ được chép sang, danh sách vẫn đọc bảng cũ.</step-note>
<step-note data-step="3">Chuyển: đổi đọc sang bảng mới sau khi đối chiếu khớp, vẫn ghi kép để còn đường quay về.</step-note>
<step-note data-step="4">Thu gọn: đơn mới chỉ còn ở bảng mới, quay về phải chép ngược.</step-note>
</step-flow>

> **Nguồn.** Danilo Sato mô tả ba pha expand, migrate, contract trong [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html), cho thay đổi giao diện làm hỏng bên dùng cũ. Bài này áp cách chia đó cho nơi lưu đơn.

### 1.4 Đối chiếu khác so hai bảng thế nào

| So hai bảng với nhau | Đối chiếu với kỳ đã trả tiền |
|---|---|
| Đếm số dòng, so mã đơn lớn nhất. | Với từng kỳ đã trả tiền, tìm đơn của nó ở mỗi bảng. |
| Hai bảng cùng thiếu một đơn thì vẫn khớp nhau. | Thấy ngay kỳ nào thiếu đơn ở cả hai bảng. |

Hai bảng cùng thiếu một đơn khi phần quản lý gói lưu kỳ đã trả tiền rồi dừng đột ngột trước khi ghi đơn. So hai bảng với nhau thì thấy khớp, chỉ danh sách kỳ đã trả tiền còn giữ dấu khách này.

### 1.5 Câu hỏi của bài này

Thứ tự chép và bật ghi kép thế nào để không đơn nào lọt giữa hai bước? Một lần ghi kép thất bại để lại dữ liệu ra sao, và bù thế nào mà không tạo đơn thứ hai? Lúc nào được đổi danh sách đóng hàng sang bảng mới, và lúc nào mới được bỏ bảng cũ?

## 2. Ý chính

**Chỉ đổi nơi đọc khi đã đối chiếu từng đơn với danh sách kỳ đã trả tiền, và chỉ bỏ nơi ghi cũ sau khi đã đọc nơi mới qua một khoảng thời gian đã hẹn mà không cần quay về.** Đổi đọc và bỏ ghi cũ là hai bước riêng, mỗi bước có phép kiểm riêng.

### 2.1 Khoảng hở giữa chép và ghi kép

Ở mục 1.2, nhóm chép trước rồi mới bật ghi kép. Giả sử đơn của gói G tới đúng lúc lệnh chép đã đọc xong bảng cũ nhưng app chưa bật ghi kép. Đơn G chỉ nằm ở bảng cũ. Từ giây sau, mọi lần ghi kép đều thành công, nhưng G vẫn thiếu ở bảng mới mãi mãi.

Cách bịt khoảng hở là đảo thứ tự: bật ghi kép trước, rồi mới chép. Lệnh chép có thể gặp lại đơn đã được ghi kép, nên bảng mới phải nhận ra "đơn này có rồi" và bỏ qua. Muốn vậy cần một khoá nhận diện giống nhau ở hai bảng. Mã đơn tự tăng không dùng được, vì hai database cấp số độc lập và có thể cùng cấp số 3 cho hai đơn khác nhau. Cặp (mã gói, số kỳ) thì dùng được, vì phần quản lý gói biết cặp này trước khi nhờ mở đơn. Từ đây gọi cặp này là **khoá đơn**.

### 2.2 Một lần ghi kép thất bại để lại mấy bản

Ghi kép là hai lần ghi vào hai database, không có **transaction** (giao dịch: ghi tất cả hoặc không ghi gì) nào bao được cả hai. Phần quản lý gói ghi bảng cũ trước, rồi gửi sang kho. Mỗi cách hỏng để lại một kết quả:

| Chuyện xảy ra | Bảng cũ | Bảng mới |
|---|---|---|
| Ghi bảng cũ lỗi | không có | không có, vì chưa gửi |
| Ghi bảng cũ xong, kho đang tắt | có | không có |
| Ghi bảng cũ xong, hết thời gian chờ kho trả lời | có | chưa biết |

Hàng cuối là hàng khó. Hết thời gian chờ chỉ có nghĩa phần quản lý gói thôi đợi. Kho có thể chưa nhận yêu cầu, cũng có thể đã ghi đơn rồi mất phản hồi trên đường về. Nếu phần quản lý gói gửi lại và kho cứ tạo đơn mới, khách nhận hai túi cà phê.

Kho xử lý bằng **tính luỹ đẳng** (idempotency): nhận cùng một yêu cầu nhiều lần mà kết quả vẫn như nhận một lần. Bảng mới đặt **ràng buộc duy nhất** (unique constraint) trên khoá đơn, tức database không cho hai dòng cùng một khoá đơn, và lần thêm thứ hai bị bỏ qua.

Cách này có giới hạn. Một lần gửi lại mang trạng thái khác cũng bị bỏ qua, nên chép lại không sửa được đơn sai trạng thái. Đơn sai trạng thái phải được kho, bên sở hữu trạng thái đơn, xem lại.

> **Nguồn.** [AWS Prescriptive Guidance, Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) phân tích lỗi khi một lần ghi database đi cùng một thông báo sang hệ khác: hai việc có thể thành công riêng rẽ.

### 2.3 Đường nào đưa dữ liệu mới sang kịp

Có hai cách giữ bảng mới đuổi kịp bảng cũ. **Chép lại theo lô**: định kỳ đọc bảng cũ theo từng nhóm dòng, gửi sang, bảng mới bỏ qua khoá đơn đã có. **Theo dõi thay đổi**: bắt từng lần thêm, sửa, xoá ngay tại database nguồn rồi chuyển tiếp, kỹ thuật này gọi là **CDC** (change data capture).

| Câu hỏi | Nghiêng về chép lại theo lô | Nghiêng về CDC |
|---|---|---|
| Quét lại cả bảng có kịp trước giờ kho cần số liệu? | Kịp | Lượt trước chưa xong đã tới lượt sau |
| Dữ liệu thay đổi kiểu gì? | Chỉ thêm, khoá đơn không đổi | Có sửa và xoá dòng cũ |

Bảng đơn ở đây chỉ thêm, nên chép lại theo lô là đủ. Dù chọn cách nào, hai bảng phải được so tại cùng một mốc: đọc bảng cũ lúc có 5 đơn rồi đọc bảng mới sau khi đơn thứ 6 vừa tới sẽ báo thừa oan. Cách đơn giản nhất là tạm ngừng mở **buổi thu tiền** mới, tức lượt chạy thu mọi kỳ đến hạn, trong lúc đối chiếu.

## 3. Con số và một phép tính thử

Đếm trên code mẫu của khoá học, đúng ca ở mục 1.2: năm gói A đến E, mỗi gói vừa trả kỳ 1. Đọc dọc từng cột để tìm đơn cần bù.

<svg viewBox="0 0 456 171" role="img" aria-labelledby="arch37-diff-t arch37-diff-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch37-diff-t">Năm kỳ đã trả tiền và ba đơn thiếu</title>
<desc id="arch37-diff-d">Mỗi cột là một khoá đơn. Ba ô rỗng cuối hàng bảng mới là ba đơn cần bù.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="56" y="66">Đã trả tiền</text>
<text x="139" y="24">A:1</text><rect x="115" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="139" cy="60" r="5"/>
<text x="208" y="24">B:1</text><rect x="184" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="208" cy="60" r="5"/>
<text x="277" y="24">C:1</text><rect x="253" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="277" cy="60" r="5"/>
<text x="346" y="24">D:1</text><rect x="322" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="346" cy="60" r="5"/>
<text x="415" y="24">E:1</text><rect x="391" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="415" cy="60" r="5"/>
<text x="56" y="108">Bảng cũ</text>
<rect x="115" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="139" cy="102" r="5"/>
<rect x="184" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="208" cy="102" r="5"/>
<rect x="253" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="277" cy="102" r="5"/>
<rect x="322" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="346" cy="102" r="5"/>
<rect x="391" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="415" cy="102" r="5"/>
<text x="56" y="150">Bảng mới</text>
<rect x="115" y="129" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="139" cy="144" r="5"/>
<rect x="184" y="129" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="208" cy="144" r="5"/>
<rect x="253" y="129" width="48" height="30" rx="6" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
<rect x="322" y="129" width="48" height="30" rx="6" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
<rect x="391" y="129" width="48" height="30" rx="6" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
</g>
</svg>

Danh sách kỳ đã trả tiền có 5 khoá đơn, bảng cũ có cả 5, bảng mới có 2. Số đơn thiếu ở bảng mới là 5 − 2 = 3, tức 3 / 5 = 60% số kỳ đã trả tiền. Con số này đến từ việc cố ý tắt kho, không phải xác suất sự cố.

Đếm số dòng cũng không đủ. Nếu bảng mới thiếu E nhưng có một đơn lạ F, cả hai bảng vẫn có 5 dòng. Lấy danh sách kỳ đã trả tiền trừ các đơn ở bảng mới thì ra E thiếu, lấy chiều ngược lại thì ra F thừa. Đừng tự xoá F cho số đẹp: F có thể là một đơn đã gửi, phải điều tra trước.

> **Chưa đo.** Chưa đo thời gian chép, thời gian đối chiếu hay số đơn thiếu trên dữ liệu thật.

## 4. Mô hình hoá từng bước

Đi lại ca ở mục 1.2 với thứ tự đúng: bật ghi kép trước, chép sau, đối chiếu trước mỗi lần đổi. Cột "Đã trả tiền / cũ / mới" là số kỳ đã trả tiền, số đơn ở bảng cũ và ở bảng mới sau bước đó.

| Bước | Đơn mới ghi vào | Danh sách đọc | Đã trả tiền / cũ / mới | Quay về bằng cách |
|---|---|---|---|---|
| 1. Bật ghi kép | cả hai | bảng cũ | 2 / 2 / 0 | tắt ghi kép |
| 2. Chép đơn A, B | cả hai | bảng cũ | 2 / 2 / 2 | tắt ghi kép |
| 3. Kho tắt, C, D, E trả tiền | cả hai, gửi sang kho lỗi | bảng cũ | 5 / 5 / 2 | tắt ghi kép |
| 4. Kho chạy lại | cả hai | bảng cũ | 5 / 5 / 2 | tắt ghi kép |
| 5. Đối chiếu | cả hai | bảng cũ | thiếu 3 ở bảng mới, chặn đổi đọc | tắt ghi kép |
| 6. Bù C, D, E từ danh sách kỳ đã trả tiền | cả hai | bảng cũ | 5 / 5 / 5 | tắt ghi kép |
| 7. Đổi đọc | cả hai | bảng mới | 5 / 5 / 5 | đọc lại bảng cũ |
| 8. Một gói nữa trả tiền | cả hai | bảng mới | 6 / 6 / 6 | đọc lại bảng cũ |
| 9. Thu gọn: ngừng ghi bảng cũ | bảng mới | bảng mới | 6 / 6 / 6 | chép ngược rồi mới đọc bảng cũ |
| 10. Một gói nữa trả tiền | bảng mới | bảng mới | 7 / 6 / 7 | chép ngược rồi mới đọc bảng cũ |

Bước 5 là bước lần chuyển thử ở mục 1.2 đã bỏ qua. Bước 6 chỉ gửi khoá đơn bảng mới còn thiếu, và chỉ làm được khi kho đã chạy lại. Chạy lại buổi thu tiền không bù được, vì buổi thu tiền chỉ chọn kỳ chưa trả tiền.

**Đổi một chi tiết.** Sau bước 10, kho phát hiện bảng mới ghi sai trạng thái và muốn quay về đọc bảng cũ. Bảng cũ chỉ có 6 đơn. Danh sách đóng hàng đọc bảng cũ sẽ bỏ sót khách thứ bảy, dù khách đó đã trả tiền.

<details>
<summary>Sau thu gọn, muốn quay về phải làm gì?</summary>

Phải chép ngược đơn thứ bảy từ bảng mới về bảng cũ, rồi đối chiếu bảng cũ với 7 kỳ đã trả tiền trước khi cho danh sách đọc. Giữ lại file database cũ vẫn có ích cho điều tra, nhưng từ bước 9 file đó không còn nhận đơn mới, nên không thể đọc lại ngay. Vì vậy chỉ thu gọn sau khi đã giữ bước 7 qua một khoảng thời gian đã hẹn mà không cần quay về.

</details>

## 5. Khi nào không dùng

**Chỉ có một báo cáo cuối ngày cần đơn.** Dấu hiệu: không ai ngoài báo cáo đọc đơn từ phía kho. Cách đơn giản hơn: xuất bảng đơn theo giờ chốt mỗi ngày cho báo cáo. Lý do: ghi kép đưa lỗi của bên nhận vào ngay lúc thu tiền.

**Tiệm chịu được dừng ghi một lúc.** Dấu hiệu: thời gian được phép dừng nhận đơn dài hơn tổng thời gian chép, đối chiếu và thử quay về. Cách đơn giản hơn: tạm dừng ghi, chép một lần, đối chiếu, rồi mở lại. Lý do: bỏ được giai đoạn hai bảng cùng nhận đơn và mọi ca hỏng của ghi kép.

**Chưa rõ ai quyết định trạng thái đơn.** Dấu hiệu: hai nhóm cùng sửa trạng thái đơn bằng SQL. Cách đơn giản hơn: giữ một bảng, gom mọi thao tác sửa qua một API của kho trước. Lý do: khi một bảng nói "đã gửi" còn bảng kia nói "đã huỷ", chép lại không phân xử được.

## 6. Tự kiểm

**1. Vì sao chép lại cả bảng bù được đơn thiếu nhưng không sửa được đơn sai trạng thái?**

<details>
<summary>Đáp án</summary>

Bảng mới bỏ qua khoá đơn đã có. Khoá thiếu được thêm, đơn đã có giữ nguyên trạng thái cũ dù sai. Sửa trạng thái phải do kho, bên sở hữu trạng thái đơn, làm.

</details>

**2. Vì sao hai bảng cùng thiếu một đơn vẫn phát hiện được?**

<details>
<summary>Đáp án</summary>

Kỳ đã trả tiền được lưu trước khi đơn được tạo, nên vẫn nằm trong danh sách kỳ đã trả tiền. Đối chiếu với danh sách này thấy kỳ đó không có đơn ở bảng nào.

</details>

**3. Vì sao đổi đọc và ngừng ghi bảng cũ nên là hai bước riêng?**

<details>
<summary>Đáp án</summary>

Lỗi đọc ở bảng mới có thể chỉ lộ ra sau khi đã có đơn mới. Nếu vẫn ghi kép, bảng cũ vẫn đủ đơn, và danh sách quay về được ngay. Ngừng ghi bảng cũ cùng lúc thì đường quay về thiếu mọi đơn vừa phát sinh.

</details>

**Ôn lại — Bài 36. Khi chuyển dần việc mở đơn sang bản mới, đặt bộ chọn ở đâu để mỗi gói luôn ở cùng một bản?**

<details>
<summary>Đáp án</summary>

Đặt ở hàm `deliver`, nơi mọi lần mở đơn đi qua và nhận đúng mã gói và số kỳ. Bộ chọn băm mã gói ra một số cố định rồi so với ngưỡng, nên cùng gói luôn đi cùng một bản qua mọi kỳ.

</details>

## 7. Đi sâu

- [[dst-19-migrations-online-schema]] — Giữ hai phiên bản app cùng dùng được cấu trúc bảng đang đổi.
- [[msg-11-kafka-connect]] — Lấy thay đổi từ nhật ký của database thay vì quét lại cả bảng.
- [[ds-21-idempotency]] — Chọn khoá cho một yêu cầu có thể được gửi lại.
- [[msg-17-saga-outbox]] — Lưu yêu cầu mở đơn cùng lúc với kỳ đã trả tiền để không mất khi chương trình dừng.

→ **Bài 38 — Đánh giá kiến trúc** — Chuyển đủ cả bảy đơn rồi, dựa vào đâu để kết luận việc tách kho đáng công?
