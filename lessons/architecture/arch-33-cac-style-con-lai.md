# Bài 33 — Các style còn lại

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm cần in nhãn mà khách vẫn xem gói nhanh

Bài này xem những cách tổ chức app ngoài app liền khối và microservices (mục 1.5).

Ở khoá này ta làm app cho tiệm cà phê bán **gói đăng ký**: khách mua một gói, tiệm giao cà phê theo từng **kỳ**. Mỗi sáng, nhân viên giao hàng bấm nút **In lô** để app tạo nhãn dán thùng cho mọi đơn giao hôm đó. Một nhãn gồm địa chỉ, tuyến xe và mã vạch, tạo mất khoảng 50 mili giây (ms).

Tiệm đặt hai yêu cầu cho giờ cao điểm buổi sáng:

1. Khách mở trang xem gói phải được trả lời nhanh: trong 100 lần mở, ít nhất 95 lần xong dưới 20 ms.
2. Nhân viên chấp nhận lấy file nhãn muộn, miễn là trong vòng 2 phút kể từ lúc bấm.

### 1.2 Bấm in lô thì khách xem gói phải chờ

App viết bằng Node.js. Node chạy code JavaScript trên một **luồng**, nghĩa là trong lúc đang tính một nhãn, nó không trả lời được yêu cầu nào khác.

1. Lúc 0 ms, nhân viên bấm In lô 20 nhãn. App bắt đầu tạo nhãn 1 ngay trong lúc xử lý yêu cầu đó.
2. Lúc 10 ms, một khách mở trang xem gói. Luồng đang bận với nhãn 1, nên yêu cầu của khách phải xếp chờ.
3. Lúc 50 ms, nhãn 1 xong. App trả lời khách rồi mới quay lại tạo nhãn 2. Khách đã chờ 40 ms, gấp đôi mức cho phép.

Máy mạnh hơn chỉ rút ngắn 50 ms một chút, khách vẫn chờ phần còn lại của nhãn đang tạo. Muốn giữ yêu cầu 1, việc tạo nhãn phải ra khỏi đường trả lời khách.

### 1.3 Style kiến trúc và web-queue-worker là gì

**Style kiến trúc là một cách tổ chức hệ thống đã có tên, được nhiều nhóm dùng lại vì nó giải một kiểu vấn đề quen thuộc.** Biết tên thì tra được cái giá mà người khác đã gặp.

**Web-queue-worker** là style giải đúng vấn đề ở mục 1.2. Nó chia app làm ba phần:

- **Web**: phần nhận yêu cầu từ màn hình và trả lời.
- **Hàng đợi** (queue): danh sách việc chờ làm.
- **Worker**: một chương trình chạy nền, không dùng luồng của web, lấy từng việc trong hàng đợi ra làm.

Hình dung quầy gọi món. Thu ngân ghi phiếu, gắn số rồi đưa vào bếp, sau đó phục vụ khách tiếp theo ngay. Khách cầm số và quay lại lấy món khi bảng báo xong. Áp vào app, một lần bấm In lô đi như sau:

1. Web ghi 20 việc tạo nhãn vào hàng đợi, gắn chung một **mã lô**, ví dụ lô 15.
2. Web trả lời nhân viên ngay: "đã nhận lô 15". Luồng của web rảnh để trả lời khách xem gói.
3. Worker lấy từng việc ra tạo nhãn. Xong cả 20 nhãn, worker ghi lô 15 là "đã xong".
4. Màn hình của nhân viên hỏi trạng thái lô 15, thấy "đã xong" thì tải file.

### 1.4 "Đã nhận" khác "đã xong" thế nào

| Làm tại chỗ | Qua hàng đợi |
|---|---|
| Web trả lời khi nhãn đã tạo xong | Web trả lời khi việc đã vào hàng đợi |
| Nhân viên giữ kết nối tới lúc có file | Nhân viên nhận mã lô, hỏi lại sau |
| Lỗi giữa chừng thì nhân viên thấy ngay, bấm lại | Lỗi xảy ra sau khi nhân viên đã rời đi; phải lưu trạng thái lô để biết |

### 1.5 Câu hỏi của bài này

Hai style quen tên nhất là app liền khối, tức cả app là một chương trình **phát hành** (đưa bản mới lên chạy) một lần, và microservices, tức app chia thành nhiều **service** nhỏ, mỗi service là một chương trình phát hành riêng. "Còn lại" là những style ngoài hai style đó. Style nào hay dùng, mỗi style gỡ chỗ tắc hay chỗ tốn nào, và đẩy cái giá sang đâu?

## 2. Ý chính

**Chọn style bằng cách lần theo một yêu cầu cụ thể để thấy chỗ tắc hoặc chỗ tốn nằm ở đâu, rồi chọn cách tổ chức dời đúng chỗ đó; mỗi style dời một kiểu tắc hoặc tốn khác nhau.**

Bài này xét ba style: web-queue-worker (khách chờ một phép tính nặng), service-based (một nhóm chờ lịch phát hành của nhóm khác) và serverless (máy ngồi chờ việc mà mình vẫn trả tiền). Bài bỏ qua hai style hay được kể cùng. **SOA** (service-oriented architecture) gom một năng lực nghiệp vụ thành dịch vụ để nhiều hệ thống trong một tổ chức dùng lại, còn app này chỉ có một hệ thống. **Space-based** giữ dữ liệu trong bộ nhớ của nhiều máy để tránh nghẽn ở một database chung khi tải rất cao, mà tiệm chưa gần mức đó.

> **Nguồn.** [Azure Architecture Center — Architecture styles](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/) phân loại các style. Về SOA: [AWS — What is SOA?](https://aws.amazon.com/what-is/service-oriented-architecture/). Về space-based: [Mark Richards, bài 166](https://www.developertoarchitect.com/lessons/lesson166.html).

### 2.1 Web-queue-worker: khách không còn chờ phép tính

Bấm hai tab để so cùng một lần mở trang xem gói, tới đúng lúc app đang tạo nhãn.

<ab-toggle data-labels="Làm tại chỗ|Có worker">
<svg viewBox="0 0 480 192" role="img" aria-labelledby="arch33-t0-t arch33-t0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch33-t0-t">Ai phải chờ việc tạo nhãn?</title><desc id="arch33-t0-d">Yêu cầu xem gói tới khi web đang tạo nhãn. Cùng một luồng nên xem gói phải chờ.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<path d="M99 166 H465 l-8 -5 m8 5 l-8 5 M180 34 V160" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="180" y="22">Khách mở trang xem gói</text>
<text x="53" y="70">Web</text>
<text x="53" y="133">Worker</text>
<text x="395" y="185">Thời gian</text>
<rect x="105" y="43" width="235" height="40" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="222" y="69">Tạo nhãn</text>
<rect x="340" y="43" width="102" height="40" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="391" y="69">Xem gói</text>
<path d="M180 90 v7 h160 v-7" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="260" y="120">Khách chờ</text>
</g>
</svg>
<svg viewBox="0 0 480 192" role="img" aria-labelledby="arch33-t1-t arch33-t1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch33-t1-t">Ai phải chờ việc tạo nhãn?</title><desc id="arch33-t1-d">Yêu cầu xem gói tới khi worker đang tạo nhãn. Web chỉ ghi việc vào hàng đợi nên trả lời được ngay.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<path d="M99 166 H465 l-8 -5 m8 5 l-8 5 M180 34 V160" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="180" y="22">Khách mở trang xem gói</text>
<text x="53" y="70">Web</text>
<text x="53" y="133">Worker</text>
<text x="395" y="185">Thời gian</text>
<rect x="172" y="108" width="190" height="40" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="267" y="133">Tạo nhãn</text>
<rect x="180" y="43" width="102" height="40" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="231" y="69">Xem gói</text>
<rect x="105" y="43" width="63" height="40" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="136" y="69">Ghi</text>
<path d="M136 83 V95 H190 V108 l-5 -7 m5 7 l5 -7" stroke="currentColor" fill="none" stroke-width="1.5"/>
</g>
</svg>
<ab-note>Web vẫn đang tạo nhãn khi khách tới, nên khách chờ tới hết nhãn đó.</ab-note>
<ab-note>Web chỉ ghi việc vào hàng đợi. Worker tạo nhãn, web trả lời khách ngay.</ab-note>
</ab-toggle>

Style này không làm phép tính nhanh hơn, chỉ dời nó khỏi chỗ khách đứng chờ. Cái giá là hai câu hỏi mới: trạng thái của lô 15 lưu ở đâu để nhân viên hỏi lại được, và việc đã vào hàng đợi có mất khi worker khởi động lại không (mục 4).

> **Nguồn.** [Azure — Web-Queue-Worker](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/web-queue-worker): hàng đợi nối hai phần, tăng số bản chạy của web và worker riêng rẽ.

### 2.2 Service-based: nhóm này không còn chờ lịch phát hành của nhóm kia

Đổi vấn đề. Nhóm giao hàng đổi mẫu nhãn ba lần mỗi tuần, còn nhóm quản lý gói chỉ phát hành mỗi tháng một lần. Hai phần nằm trong cùng một app, nên mỗi lần đổi mẫu nhãn, nhóm giao hàng phải chờ tới đợt phát hành chung. Thêm hàng đợi không đổi được điều này, vì web và worker vẫn phát hành cùng lúc.

**Service-based** chia app thành vài service lớn theo nghiệp vụ, thường từ 4 đến 12, mỗi service phát hành riêng, và trong dạng cơ bản vẫn dùng chung một database. Ở đây, service Giao hàng gồm chọn tuyến và tạo nhãn; service Quản lý gói giữ việc đổi lịch và tạm dừng. Đổi mẫu nhãn chỉ cần phát hành Giao hàng.

Nên dùng khi đã thấy hai lịch phát hành cản nhau thật. Chỗ cần soát là database chung: nếu cả hai service cùng đọc bảng kỳ, nhóm quản lý gói đổi tên cột ngày giao thì nhóm giao hàng phải sửa theo, và hai bên lại hẹn ngày phát hành chung.

> **Nguồn.** Richards và Ford mô tả cấu trúc service-based trong [Fundamentals of Software Architecture, chương 13 (bản xem trước)](https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/ch13.html).

### 2.3 Serverless: không phải nuôi máy chờ việc thưa

Vấn đề thứ ba. Mỗi tối có vài file nhãn được tải lên và cần đổi thành ảnh xem trước, mỗi ảnh mất 2 giây. Để một worker chạy suốt đêm đón vài file là trả tiền và trông coi một máy gần như không làm gì.

**Serverless** theo kiểu hàm chạy theo sự kiện nghĩa là mình chỉ viết một hàm, còn nền tảng đám mây tự cấp máy, gọi hàm mỗi khi có sự kiện (ví dụ "vừa lưu một file") rồi thu máy lại.

Nên dùng khi việc tới thưa và bất chợt, mỗi lần chạy ngắn. Cái giá: lần gọi đầu sau lúc rảnh chậm hơn vì nền tảng phải khởi tạo môi trường chạy; mỗi lần chạy có giới hạn thời gian; và một sự kiện có thể tới hai lần, nên hàm phải nhận ra file đã làm rồi (dùng mã file kèm phiên bản). Một hàm như vậy cũng có thể đóng vai worker đọc hàng đợi: "serverless" nói ai lo máy chạy, còn "web-queue-worker" nói việc tới bằng đường nào.

> **Nguồn.** [AWS Lambda — What is Lambda?](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) mô tả hàm phản ứng với sự kiện và phần hạ tầng do nền tảng quản lý.

## 3. Con số và một phép tính thử

Kiểm yêu cầu 1 trên mô hình. **p95** là con số mà 95% số lần đo không vượt quá: xếp 100 lần mở trang từ nhanh tới chậm, đọc lần thứ 95. Yêu cầu 1 tức là p95 dưới 20 ms.

Giả sử trong 2 giây cao điểm có 100 lần mở trang xem gói, rải đều, và một lô 20 nhãn tạo ngay trên web. Mỗi nhãn 50 ms, giữa hai nhãn web kịp trả lời các yêu cầu đang chờ.

1. Một lần mở trang chờ quá 20 ms khi nó tới trong 30 ms đầu của một nhãn, vì phần còn lại của nhãn đó còn hơn 20 ms.
2. Tổng thời gian "nguy hiểm" là 20 nhãn × 30 ms = 600 ms, trên 2.000 ms, tức 30%.
3. Khoảng 30 trong 100 lần mở chờ quá 20 ms. Yêu cầu chỉ cho phép 5, nên trượt.

Với worker, web không còn tạo nhãn, các lần mở trang chỉ còn thời gian đọc database của chính nó.

Kiểm yêu cầu 2. Một worker tạo 1.000 / 50 = 20 nhãn mỗi giây. Giả sử tiệm mở thêm nhiều quán, và giờ cao điểm các quán cùng bấm In lô, đổ vào hàng đợi 30 nhãn mỗi giây suốt 5 phút (300 giây):

- Vào: 30 × 300 = 9.000 nhãn. Làm xong: 20 × 300 = 6.000. Còn tồn 3.000.
- Hết cao điểm, worker cần 3.000 / 20 = 150 giây để làm hết phần tồn. Nhãn xếp cuối chờ ít nhất 150 giây, vượt 2 phút.
- Hai worker làm 40 nhãn mỗi giây, nhiều hơn 30 nhãn đổ vào, nên hàng đợi không tồn.

> **Chưa đo.** 50 ms một nhãn, 100 lần mở trang và 30 nhãn mỗi giây đều là giả định để tính tay. Chưa đo trên app thật.

## 4. Mô hình hoá từng bước

Đi lại ca ở mục 1.2 theo từng mốc thời gian: lúc 0 ms nhân viên bấm In lô 20 nhãn, lúc 10 ms một khách mở trang xem gói.

| Mốc | Làm tại chỗ | Có worker |
|---|---|---|
| 0 ms | Web bắt đầu tạo nhãn 1 | Web ghi 20 việc vào hàng đợi, trả "đã nhận lô 15" |
| 10 ms | Khách tới, phải chờ | Khách tới, web trả lời ngay |
| 50 ms | Xong nhãn 1, web trả lời khách (chờ 40 ms) | Worker xong nhãn 1, lấy việc kế |
| 1.000 ms | Xong nhãn 20, web trả file cho nhân viên | Worker xong nhãn 20, ghi lô 15 là "đã xong" |
| sau đó | | Màn hình nhân viên hỏi trạng thái lô 15, tải file |

**Đổi một chi tiết.** Hàng đợi chỉ nằm trong bộ nhớ của chương trình worker. Lúc 500 ms, nhóm vận hành phát hành bản mới nên worker khởi động lại sau khi xong nhãn 10. Mười việc còn lại mất theo bộ nhớ. Lô 15 nằm mãi ở trạng thái "đang làm", trong khi nhân viên đã được báo "đã nhận". Muốn giữ lời hứa đó, hàng đợi phải **lưu bền**, tức ghi vào database hay một hệ thống hàng đợi riêng, và worker đánh dấu từng việc xong. Khởi động lại, worker lấy tiếp nhãn 11 tới 20. Nhãn đang làm dở lúc dừng có thể bị làm lại, nên việc tạo nhãn phải làm lại được mà không sinh hai nhãn cho cùng một đơn; tính chất này gọi là **idempotent**.

<details>
<summary>Vì sao bản "làm tại chỗ" không gặp lỗi mất việc này?</summary>

Ở bản làm tại chỗ, nhân viên còn giữ kết nối tới web. Web dừng giữa chừng thì nhân viên nhận lỗi ngay và bấm lại. Khi có hàng đợi, lỗi xảy ra sau lúc nhân viên đã được báo "đã nhận", nên app phải tự giữ việc và tự báo trạng thái lô.

</details>

## 5. Khi nào không dùng

**Người gọi cần kết quả ngay thì đừng đưa vào hàng đợi.** Dấu hiệu: nhân viên phải biết mã vận đơn (mã hãng vận chuyển cấp để theo dõi thùng) hợp lệ trước khi dán lên thùng. Cách đơn giản hơn là giữ bước kiểm tra trả lời trực tiếp. Lý do: trả "đã nhận" chỉ dời lúc phát hiện mã sai sang sau khi thùng đã rời tiệm.

**Chậm vì truy vấn thì sửa truy vấn trước.** Dấu hiệu: đo thấy mỗi lần in quét cả bảng kỳ vì thiếu chỉ mục (index, cấu trúc giúp database tìm dòng mà không đọc hết bảng). Cách đơn giản hơn là thêm chỉ mục rồi đo lại. Lý do: thêm worker hay tách service không làm câu truy vấn nhanh hơn, chỉ thêm phần phải vận hành.

**Một nhóm phát hành cùng nhau thì chưa cần service-based.** Dấu hiệu: cả nhóm phát hành cùng ngày, chưa ai phải chờ ai. Cách đơn giản hơn là giữ phần giao hàng thành một module (nhóm code phụ trách một việc) trong cùng app. Lý do: tách service thêm lời gọi qua mạng mà chưa đổi được lịch nào.

## 6. Tự kiểm

**1. Sau khi thêm worker, thời gian nút In lô trả lời giảm từ 1.000 ms xuống 1 ms. Vì sao con số đó chưa chứng minh yêu cầu 1 đã đạt?**

<details>
<summary>Đáp án</summary>

Nút In lô giờ chỉ báo "đã nhận". Yêu cầu 1 nói về lần mở trang xem gói, nên phải đo p95 của chính lần mở trang đó trong lúc worker đang tạo nhãn.

</details>

**2. Vì sao thêm hàng đợi và worker vào cùng một app không giúp nhóm giao hàng đổi mẫu nhãn mà khỏi chờ nhóm quản lý gói?**

<details>
<summary>Đáp án</summary>

Web và worker vẫn được phát hành cùng một lần với phần quản lý gói. Muốn phát hành riêng, phần giao hàng phải thành service riêng (service-based).

</details>

**3. Hàm serverless đổi file nhãn thành ảnh xem trước. Vì sao hàm phải nhận ra file đã làm rồi?**

<details>
<summary>Đáp án</summary>

Nền tảng có thể gửi cùng một sự kiện hai lần. Nếu không kiểm mã file và phiên bản, hàm tạo ảnh hai lần hoặc ghi đè ảnh đang được xem.

</details>

**Ôn lại — Bài 32. Hai chuỗi quán dùng chung app nhưng dữ liệu giữ riêng, và cùng có gói số 7. Worker lấy từ hàng đợi một việc chỉ ghi "gói 7". Thiếu gì?**

<details>
<summary>Đáp án</summary>

Thiếu mã chuỗi. Web phải lấy mã chuỗi từ phiên đăng nhập (thông tin máy chủ ghi lại sau khi kiểm đăng nhập) và ghi kèm vào việc; worker dùng mã đó khi đọc gói, kể cả lúc làm lại sau khi khởi động lại.

</details>

## 7. Đi sâu

- [[msg-03-messaging-patterns]] — chia việc cho nhiều worker cùng đọc một hàng đợi.
- [[msg-02-delivery-semantics]] — vì sao một việc có thể tới hai lần và cách làm cho an toàn.
- [[hub-15-lambda-duoi-nap]] — thời gian khởi tạo và giới hạn của hàm serverless trên AWS.

→ **Bài 34 — Micro-frontend** — service đã phát hành riêng, nhưng nếu hai nhóm vẫn phải chờ nhau để đổi một màn hình thì có chia được giao diện không?
