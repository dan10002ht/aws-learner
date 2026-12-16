# Bài 19 — Subdomain và ngôn ngữ chung

## 1. Tình huống

Cuộc họp chiều thứ sáu dừng lại ở dòng “đơn tuần này”. Người hỗ trợ khách đọc lịch hẹn và báo 120 đơn, người kho đếm phiếu cần đóng được 84, lập trình viên chạy truy vấn rồi gửi con số 96. Cả ba cùng chọn một tuần, cùng làm ở cửa hàng cà phê và đều có thể đưa ra danh sách từng khách. Người kho kéo một dòng sang cho bạn xem, khách đã trả tiền nhưng túi cà phê đã đi từ sáng sớm. Nếu chỉ được thêm một cột vào báo cáo để quyết định có gọi thêm người đóng hàng hay không, bạn sẽ ghi gì lên đầu cột?

## ⏸ Dừng lại — đoán trước

- A. Đơn hợp lệ, lấy số kỳ đã thu tiền vì cổng có lưu bằng chứng.
- B. Đơn cần đóng, kèm điều kiện để một đơn được tính vào ca này và lúc nó rời danh sách.
- C. Tổng đơn tuần này, lấy số lớn nhất để không bỏ sót khách.

## 2. Cơ chế

Chọn B. Người kho phải bố trí người cho phần việc còn lại. Một túi đã giao cho bên vận chuyển có mặt trong lịch hẹn lẫn sổ thu tiền nhưng không còn chiếm chỗ trên bàn đóng hàng. Nếu đổi câu hỏi thành “cần báo cho bao nhiêu khách về việc dời lịch?”, ta lại phải xem cả những kỳ chưa thu.

Nhìn dọc từng cột trong ví dụ thu nhỏ dưới đây. Ba kỳ của ba khách đều có hẹn trong tuần. Kho đã bàn giao túi của khách thứ hai, còn khách thứ ba chưa trả tiền. Giả sử mỗi kỳ thu thành công sinh một đơn và kho chỉ đóng hàng sau khi thu.

<svg viewBox="0 0 360 205" role="img" aria-labelledby="arch19-a-t arch19-a-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch19-a-t">Đếm trên cùng một lịch</title><desc id="arch19-a-d">Ba kỳ có hẹn trong tuần, hai kỳ đã thu, một đơn cần đóng. Mỗi cột theo một kỳ.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="145" y="23">Khách 1</text><text x="225" y="23">Khách 2</text><text x="305" y="23">Khách 3</text>
<text x="53" y="62">Có hẹn</text><rect x="113" y="36" width="64" height="40" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="62">Thứ hai</text><rect x="193" y="36" width="64" height="40" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="225" y="62">Thứ tư</text><rect x="273" y="36" width="64" height="40" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="305" y="62">Thứ sáu</text>
<text x="53" y="116">Đã thu</text><rect x="113" y="90" width="64" height="40" rx="5" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="116">Đã thu</text><rect x="193" y="90" width="64" height="40" rx="5" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="225" y="116">Đã thu</text>
<text x="53" y="170">Cần đóng</text><rect x="113" y="144" width="64" height="40" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="170">Chờ</text>
</g>
</svg>

Ba người có thể đồng ý hết về từng khách mà vẫn đếm khác nhau. Khi một câu dẫn đến ba phép đếm, người thiết kế phải tìm xem ai đang dùng con số để quyết định việc gì. Đó cũng là đầu mối để biết chỗ nào đáng dành thời gian tìm hiểu luật riêng của cửa hàng.

### 2.1 Cửa hàng làm tốt hơn đối thủ ở việc nào?

Domain là lĩnh vực hoạt động mà phần mềm phục vụ. Ở đây ta xét việc bán cà phê đặt định kỳ, từ lúc khách chọn mua tới khi có cà phê để pha. Subdomain là một phần của lĩnh vực ấy có bài toán riêng đủ rõ để nói được kết quả cần đạt. Xếp lịch cho khách là một phần như thế. Hãy thử mô tả nó cả khi mất điện, nhân viên phải dùng sổ. Họ vẫn phải biết kỳ nào được bỏ và ngày nào còn phải giao. “Quản lý bảng `cycles`” thì mất nghĩa ngay khi cất máy tính đi.

Mô hình nghiệp vụ là cách chọn ra những khái niệm và quan hệ cần thiết để giải một bài toán. Muốn tính số túi cần đóng, ta cần biết một đơn có bao nhiêu túi. Muốn biết khách có được bỏ kỳ kế tiếp, ta cần thứ tự các kỳ đã bỏ. Thiết kế hướng miền, hay Domain-Driven Design (DDD), là cách phát triển phần mềm trong đó người làm nghiệp vụ và người viết code cùng xây dựng mô hình, tập trung công sức vào phần tạo ra giá trị riêng của doanh nghiệp.

**Để quyết định đầu tư vào đâu, hãy tách từng bài toán theo kết quả người làm nghiệp vụ cần, hỏi lợi thế nằm ở luật nào rồi dùng cùng một tên cho từng khái niệm từ cuộc họp tới code.**

Phần cốt lõi (core subdomain) là phần mà làm tốt hơn đối thủ đem lại lợi thế cho doanh nghiệp. Giả sử khách chọn cửa hàng vì có thể báo đi công tác sát ngày rang mà vẫn nhận đúng lượng cà phê tươi khi về. Lúc ấy cách xếp lại lịch theo ngày rang và các kỳ đã bỏ đáng để người phụ trách sản phẩm ngồi cùng lập trình viên thử từng ca. Nếu mua một hệ thống chỉ biết dời cả lịch bảy ngày, bạn có thể mất đúng lý do khách chọn mình.

Phần hỗ trợ (supporting subdomain) là việc phải làm theo cách riêng để cửa hàng vận hành nhưng làm giỏi hơn ở đó ít giúp cửa hàng thắng đối thủ. Chẳng hạn kho đòi một bảng chia phiếu theo hai bàn đóng túi và một ca trực riêng. Viết truy vấn cùng vài điều kiện phân bàn có thể rẻ hơn ép kho đổi ca. Trước khi dành cả tháng xây bộ lập lịch nhân sự, hãy hỏi liệu quy tắc ấy có thay đổi lần nào trong năm qua.

Phần phổ thông (generic subdomain) là bài toán đã có lời giải dùng chung trên thị trường mà cửa hàng có thể chấp nhận. Chuyển thư tới hộp thư người nhận có thể cần cả đội vận hành chuyên trách. Cửa hàng có thể thuê dịch vụ chuyển thư và vẫn tự quyết định khi nào báo khách đã huỷ gói. Nếu gộp hai việc vào một mục “email”, ta dễ mua luôn quyền quyết định mà cửa hàng cần giữ.

> **Nguồn.** Eric Evans dành mục Core Domain cho việc tập trung người và công sức, mục Generic Subdomains cho việc tách phần dùng chung. Cách gọi ba loại ở đây theo ví dụ phân tích nghiệp vụ của Microsoft. [DDD Reference, tr. 40–41](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) · [Domain analysis](https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis)

Hãy đánh giá độ khó của nghiệp vụ bằng cách bỏ hạ tầng ra khỏi cuộc nói chuyện. Đưa cùng một lịch cho hai nhân viên lâu năm, hỏi “nếu đổi ngày rang sau khi khách đã bỏ hai kỳ thì sao?”. Nếu họ phải lật thoả thuận với khách, xem giờ kho chốt và tính lại những kỳ sau, phần khó ấy vẫn còn trên giấy. Nếu họ trả lời ngay nhưng code phải gọi qua năm dịch vụ để tìm ngày, bạn vừa tìm ra chi phí kỹ thuật. Chi phí ấy cần xử lý riêng.

Đọc bảng từ trên xuống khi cân nhắc một đề nghị mua phần mềm. Hai dòng đầu giúp phân loại, dòng cuối quyết định mức công sức khi phải tự viết.

| Câu hỏi | Nếu có | Nếu không |
|---|---|---|
| Thay bằng cách làm giống đối thủ có mất một lý do khách chọn ta hoặc một lợi thế chi phí riêng? | Xét là cốt lõi, giữ quyền thử và đổi luật | Kiểm xem thị trường đã giải được chưa |
| Sản phẩm sẵn có vượt qua cả ca ngoại lệ với chi phí chuyển đổi chấp nhận được? | Có thể mua phần phổ thông, thử cả đường lấy dữ liệu ra | Nếu việc chỉ phục vụ vận hành, tự làm phần hỗ trợ còn thiếu |
| Một ngoại lệ có làm đổi quyết định ở nhiều thao tác? | Thử gom dữ liệu và luật vào mô hình như Bài 11 | Bắt đầu bằng thủ tục cho từng việc rồi đo lại khi luật đổi |

Một luật mới tạo khác biệt có thể chỉ dài một dòng. Hãy đầu tư vào thử nghiệm với khách và đo kết quả trước khi thêm lớp vào code. Ngược lại, phần hỗ trợ có nhiều ngoại lệ liên quan nhau vẫn đáng dùng mô hình. Với màn sửa một dòng biết tự lưu, cách active record ở Bài 11 có thể đủ. Chỉ cân nhắc lưu chuỗi thay đổi làm nguồn dữ liệu chính khi thật sự cần dựng lại diễn biến và chấp nhận chi phí đọc lại lịch sử.

> **Suy luận.** Bảng trên là cách áp dụng cho quyết định mua hay viết. [Core Domain Charts](https://github.com/ddd-crew/core-domain-charts) gợi ý thảo luận riêng về lợi thế, độ khó vốn có của nghiệp vụ và độ phức tạp do cách cài đặt. Không thể suy ra nhãn cốt lõi từ số file hay số người trực hệ thống.

Ghi ngày và giả thiết bên cạnh nhãn. Nếu sang năm mọi nhà cung cấp đều xếp được lịch theo mẻ rang và khách ở lại vì chất lượng hạt, hãy chạy lại vài lịch khó nhất qua sản phẩm có sẵn. Khi kết quả khớp, phần từng đáng tự viết có thể chuyển thành phổ thông. Phí chuyển lịch cũ vẫn có thể khiến nhóm giữ code thêm một năm.

### 2.2 Một từ đi từ cuộc họp vào code thế nào?

Ngôn ngữ chung (ubiquitous language) là bộ từ và cách nói mà người làm nghiệp vụ cùng người phát triển dùng nhất quán trong một phạm vi công việc, kể cả khi đặt tên trong code. Trong phạm vi xếp lịch, “kỳ” chỉ một vị trí có số thứ tự và ngày đến hạn trong lịch của một gói. Lần thử thu lại vẫn thuộc kỳ cũ. Nếu hôm qua thu không được và hôm nay thử lại, hỏi số kỳ có tăng không là cách kiểm tra hai người có đang dùng cùng nghĩa.

Nhóm nói tiếng Việt và viết TypeScript bằng tiếng Anh có thể chốt một cặp tên cho mỗi nghĩa. Khi nói “bỏ qua kỳ” thì tìm `skipCycle`, “tạm dừng gói” thì tìm `pauseSubscription`. Dùng đúng cặp ấy trong yêu cầu, tên test và lúc đọc code cùng nhau. Nếu một màn gọi kỳ là `Order`, màn sau gọi là `Cycle`, người mới có thể viết thêm thao tác tạo đơn mỗi lần thử thu. Hãy đòi một ca mà hai tên cho kết quả khác nhau trước khi giữ cả hai.

> **Nguồn.** Trong [DDD Reference, mục Ubiquitous Language](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf), Evans yêu cầu dùng ngôn ngữ ấy cả khi nói, vẽ và viết code. Bảng song ngữ ở lab là cách nhóm thực hành việc đó.

Có một dấu hiệu khó thấy hơn hai tên khác nhau. Mở `s2-hexagonal/src/app/subscriptions.ts`, nhìn điều kiện trong `skipCycle`.

```ts
    if (cycle.status !== SCHEDULED) return { error: "cycle is " + cycle.status };
```

Giờ đọc điều kiện đầu vòng lặp trong `app/charge.ts`.

```ts
      if (cycle.status !== ACTIVE && cycle.status !== PAST_DUE) continue;
```

#### ⏸ Dừng lại — đoán trước

Một gói đang hoạt động có kỳ đầu đã lên lịch và đến hạn. Nếu cả hai hàm cùng đọc dữ liệu trước lúc thu, `cycle.status` ở hai điều kiện trên lần lượt là gì?

- A. Cả hai đều là `scheduled`.
- B. Lần đầu là `scheduled`, lần sau là `active`.
- C. Lần đầu là `active`, lần sau là `scheduled`.

Chọn B. Lần theo kiểu trả về của hai hàm đọc trong `app/ports.ts`. Bên trái hình lấy cả dòng kỳ. Bên phải lấy dữ liệu gói rồi ghép thêm số kỳ và giá.

<svg viewBox="0 0 360 217" role="img" aria-labelledby="arch19-b-t arch19-b-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch19-b-t">Hai đường dẫn tới status</title><desc id="arch19-b-d">Nhánh trái trả về Cycle. Nhánh phải trả về DueCycle, nhận status từ Subscription.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<path d="M88 49V85M88 128V164M272 49V85M272 128V164" stroke="currentColor" fill="none"/>
<rect x="7" y="6" width="162" height="43" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="33">orderedCycles</text>
<rect x="7" y="85" width="162" height="43" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="112">Cycle</text>
<rect x="7" y="164" width="162" height="43" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="191">Kỳ · scheduled</text><text x="125" y="147">status</text>
<rect x="191" y="6" width="162" height="43" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="272" y="33">dueCycles</text>
<rect x="191" y="85" width="162" height="43" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="272" y="112">DueCycle</text>
<rect x="191" y="164" width="162" height="43" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="272" y="191">Gói · active</text><text x="309" y="147">status</text>
</g>
</svg>

```ts
export type DueCycle = Subscription & { number: number; price: number };
```

Dấu `&` giữ các trường của `Subscription`, gồm cả `status`. Trong `adapters/sqlite.ts`, truy vấn bên phải lấy `c.number, s.*, p.price`. Nó dùng trạng thái kỳ để lọc nhưng không trả trường ấy về. Nếu đổi tên biến bên phải thành `dueCycle` mà vẫn đọc là “trạng thái kỳ”, lần sửa tiếp theo vẫn có thể so nhầm. Một cách sửa đáng thử là đặt tên trường kết quả theo chủ thể, chẳng hạn `subscriptionStatus`, rồi kiểm các nơi dùng kiểu trả về. Lab chỉ đọc code này.

### 2.3 Hỏi sao để nghe được luật mà người trong nghề coi là hiển nhiên?

Thay câu “đơn là gì?” bằng “chị chỉ giúp em đơn cuối cùng vừa gạch khỏi danh sách sáng nay được không?”. Ghi mã đơn, ai gạch, lúc nào và việc nào người đó làm ngay sau khi gạch. Nếu người kho bảo “giao rồi”, hỏi tiếp là vừa giao cho bên vận chuyển hay khách đã nhận. Hai mốc có thể cách nhau nhiều ngày.

Phản ví dụ là một ca trông giống trường hợp vừa xét nhưng phải cho kết luận khác. Giữ nguyên khách, ngày và số túi, chỉ thay việc bàn giao bằng việc in nhãn. “Nhãn đã in nhưng túi còn nằm trên bàn thì còn tính không?” Nếu người kho hỏi lại “đã đóng chưa?”, bạn vừa phát hiện thiếu một mốc. Hãy tách “cần đóng” khỏi “chờ bàn giao” rồi nhờ người ấy phân lại hai túi.

Cuối buổi, đọc ngược từ tên code thành lời và nhờ người làm ca sau lấy một trường hợp chưa ai dùng để thử. Trong app mẫu, đơn giao được tạo với `preparing`. Chưa có bằng chứng từ trạng thái đó để biết túi đã đóng hay mới chờ đóng. Ghi rõ dữ kiện còn thiếu vào yêu cầu báo cáo. Đổi nhãn cột mà vẫn đếm mọi dòng `preparing` sẽ khiến kho tiếp tục gọi thừa người.

## 3. Con số và một phép tính thử

Trở lại 120 lịch hẹn. Giả sử trong tuần này mỗi kỳ tương ứng một túi, 96 kỳ đã thu đều có đơn, 12 đơn đã bàn giao và không có túi đã đóng nằm chờ. Các số ở cuộc họp là tình huống giả định. Số túi còn phải đóng là 96 − 12 = 84. Lấy lịch hẹn làm số túi cần đóng sẽ thừa 120 − 84 = 36 túi, gồm 24 kỳ chưa thu và 12 túi đã đi.

Nếu một người đóng được 30 túi mỗi ca, 84 túi cần ba người còn 96 túi cần bốn. Chênh 12 túi đủ làm đổi quyết định vì ba người chỉ đóng được 90 túi. Thử đổi một giả thiết, mỗi đơn có thể mua hai túi. Lúc đó phải cộng số lượng trên từng đơn còn việc, phép đếm dòng vừa dùng mất tác dụng.

Trong lab, ta đo việc nhỏ hơn mà code thật trả lời được. Bảng mô tả có gọi đúng tên các kiểu dữ liệu và trạng thái hiện có không? Ba kiểu cộng chín giá trị trạng thái cho 12 tên riêng biệt. Bản đầu có 11 tên, một tên không khớp nên chỉ có 10 tên chung. Số tên code bị bỏ sót là 12 − 10 = 2.

| Cùng yêu cầu đối chiếu từ dùng khi đặt và thu | Trước | Sau |
|---|---:|---:|
| Tên trong bảng tìm thấy ở code | 10/11 | 12/12 |
| Tên trong code thiếu lời giải thích | 2 | 0 |
| Nghĩa đã được người kho xác nhận | Chưa đo | Chưa đo |

## 4. Thực hành

Dùng Node.js từ 22.18, không cần cài thư viện. Trước khi mở bảng, tự chia ba việc sau vào ba loại vừa học. Viết thêm một lý do có thể khiến bạn đổi ý cho từng việc. Cửa hàng giả định giữ khách nhờ đổi lịch sát ngày rang, kho có mẫu chia bàn riêng và dịch vụ chuyển thư có sẵn đáp ứng mọi yêu cầu gửi.

<details>
<summary>Đối chiếu sau khi đã quyết định tự viết hay mua</summary>

Xếp lại lịch theo mẻ rang là phần cốt lõi vì bỏ quyền đổi lịch sát giờ sẽ mất khách theo giả thiết. Giữ người hiểu luật để thử ca mới. Chia bàn là phần hỗ trợ vì mẫu riêng cần code nhưng chỉ phục vụ kho. Một truy vấn có thể đủ. Chuyển thư là phần phổ thông vì dịch vụ đã đáp ứng được. Vẫn giữ quyết định gửi thư nào sau lần thu lỗi ở cửa hàng. Nếu chính cách chia bàn giúp giao trong ngày với nửa chi phí của đối thủ, hãy xét lại nhãn hỗ trợ.

</details>

Từ gốc repo, chạy bản trước rồi mở `truoc.md`. Tìm dòng có nghĩa đúng nhưng tên code sai và thử tìm xem phần mềm còn biết việc gì sau khi đã thu.

```bash
cd labs/architecture/arch-19-ngon-ngu
npm run --silent truoc
```

```text
Tên riêng biệt trong bảng / code: 11 / 12
Chỉ trong bảng: Order
Chỉ trong code: Cycle, preparing
```

Đọc `check.ts`. Hai biểu thức sau chỉ lấy tên kiểu được xuất từ `types.ts` và giá trị chuỗi của hằng trong `status.ts`. Chúng dựa vào cách xuống dòng và dấu nháy hiện tại.

```ts
const types = read(app + "types.ts").matchAll(/^export type (\w+) =/gm);
const states = read(app + "status.ts").matchAll(/^export const \w+ = "(\w+)";/gm);
```

Đối chiếu `recordPayment` trong `../s2-hexagonal/src/adapters/sqlite.ts`. Kỳ được ghi `paid` và một dòng khác được thêm vào `deliveries` với `PREPARING`. Vì vậy bản sau đổi tên kỳ thành `Cycle` và thêm một dòng cho đơn đang chuẩn bị. So hai bảng rồi chạy lại.

```bash
diff -u truoc.md sau.md
npm run --silent sau
```

```text
Tên riêng biệt trong bảng / code: 12 / 12
Chỉ trong bảng: không
Chỉ trong code: không
```

Cố ý làm hỏng nghĩa của “đã huỷ”. Sao chép cả lab lẫn thư mục nguồn bên cạnh để đường dẫn tương đối vẫn đúng.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy"
cp -R ../s2-hexagonal "$WORK/"
cd "$WORK/copy"
pwd
```

Kiểm tra đường dẫn kết thúc bằng `/copy`. Trong `sau.md` ở đó, thay ô nghĩa của `cancelled` bằng “Gói và mọi kỳ đều đã huỷ”. Giữ nguyên cột tên và chạy `npm run --silent sau`. Kết quả vẫn là 12 / 12, hai dòng cuối vẫn báo “không”.

Tự tìm một gói có thể bác bỏ câu vừa viết. Trong `app/subscriptions.ts` tìm `cancelSubscription` rồi lần theo `cancelScheduled` tới câu SQL. Một kỳ đã thanh toán trước khi khách huỷ sẽ ra sao?

<details>
<summary>Đối chiếu điều kiện ghi</summary>

```ts
      db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND status = ?").run(CANCELLED, id, SCHEDULED);
```

Chỉ kỳ đang ở `scheduled` mới bị đổi theo yêu cầu này. Kỳ `paid` vẫn là `paid`. Cùng chữ `cancelled` gắn vào hai chủ thể, còn script chỉ lưu một tên trong tập hợp. Nó không đọc lời giải nghĩa, không kiểm hai từ đồng nghĩa và cũng không nhìn thấy `DueCycle` trong `ports.ts`. Muốn kiểm câu vừa sửa phải lấy một lịch có cả kỳ đã thu lẫn kỳ chưa thu và hỏi kết quả từng dòng.

</details>

Khôi phục bảng trên bản sao. Đọc lại ô nghĩa sau khi chạy, vì output không thể xác nhận bước khôi phục này.

```bash
cp "$LAB/sau.md" .
npm run --silent sau
grep cancelled sau.md
cd "$LAB"
```

## 5. Khi nào không dùng

Nếu màn chỉ đổi một ghi chú, cả người nhập lẫn người đọc đều gọi nó là ghi chú và không có luật nào dựa vào nội dung, hãy giữ cùng một tên trên màn và trong test. Làm cả bảng phân loại riêng cho trường ấy sẽ không thay đổi quyết định mua hay viết.

Nếu khác biệt chỉ nằm ở tên trường do nhà cung cấp ấn định, tìm xem tên đó có thoát khỏi đoạn chuyển đổi dữ liệu không. Khi chỉ một hàm đọc tên ngoài và toàn bộ phần còn lại đã dùng một tên, giữ phép dịch cùng một test ở hàm đó. Đổi từ của cả cửa hàng theo mỗi nhà cung cấp sẽ buộc người dùng học lại vô ích.

Nếu hai báo cáo cố ý đếm theo ngày thu và ngày giao, đừng ép cả hai dùng một định nghĩa “tuần”. Ghi mốc thời gian ngay ở tiêu đề và thử một đơn thu chủ nhật, giao thứ hai. Một dòng mẫu đó đủ giữ khác biệt khi các bên đã đồng ý về cách tính.

Ngay cả khi cần đổi tên, dữ liệu cũ vẫn mang nghĩa cũ. Nếu trước đây `preparing` bao gồm cả túi đã đóng lẫn chưa đóng, thêm hai tên mới không giúp chia lại lịch sử. Phải tìm phiếu kho để đối chiếu hoặc ghi “chưa rõ” cho những dòng không còn bằng chứng. Tính cả chi phí giữ báo cáo cũ đọc được khi quyết định đổi.

## 6. Tự kiểm

**1. Vì sao chuyển thư khó vận hành vẫn có thể là phần phổ thông?**

<details>
<summary>Đáp án</summary>

Có nhà cung cấp giải được việc chuyển thư theo điều kiện cửa hàng cần. Hãy tách phần quyết định lúc nào khách phải nhận thư ra để xét riêng vì đó có thể là luật riêng của cửa hàng.

</details>

**2. Vì sao hỏi một đơn đã in nhãn lại hữu ích hơn xin định nghĩa “đã giao”?**

<details>
<summary>Đáp án</summary>

Ca ấy tách lúc in nhãn khỏi lúc bàn giao. Người kho phải cho biết còn tính túi đó vào việc của ca hay không, nên ta biết cần lưu mốc nào.

</details>

**3. Vì sao bảng có đủ 12 tên vẫn không ngăn được so sánh sai trong hàm thu?**

<details>
<summary>Đáp án</summary>

Phép so tập tên không giữ chủ thể của trạng thái. Lần theo `DueCycle` tới dữ liệu gói mới biết vì sao hàm thu phải xét `active` dù biến mang tên `cycle`.

</details>

**Ôn lại — Bài 11. Khi nào nên chuyển từ thủ tục riêng cho từng thao tác sang mô hình có hành vi?**

<details>
<summary>Đáp án</summary>

Khi cùng một luật dựa trên nhiều dữ kiện phải sửa đồng thời ở nhiều thủ tục, thử đưa quyết định về đối tượng có đủ dữ kiện rồi kiểm các đường gọi. Một nhãn cốt lõi tự nó chưa cho biết luật đã phức tạp đến mức ấy chưa.

</details>

## 7. Đi sâu

- [[sd-27-hotel-reservation]] — Thử tách nghĩa của giữ chỗ và đặt phòng khi khách chưa trả tiền.
- [[sd-22-email-service]] — Đọc khi cần ước lượng phần việc phải nhận nếu tự vận hành chuyển thư.
- [[msg-16-cqrs]] — Đọc khi kho cần danh sách theo ca còn phần ghi vẫn xử lý từng gói.

→ **Bài 20 — Event storming** — Khi hai người cùng nói “đã huỷ”, đặt lời kể của họ lên một trục thời gian để tìm lúc hai câu bắt đầu khác nghĩa.
