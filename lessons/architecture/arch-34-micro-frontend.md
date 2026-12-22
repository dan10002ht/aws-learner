# Bài 34 — Micro-frontend

## 1. Bắt đầu từ ví dụ

### 1.1 Một trang, hai nhóm cùng sửa

Ở khoá này ta làm app cho tiệm cà phê bán **gói đăng ký**: khách mua một gói, tiệm giao cà phê theo từng **kỳ** và thu tiền mỗi kỳ. Khách có một **trang tài khoản** gồm hai phần:

- **Lịch giao**: ngày giao kỳ tới và giá đơn kỳ tới. Nhóm Giao hàng phụ trách.
- **Biên lai**: số tiền đã thu từng kỳ, phí giao kỳ tới và nút tải biên lai. Nhóm Thanh toán phụ trách, vì nhóm này giữ bảng phí.

Tiệm đặt hai yêu cầu cho trang này:

1. Khi kho đổi ngày giao, chữ trên lịch phải đổi trong ngày, vì khách dựa vào đó để ở nhà nhận hàng.
2. Lịch giao có lỗi thì khách vẫn phải xem và tải được biên lai.

### 1.2 Đổi một dòng chữ mà chờ ba ngày

Kho chuyển ngày giao từ thứ Ba sang thứ Tư. Nhóm Giao hàng sửa "Giao thứ ba" thành "Giao thứ tư".

1. Hai phần nằm ở hai thư mục, gộp code không có dòng nào xung đột.
2. Nhưng cả trang tài khoản được **build**, tức đóng code thành một bản chạy duy nhất để đưa lên. Bản đó đang chứa cả phần biên lai mới của nhóm Thanh toán, còn làm dở.
3. Muốn **phát hành** (đưa bản mới tới khách), phải duyệt lại cả trang. Nhóm Giao hàng chờ ba ngày cho nhóm Thanh toán làm xong.

Yêu cầu 1 bị trượt dù hai nhóm không hề sửa chung một file. Thứ buộc hai nhóm vào nhau là bản phát hành chung, không phải code.

### 1.3 Micro-frontend là gì

**Micro-frontend là cách chia giao diện của một sản phẩm thành nhiều mảnh, mỗi mảnh do một nhóm giữ trọn và phát hành riêng, rồi ghép lại thành một trang cho khách.** Phần ghép gọi là **trang vỏ** (shell), gọi tắt là vỏ.

Hình dung một khu ẩm thực. Mỗi quầy tự nấu và tự đổi thực đơn mà không cần hỏi quầy bên cạnh. Ban quản lý giữ mặt bằng, bàn ghế và biển chỉ đường. Khách thấy một khu ăn uống, không thấy ranh giới giữa các bếp.

Áp vào trang tài khoản, khi khách mở trang:

1. Vỏ nhận yêu cầu, kiểm tra khách đã đăng nhập.
2. Vỏ hỏi server của nhóm Giao hàng lấy **mảnh lịch giao**, hỏi server của nhóm Thanh toán lấy **mảnh biên lai**.
3. Vỏ đặt hai mảnh vào bố cục trang rồi gửi cho khách.

Đổi chữ trên lịch giờ chỉ cần nhóm Giao hàng thay server của mình. Vỏ và server Thanh toán giữ nguyên.

### 1.4 Mảnh khác component thế nào

Dev hay gặp **component**: một khối giao diện dùng lại được, như ô chọn ngày. Cả hai đều là "một phần của trang", nhưng khác ở chỗ ai quyết định lúc nó đến tay khách.

| Component | Mảnh của micro-frontend |
|---|---|
| Nằm trong bản phát hành của app chứa nó | Có bản phát hành riêng |
| Đổi xong phải chờ app đó phát hành | Nhóm giữ mảnh tự phát hành |
| Chia để dùng lại hoặc cho code gọn | Chia để một nhóm làm trọn một việc nghiệp vụ |

Tách một component ra repo riêng chưa làm nó thành mảnh. Nếu vỏ vẫn lấy nó lúc build, nhóm Giao hàng vẫn chờ vỏ phát hành.

### 1.5 Câu hỏi của bài này

Nên cắt giao diện theo đường nào để mỗi nhóm thật sự tự phát hành được? Ghép mảnh ở đâu thì bản mới của nhóm Giao hàng đến tay khách mà không chờ ai? Khi một mảnh hỏng, trang còn giữ được yêu cầu 2 không?

## 2. Ý chính

**Chỉ nên tách giao diện thành mảnh khi nhóm giữ mảnh tự phát hành và tự quay lui được mà các phần còn lại vẫn chạy; điều đó do chỗ ghép quyết định, không do việc chia thư mục hay repo.** Quay lui nghĩa là đưa bản cũ trở lại khi bản mới có lỗi.

### 2.1 Cắt theo việc của khách, không theo lớp giao diện

Giao cho nhóm Giao hàng trọn việc "xem lịch nhận cà phê": chữ hiển thị, cách hiện ngày, thông báo khi khách chọn quá giờ chốt đơn (giờ cuối tiệm nhận thay đổi cho kỳ tới), và test của phần đó. Nhóm Thanh toán giữ trọn việc "xem biên lai". Nhóm Tài khoản giữ vỏ.

<svg viewBox="0 0 480 191" role="img" aria-labelledby="arch34-page-t arch34-page-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch34-page-t">Một trang, ba nhóm giữ</title><desc id="arch34-page-d">Vỏ bao cả hai cột. Mỗi nhóm giữ từ tiêu đề đến dữ liệu trong cột của mình.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="6" y="5" width="468" height="180" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="240" y="29">Vỏ · nhóm Tài khoản · đăng nhập, bố cục</text><rect x="20" y="44" width="215" height="126" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="127" y="71">Thanh toán</text><text x="127" y="108">Biên lai</text><text x="127" y="145">Tiền đã thu, phí giao</text><path d="M34 84h187" stroke="currentColor"/><rect x="245" y="44" width="215" height="126" rx="5" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="352" y="71">Giao hàng</text><text x="352" y="108">Lịch giao</text><text x="352" y="145">Ngày giao, giá đơn</text><path d="M259 84h187" stroke="currentColor"/>
</g>
</svg>

Thử kẻ đường cắt ngang thay vì dọc: một nhóm giữ mọi tiêu đề, nhóm kia giữ mọi dòng dữ liệu. Khi lịch đổi từ "ngày dự kiến" sang "ngày đã xác nhận", cả tiêu đề lẫn dòng dữ liệu cùng đổi, nên hai nhóm lại phải hẹn nhau. Cắt dọc theo việc nghiệp vụ thì thay đổi đó nằm gọn trong một cột.

Vỏ cũng phải có chủ. Nhóm Tài khoản giữ đường dẫn, kiểm tra đăng nhập, bố cục khi một mảnh không trả lời, và trực khi cả trang trắng. Không giao việc này cho ai thì lúc trang hỏng, hai nhóm đều báo "phần của tôi vẫn chạy".

> **Nguồn.** Cam Jackson, [Micro Frontends](https://martinfowler.com/articles/micro-frontends.html): định nghĩa micro-frontend qua khả năng phát hành từng phần độc lập, và đề nghị chia nhóm theo lát cắt nghiệp vụ. Trong ví dụ của bài viết, một nhóm thường giữ cả trang; bài này cố ý đặt hai mảnh trên cùng một trang để thấy chỗ chúng cản nhau.

### 2.2 Ghép ở đâu thì ai phải phát hành

Lần theo chữ "Giao thứ tư" từ lúc nhóm Giao hàng sửa tới lúc khách thấy. Có bốn chỗ ghép hay gặp:

- **Lúc build**: mảnh được đóng thành một package (như package npm), vỏ lấy package đó khi build. File khách tải vẫn chứa chữ cũ cho tới khi vỏ build lại và phát hành.
- **Server ghép HTML**: mỗi lần có khách mở trang, server của vỏ gọi server từng mảnh lấy HTML rồi ghép. Nhóm Giao hàng thay server của mình là xong.
- **iframe**: vỏ chừa một khung, trình duyệt tải trang của mảnh vào khung đó như một trang riêng. Quy tắc CSS (màu, cỡ chữ) của hai bên không lẫn nhau, nhưng khung không tự co giãn theo nội dung, và nút quay lại của trình duyệt phải được thử trên cả trang.
- **JavaScript tải lúc chạy**: vỏ tải file JavaScript của mảnh từ một địa chỉ cố định rồi gọi nó vẽ vào một vùng dành sẵn. Có thể đóng mảnh thành một thẻ HTML riêng như `<delivery-calendar>` (cơ chế web component).

| Chỗ ghép | Ai phải phát hành để khách thấy chữ mới | Cái giá |
|---|---|---|
| Lúc build | Giao hàng, rồi vỏ | Hai lịch phát hành lại buộc vào nhau |
| Server ghép HTML | Giao hàng | Vỏ phải chờ mọi mảnh trả lời (mục 4) |
| iframe | Giao hàng | Khung, cuộn trang, nút quay lại khó làm liền mạch |
| JavaScript lúc chạy | Giao hàng | CSS và biến toàn cục của hai mảnh có thể đè nhau; khách có thể tải hai bản framework (ví dụ hai bản React) |

Bẫy hay gặp: nhóm Giao hàng chuyển sang web component, nhưng file JavaScript định nghĩa thẻ `<delivery-calendar>` bị đóng vào bản build của vỏ. Khách chạy bản cũ của thẻ cho tới khi vỏ phát hành lại. Muốn biết ai quyết định ngày phát hành, hãy tìm chỗ quyết định tải file phiên bản nào.

### 2.3 Một mảnh hỏng thì trang còn hứa được gì

Biên lai của kỳ trước vẫn có nghĩa khi thiếu lịch giao. Vì vậy nếu mảnh lịch giao không về kịp, vỏ hiện biên lai kèm dòng "Lịch giao tạm gián đoạn", giữ được yêu cầu 2.

Nhưng không phải chỗ nào cũng được phép thiếu. Nếu trang cho khách xác nhận cùng lúc ngày giao mới (mảnh lịch giao) và phí giao mới (mảnh biên lai), hiện ngày mới cạnh phí cũ có thể khiến khách đồng ý nhầm. Lúc thiếu phí ứng với ngày đang chọn, phải khoá nút xác nhận. Lời hứa với khách quyết định mảnh nào được phép thiếu.

Còn một kiểu hỏng mà server không báo lỗi: nhóm Giao hàng thêm quy tắc CSS làm mờ mọi nút bị khoá trên trang, và nút tải biên lai của nhóm Thanh toán bị đổi theo. Hai nhóm cần chung bộ màu, trạng thái nút và một trang thử đặt hai mảnh cạnh nhau.

## 3. Con số và một phép tính thử

Tách mảnh có thể làm khách tải lặp code. Cả giá đơn kỳ tới (mảnh lịch giao) và tiền đã thu (mảnh biên lai) đều dùng một hàm nhỏ đổi số cent thành chuỗi có hai chữ số thập phân, ví dụ 1890 thành "18,90". Đếm byte phần thân HTML của trang ví dụ:

<svg viewBox="0 0 480 154" role="img" aria-labelledby="arch34-size-t arch34-size-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch34-size-t">Dung lượng thân HTML</title><desc id="arch34-size-d">Hai thanh có chung 371 byte. Mỗi đoạn màu cam là một bản hàm định dạng tiền, dài 57 byte.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="80" y="23">Mỗi mảnh tự mang</text><text x="411" y="23">485 byte</text><rect x="20" y="33" width="334" height="34" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="55">371</text><rect x="354" y="33" width="51" height="34" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="379" y="55">57</text><rect x="405" y="33" width="51" height="34" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="430" y="55">57</text><text x="80" y="93">Vỏ cấp một bản</text><text x="411" y="93">428 byte</text><rect x="20" y="103" width="334" height="34" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="125">371</text><rect x="354" y="103" width="51" height="34" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="379" y="125">57</text>
</g>
</svg>

1. Mỗi mảnh tự mang hàm: thân HTML dài 485 byte. Vỏ cấp một bản dùng chung: 428 byte.
2. Một bản hàm (kể cả thẻ `<script>` bao nó) là 485 − 428 = 57 byte. Phần còn lại là 485 − 2 × 57 = 371 byte.
3. Thêm mảnh thứ ba dùng cùng hàm thì vỏ cấp chung tiết kiệm 2 × 57 = 114 byte so với ba bản riêng.

Số byte giảm đi kèm một ràng buộc mới. Nếu nhóm vỏ đổi hàm sang nhận đơn vị tiền chính (18,90 thay vì 1890), mảnh cũ vẫn gửi 1890 và trang hiện số tiền gấp 100 lần. Với hai con số chỉ để đọc, cách ít ràng buộc nhất là server định dạng sẵn chuỗi tiền.

> **Chưa đo.** Đây là byte của thân HTML chưa nén trong ví dụ nhỏ, chưa tính header hay thời gian chạy. Chưa đo tốc độ hiện trang trên thiết bị thật.

## 4. Mô hình hoá từng bước

Dùng cách ghép bằng server HTML. Vỏ gọi hai server cùng lúc rồi ghép. Có hai cách viết đoạn chờ:

- **Ghép chặt**: chờ cả hai lời gọi bằng `Promise.all`. Một lời gọi lỗi là cả phép chờ lỗi, vỏ trả trang lỗi (mã 502).
- **Ghép từng chỗ**: mỗi lời gọi tự bắt lỗi của mình và trả một đoạn thay thế, như "Lịch giao tạm gián đoạn".

| Lượt | Chuyện xảy ra | Ghép chặt | Ghép từng chỗ |
|---:|---|---|---|
| 1 | Hai server chạy, lịch ghi "Giao thứ ba" | Đủ biên lai và lịch | Đủ biên lai và lịch |
| 2 | Giao hàng thay server, vỏ và Thanh toán giữ nguyên | "Giao thứ tư" | "Giao thứ tư" |
| 3 | Server Giao hàng dừng | Trang lỗi, mất cả biên lai | Biên lai và "Lịch giao tạm gián đoạn" |
| 4 | Server Giao hàng chạy lại | "Giao thứ tư" | "Giao thứ tư" |

Lượt 2 cho thấy yêu cầu 1 đã đạt: chỉ một nhóm phát hành. Lượt 3 cho thấy ghép chặt phá yêu cầu 2, dù lỗi nằm ở mảnh được phép thiếu.

**Đổi một chi tiết.** Ở lượt 3, server Giao hàng không dừng hẳn mà nhận kết nối rồi im lặng. Không có lỗi nào xảy ra, nên cả hai cách đều chờ mãi và khách nhìn trang trắng. Phải thêm **thời hạn chờ** (timeout) cho từng lời gọi, ví dụ 300 ms: quá hạn thì coi như lỗi và trả đoạn thay thế. Thêm thời hạn vào bản ghép chặt thì không đủ, vì lỗi quá hạn vẫn làm `Promise.all` thất bại và kéo mất biên lai.

<details>
<summary>Vì sao chỉ đếm số lần vỏ trả trang thành công là không đủ?</summary>

Ở cách ghép từng chỗ, vỏ vẫn trả trang thành công khi mảnh lịch giao chỉ hiện "tạm gián đoạn". Một buổi sáng không khách nào xem được lịch vẫn trông như buổi sáng bình thường. Phải đếm riêng số lần trả đoạn thay thế của từng mảnh.

</details>

## 5. Khi nào không dùng

**Kẹt một lần thì chưa cần tách.** Dấu hiệu: ca chờ ba ngày ở mục 1.2 chỉ xảy ra một lần, vì một nhánh làm dở bị gộp quá sớm. Ca mở đầu chỉ đáng tách thành mảnh nếu kiểu chờ đó lặp lại hằng tuần. Cách đơn giản hơn là giữ nhánh chính luôn phát hành được và giấu phần chưa xong sau **cờ tính năng** (feature flag, một công tắc bật tắt tính năng mà không cần phát hành lại). Lý do: vì phần biên lai mới nằm sau cờ tính năng, nhóm Giao hàng phát hành bản sửa chữ ngay mà khách không thấy phần làm dở, khỏi phải nuôi thêm server và vỏ.

**Hai phần luôn đổi cùng một biểu mẫu thì giữ một chủ.** Dấu hiệu: mỗi lần đổi ngày giao đều phải đổi phí giao trên cùng nút xác nhận. Cách đơn giản hơn là để một nhóm giữ cả thao tác xác nhận, gồm ngày lẫn phí. Lý do: tách thành hai bản phát hành buộc phải thử thêm ca ngày mới đi với phí cũ.

**Chỉ muốn trang nhẹ hơn thì tải lười.** Dấu hiệu: mục tiêu duy nhất là bớt JavaScript ở lần mở đầu. Cách đơn giản hơn là chỉ tải code lịch giao khi khách mở phần đó, rồi đo lại. Lý do: việc này làm được trong một bản phát hành, giữ một bản framework, không thêm vỏ.

## 6. Tự kiểm

**1. Hai nhóm đã tách hai repo, build của cả hai đều qua. Vì sao nhóm Giao hàng vẫn có thể chờ ba ngày?**

<details>
<summary>Đáp án</summary>

Nếu cả hai chỉ xuất ra package để vỏ lấy lúc build, lần phát hành quyết định vẫn là của vỏ. Phải kiểm bản mà khách tải sau khi riêng nhóm Giao hàng thay đổi.

</details>

**2. Vỏ cấp chung hàm định dạng tiền tiết kiệm 57 byte. Vì sao quay lui mảnh lịch giao lại khó hơn?**

<details>
<summary>Đáp án</summary>

Mảnh lịch giao bản cũ có thể vẫn gửi số cent cho hàm mà vỏ đã đổi sang nhận đơn vị tiền chính, và hiện giá đơn sai gấp 100 lần. Phải thử cặp phiên bản đó, hoặc giữ cách gọi cũ còn chạy.

</details>

**3. Vì sao chỉ thêm thời hạn chờ vào bản ghép chặt vẫn chưa giữ được biên lai?**

<details>
<summary>Đáp án</summary>

Quá hạn chỉ làm lời gọi lỗi sớm hơn. Lỗi vẫn thoát ra `Promise.all` nên cả trang lỗi. Phải bắt lỗi ngay tại mảnh được phép thiếu và trả đoạn thay thế.

</details>

**Ôn lại — Bài 3. Coupling là mức một phần phải sửa theo khi phần khác đổi. Hai mảnh không import code của nhau, nhưng mỗi lần đổi đơn vị tiền cả hai phải sửa. Coupling có bằng không không?**

<details>
<summary>Đáp án</summary>

Không. Hai bên ngầm thoả thuận về đơn vị tiền, nên đổi một bên buộc bên kia sửa để số vẫn đúng. Đồ thị import không có cạnh nối không có nghĩa là không có phụ thuộc.

</details>

## 7. Đi sâu

- [[be-10-api-gateway-lb]] — phân biệt chỗ gom dữ liệu cho từng loại thiết bị với chỗ ghép HTML của trang.
- [[be-03-caching]] — khi nhóm Giao hàng đã thay bản mới mà khách quay lại vẫn tải file cũ.
- [[fe-09-build-deploy-perf]] — build, phát hành và tải lười phần giao diện.
- [[fe-08-testing]] — chọn bài thử cho từng mảnh và cho thao tác đi qua cả trang.

→ **Bài 35 — Fitness function** — đã thống nhất hai mảnh chỉ nói chuyện qua vỏ, làm sao phát hiện ngay lần đầu một bên import thẳng code của bên kia?
