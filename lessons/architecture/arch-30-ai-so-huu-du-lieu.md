# Bài 30 — Ai sở hữu dữ liệu

## 1. Bắt đầu từ ví dụ

### 1.1 Một khách gọi đến xin đổi địa chỉ

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền. Mỗi kỳ thu thành công phải có đúng một đơn giao, nhưng từ lúc ghi nhận tiền đến lúc kho mở đơn có thể cách nhau vài phút.

Giả sử tiệm cho khách đổi địa chỉ trên đơn cho tới khi kho bàn giao hàng cho tài xế. Lan gọi đến xin đổi địa chỉ giao kỳ 2. Nhân viên cần tìm gói của Lan trong danh sách, xem đã có mấy đơn rồi mở đúng đơn kỳ 2 để sửa.

### 1.2 Tại sao gói còn đó mà màn hình lại mất số đơn?

Màn hình thuộc phần quản lý gói. Trước đây, nó ghép bảng gói với bảng đơn theo mã gói bằng **LEFT JOIN**, tức giữ cả gói chưa có đơn. Với từng gói, **COUNT** đếm số mã đơn có mặt. Nếu chỉ giữ các dòng khớp ở cả hai bảng (**INNER JOIN**), gói chưa có đơn sẽ biến mất.

1. Gói A của Lan có hai đơn, gói B có một, gói C chưa có đơn. Màn hình hiện ba gói với số đơn lần lượt là 2, 1, 0.
2. Kho chuyển bảng đơn sang cơ sở dữ liệu riêng. Bên quản lý gói vẫn tìm thấy A, B, C, nhưng câu truy vấn cũ không tìm thấy bảng đơn để ghép nữa.
3. Nhóm quản lý gói xin quyền chỉ đọc bảng mới để hiện số đơn và trạng thái.

Tuần sau, kho thay cột trạng thái bằng giờ đóng hàng và giờ bàn giao. Kho vẫn biết đơn nào đã rời đi, nhưng màn hình tìm cột cũ ở đâu?

### 1.3 Sở hữu dữ liệu là gì

**Sở hữu một dữ kiện nghĩa là có quyền quyết định nó có nghĩa gì, thay đổi nào được chấp nhận, cách lưu nó và cách sửa khi phát hiện sai.** Những nơi khác có thể dùng câu trả lời của bên sở hữu.

Hình dung tiệm có hai quyển sổ. Khi thu ngân báo đã thu tiền, nhân viên quản lý gói đánh dấu kỳ đã trả tiền trong sổ của mình. Kho ghi đơn nào đã lên xe vào sổ khác. Sửa bản chép của người nghe điện thoại không làm thùng cà phê quay lại kho.

Trong app, yêu cầu của Lan đi qua ba bước.

1. Bên quản lý gói tra lịch của Lan. Chính bên này ghi kỳ 2 “đã trả tiền” sau khi bên thu báo thành công. Điều đó chưa cho biết kho đã mở đơn hay chưa.
2. Kho tra đơn theo mã gói và số kỳ, rồi trả lại mã đơn cùng trạng thái. Kho có thể nhìn giờ bàn giao để trả lời y như trước khi đổi cột.
3. Lúc nhân viên bấm lưu địa chỉ, kho kiểm lại đơn còn được sửa hay không và chỉ lưu nếu hàng chưa bàn giao. Nếu tài xế đã nhận hàng trong lúc nhân viên gõ, kho từ chối.

### 1.4 Quyền đọc khác quyền sở hữu thế nào

| Nơi được đọc | Nơi sở hữu |
|---|---|
| Màn hình dùng trạng thái để quyết định có hiện nút sửa địa chỉ hay không. | Kho quyết định có chấp nhận địa chỉ mới tại thời điểm lưu hay không. |
| Nếu số đơn sai, nhân viên báo mã gói và mã đơn cần kiểm tra. | Kho đối chiếu sổ giao hàng, sửa đơn sai rồi báo lại kết quả. |
| Màn hình cần biết “đã bàn giao” nghĩa là gì. | Kho quyết định lưu một trạng thái hay hai mốc giờ để trả lời câu hỏi đó. |

Quyền chỉ đọc ngăn màn hình ghi nhầm vào bảng đơn. Nhưng nếu mười báo cáo đều đọc thẳng cột trạng thái, kho vẫn phải tìm và kiểm lại cả mười trước khi bỏ cột ấy.

### 1.5 Câu hỏi của bài này

Làm sao hiện đủ ba gói, kể cả gói chưa có đơn, mà kho vẫn đổi được cách lưu? Nếu màn hình giữ một bản riêng để tra nhanh, khi nào nhân viên có thể tin số đang thấy?

## 2. Ý chính

**Mỗi dữ kiện cần một nơi có quyền xác nhận và sửa nó, còn cách đọc phụ thuộc vào hậu quả khi người xem thấy dữ liệu cũ.**

### 2.1 Dùng chung máy có phải là dùng chung dữ liệu?

Một chương trình chạy riêng và nhận yêu cầu từ chương trình khác gọi là **dịch vụ** (service). Dành các bảng của mỗi dịch vụ cho riêng nó truy cập gọi là **database per service**.

Hai bên có thể dùng chung máy chủ nhưng cấp quyền riêng theo nhóm bảng hoặc theo vùng tên chứa các bảng (schema). Thử dùng tài khoản bên gói đọc bảng đơn để kiểm tra. Nếu đọc được, quyền vẫn còn quá rộng.

Ngay cả khi dùng chung máy chủ, một khi mỗi bên chỉ được truy cập bảng của mình, ba việc sau đã thay đổi.

| Có quyền trên cả hai bảng | Mỗi bên chỉ truy cập bảng của mình |
|---|---|
| Một câu JOIN có thể đọc cả hai bảng tại cùng thời điểm. | Hỏi lần lượt có thể nhận dữ liệu ở hai thời điểm. |
| Một giao dịch, tức một lần lưu tất cả hoặc huỷ tất cả, có thể bao gồm cả gói và đơn. | Lưu thành công ở bên gói chưa bảo đảm kho đã ghi đơn. |
| Khoá ngoại buộc mã gói trên đơn phải tồn tại trong bảng gói. | Kho không thể tự đặt ràng buộc này nếu không có quyền tham chiếu bảng gói. |

Nếu kho hỏi rồi mới ghi đơn, gói có thể bị xoá giữa hai bước. Để vẫn tra được đơn cũ, cách đơn giản là giữ mã gói đã huỷ thay vì xoá hẳn gói.

> **Nguồn.** Chris Richardson mô tả các mức tách bảng, schema và máy chủ trong [Database per service](https://microservices.io/patterns/data/database-per-service.html).

### 2.2 Ghép khi nhân viên mở trang

Quy ước bên gọi gửi gì và nhận lại gì gọi là **API**. Hỏi từng bên sở hữu rồi ghép câu trả lời trong bộ nhớ cho một lần mở trang gọi là **API composition**.

Bên trái, phần quản lý gói đọc bảng gói (`subscriptions`) rồi ghép trang. Bên phải, chỉ kho đọc bảng đơn (`deliveries`). A₁ là đơn kỳ 1 của gói A.

<svg viewBox="0 0 460 238" role="img" aria-labelledby="arch30-read-t arch30-read-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch30-read-t">Hai đường đọc cho cùng một trang</title>
<desc id="arch30-read-d">Phần quản lý gói đọc bảng gói của mình rồi gửi cả lô mã cho kho. Kho đọc bảng đơn và trả số đơn theo mã gói.</desc>
<defs><marker id="arch30-read-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<rect x="8" y="12" width="200" height="55" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="108" y="45">Quản lý gói</text><rect x="301" y="12" width="151" height="55" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="376" y="45">Kho</text>
<path d="M208 25H300" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/><text x="254" y="18">A, B, C</text><path d="M301 55H209" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/><text x="254" y="75">A=2, B=1</text>
<path d="M108 68V154" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/><path d="M376 68V154" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/>
<text x="159" y="114">đọc gói</text><text x="322" y="114">đếm đơn</text>
<rect x="8" y="155" width="200" height="65" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="108" y="181">subscriptions</text><text x="108" y="205">A     B     C</text><rect x="301" y="155" width="151" height="65" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="376" y="181">deliveries</text><text x="376" y="205">A₁    B₁    A₂</text>
<path d="M254 88V230" stroke="currentColor" stroke-dasharray="5 4"/>
</g>
</svg>

1. Phần quản lý gói lấy A, B, C theo thứ tự mã gói.
2. Màn hình hỏi **theo lô**, tức gửi cả ba mã một lần. Kho hứa đếm đủ mọi mã được hỏi và chỉ bỏ qua mã có số đơn bằng 0. Kho trả A có 2, B có 1.
3. Màn hình đi lại danh sách ban đầu, tra kết quả theo mã gói. Vì kho đã trả đủ nên C có 0 đơn. Kể cả khi kho trả B trước A, số đơn của Lan vẫn là 2.

Nếu kho chưa trả lời hoặc còn một phần kết quả chưa lấy, hãy hiện “chưa lấy được” cho số chưa biết. Hiện nhầm số 0 có thể khiến nhân viên yêu cầu tạo thêm đơn.

Nếu cần mười gói nhiều đơn nhất, ta có thể lấy mười mã đầu như trên rồi đếm không? Gói thứ mười một có thể nhiều đơn hơn cả mười gói đó. Vì vậy hãy để kho xếp theo số đơn rồi trả mười mã đầu.

Nhưng kho không biết gói nào đang hoạt động. Nếu chỉ lấy gói đang hoạt động, bên quản lý gói có thể phải hỏi thêm nhiều lượt mới đủ mười mã. Lúc này ta có thể ghép sẵn số đơn với trạng thái gói.

> **Nguồn.** [API Composition](https://microservices.io/patterns/data/api-composition.html) mô tả cách ghép trong bộ nhớ và chi phí khi phải lấy quá nhiều dữ liệu về để ghép.

### 2.3 Ghép sẵn để tra cứu

**Bản sao đọc** (read model) là dữ liệu lưu sẵn cho một câu hỏi, có thể dựng lại từ nơi sở hữu. Khi mở đơn, kho gửi thông báo về việc vừa xảy ra, gọi là **sự kiện**. Bên quản lý gói lưu cặp mã đơn và mã gói để đếm.

Muốn hiện cả trạng thái giao, kho cần báo mỗi lần trạng thái đổi. Kho đánh số riêng từng lần sửa trên **một đơn** để bên nhận biết tin nào mới hơn.

**Nhất quán sau** nghĩa là nếu kho ngừng ghi một lúc, sau một khoảng trễ bản sao sẽ khớp với kho. Không có cam kết khoảng trễ dài bao lâu. Trong hình, tin mở đơn thứ hai của Lan đến muộn 30 giây.

<step-flow>
<svg viewBox="0 0 460 262" role="img" aria-labelledby="arch30-lag-t arch30-lag-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch30-lag-t">Đơn A thứ hai đến muộn</title>
<desc id="arch30-lag-d">Kho có hai đơn từ giây 0. Bản đọc chỉ đếm được một đến khi nhận sự kiện ở giây 30.</desc>
<defs><marker id="arch30-lag-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<text x="78" y="51">Kho</text><text x="78" y="157">Bản đọc</text>
<rect x="165" y="17" width="90" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="210" y="49">A₁</text><rect x="165" y="124" width="90" height="52" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="210" y="156">A₁</text>
<g data-step="1"><rect x="330" y="17" width="90" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="375" y="49">A₂</text><text x="138" y="256">Giây 0</text><path d="M138 236H418" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-lag-a)"/></g>
<g data-step="2"><rect x="138" y="204" width="266" height="22" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/></g>
<g data-step="2" data-until="2"><text x="271" y="196">Giây 29 còn thiếu một đơn</text></g>
<g data-step="3"><text x="271" y="196">Giây 30 đã đủ hai đơn</text><path d="M375 69V123" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-lag-a)"/><rect x="330" y="124" width="90" height="52" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="375" y="156">A₂</text><text x="404" y="256">Giây 30</text></g>
</g>
</svg>
<step-note data-step="1">Kho vừa ghi đơn thứ hai. Màn tra cứu vẫn dùng dữ liệu đã nhận trước đó.</step-note>
<step-note data-step="2">Tải lại trang vẫn đọc cùng bản sao vì sự kiện chưa tới.</step-note>
<step-note data-step="3">Khi nhận sự kiện, bản đọc thêm mã đơn mới nên cả hai bên cùng đếm được hai.</step-note>
</step-flow>

Giả sử nhân viên chấp nhận số đếm chậm tối đa 20 giây. Nếu bản sao chậm hơn hoặc chưa biết đã cập nhật đến đâu, hãy ghi “chưa xác nhận” và hỏi kho cho gói được chọn. Mục 4 chỉ cách kiểm tra tin còn thiếu.

> **Nguồn.** [CQRS](https://microservices.io/patterns/data/cqrs.html) tách phần xử lý thay đổi khỏi phần phục vụ truy vấn. Bài này dùng cách cập nhật bản đọc bằng sự kiện.

## 3. Con số và một phép tính thử

Kho mở A₁, B₁ rồi A₂. Bản sao nằm trong cơ sở dữ liệu bên quản lý gói, nên một câu truy vấn (SQL) dùng LEFT JOIN giữa `subscriptions` và bản sao vẫn hiện C với 0 đơn. Bảng chỉ tính lúc mở trang, chưa tính công cập nhật bản sao.

| Cách lấy số đơn | Số câu SQL | Số lần gọi kho | Số đơn A, B, C |
|---|---:|---:|---|
| JOIN trực tiếp khi còn dùng chung | 1 | 0 | 2, 1, 0 |
| Hỏi riêng từng gói | 4 | 3 | 2, 1, 0 |
| Hỏi cả lô | 2 | 1 | 2, 1, 0 |
| Đọc bản sao ở giây 29 | 1 | 0 | 1, 1, 0 |
| Đọc bản sao ở giây 30 | 1 | 0 | 2, 1, 0 |

Với N gói, một câu lấy danh sách rồi thêm N câu đếm đơn là cách truy vấn **N+1**. Nếu kho đếm cả lô bằng một câu và nhận đủ 100 mã, trang 100 gói giảm từ 101 câu xuống 2, bớt 99 câu. Nếu kho chỉ nhận 40 mã mỗi lần, cần ba lô 40, 40, 20 và một câu lấy danh sách, tổng cộng 4 câu.

Ở giây 29, một trong ba gói sai. Độ trễ của A₂ là 30 − 0 = 30 giây, vượt mức chấp nhận 20 giây đúng 10 giây. Chỉ so tổng vào cuối ngày sẽ không thấy khoảng thời gian nhân viên đã tra phải số cũ.

> **Chưa đo.** Các mốc giây là giả định. Chưa đo thời gian mạng, chi phí duy trì bản sao hay tỉ lệ nhân viên gặp số cũ trong ngày.

## 4. Mô hình hoá từng bước

Mỗi đơn có một mã riêng và thông báo mở đơn luôn giữ nguyên nội dung khi gửi lại. Bản sao chỉ thêm dòng khi mã đơn chưa có.

| Lượt | Việc xảy ra | Mã đơn trong bản sao | Số đơn A, B, C |
|---:|---|---|---|
| 1 | Nhận tin mở A₁ và B₁ | A₁, B₁ | 1, 1, 0 |
| 2 | Giây 0, kho mở A₂ nhưng tin chưa tới | A₁, B₁ | 1, 1, 0 |
| 3 | Giây 29, nhân viên tải lại | A₁, B₁ | 1, 1, 0 |
| 4 | Giây 30, nhận tin mở A₂ | A₁, B₁, A₂ | 2, 1, 0 |
| 5 | Kho gửi lại đúng tin mở A₂ | A₁, B₁, A₂ | 2, 1, 0 |

**Đổi một chi tiết.** Để tránh đếm trùng, người viết bản sao chỉ cho mỗi **mã gói** xuất hiện một lần. Ở lượt 4, gói A đã có từ lượt 1 nên bản sao bỏ qua A₂. Bây giờ dù chờ thêm một ngày và nhận lại tin ở lượt 5, Lan vẫn chỉ có một đơn trên màn hình.

<details>
<summary>Làm sao phân biệt một thông báo gửi lại với một đơn mới của cùng gói?</summary>

So mã đơn. A₁ và A₂ có cùng mã gói nhưng là hai đơn khác nhau. Hai tin về A₂ có cùng mã đơn và cùng mã gói mới là một lần gửi lại trong ví dụ này. Nếu cùng mã đơn mà khác mã gói, cần hỏi kho để xác minh.

</details>

Để phát hiện tin bị mất, kho đánh số liên tiếp cho **mọi thông báo của tất cả các đơn**. Đây là số khác với số lần sửa của từng đơn. Nếu đã nhận đủ đến 40 rồi nhận 42, ta biết đang thiếu 41. Tin ấy có thể đến muộn hoặc đã mất.

Nếu mất tin cuối thì không có tin tiếp theo để lộ chỗ thiếu. Vì vậy kho định kỳ báo số cuối của tất cả thay đổi đến thời điểm chốt. Khi bản sao đã áp dụng đủ đến số ấy, dữ liệu đầy đủ tới thời điểm đó.

Để đối chiếu, chụp danh sách cặp (mã đơn, mã gói) của kho và bản sao tại cùng một mốc. Tìm cặp có ở kho mà bản sao thiếu, rồi tìm cặp có ở bản sao mà kho thiếu. Nếu chỉ bản sao thiếu A₂, sửa bản sao, đừng tạo thêm đơn cho Lan.

## 5. Khi nào không dùng

**Hai bảng có cùng chủ.** Nếu chỉ cần lịch và giá của gói, bên quản lý gói có thể JOIN ngay hai bảng của mình. Tách thêm dịch vụ chỉ để lấy giá khiến màn hình phải chờ thêm một câu trả lời.

**Nhân viên chỉ mở một đơn để sửa địa chỉ.** Hỏi kho khi mở rồi để kho kiểm lại lúc lưu. Giữ thêm bản sao trạng thái vừa tốn công cập nhật vừa không thay được lần kiểm cuối.

**Báo cáo cũ chưa chuyển sang API được.** Khi còn chung cơ sở dữ liệu, kho có thể cho đọc một bảng ảo (view), tức truy vấn có tên do kho giữ ổn định. Thu hồi quyền khi báo cáo mới đã khớp từng gói và không còn ai đọc bảng ảo.

## 6. Tự kiểm

**1. Vì sao màn hình có thể hiện 0 cho C khi kho trả A và B, nhưng không được hiện 0 khi kho im lặng?**

<details>
<summary>Đáp án</summary>

Kho đã hứa chỉ bỏ mã có số đếm bằng 0 trong câu trả lời đầy đủ. Khi kho chưa trả lời, cả ba số đều chưa biết.

</details>

**2. Vì sao danh sách đủ ba gói và tổng đúng ba đơn vẫn có thể sai?**

<details>
<summary>Đáp án</summary>

Nếu A₂ bị ghi sang B thì A có một đơn, B có hai và tổng vẫn là ba. So từng cặp mã đơn và mã gói mới phát hiện được chỗ sai.

</details>

**3. Vì sao nhận thông báo mới nhất cách đây một giây chưa chứng minh bản sao đạt giới hạn 20 giây?**

<details>
<summary>Đáp án</summary>

Tin 42 vừa tới nhưng 41 có thể vẫn thiếu. Nếu lần gần nhất bản sao có đủ tin là lúc kho chốt cách đây 25 giây, ta chưa thể bảo đảm giới hạn 20 giây.

</details>

**Ôn lại — Bài 29. Vì sao kho chạy riêng mà vẫn có thể phải phát hành cùng nhóm làm màn hình?**

<details>
<summary>Đáp án</summary>

Nếu màn hình đọc thẳng cột trạng thái, kho bỏ cột đó thì màn hình lỗi ngay. Hai chương trình chạy riêng nhưng vẫn phải thay đổi như một khối, hiện tượng gọi là distributed monolith.

</details>

## 7. Đi sâu

- [[ds-20-saga]] — Xem cách xử lý khi một việc cần nhiều bên cùng ghi nhưng một bên thất bại.
- [[msg-16-cqrs]] — Tìm hiểu cách duy trì dữ liệu riêng cho các truy vấn thường gặp.
- [[ds-21-idempotency]] — Xem cách nhận lại cùng một thông báo mà không đếm thêm đơn.

→ **Bài 31 — Contract giữa các phần** — Nếu kho đổi cách biểu diễn gói không có đơn, làm sao để bên gọi cũ vẫn hiểu đúng?
