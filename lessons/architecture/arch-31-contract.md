# Bài 31 — Contract giữa các phần

## 1. Tình huống

Sáng thứ hai, màn chăm sóc khách trắng trang ngay khi nhân viên mở đơn giao cà phê. Chiều thứ sáu, nhóm Delivery vừa đổi tên trường `status` thành `state` trong phản hồi tra đơn. Tất cả test của Delivery đều xanh, kể cả test vừa sửa để kiểm tra tên mới. Nhân viên kho dùng màn mới vẫn tra được chính đơn ấy. Làm cách nào để lần sau người đổi tên nhìn thấy lỗi ngay trong lúc kiểm tra bản sửa của mình?

## ⏸ Dừng lại — đoán trước

Bạn được thêm một phép thử vào quy trình phát hành Delivery. Phép thử nào sẽ báo đỏ đúng lúc màn cũ còn cần `status`?

- A. Kiểm tra mọi phản hồi đều khớp mô tả mới nhất do Delivery phát hành.
- B. Chạy kỳ vọng của bản màn chăm sóc khách đang dùng trên phản hồi thật của Delivery sắp phát hành.
- C. Kiểm tra số dòng trong bảng đơn trước và sau khi đổi tên trường bằng nhau.

## 2. Cơ chế

B bắt được lỗi vì người quyết định khi nào bỏ phép thử là người còn dùng tên cũ. Với A, người đổi tên có thể sửa cả mô tả lẫn code trong cùng một lần. Với C, ta thậm chí có thể bỏ hết trường trong phản hồi mà số đơn vẫn đúng.

**Contract là những cam kết mà bên gọi dựa vào để xử lý kết quả, kể cả khi lời gọi thất bại hoặc không trả lời kịp.**

### 2.1 Khi nào được nói với khách rằng đã có đơn?

Mở `labs/architecture/s4-modular/src/subscriptions/app/events.ts` và đọc hai dòng trong hàm mà `afterCommit` trả về. Ở đây Subscriptions là bên tiêu thụ (consumer), Delivery là bên cung cấp (provider). Hãy nhìn thứ tự gọi trước khi nhìn kiểu dữ liệu.

```ts
    if (event.type === "CyclePaid") deliver(id, event.number);
    await notify(email, subject(event));
```

Khi đã thu tiền, Subscriptions đưa mã gói và số kỳ cho Delivery. Hàm `deliver` ghi đơn ngay trong lời gọi rồi trả về `void`, nghĩa là bên gọi không nhận một đối tượng kết quả. Nếu SQLite từ chối ghi, lỗi thoát ra trước dòng gửi thư. Việc lưu kỳ đã hoàn tất trước đó. Bởi vậy nhân viên thấy kỳ đã thu tiền cũng chưa thể hứa với khách rằng đơn đã vào kho.

Tình huống đầu bài thêm một nhu cầu vào bản sao của s4. Nhân viên muốn tra đơn theo gói và kỳ để biết kho đang chuẩn bị hay chưa. Ta thêm hàm `lookup` cho tình huống mỗi cặp có tối đa một đơn. Đó là giả thiết của bộ dữ liệu thực hành. Bảng gốc có khoá chính trên mã đơn riêng, vẫn cho ghi hai đơn của cùng một cặp. Nếu sản phẩm cho phép tách một kỳ thành nhiều kiện, phải hỏi lại nhân viên muốn xem kiện nào trước khi quyết định trả một đối tượng.

Thử viết điều mà hai nhóm cần thống nhất dưới dạng bốn câu hỏi. Cột cuối cho thấy vì sao chỉ chia sẻ kiểu TypeScript vẫn thiếu thông tin nếu sau này chuyển sang gọi một dịch vụ qua mạng.

| Cần biết gì? | Hàm tra trong bản sao | Nếu tách thành dịch vụ |
|---|---|---|
| Dữ liệu có hình dạng nào? | Nhận mã gói và số kỳ, trả đối tượng có `status` dạng chuỗi hoặc `null` | Quy định cách mã hoá số kỳ và trường bắt buộc trong phản hồi thành công |
| Giá trị nói lên điều gì? | `preparing` là kho đang chuẩn bị, `null` là chưa tìm thấy đơn | Giữ nghĩa ấy khi đổi tên, kể cả lúc kho chưa giao cho hãng vận chuyển |
| Lỗi khác kết quả rỗng thế nào? | Lỗi truy vấn thoát ra ngoài hàm | Phân biệt lỗi tạm thời với trả lời thành công rằng chưa có đơn |
| Chờ tới khi nào? | Đọc SQLite đồng bộ, hàm không đặt hạn riêng | Thoả thuận hạn chờ và cách màn hình báo chưa xác minh được |

Giả sử màn hình dành 800 ms cho cả lượt tra, trong đó cần chừa 200 ms để dựng trang. Nếu cho phép hai lần gọi, mỗi lần 400 ms và nghỉ 100 ms ở giữa, riêng phần gọi đã tốn tối đa 900 ms. Muốn giữ hai lần gọi bằng nhau, mỗi lần chỉ còn tối đa (800 − 200 − 100) / 2 = 250 ms nếu bỏ qua chi phí khác. Hết giờ là hết ngân sách chờ của màn hình. Kho có thể vẫn đang xử lý. Hiển thị “chưa có đơn” lúc này dễ khiến nhân viên bấm tạo bù.

Trong tương tác đồng bộ, bước tiếp theo cần câu trả lời của bên kia. Dù code dùng `await`, nếu màn phải đợi kho xác nhận mới hiện trạng thái thì hai bên vẫn cần gặp nhau đúng lúc. Với tương tác bất đồng bộ, có thể nhận yêu cầu trước rồi báo kết quả sau. Khi ấy phải chỉ ra tín hiệu nào có nghĩa “đã nhận”, tín hiệu nào có nghĩa “đã tạo”, ghép chúng bằng mã nào và làm gì khi quá hạn vẫn chưa thấy kết quả. Sự kiện nội bộ ở Bài 26 trong s4 vẫn dẫn tới lời gọi trực tiếp trên đây. Không có hàng đợi nằm giữa hai dòng code.

> **Chưa đo.** Các mốc thời gian là ngân sách giả định để tập chia hạn chờ. Lab không chạy dịch vụ tra cứu qua mạng và không đo độ trễ của kho.

### 2.2 Có thể bỏ qua trường nào?

Schema là mô tả cấu trúc dữ liệu, chẳng hạn trường nào bắt buộc và kiểu nào được phép. Một bộ đọc kiểm rất chặt có thể yêu cầu đúng một khoá `status` và từ chối mọi khoá khác. Khi Delivery thêm `state`, bộ đọc ấy hỏng ngay cả lúc `status` còn nguyên. Đầu kia của vấn đề là bộ đọc nhận mọi thứ rồi biến cả lỗi thiếu trường thành một câu trả lời có vẻ hợp lệ.

Cách đọc dung nạp (tolerant reader) đặt ranh giới ngay tại quyết định của bên tiêu thụ. Màn cũ cần phân biệt chưa có đơn với có đơn đang chuẩn bị. Nó chấp nhận `null` theo thoả thuận, kiểm tra trường nó cần trên đối tượng có đơn và bỏ qua những trường khác. Đặt việc đọc ở một nơi để cả phần tiêu đề và phần chi tiết không tự nghĩ ra hai cách chữa dữ liệu thiếu.

> **Nguồn.** Trong [Tolerant Reader](https://martinfowler.com/bliki/TolerantReader.html), Martin Fowler vận dụng nguyên tắc Postel, bên gửi cẩn trọng với dữ liệu mình gửi và bên nhận rộng rãi với phần mình có thể tiếp nhận. Ian Robinson gọi việc giới hạn kiểm tra vào dữ liệu phục vụ chức năng của bên nhận là kiểm tra vừa đủ trong [Consumer-Driven Contracts](https://martinfowler.com/articles/consumerDrivenContracts.html).

Giả sử kho thêm trạng thái `held` khi cần kiểm địa chỉ. Màn chỉ in mã có thể hiện nguyên chuỗi mới. Màn có nút “cho xuất kho” lại phải tắt nút khi gặp mã chưa hiểu. Cùng đọc một trường kiểu chuỗi, hai màn phải chấp nhận tập giá trị khác nhau vì hậu quả của việc đoán sai khác nhau. Quy tắc bỏ qua trường lạ cũng không cho phép bên nhận lệnh ghi tự động lưu mọi thuộc tính người gửi đưa vào.

#### ⏸ Dừng lại — đoán trước

Màn cũ bỏ qua mọi khoá lạ. Bản mới của màn kho chỉ đọc `state`. Có nên phát hành màn kho trước, rồi cuối ngày mới cho Delivery trả thêm `state`?

<details>
<summary>Xem đáp án</summary>

Chưa được. Trong mấy giờ đầu, màn kho sẽ gặp phản hồi chỉ có `status`. Có thể đảo thứ tự phát hành hoặc dạy màn kho đọc được tên cũ trong giai đoạn chuyển tiếp. Trường hợp thứ hai phải kiểm cả dữ liệu có hai tên nhưng hai giá trị mâu thuẫn.

</details>

Đổi tab để theo đường đi từ từng trường tới đúng màn dùng nó. Cả hai cách đều đã trả `state`.

<ab-toggle data-labels="Đổi thẳng|Giữ hai tên">
<svg viewBox="0 0 480 168" role="img" aria-labelledby="arch31-a-t arch31-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch31-a-t">Hai màn tra cùng đơn</title><desc id="arch31-a-d">Trường state nối tới màn mới. Màn cũ mất dữ liệu.</desc>
<defs><marker id="arch31-a-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M171 126H264" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-a-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="9" y="20" width="162" height="44" rx="8" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/><text x="90" y="47">Thiếu status</text>
<rect x="9" y="104" width="162" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="90" y="131">state</text>
<rect x="266" y="20" width="205" height="44" rx="8" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/><text x="368.5" y="47">Màn cũ · lỗi</text>
<rect x="266" y="104" width="205" height="44" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="368.5" y="131">Màn mới · PREPARING</text>
</g>
</svg>
<svg viewBox="0 0 480 168" role="img" aria-labelledby="arch31-b-t arch31-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch31-b-t">Hai màn tra cùng đơn</title><desc id="arch31-b-d">Trường state nối tới màn mới. Màn cũ vẫn nhận status.</desc>
<defs><marker id="arch31-b-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M171 42H264" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-b-m)"/>
<path d="M171 126H264" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-b-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="9" y="20" width="162" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="90" y="47">status</text>
<rect x="9" y="104" width="162" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="90" y="131">state</text>
<rect x="266" y="20" width="205" height="44" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="368.5" y="47">Màn cũ · PREPARING</text>
<rect x="266" y="104" width="205" height="44" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="368.5" y="131">Màn mới · PREPARING</text>
</g>
</svg>
<ab-note>Đơn vẫn tồn tại. Đường đọc của màn cũ đứt ngay khi Delivery bỏ tên mà màn ấy dùng.</ab-note>
<ab-note>Hai tên cùng lấy từ một giá trị nên có thể phát hành từng màn riêng.</ab-note>
</ab-toggle>

Cách đổi này gọi là expand/contract, mở rộng giao diện rồi thu hẹp sau khi người dùng đã chuyển hết. Đầu tiên Delivery thêm trường mới mà màn cũ không buộc phải hiểu. Một khi Delivery cam kết luôn trả `state` cho đơn tìm thấy, màn mới có thể yêu cầu trường ấy. Trong thời gian chuyển, tạo cả hai từ cùng một giá trị. Đổi tên biến trong bộ nhớ không đòi hỏi sao chép cả cột trong database.

Tiếp theo, phát hành từng bên đọc và ghi nhận phiên bản nào còn hoạt động. Nhật ký cho thấy máy chủ đã gửi hai trường không cho biết trình duyệt đã đọc trường nào. Phải đối chiếu phiên bản màn với code đọc của phiên bản đó, tìm cả tác vụ chạy theo tháng và bản có thể được bật lại khi có sự cố. Cuối cùng mới bỏ tên cũ. Nếu phải lùi Delivery khi màn mới đang chạy, đích lùi an toàn là bản trả cả hai tên.

Đừng tận dụng lần đổi tên để đổi luôn nghĩa. Giả sử trước đây `preparing` chỉ xuất hiện sau khi kho nhận đơn, nay Delivery trả nó ngay khi tiếp nhận yêu cầu dù kho có thể từ chối. Mọi phép kiểm kiểu và phép so chuỗi đều qua. Muốn phát hiện, phải thử một yêu cầu đã tiếp nhận nhưng kho chưa xác nhận, rồi kiểm tra màn có hứa sai với khách không. Nếu cần biểu diễn cả hai mốc, hãy đặt tên riêng cho từng mốc.

### 2.3 Ai giữ ví dụ khiến bản sửa bị chặn?

Kiểm thử hợp đồng do bên tiêu thụ dẫn dắt (consumer-driven contract test) bắt đầu bằng một ví dụ bên tiêu thụ có thể xác nhận. Nhóm chăm sóc khách mô tả gói S7 có đơn kỳ 2 đang chuẩn bị, kỳ 3 chưa có đơn. Họ chỉ yêu cầu đọc được `status` ở kỳ 2 và nhận `null` ở kỳ 3. Nhóm kho gửi một kỳ vọng tương tự cho `state`. Delivery dựng dữ liệu đầu vào rồi chạy từng kỳ vọng với hàm sắp bàn giao.

<svg viewBox="0 0 480 226" role="img" aria-labelledby="arch31-c-t arch31-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch31-c-t">Ai kiểm tra ai?</title><desc id="arch31-c-d">Hai bên tiêu thụ gửi kỳ vọng vào bộ kiểm của Delivery. Bộ kiểm gọi bản sắp phát hành và nhận phản hồi để đối chiếu.</desc>
<defs><marker id="arch31-c-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M100 54V112H134" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-c-m)"/>
<path d="M380 54V112H346" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-c-m)"/>
<path d="M198 134V168" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-c-m)"/>
<path d="M282 170V136" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch31-c-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="8" y="10" width="184" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="100" y="37">Kỳ vọng màn cũ</text>
<rect x="288" y="10" width="184" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="380" y="37">Kỳ vọng màn mới</text>
<rect x="136" y="90" width="208" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="240" y="117">Bộ kiểm của Delivery</text>
<rect x="136" y="170" width="208" height="44" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="240" y="197">Hàm lookup thật</text>
</g>
</svg>

Đọc hình từ hai góc trên xuống. Mũi tên đi lên ở đáy là phản hồi thật để đối chiếu. Nếu thay nó bằng một đối tượng mẫu viết sẵn ở bộ kiểm, xoá `status` trong code sản phẩm sẽ chẳng làm phép thử thất bại. Nếu dùng phép so bằng toàn bộ đối tượng, chính phép thử của màn cũ lại vô tình cấm nhóm kho thêm trường.

> **Nguồn.** [Ian Robinson](https://martinfowler.com/articles/consumerDrivenContracts.html) phân biệt phần nhà cung cấp công bố với phần từng bên tiêu thụ thật sự dựa vào. [Fowler](https://martinfowler.com/bliki/TolerantReader.html) đề xuất chuyển bộ đọc cùng test cho bên gửi chạy khi xây dựng bản phát hành.

Khi hai nhóm có kho mã riêng, gắn kỳ vọng với phiên bản đã phát hành của từng bên đọc. Lúc duyệt thay đổi Delivery, chạy tập đang dùng và tập sắp dùng trong đợt đó. Nếu chỉ lấy nhánh mới nhất của màn hỗ trợ, một bản sửa chưa đến tay nhân viên cũng có thể làm biến mất phép kiểm cuối cùng bảo vệ họ. Lab dùng đối số dòng lệnh để bạn tự chọn tập này, nên bạn cũng có thể tự chứng minh hậu quả của việc chọn sai.

## 3. Con số và một phép tính thử

Hai màn nhân ba hình dạng phản hồi cho sáu cặp cần xét. Chạy `node demo.ts` ở mục 4, mỗi cặp được thử ở kỳ có đơn trước; chỉ cặp nào qua được kỳ đó mới được thử tiếp với kỳ chưa có đơn, nên hai cặp hỏng chỉ in một lỗi. Bảng ghi kết quả cho kỳ 2, nơi hai màn cần đọc tên trường.

| Delivery trả về | Màn cũ | Màn mới | Số màn đọc được kỳ 2 |
|---|---|---|---|
| Chỉ `status` | PREPARING | Thiếu hoặc sai state | 1/2 |
| Cả hai tên | PREPARING | PREPARING | 2/2 |
| Chỉ `state` | Thiếu hoặc sai status | PREPARING | 1/2 |

Có bốn cặp dùng được trong sáu cặp. Đừng diễn giải 4/6 thành xác suất một nhân viên gặp lỗi. Nếu sáng thứ hai tất cả nhân viên vẫn ở màn cũ và máy chủ đã bỏ `status`, toàn bộ lượt tra có đơn của họ đều rơi vào cùng một ô hỏng. Trình tự phát hành an toàn đi qua đúng bốn ô thành công, kể cả lúc hai màn đang cùng hoạt động.

> **Suy luận.** Nếu máy chủ còn hai phiên bản sau bộ phân tải, màn mới có thể gặp máy chỉ trả tên cũ. Trước khi bật màn mới, cần xác nhận cả máy cuối cùng đã trả được hai tên hoặc bảo đảm màn đó chỉ đi tới máy phù hợp.

Khi rà một thay đổi ở hệ khác, dùng ba câu hỏi dưới đây để quyết định có cần duy trì một phiên bản giao diện riêng hay không. Phiên bản riêng có nghĩa bên gọi chọn rõ cách hiểu cũ hay mới, còn nhà cung cấp phải phục vụ và kiểm tra cả hai trong thời gian đã hẹn.

| Câu hỏi khi xem bản sửa | Có thể giữ cùng phiên bản | Nghiêng về tách phiên bản |
|---|---|---|
| Dữ liệu cũ còn diễn đạt đúng sự thật? | Hai tên cùng chỉ trạng thái kho | Một đơn nay tách thành nhiều kiện, không có một trạng thái đại diện đúng |
| Bên đọc đang chạy nhận thêm trường được không? | Đã thử bộ đọc cũ với phản hồi mở rộng | Bộ đọc ngoài quyền cập nhật từ chối khoá lạ |
| Có kiểm soát được lúc ngừng hỗ trợ? | Thống kê được từng bản và có lịch chuyển | Đối tác có thời hạn hỗ trợ riêng, cần chọn giao diện trong thời gian dài |

## 4. Thực hành

Dùng Node từ 22.18, không cần cài thư viện. Từ gốc repo chạy hai lệnh kiểm bên cung cấp trước khi chạy bất kỳ màn nào. Lệnh thứ hai cố ý bỏ qua giai đoạn mở rộng nên trả mã thoát 1.

```sh
cd labs/architecture/arch-31-contract
export NODE_NO_WARNINGS=1
node verify.ts before old
node verify.ts final old
```

```text
before old PASS
final old FAIL S7/2 cần status=preparing
```

Mở `api.ts` để thấy hàm ghi chép từ s4 vẫn chỉ ghi đơn. Trong `provider.ts`, `fixture` dựng một database trong bộ nhớ, gọi `deliver("S7", 2)` rồi trả hàm tra cứu. Đoạn dưới nằm ngay sau câu truy vấn. Bản `final` chính là bản đổi vỡ nếu đưa ra quá sớm.

```ts
      if (!row) return null;
      const status = row.status;
      switch (version) {
        case "before": return { status };
        case "expand": return { status, state: status };
        case "final": return { state: status };
        default: throw new Error("before | expand | final");
      }
```

Tìm đoạn do phía màn cũ viết trong `consumer-contract.ts`. Phép thử đưa đúng hàm tra cứu vào, nên dòng đầu tiên cũng bắt được trường hợp tra kỳ có đơn mà nhận `null`.

```ts
  old(lookup: Lookup) {
    assert.equal(lookup("S7", 2)?.status, "preparing", "S7/2 cần status=preparing");
    assert.equal(lookup("S7", 3), null);
  },
```

Giờ chạy theo đúng lịch phát hành, rồi cho hai màn thử cả những tổ hợp ta chủ động tránh. Bốn dòng đầu dưới đây là phần kết quả của `npm test`.

```sh
npm test
node demo.ts
```

```text
before old PASS
expand old PASS
expand new PASS
final new PASS
before {"status":"preparing"}
old PREPARING / Chưa có đơn
new Thiếu hoặc sai state
expand {"status":"preparing","state":"preparing"}
old PREPARING / Chưa có đơn
new PREPARING / Chưa có đơn
final {"state":"preparing"}
old Thiếu hoặc sai status
new PREPARING / Chưa có đơn
```

**Cố ý làm hỏng.** Giữ nguyên cửa sổ terminal. Chép lab ra thư mục tạm và thay chỗ báo thiếu trường trong `clients.ts` bằng câu trả lời mặc định. Lệnh dùng Node để sửa cùng một đoạn trên macOS và Linux.

```sh
LAB=$PWD
D=$(mktemp -d)
cp *.ts package.json "$D"
cd "$D"
node -e 'const fs=require("node:fs"), f="clients.ts"; fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace(/throw new Error.*;/, "return \"Chưa có đơn\";"))'
node demo.ts | tail -3
```

```text
final {"state":"preparing"}
old Chưa có đơn / Chưa có đơn
new PREPARING / Chưa có đơn
```

**Tự tìm.** Bên trái dấu gạch là kỳ 2, bên phải là kỳ 3. Tìm hai nhánh trong `read` vừa trả cùng một chuỗi cho hai dữ kiện khác nhau. Chạy `node verify.ts final old`. Vì sao dòng báo lỗi vẫn còn trong khi màn đã thôi ném lỗi? Bộ kiểm dùng kỳ vọng viết riêng, nên việc sửa màn để che lỗi không sửa được phản hồi của Delivery. Chiều ngược lại cũng đáng nhớ, phép kiểm bên cung cấp không tự bắt được mọi lỗi do chính người viết màn đưa vào.

**Khôi phục.** Chép lại bộ đọc và kiểm tra cả tình huống bị chặn lẫn bản có thể phát hành khi còn hai màn.

```sh
cp "$LAB/clients.ts" .
node demo.ts | tail -3
node verify.ts expand both
cd "$LAB"
```

```text
final {"state":"preparing"}
old Thiếu hoặc sai status
new PREPARING / Chưa có đơn
expand old PASS
expand new PASS
```

## 5. Khi nào không dùng

**Hai bên luôn thay cùng nhau.** Nếu tìm hết chỗ gọi mà chỉ thấy một hàm nội bộ trong cùng gói triển khai, không có dữ liệu tuần tự hoá lưu lại và không thể chạy lẫn hai bản, đổi tên bằng công cụ refactor rồi chạy test tích hợp thường đủ. Giữ hai tên lúc ấy tạo thêm một câu hỏi vô ích cho người viết hàm kế tiếp.

**Dữ liệu chỉ dùng để trang trí.** Nếu màn có thể bỏ màu nhãn mà nhân viên vẫn quyết định đúng, dùng màu mặc định khi thiếu màu. Ghi màu bắt buộc trong mọi kỳ vọng sẽ khiến thay đổi giao diện chặn phát hành cả luồng tra đơn. Ngược lại, đừng dùng mặc định ấy để suy ra trạng thái kho.

**Không biết hết bên đọc.** Một tệp xuất công khai được nhiều đối tác tự tải không có danh sách đầy đủ các chương trình đang đọc. Duy trì mô tả công khai, tệp mẫu và thời hạn hỗ trợ phiên bản cũ. Chỉ dựa vào vài đối tác chịu gửi test sẽ để những người còn lại biến mất khỏi quyết định ngừng hỗ trợ.

Ngay cả khi biết đủ các bên, vẫn tốn công giữ ví dụ đúng với màn thật, chạy nhiều bản và dọn dữ liệu cũ. Một phản hồi được lưu trong bộ nhớ đệm từ hôm qua có thể chỉ mang `status`. Phải chờ nó hết hạn, xoá đúng mục hoặc duy trì bộ đọc được cả hai dạng. Nếu thông điệp được lưu để phát lại nhiều năm, ngày tắt máy chủ cũ chưa nói được ngày bỏ bộ đọc cũ.

## 6. Tự kiểm

**1. Vì sao thêm một trường tuỳ chọn vẫn có thể làm màn cũ hỏng?**

<details>
<summary>Xem đáp án</summary>

Tuỳ chọn nói rằng bên gửi có thể bỏ trường ấy. Một bộ đọc từ chối mọi khoá ngoài danh sách vẫn lỗi khi khoá xuất hiện. Thử chính bản đang chạy với phản hồi đã thêm trường mới biết nó chấp nhận hay không.

</details>

**2. Vì sao không nên đổi thời điểm trả `preparing` dù cả hai màn đều in được chữ ấy?**

<details>
<summary>Xem đáp án</summary>

Nhân viên có thể dùng chữ ấy để xác nhận kho đã nhận đơn. Trả sớm hơn sẽ thay đổi lời hứa với khách. Cần thử khoảng thời gian giữa lúc nhận yêu cầu và lúc kho nhận đơn.

</details>

**3. Vì sao `final new PASS` chưa đủ cho phép bỏ `status`?**

<details>
<summary>Xem đáp án</summary>

Lệnh đó chỉ chọn bên đọc mới. Màn cũ đang mở hoặc được khôi phục sau sự cố vẫn cần tên cũ. Phải kiểm kê bên đọc còn được hỗ trợ trước khi loại kỳ vọng của nó.

</details>

**Ôn lại — Bài 30. Ai nên viết truy vấn lấy trạng thái đơn khi màn của Subscriptions cần hiển thị nó?**

<details>
<summary>Xem đáp án</summary>

Delivery sở hữu dữ liệu đơn và cách diễn giải trạng thái. Subscriptions có thể gọi API của Delivery rồi ghép kết quả theo mã gói và kỳ. Nếu hiển thị nhiều gói, cân nhắc API lấy theo lô để tránh gọi một lần cho mỗi dòng.

</details>

## 7. Đi sâu

- [[be-05-testing]] để đặt phép kiểm hợp đồng cạnh test tích hợp và test toàn luồng.
- [[msg-12-schema-registry]] khi phải kiểm tra phiên bản nào đọc được thông điệp đã lưu.
- [[be-04-async-jobs]] khi bên gọi có thể tiếp tục trước lúc kho hoàn tất công việc.

→ **Bài 32 — Kiến trúc multi-tenant** — Nếu hai cửa hàng cùng có gói S7, làm sao bảo đảm người tra chỉ thấy đơn của cửa hàng mình?
