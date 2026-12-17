# Bài 33 — Các style còn lại

## 1. Tình huống

Người phỏng vấn đưa bạn ba ràng buộc cho phần mềm giao cà phê. Trong giờ in nhãn, cứ 100 lần xem gói thì ít nhất 95 lần phải được trả lời trong 20 mili giây. Kho chấp nhận lấy lô nhãn sau hai phút. Nhóm vận hành chỉ nhận trông thêm một tiến trình chạy nền. Người phỏng vấn hỏi “ngoài monolith với microservices thì còn chọn gì, và anh sẽ đo ở đâu để biết mình chọn đúng?”

## ⏸ Dừng lại — đoán trước

Bạn đã thấy thao tác dựng nhãn chiếm trọn luồng xử lý HTTP trong lúc tính toán. Phép thử nào trả lời sát nhất ràng buộc đầu tiên?

- A. Đo thời gian dựng xong một lô trên máy mạnh gấp đôi.
- B. Giữ nguyên việc nặng, chuyển nó sang luồng khác rồi đo thời gian xem gói từ phía người gọi trong cả hai bản.
- C. Đo thời gian nút in nhận được thông báo đã xếp hàng.

## 2. Cơ chế

### 2.1 Vẽ đường chờ trước khi gọi tên

Chọn B. Nếu thông báo nhận việc về sau một mili giây rồi chính luồng vừa trả lời lại bận tính toán suốt giây tiếp theo, người bấm in thấy nhanh còn người xem gói vẫn chờ. Hai chiếc đồng hồ ở hai màn hình đo hai điều khác nhau.

Một style kiến trúc là một họ cách tổ chức hệ thống có chung đặc điểm. Cùng một sơ đồ có thể mang nhiều tên vì cách chia phần triển khai và cách chuyển việc là hai câu hỏi khác nhau.

**Khi chọn kiểu kiến trúc, hãy lần theo một yêu cầu cụ thể để tìm chỗ phải chờ, rồi kiểm tra xem cách tổ chức mới chuyển công việc và trạng thái sang đâu, với cái giá nào.**

Mở cấu hình phát hành để biết cái gì triển khai riêng được. Tìm nơi ghi kỳ giao và file nhãn để biết dữ liệu nằm đâu. Phần nào giữ trạng thái “đang in dở”? Dù các kỳ vẫn còn trong database, khởi động lại máy chủ có thể làm mất danh sách lô đang chờ.

Trên dấu vết một lần bấm in, đánh dấu lúc màn hình được trả lời. Ai chờ ai trước thời điểm đó? Tăng số lô, giữ nguyên số người xem gói để tìm chỗ nghẽn đầu tiên.

Web-queue-worker chia việc giữa phần web nhận yêu cầu và một worker làm việc nền, nối hai bên bằng hàng đợi. Web ghi một việc vào hàng và có thể trả lời ngay khi đã nhận. Worker lấy việc khi rảnh. Chuyển thẻ dưới đây và để ý vạch đứng đánh dấu cùng một thời điểm người khác mở gói. Chiều dài các đoạn chỉ minh hoạ thứ tự và khoảng chờ.

<ab-toggle data-labels="Làm tại chỗ|Có worker">
<svg viewBox="0 0 480 192" role="img" aria-labelledby="arch33-t0-t arch33-t0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch33-t0-t">Ai phải chờ việc dựng nhãn?</title><desc id="arch33-t0-d">Cùng một yêu cầu xem gói tới trong khi đang dựng nhãn. Cùng luồng web nên xem gói phải chờ.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<path d="M99 166 H465 l-8 -5 m8 5 l-8 5 M180 34 V160" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="180" y="22">Yêu cầu xem gói tới</text>
<text x="53" y="70">Web</text>
<text x="53" y="133">Worker</text>
<text x="395" y="185">Thời gian</text>
<rect x="105" y="43" width="235" height="40" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="222" y="69">Dựng nhãn</text>
<rect x="340" y="43" width="102" height="40" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="391" y="69">Xem gói</text>
<path d="M180 90 v7 h160 v-7" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="260" y="120">Chờ luồng web</text>
</g>
</svg>
<svg viewBox="0 0 480 192" role="img" aria-labelledby="arch33-t1-t arch33-t1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch33-t1-t">Ai phải chờ việc dựng nhãn?</title><desc id="arch33-t1-d">Cùng một yêu cầu xem gói tới trong khi đang dựng nhãn. Worker làm nhãn, luồng web còn trống.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<path d="M99 166 H465 l-8 -5 m8 5 l-8 5 M180 34 V160" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="180" y="22">Yêu cầu xem gói tới</text>
<text x="53" y="70">Web</text>
<text x="53" y="133">Worker</text>
<text x="395" y="185">Thời gian</text>
<rect x="140" y="108" width="200" height="40" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="133">Dựng nhãn</text>
<rect x="180" y="43" width="102" height="40" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="231" y="69">Xem gói</text>
<rect x="105" y="43" width="63" height="40" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="136" y="69">Nhận</text>
<path d="M155 83 V108 l-5 -7 m5 7 l5 -7" stroke="currentColor" fill="none" stroke-width="1.5"/>
</g>
</svg>
<ab-note>Luồng xử lý web còn đang tính nhãn. Đoạn chờ kéo dài đến tận cuối phép tính.</ab-note>
<ab-note>Phần web chỉ nhận việc. Trong lúc worker làm nhãn, web đã có thể trả lời người xem gói.</ab-note>
</ab-toggle>

Dấu hiệu để nhận ra cách này là một nơi gửi việc, một nơi lấy việc và khoảng thời gian giữa hai lần ấy mà bạn đo được qua cùng mã lô. Hãy tìm cả đường trả kết quả. Màn kho cần biết lô nào đã xong, lô nào lỗi để tải lại. Trước kia kết nối HTTP giữ người gọi ở đó tới khi có file. Giờ cần lưu trạng thái theo mã lô và kiểm tra người tải thuộc đúng chuỗi. Lab chỉ tách phần tính toán để đo tác động lên màn xem gói.

> **Nguồn.** [Azure Architecture Center — Architecture styles](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/) phân loại theo đặc điểm chung. Trang [Web-Queue-Worker](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/web-queue-worker) mô tả kênh chuyển việc và khả năng tăng số bản chạy của web và worker riêng rẽ. Trong lab cả hai còn chung một tiến trình nên chưa có tính chất triển khai riêng ấy.

### 2.2 Cùng một nhãn, hai lý do để có dịch vụ

Đổi một dữ kiện. Giờ in đã đạt yêu cầu nhưng nhóm Giao hàng đổi mẫu nhãn ba lần mỗi tuần. Nhóm quản lý gói phát hành mỗi tháng một lần. Tách luồng trong cùng bản phát hành có giúp hai nhóm ngừng chờ nhau không?

Service-based là cách chia ứng dụng thành một số dịch vụ lớn theo nghiệp vụ, mỗi dịch vụ có thể triển khai riêng, thường cùng dùng một database trong mô hình cơ bản. Chẳng hạn đưa việc chọn kỳ giao, chia tuyến và dựng nhãn vào cùng dịch vụ Giao hàng. Phần quản lý gói vẫn giữ việc đổi lịch và tạm dừng. Sửa cỡ chữ trên nhãn chỉ cần phát hành Giao hàng. Không có lý do từ yêu cầu này để cấp riêng một dịch vụ cho từng dòng địa chỉ.

Đối chiếu mười hai bản Giao hàng và một bản quản lý gói trong nhật ký triển khai với nơi chúng mở kết nối. Nếu cùng đọc một bảng kỳ, đổi tên cột ngày giao vẫn buộc hai nhóm hẹn nhau. Hãy thử giữ bản Giao hàng cũ chạy khi bảng bắt đầu đổi.

Thêm ứng dụng bán lẻ và hệ thống quà tặng. Nếu mỗi bên tự tích hợp để lấy mã vận đơn, khi hãng đổi quy tắc mã vùng thì ba nhóm phải cùng sửa.

SOA, viết đầy đủ là service-oriented architecture, tổ chức các năng lực nghiệp vụ thành dịch vụ có hợp đồng để nhiều hệ thống có thể dùng lại và phối hợp. Trong ví dụ này, cả ba gửi địa chỉ theo hợp đồng cấp vận đơn. Phía cung cấp chịu trách nhiệm đổi sang định dạng của hãng. Ứng dụng cà phê lưu mã vận đơn với kỳ giao của nó, còn nơi cấp vận đơn giữ kết quả đã cấp. Hai bên cần thống nhất ý nghĩa của việc gửi lại cùng yêu cầu khi chưa nhận được phản hồi.

Xem danh sách bên gọi và các phiên bản hợp đồng còn hiệu lực. Một thay đổi phải tính đến ba lịch phát hành. Một sự cố có thể làm cả ba nơi ngừng cấp vận đơn.

> **Nguồn.** Richards và Ford mô tả cấu trúc cơ bản của service-based trong [phần xem trước chương 13, Fundamentals of Software Architecture](https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/ch13.html). [AWS — What is SOA?](https://aws.amazon.com/what-is/service-oriented-architecture/) nhấn mạnh việc dùng lại dịch vụ giữa các hệ thống. Hai ví dụ trên chọn hai lý do khác nhau để quyết định ranh giới. Một dịch vụ Giao hàng có thể đồng thời phục vụ cả hai mục đích.

#### ⏸ Dừng lại — đoán trước

Mỗi lần dựng nhãn cần đọc bảng tra tuyến. Khi tăng từ hai lên tám worker, số nhãn xong mỗi giây gần như đứng yên, thời gian chờ đọc bảng tăng gấp bốn. Thử nghiệm nào giúp phân biệt nghẽn ở CPU với nghẽn trên đường đọc chung?

- A. Giữ tám worker và cùng tập đơn, nạp sẵn cùng phiên bản bảng tuyến vào bộ nhớ rồi so số lượt đọc và số nhãn xong mỗi giây.
- B. Chuyển cả tám worker sang một tên dịch vụ mới.
- C. Cho phép hàng chờ dài gấp đôi rồi chỉ đo số lô nhận được.

### 2.3 Đưa dữ liệu tới nơi tính hay đợi có việc mới gọi hàm?

Chọn A. Nếu lượt đọc giảm mạnh mà số nhãn xong vẫn đứng yên, hãy kiểm tra thời gian tính và cả nơi ghi kết quả. Nếu thông lượng tăng, thử tiếp với một lần cập nhật tuyến giữa giờ in. Kết quả nhanh hơn nhưng dùng sai tuyến sẽ làm hỏng cả lô.

Với một bảng tra nhỏ chỉ đổi đầu ngày, nạp một bản vào từng worker có thể đã đủ. Tình huống khó hơn là lúc mở đăng ký giao nhanh, mỗi lần chọn tuyến lại thay đổi số chỗ còn trống. Hàng nghìn người cần biết ngay mình còn chọn được chuyến nào. Nếu mỗi worker đều giữ bản riêng ghi còn một chỗ, cả tám có thể cùng hứa chỗ cuối.

Space-based tổ chức nhiều đơn vị xử lý quanh một vùng dữ liệu trong bộ nhớ được phân phối hoặc nhân bản, để đường xử lý chính tránh phải đi qua một database chung ở từng lượt. Trong phương án cho chuyến giao, chia dữ liệu theo mã chuyến, đưa yêu cầu giữ chỗ tới đơn vị phụ trách phần đó và thực hiện kiểm tra cùng cập nhật ở nơi có quyền ghi. Có thể chuyển thay đổi xuống kho bền sau, nếu nghiệp vụ chấp nhận khoảng trễ và có cách phục hồi phù hợp.

Dấu hiệu cần tìm là bản đồ phần dữ liệu nào nằm ở nút nào, đường chuyển quyền khi thêm nút và cách dựng lại dữ liệu khi mất một nút. Thử tắt nút vừa nhận giữ chỗ trước khi dữ liệu kịp ghi bền. Nếu không chứng minh được nơi khác còn giữ quyết định ấy, chưa thể hứa với khách rằng chỗ đã chắc chắn thuộc về họ. Một chuyến quá đông vẫn có thể dồn mọi yêu cầu về một nơi. Thêm nút cho các chuyến khác không giải toả được chuyến đó.

> **Nguồn.** [Chương 15, phần xem trước](https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/ch15.html) giải thích vì sao tăng số máy chủ ứng dụng có thể dồn nghẽn xuống database. [Mark Richards, bài 166](https://www.developertoarchitect.com/lessons/lesson166.html) mô tả cách tránh truy cập database bằng dữ liệu trong bộ nhớ. Chia theo chuyến và giao quyền ghi là thiết kế thử cho bài toán này.

Quay lại kho sau giờ cao điểm. Mỗi tối chỉ có vài file nhãn cần chuyển thành ảnh xem trước. Nếu việc bắt đầu bằng sự kiện “đã lưu file”, ta có thể chọn serverless theo kiểu hàm chạy theo sự kiện, tức nền tảng nhận sự kiện, cấp môi trường chạy hàm và quản lý máy chủ bên dưới. Tìm cấu hình nối nơi lưu file với hàm, lịch sử từng lần gọi và nơi ghi ảnh đầu ra. Nếu lần gọi sau chạy trên máy khác, hàm vẫn phải tìm được file từ thông tin trong sự kiện.

Nhóm không cần giữ một tiến trình chờ suốt đêm. Đổi lại, phải kiểm thời gian khởi tạo, giới hạn mỗi lần chạy và số lần gọi đồng thời mà nơi lưu ảnh chịu được. Nếu sự kiện tới hai lần, dùng mã file kèm phiên bản để nhận ra ảnh đã làm. Nếu hàng nghìn file tới cùng lúc thì khả năng gọi nhiều hàm có thể khiến kho đích nghẽn sớm hơn.

> **Nguồn.** [AWS Lambda — What is Lambda?](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) mô tả hàm phản ứng với sự kiện và phần hạ tầng do nền tảng quản lý. Một hàm như vậy cũng có thể làm worker đọc hàng đợi. Tên thứ nhất cho biết ai lo môi trường chạy, tên thứ hai cho biết việc tới đó bằng đường nào.

## 3. Con số và một phép tính thử

p95 là mốc mà ít nhất 95% số đo không vượt quá. Với cách lấy thứ hạng trong lab, xếp 100 lần xem gói từ nhanh đến chậm rồi đọc số thứ 95. Một lượt chạy cho kết quả sau.

| Cùng 20 việc nặng | Làm tại chỗ | Qua worker |
|---|---|---|
| Số lần xem gói | 100 | 100 |
| p95 xem gói | 43,60 ms | 0,69 ms |
| Số việc nặng hoàn tất | 20 | 20 |

Bản đầu vượt mục tiêu 23,60 ms. Bản sau còn cách ngưỡng 19,31 ms trong lượt này. Ba lượt chạy trên cùng máy cho bản đầu từ 42 đến 51 ms và bản sau dưới 1 ms: số tuyệt đối đổi theo máy, nhưng một việc nặng mất khoảng 46 ms nên bản đầu luôn phải chờ trọn một việc. Cả hai đều làm hết việc, nhưng đó chưa phải phép đo thời hạn nhận nhãn. Muốn kiểm ràng buộc hai phút, phải tính từ lúc nhân viên gửi đến khi lấy được file.

Giả sử một worker làm đều 8 lô mỗi giây, mỗi giây đến 12 lô. Sau 30 giây, nếu nhận hết thì có 360 lô tới và 240 lô xong. Ngừng gửi ngay lúc đó vẫn phải đợi 120 / 8 = 15 giây mới hết. Nếu chênh lệch kéo dài 5 phút, số tồn lên 1.200 và riêng thời gian giải quyết chỗ tồn đã là 150 giây. Lô mới xếp cuối đã lỡ hẹn trước khi được xử lý.

> **Chưa đo.** Tốc độ 8 và 12 là giả định để tính tay. Lab dùng phép tính CPU thay cho dựng file, không chạy máy in và không đo hạn hai phút.

## 4. Thực hành

### Ghép bài toán trước khi chạy

Mỗi dòng dưới đây thay đổi một điều trong bài toán giao cà phê. Ghi lựa chọn chính, dữ kiện khiến bạn chọn và lý do loại ít nhất một cách khác cho từng dòng. Có thể phối hợp nhiều cách, nhưng phải chỉ ra cách nào giải quyết ràng buộc đang xét.

| Ca | Dữ kiện |
|---|---|
| A | 3 ứng dụng có lịch phát hành riêng cùng phải sửa khi 1 hãng vận chuyển đổi quy tắc cấp mã. |
| B | Mỗi đêm có 4 file tới bất chợt, mỗi ảnh xem trước làm mất 2 giây. Đã có nền tảng gọi hàm khi lưu file. |
| C | 95 trong 100 lần xem gói phải dưới 20 ms, lô nhãn có thể lấy sau 2 phút. Luồng web bận tính nhãn. |
| D | 2 nhóm muốn phát hành 12 lần và 1 lần mỗi tháng. Cả hai còn cần báo cáo trên 1 database chung. |
| E | 8 nút cùng cập nhật chỗ giao cho 2.000 chuyến. Đã đo nghẽn ở kho chung, phải trả kết quả tức thời và có đội vận hành dữ liệu phân tán. |

<details>
<summary>Mở đáp án sau khi đã ghi đủ năm lý do loại</summary>

A nghiêng về SOA vì một hợp đồng cấp mã có thể phục vụ cả ba ứng dụng. Chỉ tách dịch vụ lớn bên trong từng ứng dụng vẫn để lại ba nơi hiểu quy tắc của hãng.

B nghiêng về hàm serverless vì đã có sự kiện đầu vào và tổng thời gian tính chỉ 8 giây mỗi đêm. Dựng thêm web và một worker thường trực để đón bốn file tạo thêm hai phần phải vận hành.

C chọn web-queue-worker để đưa phép tính ra khỏi luồng trả lời. Tách dịch vụ lớn nhưng vẫn để cả xem gói lẫn in nhãn chạy trên cùng luồng trong một dịch vụ sẽ giữ nguyên chỗ chờ.

D chọn service-based với hai phần triển khai riêng. Thêm hàng đợi vào cùng bản phát hành không đổi được lịch đưa code lên.

E đáng thử space-based nếu tải trải trên nhiều chuyến và đã kiểm được cách giữ chỗ khi mất nút. Đưa hết vào hàng rồi báo đã nhận không trả lời được khách còn chỗ hay không. Nếu không bảo đảm được việc giữ chỗ, cần giữ đường ghi bền và đo lại bằng cách chia dữ liệu đơn giản hơn.

</details>

### Đo từ phía người đang xem gói

Từ gốc repo, dùng Node.js từ 22.18, không cài thêm package.

```bash
cd labs/architecture/arch-33-web-queue-worker
npm run -s truoc
```

```text
inline n = 100 p95 = 43.60 ms
xong = 20 từ chối = 0 chờ cao nhất = 0
```

Mở `do.ts`. Tiến trình phát tải mở tiến trình con chạy HTTP trên máy cục bộ. Nếu đặt cả bộ phát tải trên luồng web, đồng hồ hẹn gửi yêu cầu nhẹ cũng bị chặn, đến lúc gửi thì việc nặng có thể đã xong. Mỗi vòng gửi một POST tới `/labels`, hẹn năm GET tới `/plan` sau 5, 15, 25, 35 và 45 ms. Chạy 20 vòng, mỗi vòng dài ít nhất 100 ms. Thời gian đo từ lúc gọi HTTP tới khi đọc xong phản hồi, không gồm thời gian hẹn gửi.

Trong `viec.ts`, cả hai bản đều dùng cùng phép tính đồng bộ `pbkdf2Sync`. Mở `server.ts` và so thời điểm trả lời ở hai nhánh.

```ts
  if (!worker) {
    work(++accepted);
    done++;
    return res.writeHead(200).end();
  }
  if (queue.length >= limit) return res.writeHead(429).end();
  queue.push(++accepted);
  dispatch();
  peak = Math.max(peak, queue.length);
  res.writeHead(202).end();
```

`dispatch` chỉ gửi việc cho luồng `worker_threads` khi nó rảnh. Khi luồng ấy gửi kết quả về, máy chủ tăng bộ đếm hoàn tất rồi lấy việc kế. Mã 202 chỉ xác nhận đã nhận việc. Chạy bản sau rồi thử gửi dồn 40 việc.

```bash
npm run -s sau
npm run -s tai
```

```text
queue n = 100 p95 = 0.69 ms
xong = 20 từ chối = 0 chờ cao nhất = 0
xong = 5 từ chối = 35 chờ cao nhất = 4
```

Lượt đo thường không có việc nằm chờ vì mỗi lần đưa vào đều có worker rảnh lấy ngay. Ở lượt dồn, nhìn vị trí việc 1 trong hình để giải thích tại sao giới hạn 4 mà làm xong 5.

<svg viewBox="0 0 480 168" role="img" aria-labelledby="arch33-cap-t arch33-cap-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch33-cap-t">Sức chứa của hàng đợi và worker</title><desc id="arch33-cap-d">Một việc đang chạy nằm ngoài bốn vị trí chờ. Việc thứ sáu bị từ chối.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="126" y="26">Hàng chờ đã đầy</text>
<text x="381" y="26">Đang chạy</text>
<rect x="16" y="45" width="50" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="41" y="73">5</text>
<rect x="72" y="45" width="50" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="97" y="73">4</text>
<rect x="128" y="45" width="50" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="153" y="73">3</text>
<rect x="184" y="45" width="50" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="209" y="73">2</text>
<path d="M236 68 H315 l-7 -5 m7 5 l-7 5" stroke="currentColor" fill="none" stroke-width="1.5"/>
<rect x="321" y="45" width="120" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="381" y="73">Việc 1</text>
<rect x="16" y="110" width="50" height="42" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/>
<text x="41" y="136">6</text>
<path d="M41 110 V98 M32 98 H50" stroke="currentColor" fill="none" stroke-width="1.5"/>
<text x="190" y="137">Trả 429 cho việc thứ sáu</text>
</g>
</svg>

**Cố ý làm hỏng.** Tạo bản sao, kiểm tra đường dẫn kết thúc bằng `/copy`. Trong `server.ts` của bản sao đổi `const limit = 4;` thành `const limit = Infinity;`.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Sau khi sửa, chạy `npm run -s tai`.

```text
xong = 40 từ chối = 0 chờ cao nhất = 39
```

**Tự tìm.** Tại sao hết lỗi 429 mà chưa thể kết luận hệ thống chịu tải tốt hơn? Tìm nơi chương trình đợi trước khi in kết quả.

<details>
<summary>Đối chiếu</summary>

Trong `do.ts`, chương trình hỏi `/stats` tới khi `accepted === done`. Lần này nó đợi làm hết 40 việc. Không thêm worker nào, 35 việc từng bị từ chối chuyển sang nằm chờ. Nếu liên tục nhận nhanh hơn làm, bộ nhớ dùng cho hàng và thời gian chờ cùng tăng. Thời điểm hệ điều hành xếp lịch có thể làm số đếm khác giữa các lượt.

</details>

**Khôi phục.** Chép lại file, chạy lại và kiểm tra số chờ cao nhất không vượt 4.

```bash
cp "$LAB/server.ts" .
npm run -s tai
cd "$LAB"
```

## 5. Khi nào không dùng

Để áp dụng cho một sơ đồ chưa biết tên, ghi câu trả lời kèm bằng chứng từ hệ thống đang chạy. Mỗi hàng dưới đây có thể làm bạn đổi quyết định.

| Câu hỏi | Giữ cách đơn giản | Thử đổi |
|---|---|---|
| Phần nào triển khai riêng được? | Một nhóm luôn phát hành cùng nhau | Hai lịch phát hành cản nhau |
| Dữ liệu ở đâu, ai giữ trạng thái dở dang? | Một giao dịch đã lưu đủ | Mất tiến trình là mất việc đã nhận |
| Ai phải chờ ai? | Người gọi cần kết quả ngay | Có thể nhận mã và lấy file sau |
| Cái gì nghẽn đầu tiên? | Một truy vấn thiếu chỉ mục | Phép tính giữ luồng phục vụ yêu cầu khác |

Nếu nhân viên cần biết mã vận đơn có hợp lệ ngay trước khi dán, giữ bước kiểm tra đồng bộ. Trả mã nhận việc chỉ chuyển lúc biết lỗi sang sau khi kiện đã đi.

Nếu dấu vết cho thấy mỗi lần in quét cả bảng kỳ vì thiếu chỉ mục, sửa truy vấn rồi đo lại. Chưa cần đưa dữ liệu lên nhiều nút và chịu thêm việc đồng bộ từng lần đổi tuyến.

Nếu chỉ một ứng dụng gọi hãng và cả nhóm phát hành cùng ngày, giữ phần đổi định dạng trong một module. Dựng dịch vụ dùng chung lúc này buộc nhóm quản lý thêm một hợp đồng qua mạng dù chưa có bên thứ hai sử dụng.

Ngay cả khi nên tách worker, hàng trong bộ nhớ của lab mất việc khi tiến trình chết. Với lô đã hứa giao, phải lưu việc bền, xử lý lần chạy lại và đối soát các lô cũ chưa có mã trước khi chuyển. Khi hàng đầy, bên gửi cũng cần biết lúc nào thử lại. Nếu cả 35 yêu cầu lập tức gửi lại cùng lúc thì đợt tải vừa bị từ chối sẽ quay về.

## 6. Tự kiểm

**1. Vì sao p95 của nút in giảm chưa chứng minh người xem gói đỡ chờ?**

<details>
<summary>Đáp án</summary>

Nút in có thể chỉ nhận xác nhận. Cần đo chính yêu cầu xem gói trong lúc máy chủ còn làm nhãn.

</details>

**2. Vì sao một hàm serverless có thể là một phần của web-queue-worker?**

<details>
<summary>Đáp án</summary>

Hàng đợi chuyển việc từ web. Nền tảng có thể gọi hàm để lấy và xử lý việc đó, đảm nhiệm phần worker.

</details>

**3. Vì sao tám bản sao bảng tuyến chưa đủ để hứa chỗ cuối?**

<details>
<summary>Đáp án</summary>

Hai bản có thể cùng thấy còn một chỗ. Cần cơ chế quyết định bên nào được ghi và cách giữ quyết định ấy khi nút gặp lỗi.

</details>

**Ôn lại — Bài 32. A và B đều có gói 7. Worker nhận mỗi số 7 từ hàng chung thì thiếu gì?**

<details>
<summary>Đáp án</summary>

Thiếu mã tenant đã xác định từ phiên được kiểm tra ở nơi nhận việc. Cần chuyển ngữ cảnh đáng tin cùng việc và mở đúng kho khi xử lý, kể cả lúc chạy lại.

</details>

## 7. Đi sâu

- [[msg-03-messaging-patterns]] — Đọc khi cần phân việc giữa nhiều worker.
- [[msg-02-delivery-semantics]] — Đọc khi một lô có thể được giao lại sau lỗi.
- [[hub-15-lambda-duoi-nap]] — Đọc khi cần giải thích thời gian khởi tạo một lần gọi hàm.

→ **Bài 34 — Micro-frontend** — Nếu hai nhóm đã phát hành dịch vụ riêng nhưng vẫn phải đợi nhau để đổi một màn hình, có thể chia phần giao diện đến đâu?
