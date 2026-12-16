# Bài 1 — Kiến trúc là những quyết định khó đổi

## 1. Tình huống

Người quản lý sản phẩm ghé bàn bạn, nhờ sửa một chi tiết ở cửa hàng cà phê. “Huỷ gói rồi thì trên lịch cho huỷ luôn cả những kỳ thu tiền bị lỗi nhé, kể cả khi hệ thống tự huỷ gói.” Hôm qua bạn vừa sửa tiêu đề thư báo huỷ, tìm đúng câu chữ rồi thay là xong. Hôm nay bạn tìm chữ `cancelled`, thấy một câu lệnh đã có sẵn điều kiện lọc kỳ và định sửa ngay ở đó. Người quản lý vẫn đang đợi câu trả lời cho câu hỏi “bao lâu xong?”

## ⏸ Dừng lại — đoán trước

Bạn có đủ thời gian đọc thêm một đoạn code trước khi trả lời. Đoạn nào giúp giảm nguy cơ báo thiếu việc nhất?

- A. Hàm gửi thư, để xem một khách có nhận hai thư hay không.
- B. Tất cả những chỗ ghi trạng thái huỷ vào gói, kể cả chỗ không có chữ “huỷ” trong tên hàm.
- C. Hàm đọc lịch, để xem thứ tự các kỳ có đúng ngày giao hay không.

## 2. Cơ chế

### 2.1 Lần từ gói cà phê tới câu ghi cuối cùng

Chọn **B**. Bạn đang tìm mọi cách làm cho điều kiện “huỷ gói rồi” trở thành đúng. Nếu bắt đầu từ câu ghi huỷ **kỳ**, bạn chỉ tìm được những nơi đã nhớ làm việc đó. Chỗ quên hoàn toàn sẽ không bao giờ xuất hiện trong kết quả tìm kiếm ấy.

Mở `labs/architecture/s0-crud/src`. Đây là phiên bản đầu của cửa hàng mà ta sẽ sửa dần trong khoá học. CRUD là bốn thao tác tạo, đọc, cập nhật và xoá dữ liệu. Tên thư mục mô tả cách tổ chức code ban đầu. Một hàm nhận yêu cầu, đọc vài dòng từ database, tự quyết định rồi ghi lại ngay tại đó. Khi huỷ, cửa hàng vẫn giữ dòng dữ liệu để khách xem lại lịch.

Bắt đầu với một khách mua một túi mỗi tuần. Trong `db.ts`, bảng `plans` có lựa chọn `weekly` giá 18,90, cách 7 ngày giao một lần. Nhiều khách có thể chọn cùng phương án ấy. Mỗi lần đăng ký thành công tạo một **gói đặt định kỳ** riêng trong `subscriptions`, có mã riêng, số lượng, mức giảm và thông tin thẻ giả. Huỷ gói của An không ảnh hưởng đến những người khác mua theo tuần.

Trong `routes/subscriptions.ts`, tìm vòng lặp của `createSubscription`. Nó ghi sẵn sáu **kỳ** vào `cycles`. Mỗi kỳ là một lần dự kiến thu tiền cho gói đó, nhận diện bằng mã gói và số thứ tự. Nếu bắt đầu ngày 06/01, kỳ 2 tới hạn ngày 13/01. Kỳ 2 có mặt trong lịch ngay từ ngày đăng ký, dù cửa hàng còn chưa có đơn giao nào.

Khi chạy `chargeDueCycles` trong `jobs/charge.ts`, chương trình lấy các kỳ đến hạn đang chờ hoặc đã thu lỗi. Nó xét các gói đang hoạt động (`active`) hoặc còn nợ (`past_due`). Thu thành công mới ghi một đơn vào `deliveries`. Vì thế “huỷ kỳ chưa thu được” và “thu hồi đơn đang giao” là hai yêu cầu khác nhau. Ta chốt với người quản lý là giữ nguyên kỳ đã trả tiền, kỳ khách đã bỏ qua và mọi đơn đã tạo.

`server.ts` nhận HTTP rồi chuyển việc cho các hàm xử lý, thường gọi là route handler. Khách có thể tạo gói, xem lịch, bỏ một kỳ, tạm dừng hoặc huỷ. Nhân viên có màn danh sách và thao tác bỏ nhiều kỳ. Trong lab, ta cũng có thể gọi tác vụ thu tiền qua HTTP, truyền vào ngày muốn chạy. Hình dưới chỉ nối những nơi có thể ghi kỳ hoặc tạo đơn giao. Thử đặt ngón tay lên `cycles` rồi lần ngược lên.

<svg viewBox="0 0 480 232" role="img" aria-labelledby="arch01-map-t arch01-map-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch01-map-t">Những nơi cùng ghi vào lịch</title>
<desc id="arch01-map-d">Ba nhánh từ server đều ghi vào cycles. Chỉ job thu tiền ghi deliveries.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<path d="M240 44V63H80V84M240 63V84M240 63H400V84M80 124V154H240V181M240 124V154H372V124M416 124V181" stroke="currentColor" fill="none" stroke-width="2"/>
<rect x="168" y="6" width="144" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="30">server.ts</text>
<rect x="5" y="84" width="150" height="40" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="80" y="109">subscriptions.ts</text>
<rect x="165" y="84" width="150" height="40" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="109">admin.ts</text>
<rect x="325" y="84" width="150" height="40" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="400" y="109">charge.ts</text>
<rect x="165" y="181" width="150" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="206">cycles</text><rect x="345" y="181" width="130" height="40" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="410" y="206">deliveries</text>
</g>
</svg>

Cả ba file đều ghi vào lịch. Có cần sửa cả ba không? Mở `routes/admin.ts`. Nhân viên ghi `skipped` khi bỏ kỳ và đọc ngày gần nhất còn `scheduled` để hiện trên danh sách. Đổi trạng thái kỳ trong database sẽ làm ngày ấy biến mất ở lần đọc tiếp theo. Ta cần **kiểm kết quả** ở màn này, dù chưa có lý do để **sửa code** ở đây.

Còn hai nơi thật sự huỷ gói. Khách tự huỷ đi qua `cancelSubscription`. Tác vụ thu tiền tăng bộ đếm lỗi trên gói, khi đến lần lỗi thứ ba thì tự huỷ. Tên hàm thứ hai chẳng nhắc gì đến huỷ. Cả hai gửi thư qua `mailer.ts`, nơi lưu thư vào mảng `outbox` để ta xem được mà không gửi ra ngoài. Tương tự, `gateway.ts` giả lập cổng thanh toán, dùng `card_declined` để lần nào cũng bị từ chối.

### 2.2 Quyết định nào khiến lần sửa sau tốn công?

**Thiết kế** ở đây là việc chọn cách phần mềm thực hiện một yêu cầu. Ta có thể cho mỗi đường xử lý tự ghi gói và lịch, hoặc cho chúng gọi cùng một thao tác huỷ. Cả hai đều có thể trả đúng kết quả hôm nay. Để nhận ra phần nào của thiết kế đáng xem là **kiến trúc**, thử hỏi nếu sáu tháng nữa muốn đổi lựa chọn này thì ai phải đổi cùng, và điều gì vẫn còn sau khi trả code về bản cũ.

> **Nguồn.** [iSAQB, LG 01-01 và 01-03](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) tổng hợp điểm chung của nhiều định nghĩa, gồm các khối, quan hệ, nguyên tắc và hệ quả của quyết định suốt vòng đời hệ thống. [Martin Fowler kể lại trao đổi với Ralph Johnson](https://martinfowler.com/architecture/). Johnson chú ý đến cách những người am hiểu hệ thống cùng hiểu thiết kế, đồng thời chất vấn việc lấy cấp cao nhất hay thời điểm ra quyết định làm tiêu chí. Fowler nhấn mạnh việc nhận ra điều gì đủ quan trọng để phải chăm lo.

Hai cách nhìn dẫn ta tới hai câu hỏi bổ sung cho nhau. Theo cách thứ nhất, ai được phép ghi vào bảng nào, và một lần ghi thay đổi cái gì về sau? Theo cách thứ hai, thử hỏi riêng hai người trực hệ thống xem “gói đã huỷ thì còn ngày giao tới không?”. Nếu một người dựa vào hàm khách tự huỷ và người kia dựa vào tác vụ thu tiền, cả hai có thể viện dẫn đúng code mà vẫn trả lời ngược nhau.

> **Suy luận.** Bài này dùng **chi phí đổi lại** làm phép thử để chọn việc đáng bàn về kiến trúc. Đây là một cách cụ thể hoá chữ “quan trọng”. Một quyết định dễ sửa nhưng hậu quả nếu sai rất lớn vẫn đáng được xem xét, chẳng hạn cho phép ai huỷ gói của người khác.

Từ đây, khoá học dùng một cách hiểu thống nhất: **kiến trúc là những quyết định mà muốn đổi lại thì phải kéo theo nhiều nơi trong code, nhiều người hoặc dữ liệu đã lưu.** Gặp một lựa chọn bất kỳ, hỏi ba câu sau. Chỉ cần một câu trả lời rơi vào cột phải là nên dừng lại bàn trước khi viết.

| Hỏi | Cứ làm, sai thì sửa | Nên bàn trước |
|---|---|---|
| Bao nhiêu nơi phải biết điều này? | Một hàm | Nhiều route, job hoặc màn hình |
| Đổi lại cần ai đồng ý? | Chính người viết | Team khác, người đối soát, khách |
| Trả code về bản cũ có đủ không? | Đủ | Không, dữ liệu đã ghi theo cách mới |

Tiêu đề thư nằm trọn ở cột giữa. Nghĩa của “huỷ gói” rơi vào cột phải ở cả ba câu: hai đường huỷ phải hiểu giống nhau, người đối soát phải đồng ý, và trạng thái đã ghi đè thì không lấy lại được.

Trên hình vừa rồi, thay tiêu đề thư hay đổi cách huỷ đều giữ nguyên các đường nối. Thứ khó nhìn thấy là lựa chọn cho từng nơi tự hiểu thế nào là huỷ xong. Mỗi nơi phải biết trạng thái nào được đổi, trạng thái nào phải giữ và lúc nào người dùng có thể thấy kết quả. Khi luật đổi, bạn phải tìm lại đủ những nơi ấy, sửa từng nơi rồi chứng minh chúng đồng ý với nhau.

#### ⏸ Dừng lại — đoán trước

Bạn chuyển nguyên hai hàm vào cùng một file, giữ nguyên thân hàm. Lần sau cửa hàng muốn giữ riêng các kỳ thu lỗi để đối soát. Việc nào giảm ngay?

- A. Số file chứa câu lệnh cần sửa.
- B. Số lần phải quyết định có đưa `failed` vào điều kiện cập nhật hay không.
- C. Số đường huỷ cần chạy thử.

Chỉ **A**. Hai câu SQL độc lập vẫn có thể cho hai kết quả khác nhau. Ngược lại, nếu hai đường cùng gọi một thao tác nhận mã gói và tự chọn kỳ cần đóng, người sửa luật chỉ phải quyết định một lần. Vẫn phải chạy hai đường để biết cả hai có thật sự gọi thao tác ấy. Đếm file là cách bắt đầu tìm hiểu chi phí, còn thứ cần đếm tiếp là số nơi phải biết cùng một điều.

### 2.3 Khi nào bạn đang làm việc của architect?

Khi viết code, bạn phải chọn điều kiện SQL đúng và truyền đúng mã gói. Khi nhận trách nhiệm kiến trúc, bạn còn phải làm rõ điều kiện ấy có nghĩa gì với các bên, quyết định ai chịu trách nhiệm giữ nó đúng và kiểm tra quyết định có đứng vững khi đưa vào code. Một người có thể làm cả hai việc ngay trong cùng buổi sáng.

Chẳng hạn, hãy mang một lịch có kỳ lỗi tới người làm đối soát. Nếu ta ghi đè `failed` thành `cancelled`, ngày mai họ còn cần biết **kỳ nào** đã bị từ chối không? `failed_count` nằm trên gói, không chỉ ra từng kỳ. Nếu câu trả lời là có, yêu cầu “trên lịch cho huỷ luôn” có thể chỉ là đổi cách hiển thị. Lúc ấy phải xem cả màn khách lẫn màn nhân viên, giữ nguyên dấu vết thu tiền và thống nhất cách tính ngày tới. Sửa SQL ngay có thể xoá mất thông tin họ cần.

Trong bài thực hành, giả sử cửa hàng xác nhận muốn đổi dữ liệu cho **các lần huỷ từ nay**, chấp nhận mất trạng thái lỗi trên từng kỳ vừa đóng. Hai lý do huỷ vẫn cần hai tiêu đề thư khác nhau. Đó là ranh giới cụ thể cho việc chia sẻ code sau này. Nếu gom luôn câu chữ vào phần quyết định kỳ nào bị đóng, lần sửa thư tiếp theo sẽ phải đi qua cả logic thu tiền.

> **Nguồn.** [iSAQB, LG 01-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) giao cho vai trò kiến trúc cả việc làm rõ yêu cầu, chọn cách chia hệ thống, theo sát triển khai và giải thích hệ quả cho người liên quan. Việc hỏi người đối soát là cách áp dụng vào cửa hàng này.

## 3. Con số và một phép tính thử

Tạo hai gói giống nhau, chỉ để kỳ 1 tới hạn. Thẻ của cả hai đều bị từ chối. Gói đầu do khách huỷ sau lần lỗi đầu tiên. Gói sau do tác vụ huỷ ở lần lỗi thứ ba trên cùng kỳ. Chuyển qua lại giữa hai cách xử lý rồi đếm số kỳ còn cần đổi.

<ab-toggle data-labels="Ban đầu|Luật mới">
<svg viewBox="0 0 480 166" role="img" aria-labelledby="arch01-state0-t arch01-state0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch01-state0-t">Trạng thái sáu kỳ lúc đầu</title>
<desc id="arch01-state0-d">H là huỷ, L là lỗi, C là chờ. Khách huỷ còn một kỳ lỗi, tự huỷ còn cả năm kỳ chờ.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<text x="146" y="20">1</text><text x="202" y="20">2</text><text x="258" y="20">3</text><text x="314" y="20">4</text><text x="370" y="20">5</text><text x="426" y="20">6</text><text x="58" y="56">Khách huỷ</text><rect x="123" y="32" width="46" height="38" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="56">L</text><rect x="179" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="56">H</text><rect x="235" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="56">H</text><rect x="291" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="56">H</text><rect x="347" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="56">H</text><rect x="403" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="56">H</text>
<text x="58" y="105">Tự động</text><rect x="123" y="81" width="46" height="38" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="105">L</text><rect x="179" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="105">C</text><rect x="235" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="105">C</text><rect x="291" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="105">C</text><rect x="347" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="105">C</text><rect x="403" y="81" width="46" height="38" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="105">C</text><text x="240" y="151">L = thu lỗi · C = chờ · H = đã huỷ</text>
</g>
</svg>
<svg viewBox="0 0 480 166" role="img" aria-labelledby="arch01-state1-t arch01-state1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch01-state1-t">Trạng thái sáu kỳ theo luật mới</title>
<desc id="arch01-state1-d">H là huỷ, L là lỗi, C là chờ. Cả hai hàng đều huỷ hết.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle">
<text x="146" y="20">1</text><text x="202" y="20">2</text><text x="258" y="20">3</text><text x="314" y="20">4</text><text x="370" y="20">5</text><text x="426" y="20">6</text><text x="58" y="56">Khách huỷ</text><rect x="123" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="56">H</text><rect x="179" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="56">H</text><rect x="235" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="56">H</text><rect x="291" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="56">H</text><rect x="347" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="56">H</text><rect x="403" y="32" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="56">H</text>
<text x="58" y="105">Tự động</text><rect x="123" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="146" y="105">H</text><rect x="179" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="202" y="105">H</text><rect x="235" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="258" y="105">H</text><rect x="291" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="105">H</text><rect x="347" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="105">H</text><rect x="403" y="81" width="46" height="38" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="426" y="105">H</text><text x="240" y="151">L = thu lỗi · C = chờ · H = đã huỷ</text>
</g>
</svg>
<ab-note>Hai gói đều đã huỷ. Đếm các ô còn lỗi hoặc còn chờ trên từng hàng.</ab-note>
<ab-note>Thử chỉ đổi hàng trên. Hàng dưới vẫn sai dù hai gói có cùng trạng thái.</ab-note>
</ab-toggle>

Ở gói đầu, code cũ đã đóng năm kỳ chờ, còn sót một kỳ lỗi. Ở gói sau, nó chỉ huỷ gói, nên còn một kỳ lỗi và năm kỳ chờ. Tổng số kỳ cần sửa thêm so với hành vi cũ là **1 + (1 + 5) = 7** trên 12 kỳ. Nếu chỉ xem trạng thái gói thì ngay từ đầu đã có 2/2 gói đúng. Chọn sai thứ để đếm cho ta một báo cáo hoàn hảo.

Bảng này tính trên hai bản sao độc lập so với bản gốc. Ta giữ cách tổ chức file của cửa hàng để đo công việc khi sửa trực tiếp.

| Yêu cầu | Trước | Sau | File nguồn đổi |
|---|---|---|---|
| Chỉ đổi tiêu đề thư khách tự huỷ | Đã huỷ | Đã huỷ gói cà phê | 1 |
| Đóng cả kỳ lỗi và kỳ chờ ở hai đường huỷ | 5/12 kỳ đã huỷ | 12/12 kỳ đã huỷ | 2 |

> **Chưa đo.** Hai file không cho phép kết luận thời gian gấp đôi. Chưa tính thời gian xác nhận với người đối soát, kiểm lịch cũ hay thử trường hợp nhiều kỳ cùng quá hạn. Với người hỏi “bao lâu”, hãy báo riêng phần đã khoanh được và phần còn phụ thuộc vào câu trả lời của họ.

## 4. Thực hành

Dùng Node.js từ 22.18, bắt đầu ở gốc repo. Giữ cùng terminal suốt bài. Ta đặt SQLite trong bộ nhớ để mỗi lần chạy có lịch mới. Mọi chỉnh sửa đều ở thư mục tạm.

```bash
ROOT="$PWD"
WORK=$(mktemp -d)
cp -R labs/architecture/s0-crud "$WORK/base"
cd "$WORK"
cp -R base mail
cp -R base rule
export DB_FILE=:memory:
cd base
npm test
```

Mở `test/app.test.ts` và đọc tới dòng cuối của test “thu lỗi 3 lần thì huỷ”. Nó kiểm trường nào? Để xem cả lịch, dán hàm sau vào terminal. Đây là lệnh kiểm tra gọi trực tiếp code lab. Số đầu dòng là số lần thử thu, tiếp đến là trạng thái gói, sáu kỳ rồi tiêu đề thư cuối.

```bash
kiem_lich() {
  node --input-type=module -e '
    import { createSubscription, cancelSubscription, getSubscription } from "./src/routes/subscriptions.ts";
    import { chargeDueCycles } from "./src/jobs/charge.ts";
    import { outbox } from "./src/mailer.ts";
    for (const n of [1, 3]) {
      const { body } = await createSubscription({
        email: "an@example.com", planId: "weekly", quantity: 1,
        cardToken: "card_declined", startDate: "2031-01-06"
      });
      for (let i = 0; i < n; i++) await chargeDueCycles("2031-01-06");
      if (n === 1) await cancelSubscription(body.id);
      const s = (await getSubscription(body.id)).body;
      console.log(n, s.status, s.cycles.map(c => c.status).join(" "), outbox.at(-1).subject);
    }'
}
kiem_lich
```

```text
1 cancelled failed cancelled cancelled cancelled cancelled cancelled Đã huỷ
3 cancelled failed scheduled scheduled scheduled scheduled scheduled Đã huỷ vì không thu được tiền
```

Lần chạy cho gói thứ hai cũng có thể đọc thấy kỳ lỗi của gói đầu. Tìm dòng `continue` trong `chargeDueCycles` để giải thích vì sao gói đầu đã huỷ không bị thu lại. Ngày truyền vào luôn là ngày đầu tiên nên ta loại được tình huống hai kỳ của cùng gói cùng tới hạn.

**Sửa thư.** Chạy `cd ../mail`. Trong `src/routes/subscriptions.ts` ở bản này, đổi riêng chuỗi `"Đã huỷ"` thành `"Đã huỷ gói cà phê"`. Chạy ba lệnh dưới. Git trả mã 1 khi hai thư mục khác nhau, đó là kết quả ta đang tìm.

```bash
npm test
kiem_lich
git diff --no-index --stat ../base/src src
```

```text
1 cancelled failed cancelled cancelled cancelled cancelled cancelled Đã huỷ gói cà phê
3 cancelled failed scheduled scheduled scheduled scheduled scheduled Đã huỷ vì không thu được tiền
```

```text
 {../base/src => src}/routes/subscriptions.ts | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```

**Sửa luật.** Chạy `cd ../rule`. Mở `src/routes/subscriptions.ts`, tìm dòng này trong `cancelSubscription`.

```ts
  db.prepare("UPDATE cycles SET status = 'cancelled' WHERE subscription_id = ? AND status = 'scheduled'").run(id);
```

Thay riêng điều kiện cuối `status = 'scheduled'` bằng `status IN ('scheduled', 'failed')`. Sao chép dòng vừa sửa sang `src/jobs/charge.ts` ngay trước thư báo huỷ trong nhánh `failed >= 3`, đổi đối số thành `r.id`. Kiểm tra dòng mới ở bản sao.

```ts
        db.prepare("UPDATE cycles SET status = 'cancelled' WHERE subscription_id = ? AND status IN ('scheduled', 'failed')").run(r.id);
```

Tại sao phải đặt sau câu ghi `failed`? Nếu đảo thứ tự, câu ghi lỗi sẽ mở lại đúng kỳ vừa đóng. Đừng thay mọi chỗ có `scheduled`, vì thao tác bỏ một kỳ vẫn chỉ áp dụng cho kỳ đang chờ.

```bash
npm test
kiem_lich
git diff --no-index --stat ../base/src src
```

```text
1 cancelled cancelled cancelled cancelled cancelled cancelled cancelled Đã huỷ
3 cancelled cancelled cancelled cancelled cancelled cancelled cancelled Đã huỷ vì không thu được tiền
```

```text
 {../base/src => src}/jobs/charge.ts          | 1 +
 {../base/src => src}/routes/subscriptions.ts | 2 +-
 2 files changed, 2 insertions(+), 1 deletion(-)
```

**Cố ý làm hỏng.** Giữ bản đúng ở ngoài cây mã nguồn rồi trả riêng tác vụ thu tiền về bản cũ. Dự đoán test nào sẽ đỏ trước khi chạy.

```bash
cp src/jobs/charge.ts ../saved
cp ../base/src/jobs/charge.ts src/jobs/
npm test
kiem_lich
```

```text
# tests 5
# pass 5
# fail 0
```

```text
1 cancelled cancelled cancelled cancelled cancelled cancelled cancelled Đã huỷ
3 cancelled failed scheduled scheduled scheduled scheduled scheduled Đã huỷ vì không thu được tiền
```

**Tự tìm.** Nếu chỉ được bổ sung một phép kiểm vào test thu lỗi, bạn sẽ đọc trường nào để phát hiện cả trường hợp người sửa đã đóng năm kỳ sau nhưng bỏ quên kỳ đầu?

<details>
<summary>Đối chiếu</summary>

Đọc `cycles` của chính gói trong test và so mảng sáu trạng thái với sáu giá trị `cancelled`. Test có sẵn chỉ so `(await read(id)).status`. Dù thêm kiểm tra ngày giao tới của admin, bạn vẫn có thể bỏ lọt một kỳ lỗi vì truy vấn ngày tới chỉ tìm `scheduled`. Muốn kiểm cả chiều giữ nguyên, làm thêm một ca có kỳ đã trả tiền trước khi huỷ.

</details>

**Khôi phục** rồi đối chiếu hai dòng với bản đúng và kiểm lại số file. Cả năm test vẫn qua, lần này hai lịch đều đóng đủ.

```bash
cp ../saved src/jobs/charge.ts
npm test
kiem_lich
git diff --no-index --stat ../base/src src
cd "$ROOT"
```

## 5. Khi nào không dùng

Đừng biến mỗi thay đổi thành một đợt thiết kế lại. **Câu chữ chỉ xuất hiện trong một thư** và không có nơi nào đọc nó để quyết định bước sau thì sửa ngay ở nơi tạo thư, kiểm thư nhận được. Dựng cơ chế mẫu thư chung chưa giảm được chỗ nào phải biết câu chữ này.

**Hai đường ghi có chủ ý khác nhau.** Nếu người đối soát yêu cầu giữ kỳ lỗi riêng cho gói tự huỷ, hãy viết hai ví dụ thể hiện sự khác biệt và giữ điều kiện riêng. Ép chúng giống nhau chỉ vì SQL hôm nay giống nhau sẽ khiến người sửa sau phải đoán lý do có ngoại lệ.

**Nhiều file do một công cụ sinh ra.** Nếu sửa một khai báo rồi chạy lại công cụ tạo cả chục kiểu dữ liệu, hãy kiểm khai báo gốc và chạy thử một bên sử dụng. Đếm từng file sinh ra như một quyết định độc lập sẽ khiến bạn tốn công gom những thứ vốn đã đổi cùng nhau.

Ngay khi chọn dùng chung thao tác huỷ, vẫn phải rà từng đường gọi và kiểm dữ liệu cũ. Gói đã huỷ từ tháng trước không tự chạy qua code mới. Cũng cần thử ngày tác vụ đọc sẵn nhiều kỳ quá hạn của cùng gói. Mảng `rows` đã lấy trước vòng lặp, nên thay đổi trong database chưa chắc đổi được trạng thái gói trong những phần tử đang chờ xử lý. Bản sửa hai dòng chỉ chứng minh hai ca đã đo.

## 6. Tự kiểm

**1. Vì sao tìm câu lệnh huỷ kỳ lại bỏ sót đúng nơi cần sửa nhất?**

<details>
<summary>Đáp án</summary>

Tác vụ cũ chỉ ghi huỷ gói. Tìm nơi tạo ra điều kiện bắt đầu của luật, rồi kiểm từng hệ quả, mới thấy chỗ thiếu hẳn câu ghi.

</details>

**2. Vì sao đọc cả màn nhân viên dù Git chỉ báo thay đổi ở hai file khác?**

<details>
<summary>Đáp án</summary>

Màn đó chọn kỳ chờ đầu tiên làm ngày giao tới. Sau khi đóng hết kỳ chờ, ngày phải biến mất dù truy vấn vẫn giữ nguyên.

</details>

**3. Vì sao trả code về phiên bản cũ chưa chắc trả được hệ thống về tình trạng cũ?**

<details>
<summary>Đáp án</summary>

Cả kỳ lỗi lẫn kỳ chờ đều đã thành kỳ huỷ. Chỉ đọc giá trị mới không thể phân biệt hai nguồn gốc để dựng lại lịch trước đó.

</details>

**Ôn lại — Bài 1. Gộp hai câu SQL vào một file làm giảm con số nào và còn giữ nguyên con số nào?**

<details>
<summary>Đáp án</summary>

Số file phải mở giảm từ hai xuống một. Vẫn có hai nơi tự chọn trạng thái cần đóng và hai đường phải thử.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi muốn biến lần đối chiếu sáu kỳ thành test chạy lại được.
- [[be-04-async-jobs]] — Đọc khi cần kiểm chuyện gì xảy ra nếu tác vụ thu tiền chạy lại.
- [[sd-08-tradeoff-strategy]] — Đọc khi hai cách sửa đều đúng nhưng chi phí vận hành khác nhau.

→ **Bài 2 — Biến "nhanh, ổn định" thành thứ đo được** — Làm sao để hai người cùng kiểm được lời hứa “lần sau sửa luật huỷ sẽ ít tốn công hơn”?
