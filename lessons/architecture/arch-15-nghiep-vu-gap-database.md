# Bài 15 — Nghiệp vụ gặp database

## 1. Bắt đầu từ ví dụ

### 1.1 Mua một gói thì phải có đủ sáu ngày giao

Một tiệm cà phê bán gói đăng ký theo tuần. Mỗi lần giao gọi là một **kỳ**. Khi tiệm nhận bán một gói, khách phải thấy ngay đủ 6 kỳ, tính từ ngày bắt đầu và cách nhau 7 ngày.

Trong cơ sở dữ liệu (database), app lưu thông tin chung như số túi mỗi lần giao và thẻ thanh toán vào một dòng trong bảng gói. Mỗi ngày giao nằm ở một dòng riêng trong bảng kỳ. Cả sáu dòng này đều mang mã gói để app biết chúng thuộc lịch nào.

### 1.2 Một gói đã bán nhưng không có ngày giao

Khách nhập một ngày bắt đầu mà app không đọc được. Bản đầu của app làm ba việc theo thứ tự sau.

1. App thêm một dòng vào bảng gói. Database xác nhận đã lưu.
2. App tính ngày giao đầu tiên. Vì ngày bắt đầu sai, việc tính lịch dừng ngay ở kỳ 1.
3. Khách nhận thông báo tạo gói thất bại. Nhân viên tìm theo tên khách lại thấy một gói đã lưu với 0 kỳ.

Kiểm tra ngày trước khi ghi sẽ tránh được lỗi này. Nhưng app đang để database tự chốt ngay sau mỗi lệnh thành công (autocommit). Nếu ngày đúng mà kỳ 4 ghi lỗi, gói và ba ngày giao đầu đã được chốt. Vậy phải tính thế nào là **một lần lưu**?

### 1.3 Giao dịch và khoá lạc quan là gì?

**Giao dịch (transaction) là cách gom nhiều lần ghi để database chốt tất cả cùng nhau hoặc bỏ hết những gì vừa ghi.** Hình dung nhân viên xếp phiếu đăng ký và sáu phiếu giao vào một phong bì. Chỉ khi đủ bảy tờ nhân viên mới giao phong bì cho kho.

1. App mở một giao dịch, thêm dòng gói rồi thêm từng kỳ.
2. Nếu thêm đủ sáu kỳ, app yêu cầu database chốt giao dịch. Chỉ khi chốt thành công app mới báo đã tạo gói.
3. Nếu một lần thêm bị lỗi, app yêu cầu huỷ cả giao dịch. Những dòng vừa thêm trong giao dịch ấy cũng mất theo.

Giờ gói đã tạo đủ sáu kỳ. Nhân viên mở màn hình để đổi số túi, còn khách mở điện thoại để đổi thẻ thanh toán. Cả hai đều thấy 1 túi, thẻ A. Nhân viên lưu 3 túi trước, rồi khách gửi cả phiếu đã đổi sang thẻ B nhưng vẫn ghi 1 túi.

Nếu tiệm nhận luôn phiếu sau, lần sửa thành 3 túi biến mất. Người ta gọi lỗi một bản cũ ghi đè thay đổi đã lưu như vậy là **mất cập nhật (lost update)**.

**Khoá lạc quan (optimistic locking) là cách cho mọi người cùng sửa bản riêng, đến lúc lưu mới kiểm xem bản gốc có còn như lúc họ đọc hay không.** Tiệm đánh số mỗi lần sửa phiếu, gọi số đó là **phiên bản**. Trên app, cách làm như sau.

1. Khi mở phiếu, cả hai người đều nhận phiên bản 1, viết tắt là v1.
2. Khi nhân viên lưu, database chỉ sửa gói nếu mã gói khớp và phiên bản vẫn là 1. Trong cùng một lần ghi, database lưu 3 túi và tăng phiên bản lên 2.
3. Khách gửi phiếu mang số 1. Vì gói đã lên 2, không dòng nào khớp. App báo có **xung đột**, nghĩa là bản khách gửi đã cũ và thay đổi chưa được lưu.

### 1.4 Giao dịch khác khoá lạc quan thế nào?

| Giao dịch | Khoá lạc quan |
|---|---|
| Nếu kỳ 4 lỗi, có giữ lại gói và ba kỳ đầu không? | Nếu ai đó đã sửa gói, có cho lưu phiếu cũ nữa không? |
| App huỷ cả lần tạo nên không còn dòng nào của gói mới. | App từ chối bản cũ nên số túi vẫn là 3. |
| Bao các lần ghi trong một lần lưu. | So bản đã đọc lúc mở màn hình với bản hiện tại lúc lưu. |

Trong ví dụ đổi thẻ, mỗi người đều có thể lưu trọn phiếu trong một giao dịch riêng. Nếu không so phiên bản thì giao dịch thứ hai vẫn có thể ghi trọn cả thông tin cũ.

### 1.5 Câu hỏi của bài này

Phần code bán gói cần biết bao nhiêu về hai bảng? Ai quyết định lúc nào đã ghi đủ? Khi phát hiện phiếu cũ, app có thể tự đổi thẻ giúp khách được không?

## 2. Ý chính

**App phải xác định những thay đổi nào cần lưu cùng nhau và kiểm tra ngay lúc ghi xem dữ liệu dùng để quyết định có còn đúng không.**

### 2.1 Ai ghép bảy dòng thành một gói?

Muốn chốt đủ bảy dòng, trước hết app phải biết dòng nào thuộc cùng một gói. Nếu màn nhân viên và màn khách đều tự tìm gói, lấy các kỳ rồi xếp theo thứ tự, ta có hai nơi phải biết cách ghép cùng một lịch.

**Repository** là phần code cho phép tìm, thêm hoặc lưu gói như đang làm việc với một tập hợp các gói. Màn khách chỉ cần đưa mã gói và nhận về một gói có lịch. Phần biết cách chuyển giữa các dòng trong bảng và đối tượng trong bộ nhớ gọi là **data mapper**.

1. Repository tìm dòng gói theo mã rồi lấy sáu dòng kỳ có cùng mã.
2. Data mapper ghép các dòng thành một đối tượng gói có danh sách kỳ theo thứ tự. Khi thêm gói, nó làm chiều ngược lại, lấy thông tin chung cho dòng gói và gắn mã gói vào từng kỳ.
3. Nếu sau này tiệm đổi cách lưu ngày giao, ta sửa cách chuyển ngày ở một nơi. Hai màn hình vẫn nhận lịch như cũ.

Hai trách nhiệm này có thể nằm trong cùng một file. Nhưng dù cả hai màn đều gọi `save(goi)`, ta vẫn chưa biết app chốt bảy dòng trong một giao dịch hay bảy giao dịch.

> **Nguồn.** Martin Fowler mô tả cách truy cập đối tượng qua [Repository](https://martinfowler.com/eaaCatalog/repository.html) và việc chuyển dữ liệu giữa hai dạng qua [Data Mapper](https://martinfowler.com/eaaCatalog/dataMapper.html).

### 2.2 Ai quyết định khi nào được chốt?

**Unit of Work** là phần code theo dõi những gì cần thêm, sửa hoặc xoá trong một thao tác nghiệp vụ rồi phối hợp lưu các thay đổi ấy. Ví dụ, khi mở gói, app cần thêm gói mới và sáu kỳ.

Trong hình, mỗi khung tím bao những lần ghi được chốt cùng nhau. Kỳ 4 lỗi khi bốn dòng màu xanh đã được thêm.

<ab-toggle data-labels="Từng lệnh|Một giao dịch">
<svg viewBox="0 0 480 182" role="img" aria-labelledby="arch15-a0-t arch15-a0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-a0-t">Lỗi khi ghi kỳ 4</title><desc id="arch15-a0-d">Bốn giao dịch đã chốt trước lỗi.</desc>
<text x="240" y="21">Phạm vi mỗi giao dịch khi tạo gói</text><rect x="7" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="12" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="38" y="73">Gói</text><rect x="74" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="79" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="105" y="73">Kỳ 1</text><rect x="141" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="146" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="172" y="73">Kỳ 2</text><rect x="208" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="213" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="239" y="73">Kỳ 3</text><rect x="275" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="280" y="46" width="52" height="44" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="306" y="73">Kỳ 4</text><rect x="342" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="347" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="373" y="73">Kỳ 5</text><rect x="409" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="414" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="440" y="73">Kỳ 6</text><text x="306" y="123">Lỗi ghi</text><rect x="8" y="137" width="464" height="36" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="240" y="161">Đã chốt 1 gói và 3 kỳ</text>
</svg>
<svg viewBox="0 0 480 182" role="img" aria-labelledby="arch15-a1-t arch15-a1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-a1-t">Lỗi khi ghi kỳ 4</title><desc id="arch15-a1-d">Một giao dịch bao hết bảy lần ghi nên không còn dòng nào.</desc>
<text x="240" y="21">Phạm vi mỗi giao dịch khi tạo gói</text><rect x="6" y="35" width="468" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="12" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="38" y="73">Gói</text><rect x="79" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="105" y="73">Kỳ 1</text><rect x="146" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="172" y="73">Kỳ 2</text><rect x="213" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="239" y="73">Kỳ 3</text><rect x="280" y="46" width="52" height="44" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="306" y="73">Kỳ 4</text><rect x="347" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="373" y="73">Kỳ 5</text><rect x="414" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="440" y="73">Kỳ 6</text><text x="306" y="123">Lỗi ghi</text><rect x="8" y="137" width="464" height="36" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="240" y="161">Sau khi huỷ còn 0 gói, 0 kỳ</text>
</svg>
<ab-note>Mỗi khung tím khép lại sau một lệnh. Hai kỳ màu vàng chưa chạy.</ab-note>
<ab-note>Khung tím bao cả lịch. Kỳ 4 lỗi kéo theo việc huỷ bốn lần ghi màu xanh.</ab-note>
</ab-toggle>

Nếu chỉ cần ghi bảy dòng này, hàm tạo gói có thể tự mở và chốt giao dịch. Giả sử tiệm còn yêu cầu giữ hàng và ghi nhận mã giảm giá ngay khi bán gói. Phần bán hàng thêm gói và sáu kỳ, phần khuyến mãi ghi nhận mã đã dùng, phần kho trừ số túi đã giữ. Unit of Work gom thay đổi từ cả ba phần để chốt một lần trong cùng database.

App chỉ nên gửi thư xác nhận sau khi chốt, vì huỷ giao dịch không thu hồi được thư. Nhưng nếu app dừng ngay sau khi chốt, khách sẽ không nhận được thư. Để có thể gửi bù, app ghi thêm một dòng “cần gửi thư” trong cùng giao dịch tạo gói. Một tiến trình chạy nền đọc dòng đó và gửi thư sau khi giao dịch đã chốt.

> **Nguồn.** Martin Fowler giải thích việc theo dõi thay đổi trong [Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html). [Tài liệu giao dịch của hệ quản trị cơ sở dữ liệu SQLite](https://www.sqlite.org/lang_transaction.html) mô tả cách chốt và huỷ các lần ghi.

### 2.3 Vì sao phải so phiên bản ngay trong lần ghi?

Nếu app đọc lại phiên bản rồi mới yêu cầu ghi, nhân viên có thể kịp sửa gói giữa hai việc ấy. Vì vậy app phải so và tăng phiên bản ngay trong cùng một **câu ghi**, tức câu SQL dùng để thay đổi dữ liệu trong database. Khi nhân viên đổi số túi thành 3, app điền mã gói vào dấu `?` trong câu sau.

```sql
UPDATE subscriptions SET quantity = 3, version = version + 1 WHERE id = ? AND version = 1
```

Nếu phiên bản đã lên 2 thì không dòng nào khớp. Câu SQL vẫn chạy thành công nhưng sửa 0 dòng.

Trong hình, nhân viên lưu trước. Khi khách gửi bản đổi thẻ, database kiểm tra con số khách mang đến.

<svg viewBox="0 0 480 216" role="img" aria-labelledby="arch15-b1-t arch15-b1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-b1-t">Hai bản sửa từ v1</title><desc id="arch15-b1-d">Chỉ bản đổi số túi được ghi.</desc>
<text x="112" y="21">Bản đổi số túi</text><text x="368" y="21">Bản đổi thẻ</text><rect x="10" y="32" width="204" height="42" rx="7" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/><rect x="266" y="32" width="204" height="42" rx="7" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/><text x="112" y="58">3 túi · A · từ v1</text><text x="368" y="58">1 túi · B · từ v1</text><path d="M112 74V121H238 M368 74V121H242 M240 121V154" stroke="currentColor" fill="none"/><text x="59" y="105">① ghi được</text><text x="306" y="105">② v1 ≠ v2</text><path d="M309 113l16 16m0 -16l-16 16" stroke="#f43f5e" stroke-width="3"/><rect x="96" y="154" width="288" height="48" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="240" y="184">Database · 3 túi · A · v2</text>
</svg>

Mọi nơi sửa gói đều phải tăng phiên bản. Nếu màn nhân viên lưu 3 túi nhưng để nguyên số 1, bản đổi thẻ vẫn qua được phép kiểm. Ngược lại, nếu chỉ tăng số mà không so với bản đã đọc, cả hai lần ghi đều thành công và gói trở về 1 túi ở phiên bản 3.

**Khoá bi quan (pessimistic locking)** là giành quyền sửa trước khi đọc để tính toán. SQLite lưu một database trong một tệp chính và mỗi lúc chỉ cho một bên ghi. Nếu app giữ quyền ghi suốt lúc khách chọn thẻ, người sửa gói khác trong cùng tệp cũng có thể phải chờ hoặc nhận lỗi báo database đang bận. Khoá bi quan phù hợp hơn khi app có thể đọc, tính và ghi ngay.

> **Nguồn.** Martin Fowler mô tả [Optimistic Offline Lock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html). SQLite giải thích [cách các lần ghi lần lượt diễn ra](https://www.sqlite.org/isolation.html) và [cách đếm số dòng thay đổi](https://www.sqlite.org/c3ref/changes.html).

## 3. Con số và một phép tính thử

Giả sử mỗi dòng được thêm bằng một lần ghi và app huỷ giao dịch đang mở ngay khi gặp lỗi. Đếm riêng từng lần tạo gói, bắt đầu từ hai bảng trống.

| Đại lượng | Chốt từng dòng | Chốt cả gói |
|---|---:|---:|
| Số lần thêm khi thành công | 1 + 6 = 7 | 1 + 6 = 7 |
| Số giao dịch được chốt khi thành công | 7 | 1 |
| Số dòng còn lại nếu tính ngày lỗi sau khi thêm gói | 1 | 0 |
| Số dòng còn lại nếu ghi kỳ 4 lỗi | 1 + 3 = 4 | 0 |

Chốt chung giảm 7 − 1 = 6 lần chốt, còn số dòng phải thêm vẫn là 7. Khi kỳ 4 lỗi, cả hai cách đều đã thêm được 4 dòng, nhưng chỉ cách thứ hai còn quyền huỷ cả 4.

> **Chưa đo.** Đây là phép đếm trên mô hình. Chưa đo thời gian ghi, thời gian chờ hay tỉ lệ hai người cùng sửa một gói.

## 4. Mô hình hoá từng bước

Quay lại việc đổi thẻ. Giả sử khách chỉ muốn đổi thẻ mặc định cho các lần sau, bất kể số túi, và trong lúc đó chưa ai khác đổi thẻ.

| Lượt | Việc xảy ra | Số dòng được sửa | Gói sau lượt này |
|---:|---|---:|---|
| 1 | Hai người cùng mở gói ở phiên bản 1 | 0 | 1 túi, A, v1 |
| 2 | Nhân viên gửi 3 túi với v1 | 1 | 3 túi, A, v2 |
| 3 | Khách gửi 1 túi và thẻ B với v1 | 0 | 3 túi, A, v2 |
| 4 | App đọc lại, thấy thẻ vẫn là A và gói còn cho đổi thẻ | 0 | 3 túi, A, v2 |
| 5 | App chỉ đổi thẻ sang B với v2 | 1 | 3 túi, B, v3 |

Một câu ghi hợp lệ có thể sửa 0 dòng mà không báo lỗi. Ở lượt 3, nếu chỉ dựa vào việc không có lỗi, app sẽ báo “đã lưu” dù thẻ vẫn là A. Khi thấy 0 dòng được sửa, app phải đọc lại theo mã gói để biết phiên bản đã đổi hay gói đã bị xoá.

**Đổi một chi tiết.** Phiếu khách gửi ở lượt 3 còn xác nhận thanh toán cho đúng 1 túi bằng thẻ B. Đến lượt 4, app thấy số túi đã tăng lên 3 nên phải dừng để khách xác nhận lại số tiền.

<details>
<summary>Vì sao không lấy phiên bản 2 gắn vào phiếu cũ rồi gửi lại?</summary>

Phiếu cũ vẫn ghi 1 túi. Gắn số 2 vào đó sẽ khiến database tin rằng khách vừa xem bản 3 túi và chủ động đổi về 1. App chỉ nên thử lại khi ý định ban đầu còn đúng và phải giới hạn số lần thử, vì nếu gói liên tục bị sửa thì app có thể lặp mãi.

</details>

## 5. Khi nào không dùng

**Báo cáo chỉ đếm số gói theo tháng.** Hãy để database đếm rồi trả về tổng từng tháng. Dựng từng gói qua repository sẽ kéo theo cả lịch mà báo cáo không dùng.

**Một thao tác chỉ thêm một dòng.** Nếu một câu ghi đã làm đủ việc, SQLite tự đặt câu đó trong một giao dịch. Thêm Unit of Work riêng không giúp huỷ thêm được thay đổi nào.

**Tiệm đếm số lần mở trang.** Mỗi lần mở đều cần được cộng, nên hãy tăng trực tiếp giá trị hiện tại bằng `SET luot_xem = luot_xem + 1`. Nếu hai người cùng mở trang mà phải gửi cùng phiên bản cũ, một lượt tăng sẽ bị từ chối.

## 6. Tự kiểm

**1. Vì sao kiểm tra ngày trước khi lưu vẫn chưa đủ?**

<details>
<summary>Đáp án</summary>

Ngày đúng vẫn có thể đi kèm lỗi ghi kỳ 4. Nếu ba kỳ đầu và gói đã chốt riêng thì app không thể huỷ chúng bằng cách huỷ lần ghi kỳ 4.

</details>

**2. Vì sao hai lần ghi diễn ra lần lượt vẫn có thể làm mất cập nhật?**

<details>
<summary>Đáp án</summary>

Khách đã đọc số túi trước khi nhân viên lưu. Dù lúc ghi không còn ai khác đang ghi, phiếu của khách vẫn chứa số túi cũ.

</details>

**3. Vì sao không thể báo đổi thẻ thành công ngay khi câu ghi kết thúc bình thường?**

<details>
<summary>Đáp án</summary>

Nếu mã gói hoặc phiên bản không còn khớp, database có thể sửa 0 dòng. Khi ấy app chưa lưu thẻ mới.

</details>

**Ôn lại — Bài 8. Tiệm chỉ cho mở lại gói khách chủ động tạm dừng. Vì sao phải phân biệt gói đó với gói ngừng giao vì còn nợ?**

<details>
<summary>Đáp án</summary>

Cả hai đều ngừng giao nhưng chỉ một gói được phép tiếp tục ngay. Cho gói còn nợ mở lại theo cùng cách sẽ bỏ qua việc xác nhận đã thu tiền.

</details>

## 7. Đi sâu

- [[msg-17-saga-outbox]] — Cách gửi bù thư khi app dừng sau lúc chốt gói.
- [[dst-19-migrations-online-schema]] — Cách thêm cột phiên bản khi nhiều bản ứng dụng vẫn đang cùng ghi.
- [[sd-27-hotel-reservation]] — Cách xử lý hai người cùng đặt một chỗ trống.

→ **Bài 16 — Vertical slice** — Khi một thay đổi đi từ biểu mẫu tới câu ghi, ta có thể đặt những phần thường sửa cùng nhau gần nhau đến đâu?
