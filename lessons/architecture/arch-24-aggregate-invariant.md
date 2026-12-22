# Bài 24 — Aggregate giữ invariant

## 1. Bắt đầu từ ví dụ

### 1.1 Lịch giao cà phê của tiệm

Một tiệm cà phê bán gói đăng ký gồm 6 lần giao, mỗi lần gọi là một **kỳ**. Khách đi vắng có thể xin bỏ một kỳ trên điện thoại hoặc nhờ nhân viên làm hộ. Tiệm áp dụng cùng hai điều kiện cho cả hai cách.

- Gói phải đang hoạt động và kỳ muốn bỏ vẫn đang chờ giao. Gói tạm dừng, quá hạn thanh toán hoặc đã huỷ đều không được bỏ kỳ.
- Sau khi bỏ, lịch của gói không được có 3 kỳ bị bỏ liền nhau.

Khách có thể bỏ kỳ 1, 2 và 4 vì kỳ 3 vẫn giao, ngắt chuỗi ở giữa. Nhưng nếu đã bỏ kỳ 1 và 2 thì khách không được bỏ kỳ 3, dù ngày giao còn xa.

### 1.2 Khách không bỏ được kỳ 3 nhưng nhân viên lại bỏ được

Một khách đang có gói hoạt động, đã bỏ kỳ 1 và 2. Khách phải đi công tác thêm một tuần nên muốn bỏ cả kỳ 3.

1. Khách bấm bỏ kỳ 3 trên điện thoại. App nhìn lại hai kỳ đầu, thấy nếu chấp nhận thì cả ba kỳ đều bị bỏ nên từ chối.
2. Khách gọi cho tiệm. Màn hình của nhân viên chỉ kiểm tra kỳ 3 còn chờ giao hay không. Kỳ 3 vẫn chờ giao, nên nhân viên lưu được.
3. Khách mở lại lịch và thấy ba kỳ đầu đều đã bỏ. Tiệm vừa xác nhận một lịch mà chính tiệm không cho phép.

Một khách khác có cả sáu kỳ đang chờ giao nên được bỏ kỳ 3. Nếu chỉ nhìn kỳ 3, nhân viên thấy hai lịch giống nhau ở đúng chỗ ấy, dù câu trả lời phải khác nhau.

### 1.3 Aggregate và invariant là gì?

**Invariant là luật phải đúng sau mỗi lần thay đổi được chấp nhận.** Ngay khi app báo đã lưu, lịch không được có ba kỳ bị bỏ liền nhau. Nếu tiệm chỉ kiểm tra vào cuối ngày, khách có thể đã dựa vào lịch sai để sắp xếp chuyến đi.

**Aggregate là nhóm dữ liệu mà app phải xét và bảo vệ cùng nhau để giữ được luật đó.** Ở đây nhóm gồm gói đăng ký và sáu kỳ của nó. Ta cần biết gói có đang hoạt động không, kỳ được chọn còn chờ giao không và các kỳ bên cạnh đã bị bỏ chưa.

Hình dung tiệm có một tờ lịch giấy cho mỗi gói. Khách và nhân viên đều đưa yêu cầu cho người giữ lịch. Người này có thể xem cả tờ trước khi gạch một ngày, còn người đến nhờ chỉ được xem bản sao.

Trong code, ta chọn một đối tượng đại diện cho cả nhóm để nhận mọi yêu cầu sửa. Đối tượng này gọi là **aggregate root**, hay **gốc của nhóm**. Ở đây gói đăng ký là gốc. Khi nhân viên xin bỏ kỳ 3, gói xử lý như sau.

1. Gói từ chối nếu không còn hoạt động. Nếu còn hoạt động, gói tìm kỳ 3 trong lịch và từ chối nếu kỳ đó không tồn tại hoặc không còn chờ giao.
2. Gói thử tính xem nếu bỏ kỳ 3 thì chuỗi bị bỏ sẽ dài bao nhiêu. Vì kỳ 1 và 2 đã bỏ, chuỗi mới dài 3.
3. Gói từ chối yêu cầu và giữ nguyên lịch. Nếu chuỗi chỉ dài 1 hoặc 2, gói mới đánh dấu kỳ 3 đã bỏ để app lưu lại.

### 1.4 Aggregate khác aggregate root thế nào?

| Aggregate | Aggregate root |
|---|---|
| Cả nhóm dữ liệu phải cùng tuân theo luật. | Đối tượng đại diện nhận yêu cầu và quyết định có cho sửa hay không. |
| Gói cùng lịch sáu kỳ của gói ấy. | Gói đăng ký, nơi nhận yêu cầu “bỏ kỳ 3”. |
| Cho biết cần xem những gì để quyết định. | Cho biết phần code bên ngoài được phép yêu cầu ai thay đổi lịch. |

Kỳ 3 nằm trong nhóm vì trạng thái của nó góp phần quyết định lịch đúng hay sai. Nhưng riêng kỳ 3 không thể thay mặt cả gói nhận yêu cầu bỏ kỳ, vì nó không biết kỳ 1 và 2 đã bị bỏ.

### 1.5 Câu hỏi của bài này

Nếu đã có một hàm kiểm luật dùng chung thì vì sao vẫn cần gói đứng ra nhận yêu cầu? Làm sao để màn hình xem được lịch mà không tự sửa được? Nếu hai người cùng mở lịch trước khi ai lưu, ai bảo đảm lịch cuối cùng vẫn đúng?

## 2. Ý chính

**Mọi yêu cầu bỏ kỳ phải đi qua gói đăng ký, và app chỉ được lưu thay đổi nếu lịch dùng để kiểm luật vẫn còn nguyên ở thời điểm ghi.**

### 2.1 Phải xét cả kỳ trước và kỳ sau

Khách bỏ kỳ 1 rồi bỏ kỳ 3. Cả hai lần đều hợp lệ vì kỳ 2 ở giữa còn chờ giao. Bây giờ khách xin bỏ nốt kỳ 2.

Nếu chỉ xét kỳ trước (số nhỏ hơn), ta đếm kỳ 1 và kỳ 2 đang xét, vừa đủ 2 nên sẽ cho qua. Nhưng kỳ sau (số lớn hơn) là kỳ 3 cũng đã bị bỏ. Hình chỉ vẽ bốn kỳ đầu vì kỳ 5 và 6 vẫn chờ giao.

<svg viewBox="0 0 456 183" role="img" aria-labelledby="arch24-gap-t arch24-gap-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch24-gap-t">Kỳ 2 nối hai đoạn</title><desc id="arch24-gap-d">Hai đoạn dài một kỳ nhập thành chuỗi ba nếu bỏ kỳ 2.</desc>
<text x="148" y="23">Kỳ 1</text><rect x="114" y="35" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="148" y="59">Bỏ</text><rect x="114" y="105" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="148" y="129">Bỏ</text>
<text x="228" y="23">Kỳ 2</text><rect x="194" y="35" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="59">Giao</text><rect x="194" y="105" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="129">Bỏ</text>
<text x="308" y="23">Kỳ 3</text><rect x="274" y="35" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="308" y="59">Bỏ</text><rect x="274" y="105" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="308" y="129">Bỏ</text>
<text x="388" y="23">Kỳ 4</text><rect x="354" y="35" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="388" y="59">Giao</text><rect x="354" y="105" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="388" y="129">Giao</text>
<text x="54" y="59">Đang có</text><text x="54" y="129">Thử bỏ 2</text><path d="M228 75v24m-6-7 6 7 6-7 M114 146v7h228v-7" stroke="currentColor" fill="none" stroke-width="2"/><text x="228" y="175">3 kỳ liền nhau</text></svg>

Gói có thể kiểm bằng cách đi từ kỳ 1 đến kỳ 6 theo đúng thứ tự, tạm coi kỳ đang xét là đã bỏ. Gặp một kỳ bị bỏ thì tăng số đếm lên 1, gặp kỳ khác thì đưa số đếm về 0. Chỉ cần số đếm chạm 3 một lần là gói phải từ chối.

Phải xét theo số kỳ, dù khách bấm theo thứ tự 1, 3, 2. Ví dụ, nếu app chỉ lấy các kỳ đã bỏ, danh sách sẽ thiếu kỳ 2 đang chờ giao. Kỳ 1 và 3 đứng cạnh nhau trong danh sách ấy nhưng không liền nhau trên lịch.

> **Nguồn.** Vaughn Vernon phân biệt luật phải giữ ngay khi lưu với những thay đổi có thể theo sau trong [Effective Aggregate Design, phần I](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf).

### 2.2 Cho xem lịch mà không cho sửa trực tiếp

Dù có hàm chung kiểm luật “không bỏ quá hai kỳ liền nhau”, màn nhân viên vẫn có thể quên gọi hàm nếu được sửa trực tiếp. Vì vậy gói giữ danh sách kỳ ở chế độ riêng tư (`private`). Để bỏ kỳ, bên ngoài chỉ được gọi `skip(ky)`, tức yêu cầu gói xét số kỳ muốn bỏ.

Khi màn nhân viên cần hiển thị lịch, gói trả một **snapshot**, tức bản sao trạng thái tại thời điểm hỏi. Có hai mức sao chép dễ nhầm với nhau.

| Cách trả lịch | Nếu màn nhân viên sửa trạng thái kỳ 3 trên bản nhận được |
|---|---|
| Chỉ tạo danh sách mới, từng kỳ vẫn là đối tượng cũ | Kỳ 3 trong gói cũng đổi vì hai danh sách cùng trỏ đến một đối tượng. |
| Tạo danh sách mới và sao chép cả từng kỳ | Chỉ bản trên màn hình đổi, kỳ 3 trong gói vẫn chờ giao. |

Mỗi kỳ ở đây chỉ có số thứ tự và trạng thái dạng chữ, nên sao chép từng kỳ là đủ. Gói cũng phải sao chép từng kỳ trong danh sách truyền vào lúc tạo gói, nếu không người tạo vẫn sửa được lịch qua danh sách ban đầu.

Nếu gói sửa kỳ 2 rồi mới kiểm luật, khi từ chối nó phải trả kỳ 2 về trạng thái cũ. Nếu không, người gọi dùng tiếp gói ấy sẽ thấy lịch sai. Cách đơn giản hơn là tính thử như mục 2.1 rồi mới sửa.

Lỗi ở mục 1.2 có thể đã để lại những lịch có ba kỳ bị bỏ liền nhau. Trước khi bật kiểm luật ngay lúc đọc, tiệm cần đối chiếu các lịch này với khách, nếu không họ sẽ không mở được lịch.

> **Nguồn.** Eric Evans mô tả trách nhiệm giữ luật và giới hạn quyền truy cập các đối tượng bên trong ở mục Aggregate của [DDD Reference](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf). Martin Fowler giải thích vì sao đối tượng nên giữ cả hành vi kiểm luật trong [Anemic Domain Model](https://martinfowler.com/bliki/AnemicDomainModel.html).

### 2.3 Hai bản lịch đúng vẫn có thể ghép thành một lịch sai

Giả sử chỉ kỳ 1 đã bỏ. Nhân viên A xin bỏ kỳ 2, khách B xin bỏ kỳ 3. Cả hai cùng mở lịch trước khi ai lưu, nên mỗi người có một bản riêng của cùng một gói.

Trên bản của A, bỏ kỳ 2 tạo chuỗi dài 2. Trên bản của B, bỏ kỳ 3 chỉ tạo chuỗi dài 1 vì kỳ 2 vẫn giao. Cả hai đều đã hỏi đúng gốc của nhóm, nhưng nếu mỗi bên cứ ghi kỳ của mình thì lịch cuối cùng sẽ mất cả ba kỳ đầu.

Để phát hiện một bản lịch đã cũ, app giữ một số đếm chung cho gói gọi là **phiên bản**. Mỗi lần lưu, cơ sở dữ liệu chỉ cho ghi nếu số đã đọc vẫn khớp và tăng số ấy ngay trong cùng lần ghi. Đây là **khoá lạc quan** (Bài 15), tức cho phép cùng sửa bản riêng rồi kiểm tra khi lưu.

Ban đầu gói ở phiên bản 1. Lần bỏ kỳ 1 đưa gói lên phiên bản 2. Hình dưới theo dõi bốn kỳ đầu từ lúc A và B cùng đọc số 2.

<step-flow>
<svg viewBox="0 0 456 254" role="img" aria-labelledby="arch24-save-t arch24-save-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch24-save-t">Hai bản đọc, một phiên bản chung</title><desc id="arch24-save-d">A và B cùng đọc phiên bản 2. A lưu trước, phiên bản lên 3. B không ghi được.</desc>
<defs><marker id="arch24-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="228" y="21">Lịch giao của gói</text><rect x="130" y="32" width="196" height="36" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><g data-step="1" data-until="2"><text x="228" y="56">Phiên bản 2</text></g>
<g data-step="3"><text x="228" y="56">Phiên bản 3</text></g>
<text x="108" y="96">Kỳ 1</text><rect x="74" y="106" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="108" y="130">Bỏ</text>
<text x="188" y="96">Kỳ 2</text><g data-step="1" data-until="2"><rect x="154" y="106" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="188" y="130">Giao</text></g>
<g data-step="3"><rect x="154" y="106" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="188" y="130">Bỏ</text></g>
<text x="268" y="96">Kỳ 3</text><rect x="234" y="106" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="268" y="130">Giao</text>
<text x="348" y="96">Kỳ 4</text><rect x="314" y="106" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="348" y="130">Giao</text>
<g data-step="1" data-until="1"><rect x="12" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><rect x="248" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="110" y="233">A đọc bản 2</text><text x="346" y="233">B đọc bản 2</text></g>
<g data-step="2"><rect x="12" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><rect x="248" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="110" y="233">A bỏ kỳ 2 · bản 2</text><text x="346" y="233">B bỏ kỳ 3 · bản 2</text></g>
<g data-step="3"><path d="M188 207V149" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arch24-tip)"/><text x="117" y="181">2 = 2, lưu</text></g>
<g data-step="4"><path d="M268 207V166m-10 0h20" stroke="currentColor" stroke-width="3"/><text x="351" y="184">2 ≠ 3, dừng</text></g>
</svg>
<step-note data-step="1">A và B cùng thấy kỳ 1 đã bỏ, gói ở phiên bản 2.</step-note>
<step-note data-step="2">A thử bỏ kỳ 2, B thử bỏ kỳ 3. Mỗi người mới sửa trên bản riêng.</step-note>
<step-note data-step="3">A lưu trước. Số 2 còn khớp nên kỳ 2 được bỏ và phiên bản gói tăng lên 3.</step-note>
<step-note data-step="4">B vẫn mang số 2 trong khi gói đã lên 3. App dừng trước khi ghi kỳ 3.</step-note>
</step-flow>

Một **giao dịch (transaction)** cho phép cơ sở dữ liệu chốt hết hoặc huỷ hết các thay đổi trong đó. **Biên giao dịch** xác định những thay đổi nào phải cùng thành công.

Ở đây ta đặt việc tăng phiên bản gói và ghi các kỳ trong cùng một giao dịch. Nếu ghi kỳ 2 lỗi, app huỷ cả lần tăng phiên bản.

Nếu nhân viên đổi trạng thái kỳ mà không tăng phiên bản gói, B sẽ không biết lịch đã đổi. Dù mỗi kỳ có phiên bản riêng, kiểm phiên bản kỳ 3 cũng không cho B biết A vừa bỏ kỳ 2.

## 3. Con số và một phép tính thử

Đếm riêng việc bỏ kỳ từ hai màn hình. Ở cách đầu, màn khách giữ luật và màn nhân viên tự ghi. Ở cách sau, hai màn đều yêu cầu gói bỏ kỳ và dùng chung một nơi lưu gói.

| Đại lượng | Hai màn tự ghi | Cùng qua gói |
|---|---:|---:|
| Nơi định nghĩa luật không bỏ quá hai kỳ liền nhau | 1 | 1 |
| Nơi ghi trạng thái bỏ kỳ | 2 | 1 |
| Màn bắt buộc kiểm luật không bỏ quá hai kỳ liền nhau | 1/2 | 2/2 |

Luật vẫn nằm ở một nơi, nhưng số đường bỏ qua luật giảm từ 1 xuống 0.

Từ kỳ đang xét, đếm các kỳ trước đã bỏ liên tiếp, rồi làm tương tự với các kỳ sau. Mỗi lần đếm dừng ở kỳ đầu tiên chưa bỏ. Cộng hai số với 1 cho kỳ đang xét.

| Người xét | Kỳ trước + kỳ đang xét + kỳ sau | Kết luận |
|---|---|---|
| A xét kỳ 2 khi chỉ kỳ 1 đã bỏ | 1 + 1 + 0 = 2 | Được bỏ |
| B xét kỳ 3 trên lịch cũ | 0 + 1 + 0 = 1 | Được bỏ |
| B xét lại kỳ 3 sau khi A lưu | 2 + 1 + 0 = 3 | Phải từ chối |

> **Chưa đo.** Đây là phép đếm trên hai màn hình và một lịch giả định. Chưa đo tỉ lệ hai người sửa cùng một gói hay thời gian đọc lịch.

## 4. Mô hình hoá từng bước

Cho A và B cùng đọc phiên bản 2 như trong hình. Theo dõi riêng các kỳ đã bỏ trong lịch được lưu để thấy lúc nào app phát hiện bản cũ và lúc nào gói phát hiện vi phạm luật.

| Lượt | Việc xảy ra | Kỳ đã bỏ sau lượt này | Phiên bản gói |
|---:|---|---|---:|
| 1 | A và B cùng mở lịch | 1 | 2 |
| 2 | A thử bỏ kỳ 2, B thử bỏ kỳ 3 trên bản riêng | 1 | 2 |
| 3 | A gửi số 2, còn khớp nên lưu được | 1, 2 | 3 |
| 4 | B gửi số 2, không khớp nên chưa ghi kỳ 3 | 1, 2 | 3 |
| 5 | B đọc lại, gói từ chối vì chuỗi sẽ dài 3 | 1, 2 | 3 |

Ở lượt 4, app chỉ biết lịch đã đổi. Đến lượt 5, app mới biết bỏ thêm kỳ 3 sẽ tạo chuỗi ba kỳ bị bỏ liền nhau.

**Đổi một chi tiết.** Cho B lưu trước. Lịch ở phiên bản 3 có kỳ 1 và 3 đã bỏ. A phải đọc lại và xét kỳ 2 nằm giữa hai kỳ ấy.

<details>
<summary>Đảo thứ tự lưu có làm thay đổi người được bỏ kỳ không?</summary>

Có. B được bỏ kỳ 3, còn A bị từ chối vì 1 + 1 + 1 = 3. Nếu chỉ đếm các kỳ trước, gói sẽ tính 1 + 1 = 2 rồi cho A lưu sai, dù app đã so phiên bản đúng.

</details>

## 5. Khi nào không dùng

**Ghi chú từng kỳ dài tối đa 200 ký tự.** App có thể kiểm độ dài và lưu ghi chú riêng mà không tăng phiên bản gói. Sửa ghi chú không đổi trạng thái kỳ nên không ảnh hưởng đến quyết định bỏ kỳ.

**Mỗi gói chỉ được có một kỳ số 3.** Có thể yêu cầu cơ sở dữ liệu từ chối hai dòng trùng cả mã gói lẫn số kỳ. Cách này giữ luật ngay cả khi một nơi thêm kỳ trực tiếp, không cần tải cả lịch để dò trùng.

**Tiệm chỉ cần danh sách khách bỏ nhiều kỳ để gọi vào sáng hôm sau.** Một việc chạy mỗi tối có thể đếm rồi lập danh sách. Vì nhân viên chưa cần danh sách lúc khách bấm bỏ kỳ, ta không cần cập nhật nó trong cùng giao dịch.

## 6. Tự kiểm

**1. Nếu test cho hàm kiểm luật chỉ có ca bỏ kỳ 3 khi kỳ 1 và 2 đã bỏ, vì sao test vẫn có thể bỏ sót lỗi đếm?**

<details>
<summary>Đáp án</summary>

Hàm chỉ đếm các kỳ trước cũng từ chối đúng ca ấy. Cần thêm ca bỏ kỳ 2 khi kỳ 1 và 3 đã bỏ để biết hàm có tính cả kỳ sau hay không.

</details>

**2. Vì sao đã giữ danh sách riêng mà vẫn cần sao chép từng kỳ khi trả lịch?**

<details>
<summary>Đáp án</summary>

Hai danh sách khác nhau có thể cùng chứa một đối tượng kỳ giao. Nếu màn hình sửa đối tượng đó thì lịch bên trong gói cũng đổi mà gói chưa hề kiểm luật.

</details>

**3. Vì sao lệch phiên bản chưa đủ để kết luận khách sẽ bỏ quá hai kỳ liền nhau?**

<details>
<summary>Đáp án</summary>

Giả sử ban đầu chưa bỏ kỳ nào, A bỏ kỳ 1 và B muốn bỏ kỳ 4. B vẫn gặp bản cũ nếu A lưu trước, nhưng khi đọc lại thì kỳ 2 và 3 vẫn ngắt chuỗi nên B được bỏ kỳ 4.

</details>

**Ôn lại — Bài 23. Hai gói có cùng giá và cùng thời hạn. Có thể gộp lịch của chúng để đếm chuỗi không?**

<details>
<summary>Đáp án</summary>

Không. Mỗi gói được nhận ra bằng mã riêng, dù giá và thời hạn giống nhau. Ta chỉ đếm trên các kỳ mang cùng mã gói.

</details>

## 7. Đi sâu

- [[sd-27-hotel-reservation]] — Tìm dữ liệu cần kiểm chung khi hai khách đặt phòng trùng ngày.
- [[msg-16-cqrs]] — Tách dữ liệu cần hiện trên màn hình khỏi dữ liệu cần kiểm khi bỏ kỳ.
- [[msg-15-event-sourcing]] — Dựng lại lịch từ từng thay đổi đã xảy ra.

→ **Bài 25 — Aggregate to hay nhỏ** — Nếu người bỏ kỳ 1 và người bỏ kỳ 4 vẫn cản nhau dù cả hai yêu cầu đều hợp lệ, có nên tách lịch thành từng kỳ riêng?
