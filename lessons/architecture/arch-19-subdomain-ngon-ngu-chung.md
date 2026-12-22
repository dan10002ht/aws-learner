# Bài 19 — Subdomain và ngôn ngữ chung

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm cà phê và các việc phải làm mỗi tuần

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Mỗi kỳ có một ngày hẹn giao, khách bận thì được bỏ kỳ. Đến hạn, tiệm thu tiền của kỳ đó.

Sau khi thu, mọi việc đi theo ba luật:

- Mỗi kỳ thu tiền thành công sinh đúng một **đơn giao**.
- Kho chỉ đóng túi cho đơn giao đã có, tức là cho kỳ đã thu tiền.
- Kho in nhãn, đóng túi, rồi bàn giao túi cho bên vận chuyển. Từ lúc đó túi không còn nằm trong việc của kho.

### 1.2 Ba người, ba con số cho cùng một câu hỏi

Chiều thứ sáu, tiệm họp để quyết định ca thứ bảy cần mấy người đóng túi. Ca thứ bảy là ca cuối tuần: kho phải đóng hết mọi túi còn lại của tuần trong ca đó. Câu hỏi trên bảng là "tuần này có bao nhiêu đơn?".

1. Nhân viên chăm sóc khách mở lịch hẹn, đếm các kỳ có ngày giao trong tuần: 120.
2. Lập trình viên chạy truy vấn đếm kỳ đã thu tiền trong tuần: 96.
3. Người kho đếm túi còn phải đóng: 84, vì 12 túi đã bàn giao cho bên vận chuyển từ sáng.

Cả ba đều đếm đúng, nhưng dùng một chữ "đơn" cho ba thứ khác nhau.

Hình dưới thu nhỏ tình huống còn ba khách: khách 3 chưa trả tiền, túi của khách 2 đã bàn giao. Đếm từng hàng ra 3, 2 và 1.

<svg viewBox="0 0 360 205" role="img" aria-labelledby="arch19-a-t arch19-a-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch19-a-t">Ba cách đếm trên cùng một lịch</title><desc id="arch19-a-d">Ba kỳ có hẹn trong tuần, hai kỳ đã thu tiền, một túi còn phải đóng. Mỗi cột là một khách.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="145" y="23">Khách 1</text><text x="225" y="23">Khách 2</text><text x="305" y="23">Khách 3</text>
<text x="53" y="62">Có hẹn</text><rect x="113" y="36" width="64" height="40" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="62">Thứ hai</text><rect x="193" y="36" width="64" height="40" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="225" y="62">Thứ tư</text><rect x="273" y="36" width="64" height="40" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="305" y="62">Thứ sáu</text>
<text x="53" y="116">Đã thu</text><rect x="113" y="90" width="64" height="40" rx="5" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="116">Đã thu</text><rect x="193" y="90" width="64" height="40" rx="5" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="225" y="116">Đã thu</text>
<text x="53" y="170">Cần đóng</text><rect x="113" y="144" width="64" height="40" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="170">1 túi</text>
</g>
</svg>

### 1.3 Subdomain và ngôn ngữ chung là gì

**Domain** là lĩnh vực mà phần mềm phục vụ, ở đây là bán cà phê theo gói. **Subdomain** là một phần của lĩnh vực đó có bài toán riêng, nói được kết quả cần đạt. Xếp lịch giao, thu tiền, đóng túi, gửi thư cho khách là bốn subdomain của tiệm.

Phép thử: mất điện, nhân viên làm bằng sổ giấy mà vẫn phải biết ai đã trả tiền, túi nào còn phải đóng, nên đó là bài toán của nghiệp vụ. Còn "quản lý bảng `cycles` trong database" mất nghĩa ngay khi cất máy tính đi, nên nó không phải một subdomain.

Muốn phần mềm giải bài toán, ta phải chọn ra những khái niệm và luật cần thiết, ví dụ "kỳ có số thứ tự và ngày hẹn", "mỗi kỳ thu thành công sinh một đơn giao". Tập lựa chọn đó gọi là **mô hình** (model).

**Ngôn ngữ chung** (ubiquitous language) là bộ từ mà người làm nghiệp vụ và lập trình viên cùng dùng với đúng một nghĩa, trong cuộc họp, trong tài liệu và trong tên biến. Cuộc họp ở 1.2 hỏng vì chữ "đơn" chưa nằm trong ngôn ngữ chung: mỗi người tự gán cho nó một nghĩa.

Cách thường dùng để tạo ngôn ngữ chung gồm ba bước:

1. Gặp một chữ dùng lẫn, như "đơn", thì hỏi mỗi người họ dùng con số đó để quyết định việc gì.
2. Đặt cho mỗi nghĩa một tên riêng: "kỳ có hẹn", "kỳ đã thu", "túi cần đóng".
3. Dùng đúng các tên đó trong báo cáo, test và code, để người đọc code hiểu như người kho hiểu.

Hai khái niệm này đến từ **DDD** (Domain-Driven Design, thiết kế hướng miền): cách làm phần mềm trong đó người làm nghiệp vụ và lập trình viên cùng xây mô hình bằng ngôn ngữ chung.

### 1.4 Subdomain khác bounded context thế nào

Bài 21 sẽ học **bounded context**: một vùng trong phần mềm mà bên trong nó một mô hình và bộ từ giữ đúng một nghĩa. Hai khái niệm hay bị nhầm vì đều chia thành vùng, nhưng chia hai thứ khác nhau.

| | Subdomain | Bounded context |
|---|---|---|
| Thuộc về | Bài toán của doanh nghiệp | Lời giải, tức phần mềm ta viết |
| Có sẵn chưa | Có sẵn trước khi viết code, ta chỉ phát hiện ra | Do nhóm thiết kế quyết định |
| Trả lời câu hỏi | Tiệm phải làm tốt những việc gì | Trong phần code này, chữ "gói" nghĩa là gì |
| Phép thử | Vẫn mô tả được khi làm bằng sổ giấy | Mất đi khi không có phần mềm |
| Ví dụ ở tiệm | Thu tiền, đóng túi | Phần code Thu tiền, phần code Đóng túi |

Thường mỗi subdomain có một bounded context, nhưng không bắt buộc. Lúc tiệm chuyển từ phần mềm cũ sang mới, subdomain thu tiền có thể có hai bounded context song song: bản cũ chỉ ghi tổng dư nợ, bản mới ghi từng kỳ.

### 1.5 Câu hỏi của bài này

Tiệm có bốn subdomain. Phần nào đáng tự viết và đầu tư người giỏi, phần nào nên mua sẵn? Khi một chữ như "đơn" hay "trạng thái" mang nhiều nghĩa, làm sao phát hiện ra trước khi nó gây sai trong code?

## 2. Ý chính

**Chia nghiệp vụ thành các subdomain theo kết quả mà người làm nghiệp vụ cần, dồn công sức tự viết vào phần tạo lợi thế cho tiệm, và trong mỗi phần giữ một tên cho đúng một nghĩa từ cuộc họp tới code.**

### 2.1 Ba loại subdomain

Mỗi kỳ, tiệm rang một mẻ hạt riêng vài ngày trước ngày giao; ngày đó gọi là **ngày rang**. Giả sử tiệm hơn đối thủ ở một điểm: khách sắp đi công tác có thể báo cho tiệm, kể cả sát ngày rang, và tiệm dời kỳ đó sang sau chuyến đi, rang mẻ mới để khách về vẫn có cà phê tươi. Với giả thiết đó, ba subdomain xếp lịch giao, đóng túi và gửi thư rơi vào ba loại khác nhau.

**Phần cốt lõi** (core subdomain) là phần mà làm tốt hơn đối thủ thì tiệm thắng. Ở đây là xếp lịch giao: dời kỳ theo ngày rang và theo các kỳ khách đã bỏ. Phần này đáng để người phụ trách sản phẩm ngồi cùng lập trình viên thử từng tình huống. Nếu mua một hệ thống chỉ biết dời cả lịch đi bảy ngày, tiệm mất đúng lý do khách chọn mình.

**Phần hỗ trợ** (supporting subdomain) là việc phải làm theo cách riêng của tiệm, nhưng làm giỏi hơn không giúp tiệm thắng. Đóng túi là ví dụ: kho muốn chia phiếu đóng túi cho hai bàn theo một mẫu riêng, nên phải tự viết. Nhưng một truy vấn và vài điều kiện là đủ, không đáng đầu tư như phần cốt lõi.

**Phần phổ thông** (generic subdomain) là bài toán thị trường đã giải sẵn, tiệm chấp nhận dùng chung lời giải. Gửi thư tới hộp thư khách là ví dụ: việc này khó vận hành, nhưng thuê dịch vụ gửi thư là xong. Riêng quyết định *khi nào* báo khách là gói đã huỷ vẫn là luật của tiệm, nên tách nó ra khỏi phần mua.

> **Nguồn.** Evans, [DDD Reference, tr. 40–41](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf): dồn người giỏi vào Core Domain, tách Generic Subdomains. Ba tên core, supporting, generic theo [Domain analysis của Microsoft](https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis).

### 2.2 Một chữ đi từ cuộc họp vào code

Ngôn ngữ chung phải đi đến tận tên biến. Tiệm chốt: "kỳ" là một vị trí trong lịch của gói, có số thứ tự và ngày hẹn; thu lỗi rồi thử lại vẫn là kỳ cũ. Trong code, "kỳ" là `Cycle`, "bỏ kỳ" là `skipCycle`.

Chỗ khó thấy hơn là khi tên biến nói một nghĩa, dữ liệu bên trong mang nghĩa khác. Hàm thu tiền lấy danh sách kỳ đến hạn với kiểu sau:

```ts
type DueCycle = Subscription & { number: number; price: number };

for (const cycle of dueCycles) {
  if (cycle.status !== "active" && cycle.status !== "past_due") continue;
  // ... thu tiền kỳ cycle.number
}
```

Dấu `&` nghĩa là `DueCycle` có mọi trường của `Subscription` (gói), cộng thêm số kỳ và giá. Vì vậy `cycle.status` là trạng thái của **gói**: `active` là đang hoạt động, `past_due` là đang nợ. Nhưng biến lại tên `cycle`, nên người đọc dễ tưởng đó là trạng thái kỳ, như trong hàm bỏ kỳ, nơi kiểu `Cycle` thật có `status` là `scheduled` (chờ giao) hay `skipped` (đã bỏ).

Hậu quả đến ở lần sửa sau. Giả sử danh sách đến hạn bắt đầu lấy cả kỳ khách đã bỏ, và người sửa thêm dòng `if (cycle.status === "skipped") continue;` để bỏ qua chúng. Trạng thái gói không bao giờ là `skipped`, nên điều kiện không bao giờ đúng, và kỳ khách đã bỏ vẫn bị thu tiền. Nếu `status` khai báo là `string`, TypeScript cũng không báo lỗi.

<svg viewBox="0 0 360 217" role="img" aria-labelledby="arch19-b-t arch19-b-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch19-b-t">Cùng chữ status, hai chủ thể</title><desc id="arch19-b-d">Hàm bỏ kỳ đọc kiểu Cycle nên status là trạng thái kỳ. Hàm thu tiền đọc kiểu DueCycle nên status là trạng thái gói.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<path d="M88 49V85M88 128V164M272 49V85M272 128V164" stroke="currentColor" fill="none"/>
<rect x="7" y="6" width="162" height="43" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="33">Hàm bỏ kỳ</text>
<rect x="7" y="85" width="162" height="43" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="112">Cycle</text>
<rect x="7" y="164" width="162" height="43" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="191">Kỳ · scheduled</text><text x="125" y="147">status</text>
<rect x="191" y="6" width="162" height="43" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="272" y="33">Hàm thu tiền</text>
<rect x="191" y="85" width="162" height="43" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="272" y="112">DueCycle</text>
<rect x="191" y="164" width="162" height="43" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="272" y="191">Gói · active</text><text x="309" y="147">status</text>
</g>
</svg>

Không đổi được tên trường `status`, vì nó đến từ `Subscription &`. Cách sửa là để gói thành một trường riêng: `type DueCycle = { subscription: Subscription; number: number; price: number }`. Code phải viết `cycle.subscription.status`, nên không ai đọc nhầm chủ thể.

> **Nguồn.** Trong [DDD Reference, mục Ubiquitous Language](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf), Evans yêu cầu dùng cùng ngôn ngữ khi nói, khi vẽ và khi viết code.

### 2.3 Hỏi thế nào để nghe ra luật

Hỏi "đơn là gì?" thường nhận về một định nghĩa chung chung. Tốt hơn là đưa ra một **phản ví dụ**: một tình huống giống hệt tình huống vừa xét, chỉ đổi một chi tiết, mà có thể phải cho kết luận khác: "nhãn đã in nhưng túi còn nằm trên bàn thì còn tính là cần đóng không?". Nếu người kho hỏi lại "đã đóng chưa?", ta vừa phát hiện thiếu một mốc. Lúc đó tách "cần đóng" khỏi "chờ bàn giao" thành hai tên riêng.

## 3. Con số và một phép tính thử

Quay lại cuộc họp ở 1.2. Giả sử mỗi kỳ là một túi, 96 kỳ đã thu đều đã có đơn giao, 12 túi đã bàn giao.

- Túi còn phải đóng: 96 − 12 = 84.
- Nếu lấy số lịch hẹn làm số túi cần đóng thì thừa 120 − 84 = 36 túi: 24 kỳ chưa thu và 12 túi đã đi.

Một người đóng được 30 túi trong một ca. Ca thứ bảy phải đóng 84 túi, nên ba người là đủ vì 3 × 30 = 90. Nếu lấy nhầm con số 96, ba người thiếu 6 túi và tiệm gọi thêm người thứ tư không cần thiết. Chọn sai nghĩa chữ "đơn" làm đổi hẳn quyết định thuê người.

> **Chưa đo.** Các con số trên là tình huống giả định, chưa lấy từ dữ liệu bán hàng thật.

## 4. Mô hình hoá từng bước

Thu nhỏ tuần về năm kỳ của năm khách, mỗi kỳ một túi. Mỗi hàng ghi trạng thái của một kỳ, ba cột cuối ghi người đó có đếm kỳ ấy không.

| Kỳ của khách | Có hẹn tuần này | Đã thu tiền | Đã bàn giao | Chăm sóc khách đếm | Lập trình viên đếm | Kho đếm |
|---|---|---|---|---|---|---|
| An | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| Bình | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ |
| Chi | ✓ | ✓ | ✗ | ✓ | ✓ | ✓ |
| Dũng | ✓ | ✗ (thẻ lỗi) | ✗ | ✓ | ✗ | ✗ |
| Lan | ✓ | ✗ (chưa tới hạn) | ✗ | ✓ | ✗ | ✗ |
| **Tổng** | | | | **5** | **3** | **2** |

Ba số 5, 3, 2 trả lời ba câu hỏi: báo bao nhiêu khách nếu dời lịch, đã thu bao nhiêu kỳ, còn phải đóng bao nhiêu túi. Đặt ba tên "kỳ có hẹn", "kỳ đã thu", "túi cần đóng" thì mỗi người đọc đúng cột của mình.

**Đổi một chi tiết.** Chi mua 2 túi mỗi kỳ thay vì 1. Cột "Kho đếm" vẫn ra 2 dòng, nhưng túi cần đóng là 1 + 2 = 3. Phép đếm dòng không còn đúng. Phải cộng số túi trên từng đơn giao. Nghĩa là "túi cần đóng" không đồng nghĩa với "đơn giao chưa bàn giao", và ngôn ngữ chung phải giữ hai tên này riêng.

<details>
<summary>Chia bốn subdomain của tiệm vào ba loại, với các giả thiết ở mục 2.1.</summary>

- Xếp lịch giao: cốt lõi, vì là lý do khách chọn tiệm.
- Đóng túi: hỗ trợ, vì theo mẫu riêng nhưng chỉ phục vụ kho.
- Gửi thư: phổ thông, trừ quyết định gửi thư nào, khi nào.
- Thu tiền: phần nối với cổng thanh toán là phổ thông. Luật khi nào thử thu lại và khi nào huỷ gói là của tiệm, xếp vào hỗ trợ.

</details>

## 5. Khi nào không dùng

**Trường không có luật nào dựa vào.** Ô "ghi chú" mà không luật nào đọc thì giữ một tên ở màn hình và code là đủ.

**Tên lạ chỉ nằm ở chỗ nối với bên ngoài.** Cổng thanh toán gọi tiền đã thu là `captured`. Nếu chỉ một hàm đọc chữ đó rồi dịch sang "đã thu", giữ phép dịch và một test ở hàm đó. Đổi từ của cả tiệm theo từng nhà cung cấp chỉ bắt mọi người học lại.

**Hai báo cáo cố ý đếm khác mốc.** Báo cáo doanh thu đếm "tuần" theo ngày thu, báo cáo kho theo ngày bàn giao, và hai bên đã đồng ý như vậy. Đừng ép một định nghĩa chung, chỉ cần ghi mốc ở tiêu đề mỗi báo cáo.

## 6. Tự kiểm

**1. Gửi thư khó vận hành, cần cả đội trực. Vì sao nó vẫn có thể là phần phổ thông?**

<details>
<summary>Đáp án</summary>

Loại subdomain đo bằng lợi thế cho tiệm, không đo bằng độ khó vận hành. Thị trường đã có dịch vụ đáp ứng được, và gửi thư giỏi hơn không khiến khách chọn tiệm.

</details>

**2. Vì sao hỏi về một nhãn đã in mà túi còn trên bàn lại hữu ích hơn xin định nghĩa "đã đóng"?**

<details>
<summary>Đáp án</summary>

Tình huống đó tách hai mốc mà định nghĩa chung chung gộp lại: in nhãn và đóng túi xong. Người kho phải nói túi đó còn tính vào việc của ca hay không, nên ta biết cần lưu thêm mốc nào và cần thêm tên nào vào ngôn ngữ chung.

</details>

**3. Vì sao subdomain "thu tiền" vẫn tồn tại khi tiệm bỏ phần mềm, còn bounded context "phần code Thu tiền" thì không?**

<details>
<summary>Đáp án</summary>

Subdomain là bài toán của doanh nghiệp: dù dùng sổ giấy, tiệm vẫn phải thu đúng tiền từng kỳ. Bounded context là ranh giới trong lời giải, tức trong phần mềm ta viết, nên bỏ phần mềm thì nó mất theo.

</details>

**Ôn lại — Bài 11. Khi nào nên chuyển từ viết một thủ tục riêng cho từng thao tác (mỗi route tự đọc, tự kiểm luật, tự lưu) sang một mô hình có hành vi, tức gom dữ liệu và luật vào một đối tượng, ví dụ đối tượng gói có hàm `skip` tự kiểm luật bỏ kỳ?**

<details>
<summary>Đáp án</summary>

Khi cùng một luật, dựa trên nhiều dữ kiện, phải sửa ở nhiều thủ tục cùng lúc. Lúc đó gom dữ liệu và luật về một đối tượng có đủ dữ kiện. Nhãn "cốt lõi" một mình chưa cho biết luật đã phức tạp đến mức ấy chưa.

</details>

## 7. Đi sâu

- [[arch-21-bounded-context]] — ranh giới trong phần mềm nơi một mô hình giữ một nghĩa, phía lời giải của bảng ở mục 1.4.
- [[sd-22-email-service]] — những gì phải tự lo nếu tiệm tự vận hành gửi thư thay vì mua dịch vụ.
- [[msg-16-cqrs]] — khi kho cần một danh sách đọc riêng theo ca, còn phần ghi vẫn xử lý từng gói.

→ **Bài 20 — Event storming** — khi hai người cùng nói "đã huỷ", xếp lời kể của họ lên một trục thời gian để tìm chỗ hai nghĩa tách nhau.
