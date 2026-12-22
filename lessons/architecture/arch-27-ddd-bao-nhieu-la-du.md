# Bài 27 — DDD bao nhiêu là đủ

## 1. Bắt đầu từ ví dụ

### 1.1 Màn danh sách và nút bỏ kỳ

Tiệm cà phê bán **gói đăng ký**: khách mua một gói, tiệm giao 6 lần, mỗi lần gọi là một **kỳ**. Khách hoặc nhân viên được bỏ một kỳ, nhưng tiệm đặt hai luật:

> Chỉ bỏ được kỳ còn đang chờ giao, khi gói đang hoạt động. Một gói không được bỏ quá 2 kỳ liền nhau.

Nhân viên dùng **màn danh sách admin**. Mỗi hàng là một gói, có năm ô: mã gói, email khách, trạng thái gói, ngày giao kế tiếp và số tiền mỗi kỳ. Cạnh mỗi hàng có nút **Bỏ kỳ**, cho chọn nhiều kỳ một lúc. Với lô nhiều kỳ, tiệm quy định cả lô cùng được nhận hoặc cùng bị từ chối, để nhân viên không phải đoán kỳ nào đã lưu.

Ở các bài trước, nhóm đã gom gói và sáu kỳ của nó thành một **aggregate**: một khối dữ liệu mà app luôn đọc chung, kiểm luật chung và lưu chung. Muốn đổi lịch, code phải gọi hàm `skip` của gói, và hàm này kiểm cả hai luật trên trước khi đổi.

### 1.2 Hai đề xuất ngược nhau

Một bạn mới vào nhóm gửi bản sửa "cho danh sách dùng aggregate giống phần còn lại". Code làm ba bước:

1. Lấy danh sách mã gói, một lần.
2. Với từng gói, đọc dòng gói, đọc sáu kỳ, đọc giá, rồi dựng lại aggregate gói.
3. Hỏi aggregate ngày giao kế tiếp và số tiền mỗi kỳ.

Màn hình ra y hệt bản cũ, kể cả ô ngày để trống ở gói đã huỷ. Nhưng với ba gói, app chạy 10 câu truy vấn thay vì 1.

Cùng tuần, một người khác đề xuất điều ngược lại: bỏ aggregate khỏi nút Bỏ kỳ, cho nút này chạy thẳng một câu `UPDATE` trên các kỳ đang chờ giao, "cho gọn". Ai đúng?

### 1.3 DDD là gì

**DDD (domain-driven design, thiết kế hướng nghiệp vụ) là cách viết code sao cho luật nghiệp vụ nằm trong các đối tượng mang tên nghiệp vụ, như gói, kỳ, tiền, và mỗi đối tượng tự kiểm luật của mình trước khi đổi dữ liệu.**

Hình dung quầy tiệm có hai thứ. Tấm bảng dán tường ghi tóm tắt các gói cho ai đi qua cũng đọc được, nhưng không ai sửa lịch trên bảng. Quyển sổ lịch thì do một người giữ. Ai muốn bỏ kỳ phải đưa yêu cầu cho người giữ sổ, người này mở đủ sáu kỳ, kiểm luật rồi mới ghi.

DDD không phải công tắc bật hoặc tắt cho cả app. Với từng thao tác, có thể chọn một trong ba mức:

1. **Truy vấn hoặc thủ tục ngắn** (transaction script): một hàm đọc dòng, kiểm, ghi, theo đúng thứ tự công việc. Không dựng đối tượng nghiệp vụ.
2. **Đối tượng giá trị**: một kiểu nhỏ như `Money` gói một phép tính mà nhiều nơi phải tính giống nhau, ví dụ cách làm tròn tiền.
3. **Aggregate**: dựng cả khối dữ liệu mà một luật cần, để luật chỉ nằm một chỗ.

### 1.4 Hàng chỉ có dữ liệu khác mô hình thiếu hành vi thế nào

Martin Fowler đặt tên **anemic domain model** (mô hình thiếu hành vi) cho kiểu code có đủ lớp Gói, Kỳ, nhưng các lớp này chỉ cho lấy và gán dữ liệu. Việc đếm kỳ đã bỏ, gán trạng thái, quyết định có lưu hay không đều do các hàm bên ngoài làm. Hàng của màn danh sách cũng chỉ có dữ liệu, nên dễ bị nhầm là cùng một lỗi.

| Hàng của màn danh sách | Mô hình thiếu hành vi |
|---|---|
| Là **bản chiếu** (projection): dữ liệu được chọn và tính sẵn cho một màn hình. | Là đối tượng nghiệp vụ được dùng để sửa lịch. |
| Không ai dùng nó để ghi, nên không có luật nào để giữ. | Luật "2 kỳ liền" nằm rải ở mọi hàm được quyền gán trạng thái. |
| Không phải lỗi. | Fowler gọi là phản mẫu (cách làm hay gặp nhưng có hại): tốn công dựng đối tượng, nhưng luật vẫn nằm rải rác ở nhiều hàm. |

Vậy câu hỏi không phải "hàng này có phương thức không", mà là "ai được dùng nó để đổi dữ liệu".

> **Nguồn.** Martin Fowler, [Anemic Domain Model](https://martinfowler.com/bliki/AnemicDomainModel.html): rút hết hành vi khỏi mô hình là phản mẫu. Ông cũng nói có những bài toán không hợp với domain model.

### 1.5 Câu hỏi của bài này

Danh sách có cần aggregate không? Nút Bỏ kỳ có bỏ được aggregate không? Và khi đã chọn mức cho từng thao tác, đặt test ở đâu để bắt đúng lỗi mà mức đó có thể gây ra?

## 2. Ý chính

**Mức DDD của mỗi thao tác do luật nó phải giữ quyết định: chỉ đọc thì dùng truy vấn, phép tính dùng chung thì dùng đối tượng giá trị, còn thao tác ghi phải giữ luật trên nhiều dữ liệu thì dùng aggregate.**

### 2.1 Danh sách: bỏ aggregate nhưng giữ Money

Ngày giao kế tiếp là ngày của kỳ đầu tiên còn chờ giao, xếp theo số kỳ. Gói không còn kỳ nào chờ thì để trống. Một câu SQL làm được việc này cho cả danh sách, không cần dựng sáu kỳ trong bộ nhớ.

Số tiền thì khác. Gói giá 1.890 cent (18,90), giảm 25%, ra 1.417,5 cent. Nếu danh sách tự cắt phần lẻ, nhân viên đọc 14,17, trong khi lúc thu tiền app dùng `Money` làm tròn lên 14,18. Vì phép làm tròn phải giống nhau ở mọi nơi, đường đọc vẫn gọi `Money` dù không dựng gói. Bấm tab để so hai cách.

<ab-toggle data-labels="Dựng gói|Đọc thẳng">
<svg viewBox="0 0 480 255" role="img" aria-labelledby="arch27-v0-t arch27-v0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch27-v0-t">Danh sách dựng lại gói</title><desc id="arch27-v0-d">Danh sách đọc gói, lịch và giá cho từng hàng rồi hỏi gói ngày giao và số tiền. Nút Bỏ kỳ cũng đi qua gói.</desc>
<defs><marker id="arch27-v0-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="10" y="20" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="85" y="47">Danh sách admin</text>
<rect x="170" y="93" width="140" height="50" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="123">Gói · 6 kỳ</text>
<rect x="330" y="20" width="140" height="44" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="400" y="47">Money</text>
<rect x="10" y="168" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="85" y="195">Nút Bỏ kỳ</text>
<path d="M160 42H240V91" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-v0-a)"/>
<path d="M310 118H400V66" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-v0-a)"/>
<path d="M160 190H240V145" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-v0-a)"/>
<text x="248" y="72" text-anchor="start" font-size="14">dựng lại × 3</text>
<text x="405" y="100" text-anchor="start" font-size="14">tính tiền</text>
<text x="248" y="182" text-anchor="start" font-size="14">kiểm luật</text>
<text x="240" y="243">3 gói: 10 câu truy vấn</text>
</g>
</svg>
<svg viewBox="0 0 480 255" role="img" aria-labelledby="arch27-v1-t arch27-v1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch27-v1-t">Danh sách đọc thẳng</title><desc id="arch27-v1-d">Danh sách lấy năm ô bằng một câu truy vấn và chỉ gọi Money để tính tiền. Nút Bỏ kỳ vẫn đi qua gói.</desc>
<defs><marker id="arch27-v1-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="10" y="20" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="85" y="47">Danh sách admin</text>
<rect x="170" y="93" width="140" height="50" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="123">Gói · 6 kỳ</text>
<rect x="330" y="20" width="140" height="44" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="400" y="47">Money</text>
<rect x="10" y="168" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="85" y="195">Nút Bỏ kỳ</text>
<path d="M160 42H328" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-v1-a)"/>
<path d="M160 190H240V145" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-v1-a)"/>
<text x="245" y="34" font-size="14">tính tiền</text>
<text x="248" y="182" text-anchor="start" font-size="14">kiểm luật</text>
<text x="240" y="243">3 gói: 1 câu truy vấn</text>
</g>
</svg>
<ab-note>Mỗi hàng phải dựng lại cả gói chỉ để đọc một ngày và một số tiền.</ab-note>
<ab-note>Danh sách không còn dựng gói. Nút Bỏ kỳ vẫn đi qua gói vì luật cần đủ sáu kỳ.</ab-note>
</ab-toggle>

### 2.2 Nút Bỏ kỳ: giữ aggregate

Luật "không bỏ quá 2 kỳ liền nhau" không trả lời được nếu chỉ nhìn kỳ đang bỏ, vì phải nhìn cả kỳ hai bên. Một câu `UPDATE ... WHERE status = 'chờ giao'` chỉ kiểm được kỳ đang chờ giao; nó không kiểm gói đang hoạt động, cũng không kiểm luật 2 kỳ liền. Mục 4 cho thấy nó để lọt chuỗi ba kỳ thế nào. Vì vậy đề xuất thứ hai sai, còn đề xuất thứ nhất thừa: danh sách không ghi gì, nên dựng gói ở đó không bảo vệ được luật nào.

Gặp một phần code lạ, dùng bốn câu hỏi sau để chọn mức. Không có ngưỡng cứng; mỗi câu chỉ cho biết nghiêng về phía nào.

| Câu hỏi | Nghiêng về truy vấn, thủ tục ngắn | Nghiêng về aggregate |
|---|---|---|
| Sau khi ghi, có bao nhiêu điều kiện phải cùng đúng? | Một điều kiện, kiểm được ngay trên dữ liệu gửi lên | Phải xét trạng thái gói, cả lịch và thứ tự thao tác |
| Những lần sửa gần đây động tới đâu? | Đổi cột hoặc phép lọc ở một chỗ | Một lần đổi luật phải sửa nhiều đường ghi |
| Phần này có làm khách chọn tiệm không? | Việc phổ thông như gửi thư | Chính sách riêng của tiệm, hay bị đổi |
| Đoán sai thì phát hiện ở đâu? | Thấy ngay trên màn hình, sửa lại được | Đã hứa với khách hoặc đã thu tiền mới thấy |

Câu thứ ba đến từ Eric Evans. Ông gọi phần nghiệp vụ làm sản phẩm khác đối thủ là **core domain** (phần cốt lõi) và khuyên dồn người giỏi cùng mô hình kỹ vào đó. Nếu khách chọn tiệm vì được bỏ kỳ và xếp lại lịch tuỳ ý, thì chính sách đổi lịch là cốt lõi. Gửi thư tới hộp thư khách là việc phổ thông, dùng dịch vụ có sẵn là đủ.

Đừng đếm bao nhiêu câu nghiêng về một phía rồi theo số đông. Một công cụ chỉ chạy cuối tháng có thể nghiêng về thủ tục ngắn ở vài câu, nhưng nó sửa lịch của hàng nghìn gói, tức ghi vào đúng dữ liệu luật bảo vệ, nên vẫn phải gọi `skip`.

> **Suy luận.** Eric Evans, [DDD Reference, mục Core Domain](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf). Bảng trên là cách áp lời khuyên ấy xuống từng thao tác, không phải bảng của Evans.

### 2.3 Đặt test ở nơi có thể làm sai

Mỗi mức có kiểu lỗi riêng, nên test cũng chia theo mức. Hình dưới gom cả đường đọc danh sách lẫn thao tác Bỏ kỳ, và phần mà mỗi loại test phủ.

<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch27-test-t arch27-test-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch27-test-t">Ba phần và bốn loại test</title><desc id="arch27-test-d">Thao tác admin gọi gói và Money, rồi lưu qua câu SQL vào database. Test domain phủ gói, test adapter phủ SQL, test use case phủ thao tác và gói với bộ lưu giả, test qua cả ứng dụng phủ hết.</desc>
<defs><marker id="arch27-test-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="10" y="20" width="140" height="48" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="80" y="49">Thao tác admin</text>
<rect x="170" y="20" width="140" height="48" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="49">Gói · Money</text>
<rect x="330" y="20" width="140" height="48" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="400" y="49">SQL · database</text>
<path d="M150 44H168" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-test-a)"/><path d="M310 44H328" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch27-test-a)"/>
<path d="M175 78V86H305V78" stroke="currentColor" fill="none"/><text x="240" y="106">test domain</text>
<path d="M335 78V86H465V78" stroke="currentColor" fill="none"/><text x="400" y="106">test adapter</text>
<path d="M15 123V131H305V123" stroke="currentColor" fill="none"/><text x="160" y="151">test use case, bộ lưu giả</text>
<path d="M15 168V176H465V168" stroke="currentColor" fill="none"/><text x="240" y="196">test qua cả ứng dụng</text>
</g>
</svg>

1. **Test domain** chỉ tạo đối tượng và gọi hàm, không cần database. Lỗi làm tròn không liên quan tới database, nên chỉ cần một test tạo `Money`, tính tiền rồi so số cent. Tương tự, gọi `skip(2)` trên lịch đã bỏ kỳ 1 và 3 phải bị từ chối.
2. **Test use case** (use case: một việc trọn vẹn người dùng yêu cầu) chạy đúng công việc người dùng yêu cầu, ở đây là thao tác Bỏ kỳ của admin. Nếu code admin quên gọi `skip`, mọi test domain vẫn xanh. Test này thay database bằng một **bộ lưu giả** ghi lại số lần lưu, gửi một lô sai và kiểm rằng không có lần lưu nào.
3. **Test adapter** kiểm phần nối app với công cụ thật, ở đây là câu SQL tìm ngày giao kế tiếp. Bộ lưu giả trả sẵn ngày đúng sẽ che lỗi SQL, nên test này phải chạy trên database thật: tạo lịch, bỏ kỳ đầu, kiểm ngày, rồi thử gói không còn kỳ chờ.

Muốn kiểm khi luật từ chối thì người dùng nhận mã HTTP nào, cần một test chạy qua cả ứng dụng.

## 3. Con số và một phép tính thử

Đếm câu truy vấn của màn danh sách với N gói. Bản dựng gói cần một câu lấy mã, rồi ba câu mỗi gói (gói, lịch, giá): 1 + 3 × N. Bản đọc thẳng cần một câu có `JOIN` và truy vấn con, không phụ thuộc N.

| Số gói N | Dựng gói | Đọc thẳng |
|---:|---:|---:|
| 3 | 1 + 3 × 3 = 10 | 1 |
| 50 | 1 + 3 × 50 = 151 | 1 |

Cách đếm thứ hai là số chỗ phải sửa khi tiệm đổi luật, ví dụ nới thành "không bỏ quá 3 kỳ liền nhau". Nếu luật nằm trong các hàm bên ngoài như mô hình thiếu hành vi, nó có mặt ở màn khách, màn admin và công cụ nhập lại lịch: 3 chỗ phải sửa, và quên một chỗ thì luật lệch nhau. Nếu luật nằm trong `skip`, chỉ 1 chỗ.

> **Chưa đo.** Từ 10 câu xuống 1 không có nghĩa màn hình nhanh gấp 10. Câu `JOIN` vẫn phải tìm kỳ phù hợp cho từng gói. Muốn kết luận về thời gian phải đo trên số gói, số kỳ và chỉ mục thật.

## 4. Mô hình hoá từng bước

Gói G đang hoạt động, đã bỏ kỳ 1 và 3. Nhân viên chọn một lô gồm kỳ 2 và kỳ 5 rồi bấm Bỏ kỳ. Kỳ 5 đứng riêng thì hợp lệ, nhưng bỏ kỳ 2 sẽ tạo chuỗi 1, 2, 3.

| Bước | Ghi thẳng bằng `UPDATE` | Qua aggregate gói |
|---:|---|---|
| 1 | Không đọc lịch | Đọc gói và sáu kỳ: bỏ 1, 3 |
| 2 | Kỳ 2 đang chờ giao: ghi bỏ | `skip(2)`: chuỗi 1, 2, 3 vượt luật, từ chối |
| 3 | Kỳ 5 đang chờ giao: ghi bỏ | Cả lô bị từ chối, không ghi gì |
| 4 | Lịch: bỏ 1, 2, 3, 5 | Lịch: bỏ 1, 3 |

Cột trái không có câu ghi nào lỗi. Bọc hai câu trong một transaction (một lần lưu hoặc ghi hết hoặc không ghi gì) cũng không cứu được, vì cả hai câu đều thành công.

**Đổi một chi tiết.** Code admin vẫn dùng aggregate, nhưng người viết gọi `skip` cho từng kỳ, gặp lỗi ở kỳ 2 thì bỏ qua và lưu phần còn lại. Kết quả: lịch thành bỏ 1, 3, 5, nhân viên thấy thông báo lỗi và nghĩ không có gì được lưu. Luật 2 kỳ liền không bị phá, nhưng luật "cả lô hoặc không gì" thì bị phá.

<details>
<summary>Test domain nào bắt được lỗi này? Nếu không có, cần test nào?</summary>

Không test domain nào bắt được, vì `skip(2)` vẫn từ chối đúng như được kiểm. Lỗi nằm ở thao tác admin, nên cần test use case: gửi lô kỳ 2 và 5 trên lịch đã bỏ 1 và 3, rồi kiểm rằng bộ lưu giả không ghi lần nào và lịch vẫn là bỏ 1, 3.

</details>

## 5. Khi nào không dùng

**Bảng tra cứu chỉ đổi cột và cách sắp xếp.** Giữ một truy vấn trả đúng các ô, test kết quả trên dữ liệu mẫu. Dựng aggregate ở đây còn có hại: nếu một gói cũ có lịch sai luật, hàm dựng gói ném lỗi và cả danh sách không hiện, trong khi người hỗ trợ đang cần chính danh sách đó để tìm gói cần sửa. Vì thế, trước khi chuyển một thao tác sang aggregate, đếm các gói cũ đang vi phạm luật và thống nhất cách xử lý.

**Nhiều nơi chỉ dùng chung một phép tính.** Tính tiền chỉ cần đơn giá, số lượng và phần trăm giảm, nên dùng `Money` hoặc một hàm thuần. Nếu màn báo giá cho khách chưa mua phải dựng gói trước, khách sẽ phải chọn cả ngày giao đầu tiên chỉ để xem giá.

**Phần code chỉ chuyển thư theo địa chỉ và tiêu đề đã chọn.** Giữ một hàm gửi cùng test adapter kiểm cách truyền tham số. Khi tiệm thêm luật ai được nhận thư, đặt luật ấy ở nơi có dữ liệu về sự đồng ý của khách, không phải dựng gói trong bộ gửi thư.

## 6. Tự kiểm

**1. Vì sao hàng của danh sách không có phương thức nào mà vẫn không phải mô hình thiếu hành vi?**

<details>
<summary>Đáp án</summary>

Không ai dùng hàng đó để đổi dữ liệu, nên không có luật nào bị đẩy ra ngoài. Mô hình thiếu hành vi là khi đối tượng được dùng để sửa lịch nhưng luật nằm ở các hàm bên ngoài.

</details>

**2. Vì sao danh sách đã bỏ aggregate mà vẫn cần test số tiền 14,18?**

<details>
<summary>Đáp án</summary>

Câu truy vấn lấy giá, còn `Money` tính tiền. Truy vấn có thể lấy sai đơn giá, hoặc code ghép có thể quên mức giảm. Test trên gói giảm 25% kiểm cả hai phần ghép lại.

</details>

**3. Vì sao bọc hai câu `UPDATE` ở mục 4 trong một transaction vẫn để lọt chuỗi 1, 2, 3?**

<details>
<summary>Đáp án</summary>

Transaction chỉ bảo đảm các câu ghi cùng thành công hoặc cùng huỷ. Cả hai câu đều thành công vì không câu nào nhìn kỳ 1 và 3. Phải có bước đọc cả lịch và kiểm luật trước khi ghi.

</details>

**Ôn lại — Bài 11. Một hàm kiểm tên mới hợp lệ rồi cập nhật một dòng. Đối tượng có phải tự biết cách lưu chính nó thì hàm này mới gọi là transaction script không?**

<details>
<summary>Đáp án</summary>

Không. Transaction script là một hàm làm từng bước theo công việc được yêu cầu, không cần đối tượng nào tự lưu. Đặt cả cách đọc và ghi lên đối tượng đại diện cho dòng là một lựa chọn khác, gọi là Active Record.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Chọn ca nào chạy với database thật và ca nào chỉ cần hàm thuần.
- [[msg-16-cqrs]] — Khi đường đọc và đường ghi ngày càng khác nhau, tách hẳn hai mô hình.
- [[sd-27-hotel-reservation]] — Phân biệt màn hiện phòng còn trống với thao tác xác nhận đặt phòng.

→ **Bài 28 — Modular monolith** — Khi phần quản lý gói, phần thu tiền và kho cùng chạy trong một app, làm sao để mỗi phần chỉ gọi được những thao tác phần kia cho phép?
