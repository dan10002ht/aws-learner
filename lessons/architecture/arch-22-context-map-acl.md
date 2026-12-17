# Bài 22 — Context map và anti-corruption layer

## 1. Tình huống

Trên màn chăm sóc khách vừa xuất hiện ba cái tên lạ từ cổng thanh toán, `authorized`, `processing` và `posted`. Cả nhóm giải thích được hai tên đầu, đến tên cuối thì mỗi người đoán một kiểu. Nhân viên đang nói chuyện với khách có hai lần thu lỗi và muốn biết lần này cửa hàng đã nhận đủ tiền chưa. Màn hình chỉ ghi `posted`, còn bộ đếm vừa nhảy lên ba, đủ ngưỡng huỷ gói. Lấy gì làm căn cứ để tính thêm một lần lỗi cho khách?

## ⏸ Dừng lại — đoán trước

Bạn có mã giao dịch, số tiền và tên trạng thái mới, nhưng chưa có giải thích từ nhà cung cấp. Trong lúc chờ đối chiếu, bạn chọn cách xử lý nào?

- A. Không thấy chữ `captured` thì tính thêm một lần lỗi.
- B. Số tiền khớp với giá kỳ nên báo kho chuẩn bị giao.
- C. Giữ nguyên hai lần lỗi, báo chưa rõ kết quả và chuyển mã giao dịch cho người kiểm tra.

## 2. Cơ chế

### 2.1 Ai phải đổi theo ai?

Chọn C. Chưa biết có thu được tiền thì cả việc xác nhận đã thu lẫn việc kết luận bị từ chối đều thiếu bằng chứng. Bạn có thể sửa nhãn trên màn hình thành “Đang kiểm tra” ngay chiều nay. Nếu tác vụ đếm lỗi vẫn dùng điều kiện cũ, tối nay khách vẫn có thể mất gói. Muốn tìm hết chỗ phải sửa, cần lần từ tên trạng thái của cổng tới từng quyết định của cửa hàng.

Ở Bài 21, bounded context là phạm vi mà một mô hình cùng những từ dùng để diễn tả nó có nghĩa nhất quán. Context map là bản đồ các phạm vi ấy, ghi chỗ hai mô hình tiếp xúc, phần dùng chung, nơi dịch và bên có thể khiến bên kia phải thay đổi. Trên bản đồ của cửa hàng, đánh dấu Cổng thanh toán, Thu tiền và Giao hàng. Nối Thu tiền với Giao hàng bằng lời nhắn đã thu đủ cho một kỳ. Giờ lần ngược về phía cổng để xem ai có quyền định nghĩa chữ “đủ”.

Trong quan hệ lệch về một phía, upstream là bên mà quyết định của họ có thể ảnh hưởng đáng kể tới việc bên kia giao được phần việc của mình, còn họ ít bị ảnh hưởng theo chiều ngược lại. Downstream là bên chịu ảnh hưởng ấy. Cửa hàng gọi API của cổng, nhưng cổng có thể thêm trạng thái mà không chờ cửa hàng phát hành. Vậy cổng ở phía trên, cửa hàng ở phía dưới. Nếu chỉ nhìn mũi tên của yêu cầu HTTP, bạn sẽ vẽ ngược chiều ảnh hưởng.

Hãy lấy lần đổi gần nhất làm bằng chứng. Ai thông báo ngày áp dụng? Ai có thể dời ngày đó? Nếu cửa hàng phản đối, bên cổng có phải xếp việc vào kế hoạch và hẹn ngày trả lời không? Người quản lý tài khoản trả lời thư rất nhanh vẫn có thể không có quyền đổi lịch của đội phát triển. Đừng ghi quyền thương lượng lên bản đồ khi chưa thấy một cam kết cụ thể.

Bảng dưới dùng tên quan hệ trong tài liệu của Eric Evans. Đọc cột cuối như một danh sách bằng chứng cần đi tìm khi có người đề nghị ghi một tên lên đường nối.

| Kiểu quan hệ | Định nghĩa | Dấu hiệu nhận ra |
|---|---|---|
| Partnership | Hai bên cùng thành bại nên cùng lập kế hoạch và quản lý việc tích hợp. | Khi một bên trễ, cả hai ngồi lại dời cùng một mốc giao tính năng. |
| Shared kernel | Hai bên thoả thuận dùng chung một phần nhỏ mô hình cùng code hoặc thiết kế dữ liệu liên quan và cùng kiểm soát thay đổi. | Sửa cách tính trong phần chung phải hỏi đội kia và chạy kiểm tra tích hợp chung. |
| Customer/supplier | Bên trên đưa ưu tiên của bên dưới vào kế hoạch qua thương lượng và cam kết nguồn lực. | Yêu cầu của bên dùng có lịch và người thực hiện trong kế hoạch bên cung cấp. |
| Conformist | Bên dưới nhận luôn mô hình của bên trên để dùng, tránh phải dịch giữa hai cách hiểu. | Nhân viên và code nội bộ đều dùng nguyên các trạng thái của cổng theo đúng nghĩa cổng quy định. |
| Anti-corruption layer (ACL) | Bên dưới đặt một lớp dịch giữa hai mô hình để dùng chức năng bên trên theo ngôn ngữ của mình. | Test luật thu tiền chỉ dựng kết quả của cửa hàng, còn test lớp dịch mới dựng dữ liệu cổng. |
| Open host service | Bên cung cấp mở một giao thức dịch vụ chung cho nhiều bên cần tích hợp. | Đối tác thứ ba dùng lại giao thức đang có mà không cần một API viết riêng. |
| Published language | Các bên trao đổi bằng một ngôn ngữ chung có tài liệu mô tả đủ thông tin nghiệp vụ cần truyền. | Hai bên tra cùng đặc tả để biết đơn vị tiền và khi nào được ghi đã thu. |
| Separate ways | Hai bên chủ động giải quyết riêng và không tích hợp vì lợi ích kết nối quá nhỏ so với chi phí. | Nhóm quản lý lịch vệ sinh máy rang tự lập lịch, không cần đọc hay ghi dữ liệu thuê bao. |

Một đường nối có thể mang nhiều thông tin. Cổng cung cấp một giao thức dùng chung và công bố tài liệu về nghĩa từng trường. Phía cửa hàng vẫn có thể đặt lớp dịch của mình. Ngược lại, hai nhóm cùng import một kiểu được sinh từ API chưa chắc cùng kiểm soát nó. Thử đề nghị bỏ một trường rồi xem bên nào có quyền bác đề nghị ấy trước khi gọi phần đó là shared kernel.

> **Nguồn.** [DDD Reference, trang 28–37](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) của Eric Evans mô tả hướng ảnh hưởng, bản đồ và tám kiểu quan hệ trên. Ông yêu cầu ghi lại hiện trạng trước khi tính chuyện thay đổi. Các dấu hiệu trong bảng là cách kiểm tra bằng công việc cụ thể ở cửa hàng.

### 2.2 Vẽ hiện trạng trước khi sửa

Mở `truoc/screen.ts` và `truoc/count.ts` của lab. Cả hai đọc trực tiếp dữ liệu cổng. Một bên đưa chữ lạ lên màn hình, một bên tự coi cái gì chưa nhận ra là thất bại. Đây là sự phụ thuộc đã quan sát được. Thậm chí chưa thể nói cả hai đang theo đúng mô hình của cổng vì chính cửa hàng đã tự đoán nghĩa của trạng thái lạ.

Cổng giả gọi hồ sơ của một yêu cầu thanh toán là `Intent`. Bên trong, `capture` là bản ghi số tiền đã ghi nhận thu, còn `dispute` cho biết giao dịch có đang bị tranh chấp hay không. Phía Thu tiền gọi kết luận cho một lần thu là `Outcome`. Đổi tab để thấy nơi nào còn phải hiểu `Intent`. Mũi tên trong hình chỉ chiều ảnh hưởng của dữ liệu, nét đứt bao quanh phần cửa hàng kiểm soát.

<ab-toggle data-labels="Hiện trạng|Mong muốn">
<svg viewBox="0 0 480 230" role="img" aria-labelledby="arch22-a-t arch22-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch22-a-t">Đọc trực tiếp</title>
<desc id="arch22-a-d">Cả màn hình và bộ đếm phụ thuộc vào intent của cổng.</desc>
<defs><marker id="arch22-a-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<rect x="160" y="5" width="160" height="43" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="32">Cổng · phía trên</text>
<rect x="10" y="80" width="460" height="142" fill="none" stroke="currentColor" stroke-dasharray="5 4" rx="12"/>
<text x="96" y="103">Cửa hàng · phía dưới</text>
<rect x="34" y="161" width="170" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<rect x="276" y="161" width="170" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="119" y="188">Bộ đếm lỗi</text>
<text x="361" y="188">Màn hỗ trợ</text>
<path d="M207 48L207 119H119V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-a-m)"/>
<path d="M273 48L273 119H361V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-a-m)"/>
<text x="155" y="143">Intent</text>
<text x="325" y="143">Intent</text>
</g>
</svg>
<svg viewBox="0 0 480 230" role="img" aria-labelledby="arch22-b-t arch22-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch22-b-t">Qua lớp dịch</title>
<desc id="arch22-b-d">Chỉ lớp dịch nhận intent, hai nơi còn lại nhận kết quả nội bộ.</desc>
<defs><marker id="arch22-b-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<rect x="160" y="5" width="160" height="43" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="32">Cổng · phía trên</text>
<rect x="10" y="80" width="460" height="142" fill="none" stroke="currentColor" stroke-dasharray="5 4" rx="12"/>
<text x="96" y="103">Cửa hàng · phía dưới</text>
<rect x="34" y="161" width="170" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<rect x="276" y="161" width="170" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="119" y="188">Bộ đếm lỗi</text>
<text x="361" y="188">Màn hỗ trợ</text>
<path d="M240 48V94" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-b-m)"/>
<text x="274" y="70">Intent</text>
<rect x="191" y="95" width="98" height="36" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="118">ACL</text>
<path d="M191 114H119V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-b-m)"/>
<path d="M289 114H361V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-b-m)"/>
<text x="165" y="150">Outcome</text>
<text x="315" y="150">Outcome</text>
</g>
</svg>
<ab-note>Cả hai nơi đọc dữ liệu cổng. Đổi chữ trên màn hình vẫn để nguyên đường đi vào bộ đếm.</ab-note>
<ab-note>Hai nơi nhận cùng một kết luận. Quyền thêm trạng thái vẫn thuộc về cổng.</ab-note>
</ab-toggle>

Trên bản hiện trạng, ghi thêm tên người nhận cảnh báo. Nếu tìm mãi chỉ thấy dòng in ra màn hình và một phép cộng, để trống chỗ ấy và ghi “chưa có người nhận”. Vẽ sẵn một lớp dịch và một nhóm trực sẽ làm người xử lý sự cố tìm hai thứ chưa tồn tại. Trên bản mong muốn, giao rõ ai sẽ tra mã ở cổng, ai được sửa kết luận và điều kiện nào cho phép tiếp tục thu.

#### ⏸ Dừng lại — đoán trước

Cổng trả `captured` kèm chuỗi `"18.09"` cho kỳ giá 1.890 cent. Chưa có tranh chấp. Đổi chuỗi ra 1.809 cent rồi trả về chữ nào?

- A. Đã thu vì tên trạng thái là `captured`.
- B. Bị từ chối vì số tiền thiếu 81 cent.
- C. Chưa rõ kết quả của cả kỳ, cần đối chiếu khoản đã ghi nhận.

### 2.3 Dịch đến mức nào thì đủ?

Chọn C. Cổng có bằng chứng về một khoản tiền. Cửa hàng cần bằng chứng đã thu đủ cho kỳ này. Chênh 81 cent chưa nói thẻ bị từ chối, cũng chưa nói ai chịu phần thiếu. Trong lab, trường hợp này được chuyển cho người đối chiếu. Nếu sau này cửa hàng chấp nhận thu từng phần, nhóm phải quyết định cách biểu diễn khoản còn thiếu trong nghiệp vụ của mình.

Adapter là đoạn code làm cho cách gọi sẵn có khớp với giao diện bên dùng cần. Ở Bài 9, đổi danh sách tham số, đổi đơn vị và đưa lỗi về dạng bên gọi hiểu vẫn giữ nguyên nghĩa thao tác. Ở đây, dù đã đổi chuỗi tiền thành số cent, vẫn còn câu hỏi khó hơn. Phải kết hợp trạng thái, khoản ghi nhận, số phải thu và thông tin tranh chấp mới trả lời được cho cả kỳ. Một adapter có thể chứa luôn phần dịch này. Tách thêm một lớp trong cây thư mục không chứng minh đã giải quyết được khác biệt về nghĩa.

**Khi quyết định nghiệp vụ cần bằng chứng khác với kết luận của nhà cung cấp, hãy dịch dữ liệu ngoài thành kết quả của mình tại ranh giới và giữ riêng trường hợp chưa đủ bằng chứng.**

Nhìn hai đường từ `captured` trong hình. Chỉ đổi số tiền đã đủ đưa cùng một tên trạng thái tới hai kết quả. Ở đầu kia, hai tên khác nhau lại cho cùng một việc cần làm là chờ. Hình giả sử không có tranh chấp và chưa biết nghĩa của `posted`.

<svg viewBox="0 0 480 252" role="img" aria-labelledby="arch22-c-t arch22-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch22-c-t">Các đường dịch kết quả</title>
<desc id="arch22-c-d">Hai trạng thái đang chờ có chung đầu ra. Cùng trạng thái đã thu có thể đến hai đầu ra tuỳ số tiền.</desc>
<defs><marker id="arch22-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<text x="100" y="22">Cổng giả</text>
<text x="385" y="22">Thu tiền</text>
<rect x="9" y="32" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="52">authorized</text>
<rect x="9" y="68" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="88">processing</text>
<rect x="9" y="104" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="124">declined</text>
<rect x="9" y="140" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="160">captured · 18.90</text>
<rect x="9" y="176" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="196">captured · 18.09</text>
<rect x="9" y="212" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="232">posted · chưa rõ</text>
<rect x="305" y="46" width="160" height="38" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="71">pending</text>
<rect x="305" y="97" width="160" height="38" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="122">failed</text>
<rect x="305" y="148" width="160" height="38" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="173">paid</text>
<rect x="305" y="199" width="160" height="38" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="224">unknown</text>
<path d="M191 47L304 65" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 83L304 65" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 119L304 116" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 155L304 167" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 191L304 218" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 227L304 218" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
</g>
</svg>

Với `pending`, cửa hàng biết quá trình đang tiếp diễn theo mô tả của cổng. Với `unknown`, cửa hàng không đủ căn cứ để áp một luật đã biết nên cần báo ra. Cả hai giữ nguyên bộ đếm. Nếu gộp chúng vì có cùng phép tính, nhân viên sẽ không biết giao dịch nào cần người xem ngay. Đó cũng là lý do chỉ tách ra một hàm `isSuccess` trả đúng hoặc sai vẫn thiếu một quyết định.

> **Suy luận.** Lab cho mọi tranh chấp vào diện đối chiếu. Đây là quy ước của cửa hàng giả định. Một nơi tách xử lý tranh chấp khỏi kết quả thu ban đầu có thể cần hai kết luận song song để không xoá dấu vết của khoản đã thu.

## 3. Con số và một phép tính thử

Giữ nguyên yêu cầu ở cả hai bản. Cổng thêm `posted`. Lần đầu nhận dữ liệu, cửa hàng chưa biết nghĩa. Sau đó cổng xác nhận trong hợp đồng giả của lab rằng `posted` được xét y như `captured`, vẫn phải kiểm số tiền và tranh chấp. Đếm các file xử lý phải sửa sau khi có xác nhận, rồi thử lại đúng giao dịch I7 trị giá 18,90 USD. Mỗi lần đều bắt đầu từ hai lỗi cũ.

| Quan sát | Đọc trực tiếp | Qua ACL |
|---|---|---|
| Màn hỗ trợ khi chưa biết nghĩa | posted | Cần đối chiếu |
| Số lỗi trước → sau lần nhận đầu | 2 → 3 | 2 → 2 |
| Thông tin báo cho người kiểm tra | Không có | I7/posted |
| File phải sửa khi biết nghĩa | 2 | 1 |
| Sau khi sửa và chạy lại từ đầu | Đã thu, 0 lỗi | Đã thu, 0 lỗi |

Tính bằng tay lần đầu. Bản trực tiếp loại `captured`, `authorized` và `processing` khỏi nhánh cộng lỗi. Tên mới không thuộc ba tên này nên 2 + 1 = 3. Bản có lớp dịch chỉ cộng khi nhận `failed`, nên 2 + 0 = 2. Một đơn vị chênh lệch nằm đúng ngưỡng huỷ. Lab chỉ in bộ đếm, không thực hiện huỷ gói hay gửi hàng.

Đến lần thứ hai, thử chỉ sửa `screen.ts` trong đầu. Khách nghe “đã thu” trong khi số lỗi vẫn là ba. Chỉ sửa `count.ts` thì số lỗi trở về 0 nhưng nhân viên vẫn phải giải thích chữ `posted`. Vì cả hai kết quả đều nằm trong yêu cầu nên phải sửa cả hai nơi. Ở bản sau, thêm tên vào nhánh kiểm khoản thu một lần là cả hai nhận `paid`.

> **Chưa đo.** Hai file xuống một là kết quả trên hai nơi tiêu thụ của lab. Chưa đo thời gian trực, chi phí viết lớp dịch hay số khách bị huỷ nhầm. Một hàm dùng chung cũng có thể giảm số file phải sửa. Phép kiểm bổ sung là mở luật đếm lỗi xem còn tên nào do cổng đặt không.

## 4. Thực hành

Dùng Node.js 22.18 trở lên, chạy từ gốc repo. Mỗi lệnh thử cả trước và sau khi biết nghĩa mới. Chương trình chỉ sửa bản sao tạm và in tên những file có nội dung đổi.

```bash
cd labs/architecture/arch-22-acl
node run.ts truoc
```

```text
posted | posted | lỗi 2 -> 3 | báo -
sửa 2 file: count.ts, screen.ts
posted | Đã thu | lỗi 2 -> 0 | báo -
```

Mở `provider.ts`. Cổng giả đã biết tạo khoản thu cho cả hai tên ngay từ đầu, còn code cửa hàng ban đầu chỉ hiểu một tên. Trường `state` nhận chuỗi để thử được cả những giá trị đến sau ngày phát hành. Trong `truoc/count.ts`, tìm dòng nào thật sự kiểm tra tên `declined` trước khi cộng lỗi.

```ts
export function count(i: Intent, failures: number) {
  if (i.dispute) return failures;
  if (i.state === "captured") return i.capture?.usd === "18.90" ? 0 : failures;
  if (["authorized", "processing"].includes(i.state)) return failures;
  return failures + 1;
}
```

Không có dòng ấy. Đọc tiếp `sau/acl.ts`. Lớp dịch chỉ kết luận thất bại với một tên đã biết khi không có khoản ghi nhận và không có tranh chấp. Nếu không kết luận được, nó đưa mã cùng tên trạng thái ra đường báo riêng. Nhân viên xem kết quả nghiệp vụ, người đối chiếu còn đủ dấu vết để tra cổng.

```ts
  // …
    if (!i.capture && i.state === "declined") return "failed";
    if (!i.capture && ["authorized", "processing"].includes(i.state)) return "pending";
  }
  alert(`${i.ref}/${i.state}`);
  return "unknown";
```

Đọc `sau/billing.ts` để thấy nơi quyết định số lỗi. Người viết luật này không cần biết một giao dịch bên ngoài có bao nhiêu trạng thái. Người viết lớp dịch cũng không cần biết khách đã có hai lần lỗi.

```ts
export function count(result: Outcome, failures: number) {
  if (result === "paid") return 0;
  return result === "failed" ? failures + 1 : failures;
}
```

Chạy bản sau. Ngoài dòng được in ra, `run.ts` còn thử khoản thiếu tiền, tranh chấp và một tên chưa biết khác để kiểm tra nhánh đối chiếu vẫn còn sau lúc bổ sung `posted`.

```bash
node run.ts sau
```

```text
posted | Cần đối chiếu | lỗi 2 -> 2 | báo I7/posted
sửa 1 file: acl.ts
posted | Đã thu | lỗi 2 -> 0 | báo -
```

**Cố ý làm hỏng.** Giữ nguyên dòng báo, chỉ đổi kết luận khi chưa rõ thành thất bại. Làm trên bản sao và giữ cửa sổ terminal để dùng lại đường dẫn gốc.

```bash
LAB=$PWD
T=$(mktemp -d)
cp -R . "$T"
cd "$T"
sed 's/return "unknown"/return "failed"/' "$LAB/sau/acl.ts" > sau/acl.ts
node run.ts sau
```

Dòng đầu trước khi test dừng với `3 !== 2` là kết quả sau.

```text
posted | Bị từ chối | lỗi 2 -> 3 | báo I7/posted
```

**Tự tìm.** Mã giao dịch vẫn có trong cột báo. Tại sao khách vẫn bị tính thêm lỗi? Tìm giá trị duy nhất mà cả `screen` lẫn `count` nhận từ lớp dịch và lần ngược tới câu lệnh vừa sửa.

<details>
<summary>Đối chiếu</summary>

Hàm báo chỉ thêm một chuỗi vào danh sách cảnh báo của lab. Nó không đổi giá trị trả về. Cả hai nơi đều nhận `failed` nên cùng hành động như đã có bằng chứng bị từ chối. Test chỉ kiểm tra có cảnh báo sẽ bỏ lọt lỗi này.

</details>

**Khôi phục.** Chạy lại để thấy lần đầu vẫn giữ hai lỗi và lần sau trở về 0 khi đã biết nghĩa.

```bash
cp "$LAB/sau/acl.ts" sau/
node run.ts sau
cd "$LAB"
```

## 5. Khi nào không dùng

Trước khi thêm lớp dịch, lấy một phản hồi thật đã bỏ dữ liệu nhận diện, đưa cho người ra quyết định và hỏi họ sẽ làm gì. Sau đó đổi một trường trong phản hồi. Bảng này giúp chọn cách xử lý từ hai câu trả lời.

| Câu hỏi | Nghiêng về dùng nguyên mô hình ngoài | Nghiêng về dịch |
|---|---|---|
| Người dùng cần biết điều gì? | Tra đúng tên trạng thái trong tài liệu cổng | Kỳ này đã đủ điều kiện giao chưa |
| Hai trạng thái ngoài có dẫn đến cùng một việc? | Mỗi tên phải được giữ để tra cứu | Nhiều tên cùng có nghĩa là chờ |
| Nếu có tên mới thì sao? | Hiện nguyên văn vẫn hoàn thành việc tra cứu | Nhánh mặc định có thể cộng lỗi hoặc huỷ |
| Ai quyết định nghĩa của kết quả? | Nhân viên làm đúng quy trình do bên ngoài quy định | Cửa hàng có luật riêng về số tiền và tranh chấp |

**Công cụ tra cứu dành cho người đối soát.** Nếu họ phải đọc đúng mã cổng để trao đổi với nhà cung cấp và màn hình không tự sửa dữ liệu, chấp nhận conformist ở công cụ đó. Dịch ba mã thành một chữ “chờ” sẽ buộc người dùng mở thêm màn hình để lấy lại thông tin vừa mất.

**Chỉ khác cách gọi.** Nếu cả hai bên cùng định nghĩa một lần thu thành công và mọi trường hợp lỗi đều tương ứng từng đôi, dùng adapter như Bài 9. Thử với bộ ví dụ hai bên đã thống nhất. Khi thay cách truyền tham số mà câu trả lời nghiệp vụ luôn giữ nguyên, viết thêm một bảng phân loại sẽ tạo ra hai chỗ phải cập nhật cùng một nghĩa.

**Kết nối không phục vụ quyết định nào.** Nếu kho đã nhận đủ mã gói và kỳ được giao, đừng kéo thêm lịch tranh chấp của cổng về kho chỉ để có sẵn. Giữ hai bên đi riêng trên phần việc ấy. Kho không cần người theo dõi mỗi lần cổng đổi cách mô tả tranh chấp.

Khi cần ACL, mỗi lần cổng đổi nghĩa vẫn phải có người cập nhật ví dụ và xử lý giao dịch tồn. Tìm các lần từng bị tính lỗi mà thiếu bằng chứng từ chối, đối chiếu theo mã gốc rồi mới sửa bộ đếm và xem lại gói đã huỷ. Chạy bản dịch mới cho dữ liệu đến sau không sửa được quyết định cũ. Nếu trước đây chỉ lưu số 3 mà vứt mã giao dịch, nhóm phải tìm lại từ sổ đối soát và ghi rõ ca chưa xác minh được.

## 6. Tự kiểm

**1. Vì sao cửa hàng là bên gọi nhưng lại đứng phía dưới trên bản đồ?**

<details>
<summary>Xem đáp án</summary>

Cổng tự quyết định khi nào thêm trạng thái. Cửa hàng phải thích ứng để còn xử lý được giao dịch. Chiều ảnh hưởng này ngược với chiều gửi yêu cầu.

</details>

**2. Vì sao đã đổi chuỗi tiền sang cent vẫn chưa đủ để xác nhận đã thu?**

<details>
<summary>Xem đáp án</summary>

Đổi đơn vị mới cho phép so sánh. Cần kiểm tra khoản thực thu có khớp số phải thu, trạng thái đã được hiểu chưa và giao dịch có tranh chấp theo quy ước của lab hay không.

</details>

**3. Vì sao cả hai nơi cùng cho kết quả nhất quán vẫn có thể làm sai với khách?**

<details>
<summary>Xem đáp án</summary>

Lớp dịch có thể trả cùng một kết luận sai cho cả hai. Bước làm hỏng cho thấy màn hình báo từ chối và bộ đếm cùng tăng dù cổng chưa xác nhận từ chối. Phải kiểm cả dữ kiện đầu vào và kết quả nghiệp vụ.

</details>

**Ôn lại — Bài 21. Vì sao Giao hàng cần số kỳ đã thu thay vì đọc trạng thái mới nhất của gói?**

<details>
<summary>Xem đáp án</summary>

Trạng thái gói có thể đã phản ánh lần thu lỗi của kỳ sau. Mã gói cùng số kỳ cho biết chính xác lần giao mà kho đang xử lý.

</details>

## 7. Đi sâu

- [[sd-28-payment-system]] — Đọc khi cần đặt kết quả một lần thu vào quy trình thanh toán và đối soát rộng hơn.
- [[ds-21-idempotency]] — Đọc khi cùng một yêu cầu thu có thể được gửi lại.
- [[msg-17-saga-outbox]] — Đọc khi cần chuyển kết quả đã lưu sang hệ thống khác.

→ **Bài 23 — Value object và entity** — Hai kỳ cùng giá 18,90 USD có thể dùng chung cách so sánh số tiền, còn điều gì cho phép ta phân biệt chính hai kỳ ấy?
