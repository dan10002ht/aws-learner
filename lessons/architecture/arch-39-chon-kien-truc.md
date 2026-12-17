# Bài 39 — Chọn kiến trúc

## 1. Tình huống

Trong một tuần, ba nhóm lần lượt hỏi bạn cùng một câu “Nên dùng microservices không?”. Sáng thứ hai, nhóm đăng ký lớp vừa bán cùng một suất cuối cho hai người. Thứ tư, nhóm kho kể cứ bên định giá đổi công thức là họ lại phải sửa code theo. Chiều thứ sáu, nhóm tra cứu cho bạn xem đồ thị thời gian trả lời tăng vọt đúng lúc máy bắt đầu kết xuất ảnh. Nếu được xem thêm một thứ ở mỗi nơi trước khi tư vấn, bạn sẽ đòi xem gì?

## ⏸ Dừng lại — đoán trước

- A. Tổng số dòng code để đặt một ngưỡng tách chung cho cả ba.
- B. Ba bản ghi khác nhau gồm giao dịch bán suất cuối, lịch sử những bản sửa đi cùng nhau và kết quả thử tải khi chuyển việc làm ảnh sang máy khác.
- C. Sơ đồ tổ chức để cấp cho mỗi nhóm một dịch vụ riêng.

## 2. Cơ chế

Chọn B. Chỗ thứ nhất cần giữ hai thay đổi cùng thành công. Chỗ thứ hai cần ngăn chi tiết của một phép tính lọt sang nhóm khác. Chỗ cuối cần biết hai công việc có đang giành tài nguyên của nhau hay không. Ba việc này lần lượt có thể đòi hỏi một giao dịch, một ranh giới trong code và một nơi chạy riêng.

**Khi chọn kiến trúc, hãy loại phương án vi phạm yêu cầu bắt buộc, rồi chọn cách ít tốn công vận hành nhất trong số những cách có bằng chứng đáp ứng được yêu cầu còn lại.**

### 2.1 Tìm lực kéo về mỗi phía

Một lực là một điều kiện khiến một lựa chọn đáng làm hơn hoặc đắt hơn. Hãy thử viết hai câu trái chiều cho cùng một ranh giới. Nhóm ảnh muốn được tăng máy mà không đụng tới API. Người trực lại muốn nhìn vào một nhật ký là biết vì sao khách chưa nhận được ảnh. Nếu chỉ nghe nhóm đầu, bạn sẽ bỏ sót chi phí lần theo một yêu cầu qua hai nơi chạy.

Bắt đầu bằng kịch bản chất lượng của Bài 2. Trong phút nhận 200 ảnh mỗi giây, người dùng vẫn gửi yêu cầu tra cứu. Đo từ lúc API nhận yêu cầu đến lúc trả kết quả, phân vị 95 (p95) phải dưới 300 mili giây. Xếp các thời gian từ nhỏ đến lớn, nhìn vào vị trí 95% để thấy cả những lần chậm mà số trung bình có thể che khuất. Chốt thêm cách tính lỗi để bản trả lỗi ngay lập tức không thắng phép thử.

Tiếp theo, lấy mười thay đổi gần nhất của một loại nghiệp vụ. Bài 19 giúp bạn nhận ra khi nào hai nhóm dùng cùng một từ theo hai nghĩa. Giờ xem họ phải trao đổi điều gì mỗi lần đổi luật. Nếu kho chỉ cần biết giá cuối nhưng đang tự đọc từng bậc giảm, phần phức tạp nằm ở cách tính giá. Cho kho hỏi một hàm trả về giá cuối đã có thể chặn việc lan truyền thay đổi. Đưa nguyên các bậc giảm vào một phản hồi HTTP vẫn buộc kho hiểu cách tính.

> **Nguồn.** [Melvin Conway](https://www.melconway.com/Home/Committees_Paper.html) nhận xét cấu trúc liên lạc của tổ chức ràng buộc thiết kế mà tổ chức tạo ra. [iSAQB, LG 02-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) yêu cầu viết được kịch bản gắn bối cảnh, kích thích, phản ứng và phép đo.

Để áp dụng nhận xét của Conway ở Bài 29, xem tên người phải duyệt thay đổi và tên người nhận cảnh báo khi nó hỏng. Hai nhóm trên sơ đồ vẫn có thể phụ thuộc một người duy nhất biết phục hồi bảng giá. Khi ấy thêm một dịch vụ chưa giúp nhóm kho tự phát hành. Hỏi thử ai có thể sửa, triển khai và khôi phục từng bên khi bên kia đang nghỉ.

Cuối cùng, xin đồ thị theo thời gian và hạn mức vận hành. Hai vùng trong hình có diện tích bằng nhau. Thử đặt một máy xử lý được 50 ảnh mỗi giây trước mỗi luồng, rồi nhìn xem ở đâu ảnh phải xếp hàng. Đây là hai tải giả định độc lập để tách ảnh hưởng của đỉnh khỏi tổng lượng việc.

<svg viewBox="0 0 480 205" role="img" aria-labelledby="arch39-load-t arch39-load-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch39-load-t">Cùng 12.000 ảnh, hai cách đến</title><desc id="arch39-load-d">Tải đều chạm 20 ảnh mỗi giây suốt 600 giây. Tải dồn đạt 200 ảnh mỗi giây trong 60 giây đầu, sau đó bằng không.</desc>
<text x="240" y="20">12.000 ảnh trong 600 giây</text>
<path d="M60 38V165H460" fill="none" stroke="currentColor"/>
<rect x="60" y="45" width="40" height="120" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="60" y="153" width="400" height="12" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="32" y="51">200</text><text x="32" y="156">20</text>
<text x="118" y="66" text-anchor="start">Dồn trong 60 giây rồi ngừng</text>
<text x="320" y="143">Đều cả 10 phút</text>
<text x="60" y="187">0</text><text x="100" y="187">60</text><text x="428" y="187">600 s</text>
<text x="155" y="109">Đơn vị dọc</text><text x="155" y="128">ảnh/giây</text>
</svg>

Trong phút đầu của luồng dồn, mỗi giây dư 150 ảnh. Hết phút có 9.000 ảnh chờ, cần thêm 180 giây để làm hết nếu không có ảnh mới. Nếu khách chấp nhận chờ và API không bị ảnh hưởng, xếp hàng có thể đủ. Nếu chính lúc rút hàng máy vẫn làm chậm tra cứu thì phải đo cả đoạn 180 giây ấy. Một khoản tiền mua máy chưa trả lời được ai sẽ xử lý hàng chờ bị kẹt tối chủ nhật.

Mang bốn câu sau tới buổi chọn phương án. Đọc từng hàng như một phép kiểm. Khi mất một suất đã bán là điều bị cấm, ba dấu hiệu ở cột phải cũng không cho phép bỏ qua nó.

| Câu hỏi | Nghiêng về giữ chung | Nghiêng về tách phần liên quan |
|---|---|---|
| Điều gì phải đúng khi trả lời? | Hai ghi cùng thành công ngay | Việc sau có thể hoàn tất muộn |
| Hai nhóm phối hợp vì đâu? | Cùng đổi một luật, cùng người duyệt | Luật độc lập, chỉ vướng chi tiết nội bộ |
| Thử cùng tải đỉnh cho thấy gì? | Chạy chung vẫn đạt ngưỡng | Cô lập tài nguyên mới đạt ngưỡng trong các phép thử |
| Ai trả chi phí lâu dài? | Chưa có người trực hoặc tiền tăng thêm | Có chủ sở hữu, đã tính cả giờ xử lý lỗi |

Cột phải ở hàng thứ hai có thể chỉ dẫn tới tách module. Cột phải ở hàng thứ ba nói về tài nguyên. Muốn kết luận cần phát hành độc lập, bạn còn phải chỉ ra thay đổi nào có thể đưa lên riêng và ai chịu trách nhiệm khi bản ấy hỏng.

### 2.2 Đọc ba quyết định công khai theo đúng phạm vi

Segment từng có nhiều đích nhận sự kiện. Lúc lưu lượng tăng đột ngột, người trực thường bị gọi. Sửa một thư viện chung cũng kéo theo việc triển khai hơn 140 dịch vụ. Họ gom code xử lý các đích vào một dịch vụ, còn Centrifuge nhận việc chuyển sự kiện tới đó. Sau thay đổi, một kỹ sư có thể triển khai dịch vụ trong vài phút. Chính nhóm tác giả nêu mặt trái là lỗi ở một đích làm sập tiến trình có thể kéo theo mọi đích.

> **Nguồn.** [Segment, Goodbye Microservices](https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices) mô tả phần gửi sự kiện tới các đích. Số hơn 140 là số dịch vụ phải triển khai khi sửa thư viện chung trước đó. Bài có cho thời gian chạy test trước và sau, nhưng mức tăng ấy đến từ công cụ ghi lại lưu lượng mà họ dựng thêm, không phải từ việc gộp dịch vụ. Còn thời gian triển khai thì chỉ có số sau khi gộp, không có số trước để tính hệ số.

Ở Prime Video, nhóm Video Quality Analysis cần theo dõi hàng nghìn luồng đồng thời. Mỗi giây video phát sinh nhiều lần chuyển trạng thái điều phối, vừa tính phí vừa chạm hạn mức. Ảnh trung gian được ghi lên S3 rồi tải xuống để dò lỗi. Nhóm đưa chuyển đổi, điều phối và dò lỗi vào một tiến trình để truyền dữ liệu trong bộ nhớ. Khi một máy không chứa nổi tất cả bộ dò, họ chạy nhiều bản với những tập bộ dò khác nhau.

> **Nguồn.** [Bài kỹ thuật Prime Video năm 2023, bản lưu](https://web.archive.org/web/20230504223922/https://www.primevideotech.com/video-streaming/scaling-up-the-prime-video-audio-video-monitoring-service-and-reducing-costs-by-90) công bố chi phí hạ tầng của dịch vụ này giảm hơn 90% và xử lý được hàng nghìn luồng. Phạm vi đo là công cụ giám sát chất lượng âm thanh và hình ảnh. Không có cơ sở áp tỷ lệ này cho hệ thống phát phim hay tách riêng phần tiết kiệm do bỏ lưu ảnh.

#### ⏸ Dừng lại — đoán trước

Bạn phát hiện mỗi lần đổi thuế lại làm hỏng kiểm thử phí vận chuyển. Bằng chứng nào gần với vấn đề này nhất?

- A. Số lần chuyển trạng thái trong một giây video.
- B. Số dịch vụ phải phát hành khi sửa thư viện dùng chung.
- C. Đồ thị các thành phần được phép gọi nhau và các lời gọi thật trong code.

Chọn C. Shopify lấy chính quan hệ giữa phí vận chuyển và thuế làm ví dụ về ảnh hưởng khó thấy của một thay đổi. Họ giữ một ứng dụng và đặt ranh giới giữa các phần nghiệp vụ, tức modular monolith của Bài 28. Trong bài nhìn lại, họ mô tả khối chính có hơn 2,8 triệu dòng Ruby. Lúc phân tích đồ thị, mỗi thành phần phụ thuộc hơn một nửa số thành phần còn lại và còn có vòng phụ thuộc.

> **Nguồn.** [Shopify, bài đầu](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) giải thích lý do chọn ranh giới nội bộ. [Bài nhìn lại](https://shopify.engineering/shopify-monolith) ghi nhận mật độ phụ thuộc. Con số dòng code mô tả quy mô ở thời điểm viết, không phải ngưỡng chuyển kiến trúc hay bằng chứng rằng thêm giao diện đã gỡ được các vòng.

Lần sau gặp một báo cáo giảm chi phí, hãy thay tên công ty bằng đơn vị bị tính tiền. Bạn có đang trả phí theo từng lần truyền ảnh không? Nếu hoá đơn chủ yếu là tiền máy đặt trước, bỏ một triệu lượt gọi nội bộ chưa chắc giúp trả lại được một máy nào. Với báo cáo về năng suất, thay câu hỏi bằng “thao tác nào người của mình cũng phải lặp lại?”.

### 2.3 Viết điều kiện đảo quyết định khi vẫn còn đường lùi

Thử mô tả việc quay về bằng các động từ. Chuyển việc đọc giá về hàm cũ khi hai hàm cùng đọc một bảng có thể chỉ cần đổi cấu hình. Nếu bản mới đã ghi giá theo bậc mà bản cũ chỉ biết một giá duy nhất, đổi cấu hình sẽ bỏ mất thông tin. Hỏi ai đọc được các bản ghi sinh từ lúc chuyển đến lúc quay về. Câu trả lời quyết định phần nào khó đảo.

Vì thế hãy tách cam kết thử máy riêng khỏi cam kết đổi nơi sở hữu dữ liệu. Với thử nghiệm đầu, giữ nguyên đầu vào để chạy lại và so kết quả. Trước cam kết sau, yêu cầu diễn tập bằng cả bản ghi cũ lẫn bản ghi mới như ở Bài 37. Ghi vào ADR người xem lại, lúc xem, chỉ số và hành động khi vượt ngưỡng. “Khi hệ thống lớn” không cho ai biết sáng thứ hai có phải mở lại hồ sơ hay không.

## 3. Con số và một phép tính thử

Đọc hồ sơ C ở lab. Giữ cùng tải tra cứu và cùng đợt kết xuất 200 ảnh mỗi giây trong 60 giây. Vạch đứt trong hình là giới hạn của API, hai thanh là p95 của hai lần thử giả định.

<svg viewBox="0 0 480 157" role="img" aria-labelledby="arch39-bars-t arch39-bars-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch39-bars-t">Độ trễ API khi có tải ảnh</title><desc id="arch39-bars-d">Chung máy 900 ms, cụm riêng 230 ms, giới hạn 300 ms.</desc>
<text x="103" y="54" text-anchor="end">Chung máy</text><rect x="115" y="34" width="270" height="28" rx="4" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="395" y="54" text-anchor="start">900 ms</text>
<text x="103" y="102" text-anchor="end">Cụm riêng</text><rect x="115" y="82" width="69" height="28" rx="4" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="150" y="101">230 ms</text>
<path d="M205 26v96" stroke="currentColor" stroke-dasharray="4 3"/><text x="205" y="18">300 ms</text>
</svg>

Chạy riêng còn cách ngưỡng 70 ms. Với trần 400 USD mỗi tháng, dự toán 320 USD còn dư 80 USD, tức tăng đúng 25% so với dự toán là vừa hết tiền. Sáu giờ vận hành trong quỹ tám giờ chỉ còn hai giờ. Một lần xử lý lỗi kéo dài ba giờ ngoài dự toán khiến phương án trượt điều kiện thời gian dù hoá đơn không đổi.

> **Chưa đo.** Số trên là dữ kiện bài tập. Chưa có kết quả giới hạn CPU của tiến trình ảnh trên cùng máy, chưa có phân bố thời gian qua nhiều đợt tải. Nếu thử giới hạn CPU cũng đạt và tốn ít hơn thì phải đưa nó trở lại bàn so sánh.

Đừng lấy 900 trừ 230 rồi nhân với số yêu cầu để báo tổng giờ người dùng tiết kiệm. Hai số là hai phân vị. Muốn cộng thời gian phải lấy thời gian từng lượt, đồng thời kiểm hai lần chạy có cùng số lượt thành công.

## 4. Thực hành

Mở `labs/architecture/arch-39-chon/` từ gốc repo với Node 22.18 trở lên. Đọc `cases.md` trước. Mỗi dòng có một ràng buộc mà bạn phải bảo vệ trước người muốn chọn phương án khác. Thử với yêu cầu A trước, giữ nguyên câu quyết định trong cả hai bản.

```bash
cd labs/architecture/arch-39-chon
cat cases.md
node check.ts truoc/A.md
```

```text
truoc/A.md: 1/6 mục, thiếu Context, Status, Consequences, Loại, Xem lại
```

Đọc `check.ts`. Script tách ở đầu dòng có `## `, dùng tiêu đề làm khoá và bỏ khoảng trắng ở hai đầu nội dung. Bốn tên đầu theo Bài 4. Lab tách riêng phương án bị loại và mốc xem lại để bạn không vô tình bỏ qua chúng.

```ts
const required = ["Context", "Decision", "Status", "Consequences", "Loại", "Xem lại"];
// …
  const missing = required.filter(key => !sections.get(key));
  const count = required.length - missing.length;
```

Tạo ba file trong thư mục tạm. Đặt tiêu đề cấp một có số và tên quyết định, dùng sáu tiêu đề cấp hai đúng như mảng trên. Mỗi lần loại một cách làm, viết ra lợi ích mà bạn chấp nhận từ bỏ và dữ kiện khiến bạn làm vậy. Đặt trạng thái `proposed` vì chưa có người duyệt.

```bash
WORK=$(mktemp -d)
cp truoc/A.md "$WORK/A.md"
touch "$WORK/B.md" "$WORK/C.md"
echo "$WORK"
```

Viết xong, chạy `node check.ts "$WORK"/*.md`. Trước khi mở mẫu, đổi chéo hồ sơ A và C trong đầu. Nếu vẫn dùng được nguyên văn lý do chọn thì lý do ấy có lẽ chưa gắn với yêu cầu cụ thể.

<details>
<summary>Đáp án mẫu A · Suất cuối</summary>

```md
# 001 — Giữ một ứng dụng

## Context
3 người, 20 yêu cầu/s, 2 ngày công, không thêm giờ trực. Một suất chỉ được xác nhận một lần.

## Decision
Ghi đăng ký và trừ suất có điều kiện trong cùng giao dịch.

## Status
proposed

## Consequences
Một chỗ khôi phục, dừng ứng dụng thì dừng cả hai thao tác.

## Loại
Tách dịch vụ giữ suất sẽ phải xử lý cả trường hợp đã trừ mà mất phản hồi.

## Xem lại
Nhóm đăng ký kiểm sau 2 tuần hoặc ngay khi thử 100 yêu cầu cho ra hơn 1 xác nhận.
```

Một giao dịch chỉ có ích khi thao tác trừ kiểm tra còn suất và thất bại thì huỷ cả ghi đăng ký. Nếu hai lượt cùng đọc còn một rồi đều ghi về không, đếm số suất còn lại sẽ bỏ sót lỗi. Phải đếm cả xác nhận.

</details>

<details>
<summary>Đáp án mẫu B · Kho và giá</summary>

```md
# 002 — Chia module giá và kho

## Context
Hai nhóm dùng chung lịch phát hành, 7/10 lần đổi giá sửa kho, 8 ngày công.

## Decision
Giữ một bản phát hành, kho chỉ hỏi giá qua API nội bộ của module giá.

## Status
proposed

## Consequences
Kho bỏ truy vấn trực tiếp. Hai nhóm vẫn phải phối hợp ngày phát hành.

## Loại
Dịch vụ riêng cần người vận hành, không có giờ trực tăng thêm. Giữ nguyên sẽ còn truy vấn xuyên bảng.

## Xem lại
Hai nhóm xem 10 thay đổi giá kế tiếp, mở lại nếu hơn 1 lần phải sửa kho.
```

Để đo 1/10, chọn mười lần đổi công thức mà kho vẫn cần cùng một kết quả đầu ra. Đổi luôn nghĩa của giá trả về là thay contract (giao kèo giữa hai bên, xem Bài 31), cần ghi riêng để tránh quy oan cho cách chia module.

</details>

<details>
<summary>Đáp án mẫu C · Ảnh và tra cứu</summary>

```md
# 003 — Chạy kết xuất ảnh riêng

## Context
Hai nhóm trực riêng, đỉnh 200 ảnh/s, p95 tra cứu 900 ms so với yêu cầu dưới 300 ms.

## Decision
Triển khai dịch vụ kết xuất trên cụm riêng theo giao kèo hiện có.

## Status
proposed

## Consequences
Thử riêng đạt 230 ms. Dự chi 12 ngày công, 320 USD và 6 giờ mỗi tháng, phải theo dõi ảnh chờ.

## Loại
Giữ chung máy đã trượt ngưỡng. Chia thư mục vẫn dùng chung CPU.

## Xem lại
Nhóm ảnh kiểm sau đỉnh đầu tiên và cuối tháng, mở lại nếu p95 từ 300 ms hoặc vượt 400 USD hay 8 giờ/tháng.
```

Đây là đề xuất trong số các phương án đã thử. Với 15 ngày công, còn ba ngày để kiểm giả thuyết rẻ hơn trước khi đặt máy. Nếu cụm mới cũng phải chờ nhóm API phát hành từng bản, ghi rõ ta chỉ vừa mua được cách ly tài nguyên.

</details>

Chạy ba mẫu một lượt. Riêng A tăng từ một lên sáu mục dù dòng quyết định không đổi. Bạn có thể kiểm bằng cách đối chiếu `truoc/A.md` với phần Decision của `sau/A.md`.

```bash
node check.ts sau/*.md
```

```text
sau/A.md: 6/6 mục
sau/B.md: 6/6 mục
sau/C.md: 6/6 mục
```

Cố ý làm hỏng trên bản sao. Giữ lại đúng hai dòng từ tiêu đề Decision. Trước khi xem kết quả, tự tìm trong code chỗ khiến lệnh thất bại dù vẫn in ra điểm.

```bash
mkdir "$WORK/test"
cp check.ts package.json sau/A.md "$WORK/test/"
cd "$WORK/test"
sed -n '/^## Decision$/,/^## Status$/p' A.md | head -n 2 > loi.md
node check.ts loi.md
echo $?
```

```text
loi.md: 1/6 mục, thiếu Context, Status, Consequences, Loại, Xem lại
1
```

Dòng `if (missing.length) process.exitCode = 1;` đặt mã thoát cho cả lần chạy. Khôi phục từ bản mẫu đã sao vào thư mục tạm.

```bash
cp A.md loi.md
node check.ts loi.md
```

```text
loi.md: 6/6 mục
```

Script chỉ kiểm cấu trúc. Viết “chưa biết” vào mọi mục cũng đủ sáu điểm. Khi đọc chéo, hãy yêu cầu đồng nghiệp chỉ ra một thay đổi dữ kiện khiến họ đổi ý và cách kiểm điều đó. Nếu họ nói tăng người trực sẽ giải quyết chuyện bán trùng suất, trở lại kịch bản A.

## 5. Khi nào không dùng

**Chỉ một câu truy vấn làm trượt ngưỡng.** Nếu nhật ký cho thấy mỗi dòng trên màn hình phát sinh thêm một câu đọc, thử gom truy vấn rồi đo cùng bộ dữ liệu của Bài 2. Tách nơi chạy mà giữ vòng lặp có thể thêm một lượt mạng cho mỗi dòng.

**Chỉ cần giấu công thức.** Nếu tìm trong code kho thấy đúng một chỗ đọc chi tiết bậc giảm giá, thay nó bằng lời gọi nội bộ và kiểm các import như Bài 35. Không cần lập một dự án di chuyển dữ liệu để ngăn người sau đọc bảng ấy.

**Chưa phân biệt được nguyên nhân.** Nếu bản chạy riêng đồng thời được cấp gấp đôi CPU và dùng dữ liệu nhỏ hơn, thử lại với cùng ngân sách CPU và cùng dữ liệu. Một phép thử kiểm soát được hai biến này rẻ hơn cam kết thuê cả cụm theo năm.

Ngay cả khi tách là hợp lý, phải giữ người trực cho cả đường cũ trong lúc chuyển. Ảnh cũ đã nhận nhưng chưa làm có thể mang định dạng mà bản mới không đọc được. Đếm chúng theo phiên bản, giao người xử lý hết hoặc chuyển đổi, rồi mới tính ngày tắt bản cũ. Đưa các giờ ấy vào chi phí chuyển đổi.

## 6. Tự kiểm

<details>
<summary>Vì sao cùng 12.000 ảnh mà một luồng cần chỗ đợi?</summary>

Máy làm được 50 ảnh mỗi giây. Luồng đều chỉ đưa vào 20, còn luồng dồn đưa vào 200 trong một phút. Diện tích cho biết tổng việc, độ cao so với công suất mới cho biết lúc nào tích việc.

</details>

<details>
<summary>Vì sao thêm API giá vẫn có thể làm kho sửa theo bảy lần?</summary>

Nếu API trả về nguyên cấu trúc các bậc và kho vẫn tính, mỗi lần đổi nghĩa một bậc vẫn buộc kho đổi. Kiểm điều kho phải hiểu và đếm lại trên cùng loại thay đổi.

</details>

<details>
<summary>Vì sao trả máy mới được ngay mà quyết định vẫn khó đảo?</summary>

Máy có thể bỏ, nhưng các yêu cầu đã nhận theo giao kèo mới vẫn phải được xử lý. Phải thử cho bản cũ đọc chúng trước khi hứa thời gian quay về.

</details>

<details>
<summary>Ôn lại — Bài 2. Trong hồ sơ C, vì sao đo tốc độ kết xuất chưa đủ?</summary>

Đối tượng chịu tác động cần bảo vệ là API tra cứu. Tải ảnh tạo bối cảnh cho phép đo thời gian trả lời của API. Kết xuất nhanh hơn vẫn có thể làm p95 của tra cứu vượt 300 ms.

</details>

## 7. Đi sâu

- [[sd-08-tradeoff-strategy]] giúp so chi phí khi lựa chọn còn bao gồm mua ngoài hay tự xây.
- [[sre-01-principles-slo]] dùng khi cần chốt cách tính các lượt thất bại trong chỉ số chất lượng.
- [[msg-12-schema-registry]] dùng khi bản ghi cũ là trở ngại chính cho việc đổi giao kèo.

→ **Bài 40 — Trình bày và bảo vệ quyết định** — Người duyệt chỉ có mười phút, bạn sẽ giải thích thế nào để họ biết khoản tiền đó mua được điều gì?
