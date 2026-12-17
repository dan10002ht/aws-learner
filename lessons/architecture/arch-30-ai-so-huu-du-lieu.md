# Bài 30 — Ai sở hữu dữ liệu

## 1. Tình huống

Màn chăm sóc khách cần hiện gói cà phê cùng trạng thái từng đơn giao để nhân viên biết có còn kịp sửa địa chỉ. Từ sáng Delivery chuyển sang database riêng, câu JOIN cũ trên màn này báo không tìm thấy bảng đơn. Bên kho vẫn mở được từng đơn, bên quản lý gói vẫn tra được từng khách. Người phụ trách màn hình xin cấp lại quyền đọc bảng của kho, hứa chỉ chạy câu SELECT cũ. Nếu cấp quyền ấy, lần tới kho đổi cách lưu trạng thái thì ai phải sửa theo?

## ⏸ Dừng lại — đoán trước

Nhân viên cần xem một trang gói và số đơn của từng gói trước khi mở chi tiết. Gói chưa có đơn vẫn phải hiện. Bạn chọn cách nào để kho đổi được cấu trúc bảng mà màn này vẫn chạy?

- A. Chép câu JOIN vào một hàm của bên quản lý gói rồi truyền thêm kết nối đến kho.
- B. Đọc một trang gói, gửi cả danh sách mã cho Delivery và ghép số đơn trả về theo mã gói.
- C. Đếm các kỳ đã thu tiền trong lịch gói vì cứ thu được tiền là có đơn.

## 2. Cơ chế

### 2.1 Một cột trên màn hình có thể cần hai người trả lời

Chọn B. A giấu tên bảng khỏi màn hình nhưng để người quản lý gói chịu trách nhiệm hiểu cách kho lưu đơn. C đổi nghĩa của cột. Ở sự cố Bài 29, kỳ đã thu vẫn có thể thiếu đơn. Nếu nhân viên dùng chính số kỳ đã thu để phát hiện thiếu hàng thì dù kho ngừng ghi cả ngày, báo cáo vẫn cho cảm giác mọi thứ khớp.

**Mỗi dữ kiện cần một nơi có quyền xác nhận và sửa nó, còn việc hỏi trực tiếp hay giữ bản sao phụ thuộc vào quyết định người đọc sẽ đưa ra khi dữ liệu cũ.**

Hỏi thử hai câu về cùng gói A. Khách có được bỏ kỳ tới không? Subscriptions phải nhìn cả lịch. Túi của kỳ trước đã rời kho chưa? Delivery phải nhìn đơn. Màn chăm sóc khách có thể trình bày cả hai câu trả lời. Việc đặt chúng cạnh nhau không giao cho màn hình quyền tự đổi trạng thái đơn hay suy ra trạng thái đơn từ lịch.

Sở hữu dữ liệu gồm quyền xác định trường nào có nghĩa gì, kiểm tra thay đổi, sửa dữ liệu sai và đổi cách lưu bên trong. Ví dụ kho muốn tách một cột trạng thái thành giờ nhận đóng hàng và giờ bàn giao. Nếu kho vẫn trả đúng trạng thái đã hứa qua API, màn hình có thể giữ nguyên. Nếu có mười báo cáo tự đọc cột cũ, phải tìm và kiểm lại cả mười trước khi bỏ cột. Quyền chỉ đọc ngăn một báo cáo ghi nhầm nhưng vẫn để nó phụ thuộc vào cách lưu.

Database per service là cách dành dữ liệu bền vững của mỗi dịch vụ cho riêng dịch vụ ấy truy cập. Có thể cấp tài khoản riêng cho từng nhóm bảng trên cùng máy chủ, tách vùng tên bảng hoặc dùng hẳn máy chủ khác. Câu hỏi kiểm tra là dùng đúng tài khoản của bên quản lý gói có đọc trực tiếp bảng đơn được không. Tách máy còn cho phép chọn cách sao lưu và tăng tài nguyên riêng, nhưng thêm một nơi cần theo dõi và khôi phục khi hỏng.

> **Nguồn.** Chris Richardson mô tả các mức tách bảng, schema và máy chủ trong [Database per service](https://microservices.io/patterns/data/database-per-service.html). Trong s4, quy ước sở hữu được kiểm bằng script. Cả ba module còn dùng cùng một kết nối SQLite nên một người bỏ qua kiểm tra vẫn có thể chạy câu SQL sai ranh giới.

Thử quay lại lúc còn được truy cập cả hai bảng trong cùng một database. Một câu JOIN có thể ghép gói và đơn tại cùng thời điểm đọc của câu lệnh. Một giao dịch cục bộ có thể giữ hoặc huỷ cả hai lần ghi nếu người viết đặt chúng vào đó. Một khoá ngoại từ đơn đến gói có thể từ chối đơn mang mã gói không tồn tại. Đó là ba khả năng riêng. Dùng chung database chưa nói lên ứng dụng đã dùng khả năng nào.

Khi hai bên có hai database độc lập và không được đọc chéo, câu JOIN trực tiếp mất đầu thứ hai. Một lần COMMIT ở bên gói không quyết định được việc ghi ở kho. Kho cũng không thể khai báo khoá ngoại SQLite trỏ vào bảng riêng trên máy khác. Nếu cần kiểm mã gói, kho có thể nhận yêu cầu mở đơn từ bên đã xác nhận kỳ hợp lệ và giữ mã ấy để tra cứu sau. Hỏi API xem gói tồn tại rồi mới ghi vẫn để hở lúc gói bị xoá giữa hai bước. Muốn giữ lịch sử giao, có thể thoả thuận ngừng nhận đơn mới khi huỷ gói nhưng giữ mã gói cũ để tra đơn.

Trong s4, mở `src/delivery/api.ts` để đối chiếu. Cột `subscription_id` là TEXT, chưa có khoá ngoại sang gói. Ghi đơn diễn ra sau khi lưu lịch. Câu JOIN sẵn có trong danh sách admin của s3 và s4 nối gói với bảng giá `plans` trong cùng phạm vi nghiệp vụ. Tình huống đầu bài giả định một màn đã viết thêm. Ta sẽ tự thêm phần đếm đơn trên bản sao để thấy đúng cái mất đi.

### 2.2 Ghép khi có người hỏi

API composition là cách gọi các bên sở hữu dữ liệu rồi ghép kết quả trong bộ nhớ cho một yêu cầu. Với một trang đã sắp theo mã gói, bên ghép lấy danh sách A, B, C trước. Nó gửi ba mã trong một lượt cho kho. Kho tự chọn cách đếm, trả hai cặp A có 2 và B có 1. Bên ghép duyệt lại danh sách gói ban đầu để giữ thứ tự và cả gói C.

Nhìn hai mũi tên ở trên cùng. Chiều đi mang danh sách mã, chiều về chỉ mang những mã có đơn. Mỗi bên chỉ chạy SQL trên phần dữ liệu của mình.

<svg viewBox="0 0 460 238" role="img" aria-labelledby="arch30-read-t arch30-read-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch30-read-t">Hai đường đọc cho cùng một trang</title>
<desc id="arch30-read-d">Gói đi vào bộ ghép qua kho dữ liệu tại chỗ. Bộ ghép gửi cả lô mã cho Delivery, chỉ Delivery đọc bảng đơn.</desc>
<defs><marker id="arch30-read-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<rect x="8" y="12" width="200" height="55" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="108" y="45">Ghép trang A, B, C</text><rect x="301" y="12" width="151" height="55" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="376" y="45">Delivery</text>
<path d="M208 25H300" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/><text x="254" y="18">A, B, C</text><path d="M301 55H209" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/><text x="254" y="75">A=2, B=1</text>
<path d="M108 68V154" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/><path d="M376 68V154" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-read-a)"/>
<text x="159" y="114">đọc gói</text><text x="322" y="114">đếm đơn</text>
<rect x="8" y="155" width="200" height="65" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="108" y="181">subscriptions</text><text x="108" y="205">A     B     C</text><rect x="301" y="155" width="151" height="65" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="376" y="181">deliveries</text><text x="376" y="205">A₁    B₁    A₂</text>
<path d="M254 88V230" stroke="currentColor" stroke-dasharray="5 4"/>
</g>
</svg>

Phải thống nhất trước ý nghĩa của một mã vắng mặt. Trong lab, một phản hồi thành công bao phủ toàn bộ danh sách yêu cầu và chỉ bỏ qua gói có số đếm bằng 0. Nếu API trả từng phần, có thể mã C đang ở trang sau. Nếu kho hết giờ trả lời, ta không biết cả ba số. Hiện “chưa lấy được” và cho thử lại sẽ tránh việc nhân viên thấy số 0 rồi tạo thêm đơn. Khi đã có phản hồi đầy đủ, tra theo mã giúp ta không ghép nhầm nếu kho trả B trước A.

> **Nguồn.** [API Composition](https://microservices.io/patterns/data/api-composition.html) mô tả cách ghép trong bộ nhớ và lưu ý chi phí khi tập dữ liệu lớn. Việc chỉ gửi mã của trang đang xem dựa vào giả định thứ tự trang do phía gói quyết định.

Đổi yêu cầu thành “hiện mười gói có nhiều đơn nhất”. Nếu lấy mười gói đầu theo mã rồi mới hỏi kho, gói thứ mười một có thể có nhiều đơn hơn cả mười gói kia. Tăng số phần tử trong lô không sửa được sai sót trừ khi lấy hết ứng viên. Nếu chỉ xếp theo số đơn, thử để kho chọn các mã đứng đầu rồi lấy thông tin gói. Nếu còn phải lọc theo trạng thái gói đang hoạt động, việc chọn trước ở kho lại có thể loại nhầm. Lúc đó đáng xem xét lưu sẵn dữ liệu phục vụ đúng câu hỏi.

Ngay cả lô nhỏ cũng có hai thời điểm đọc. Nhân viên vừa lấy danh sách gói đang hoạt động thì khách huỷ gói A. Kho trả về số đơn sau lúc huỷ. Hai bên đều trả đúng tại lúc được hỏi, nhưng dòng ghép chưa chắc mô tả một thời điểm chung. Mở chi tiết để xem trạng thái mới giúp người đọc, còn lệnh sửa địa chỉ phải để kho kiểm tra lại ngay khi thực hiện.

#### ⏸ Dừng lại — đoán trước

Kho đã ghi đơn thứ hai của A. Màn danh sách đọc từ một bản đọc riêng (mục dưới sẽ định nghĩa) còn ghi một đơn. Nhân viên bấm tải lại ba lần trong lúc thông báo về đơn mới vẫn chưa đến. Lần thứ ba sẽ thấy gì?

- A. Hai đơn vì ba lần đọc đủ để buộc bản sao cập nhật.
- B. Một đơn nếu cả ba lần vẫn đọc cùng bản sao và chưa có cập nhật nào khác.
- C. Không có đơn vì hai bên trả kết quả khác nhau nên hệ thống tự huỷ lần ghi.

### 2.3 Ghép sẵn cho người đọc

Chọn B. Bản sao đọc (read model) là dữ liệu được lưu theo nhu cầu của một truy vấn và có thể dựng lại từ nguồn có thẩm quyền. Trong bài này bên quản lý gói giữ thêm từng cặp mã đơn và mã gói. Khi Delivery báo đã mở đơn, bên nhận thêm cặp đó vào bảng của mình. Màn hình đếm trên bảng này tại chỗ. Nếu muốn hiện cả trạng thái, phải nhận thêm các lần đổi trạng thái và biết bản nào mới hơn. Chỉ thông báo mở đơn mới đủ cho phép đếm các đơn từng được tạo.

Nhất quán sau nghĩa là nếu ngừng ghi mới và các thay đổi còn thiếu cuối cùng đều được áp dụng đúng, bản đọc sẽ khớp nguồn. Tên gọi này không hứa mất bao nhiêu giây. Trong hình, giữ thông báo của đơn thứ hai đến giây 30. Nhìn số ô ở hai hàng khi nhân viên tải lại trang vào giây 29.

<step-flow>
<svg viewBox="0 0 460 262" role="img" aria-labelledby="arch30-lag-t arch30-lag-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch30-lag-t">Đơn A thứ hai đến muộn</title>
<desc id="arch30-lag-d">Kho có hai đơn từ giây 0. Bản đọc chỉ đếm được một đến khi nhận sự kiện ở giây 30.</desc>
<defs><marker id="arch30-lag-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<text x="78" y="51">Kho</text><text x="78" y="157">Bản đọc</text>
<rect x="165" y="17" width="90" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="210" y="49">A₁</text><rect x="165" y="124" width="90" height="52" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="210" y="156">A₁</text>
<g data-step="1"><rect x="330" y="17" width="90" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="375" y="49">A₂</text><text x="138" y="256">Giây 0</text><path d="M138 236H418" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-lag-a)"/></g>
<g data-step="2"><rect x="138" y="204" width="266" height="22" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/></g>
<g data-step="2" data-until="2"><text x="271" y="196">Giây 29 còn thiếu một đơn</text></g>
<g data-step="3"><text x="271" y="196">Giây 30 đã đủ hai đơn</text><path d="M375 69V123" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch30-lag-a)"/><rect x="330" y="124" width="90" height="52" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="375" y="156">A₂</text><text x="404" y="256">Giây 30</text></g>
</g>
</svg>
<step-note data-step="1">Kho vừa ghi đơn thứ hai. Màn tra cứu vẫn dùng dữ liệu đã nhận trước đó.</step-note>
<step-note data-step="2">Tải lại trang vẫn đọc cùng bản sao vì sự kiện đang bị giữ lại.</step-note>
<step-note data-step="3">Khi nhận sự kiện, bản đọc thêm mã đơn mới nên cả hai bên cùng đếm được hai.</step-note>
</step-flow>

> **Nguồn.** [CQRS](https://microservices.io/patterns/data/cqrs.html) mô tả bản đọc cập nhật bằng sự kiện và độ trễ của bản sao. Ta chỉ mượn cách duy trì dữ liệu cho một cột. Chưa cần thay cách xử lý mọi lệnh trong ứng dụng.

Để đặt giới hạn, hỏi người dùng họ sẽ làm gì với số đếm. Giả sử danh sách chỉ để chọn gói cần mở, bộ phận hỗ trợ chấp nhận lệch tối đa 20 giây. Nếu biết bản sao chậm hơn mức đó, hiện thời điểm dữ liệu đã được xác nhận và chuyển sang hỏi kho cho gói vừa chọn. Nếu không xác định được độ mới, ghi rõ chưa xác nhận. Nhân viên đang hứa với khách rằng còn kịp sửa địa chỉ cần câu trả lời từ kho ngay khi lưu, kể cả khi độ lệch mới một giây.

Ghi thời điểm nguồn xác nhận thay đổi và thời điểm bản đọc áp dụng xong cùng mã đơn. Hiệu hai mốc cho biết độ trễ của thông báo đã đến nếu đồng hồ hai bên khớp. Nhưng nếu thông báo bị mất, ta không có mốc thứ hai. Cần thêm cách biết đã nhận đủ tới đâu, chẳng hạn kho đánh số liên tiếp các thông báo trên một luồng và định kỳ công bố số cuối. Nhận tới 42 nhưng thiếu 41 thì chỉ xác nhận liên tục đến 40. Lấy giờ nhận bản tin mới nhất sẽ che mất lỗ hổng ấy.

## 3. Con số và một phép tính thử

Lab tạo ba gói A, B, C rồi dùng hàm của kho mở lần lượt A kỳ 1, B kỳ 1, A kỳ 2. Đếm số lần chuẩn bị câu SQL trong lúc đọc một trang. Mỗi câu ở đây chạy một lần. Đếm riêng số lời gọi API kho từ bên ghép, không tính lúc tạo dữ liệu hay cập nhật bản sao.

| Cách đọc một trang | SQL | Gọi API kho | A, B, C |
|---|---:|---:|---|
| JOIN thẳng khi chung database | 1 | 0 | 2, 1, 0 |
| Hỏi kho từng gói | 4 | 3 | 2, 1, 0 |
| Hỏi kho theo lô | 2 | 1 | 2, 1, 0 |
| Bản đọc tại giây 29 | 1 | 0 | 1, 1, 0 |
| Bản đọc tại giây 30 | 1 | 0 | 2, 1, 0 |

Với N gói, hỏi riêng cần một lần lấy danh sách cộng N lần đếm. Đó là lỗi N+1. Nếu một trang có 100 gói và kho nhận đủ 100 mã mỗi lượt, số câu SQL giảm từ 101 xuống 2, bớt 99. Nếu kho giới hạn 40 mã, cần ba lô 40, 40 và 20, tổng cộng bốn câu. Gọi song song 100 lần vẫn bắt kho xử lý 100 yêu cầu.

Tại giây 29, số đơn thiếu trên màn hình là (2 − 1) + (1 − 1) + (0 − 0) = 1. Một trong ba gói sai. Độ trễ áp dụng là 30 − 0 = 30 giây, vượt giới hạn giả định 20 giây đúng 10 giây. Chỉ kiểm tổng cuối ngày sẽ bỏ qua mười giây vi phạm này. Ngược lại, nếu chuyển nhầm một đơn từ A sang B, tổng vẫn là ba. Đối soát cần so cả mã đơn với mã gói.

> **Chưa đo.** Các giây là mốc của đồng hồ mô phỏng. API là lời gọi hàm trong một tiến trình với hai database trong bộ nhớ. Chưa đo thời gian mạng, chi phí lưu bản sao hay tỷ lệ màn hình gặp dữ liệu cũ trong ngày.

## 4. Thực hành

Dùng Node.js từ 22.18 tại gốc repo. `run.ts` chép s4 vào thư mục tạm, đặt truy vấn mới trong `src/subscriptions/support.ts` rồi chạy chương trình đọc và script kiểm ranh giới của chính bản sao. Mỗi lần chạy đều dọn bản sao. Bắt đầu với câu JOIN.

```bash
cd labs/architecture/arch-30-bo-join
node run.ts --before
```

```text
join sql=1 A=2 B=1 C=0
no such table: deliveries
src/subscriptions/support.ts: bảng deliveries thuộc delivery
```

Ba dòng ứng với ba phép kiểm. Đầu tiên cả hai bảng cùng có mặt. Sau đó `demo.ts` thử lại câu lệnh trên kết nối chỉ có bảng bên gói. Cuối cùng script đọc mã nguồn và trả mã thoát 1 đúng như chương trình chạy lab đòi hỏi. Mở `join.ts` để tìm điều kiện giữ gói C.

```ts
    SELECT s.id, COUNT(d.id) AS n
    FROM subscriptions s LEFT JOIN deliveries d ON d.subscription_id = s.id
    GROUP BY s.id ORDER BY s.id
```

`LEFT JOIN` giữ dòng gói dù không tìm được đơn. Khi ấy `d.id` là NULL nên `COUNT(d.id)` bỏ qua. Thay bằng `COUNT(*)` sẽ đếm cả dòng giữ chỗ và cho C một đơn. Đây là lý do dữ liệu thử cần có cả gói chưa từng được giao.

Bản sau thay truy vấn ấy bằng `support.ts` và thêm hàm trong `counts.ts` vào API của Delivery trên bản sao. Đọc câu SQL của kho. Mảng mã được truyền thành một tham số JSON, `json_each` biến từng phần tử thành một dòng để lọc. Phía gói chỉ nhận hàm đếm. Trong `demo.ts`, tìm biến `warehouse` xem kết nối nào thật sự được dùng lúc đếm.

```bash
npm test
```

Đọc tiếp từ dòng in đồ thị sau ba dòng của bản trước.

```text
subscriptions -> billing, delivery
billing -> -
delivery -> -
api t=0 sql=2 A=2 B=1 C=0
Delivery calls=1
view t=0 sql=1 A=1 B=1 C=0
view t=29 sql=1 A=1 B=1 C=0
view t=30 sql=1 A=2 B=1 C=0
replay sql=1 A=2 B=1 C=0
```

Trong `demo.ts`, hàm `create` lấy mã đơn vừa ghi trên cùng kết nối rồi tạo thông báo cho lab. Ba thông báo nằm trong mảng. Hai phần tử đầu được áp dụng ngay. Đến mốc 30 chương trình mới đưa phần tử cuối cho `project`. Đây là phần thêm của lab, s4 chưa phát thông báo mở đơn từ kho.

```ts
  db.prepare("INSERT OR IGNORE INTO order_copy (order_id, sub_id) VALUES (?, ?)").run(event.order, event.id);
```

Bảng `order_copy` dùng mã đơn làm khoá chính nên cuối chương trình gửi lại thông báo đó vẫn chỉ đếm hai đơn của A. Nếu chọn mã gói làm khoá chính, đơn thứ hai của A sẽ bị bỏ qua. Nếu cùng mã đơn được gửi với mã gói khác, câu lệnh hiện tại cũng bỏ qua khác biệt đó. Nó chỉ phù hợp với thông báo tạo mới có nội dung cố định.

**Cố ý làm hỏng.** Sao chép lab và s4 sang thư mục tạm. Bật nhánh hỏi riêng từng gói. Trước khi xem lỗi, so ba con số của dòng API với lần chạy trước.

```bash
LAB=$PWD
T=$(mktemp -d)
cp -R ../s4-modular ../arch-30-bo-join "$T"
cd "$T/arch-30-bo-join"
node run.ts --individual
```

Trích phần cuối (phía trên còn output của bước kiểm bảng và đồ thị phụ thuộc):

```text
api t=0 sql=4 A=2 B=1 C=0
Delivery calls=3
```

```text
AssertionError [ERR_ASSERTION]: Vượt một lần gọi kho cho một trang

3 !== 1
```

Sau lỗi này `run.ts` còn báo thêm một `AssertionError` thứ hai vì bước demo đã thất bại.

**Tự tìm.** Script kiểm bảng đã qua, kết quả cũng đúng. Trong `support.ts`, đặt ngón tay vào chỗ tăng biến `calls` rồi lần ngược xem ai quyết định số lần vào hàm. Nếu chỉ viết test so nội dung trang, lỗi nào còn lọt?

<details>
<summary>Đối chiếu hai nhánh</summary>

```ts
  const rows = individual ? ids.flatMap(id => fetchCounts([id])) : fetchCounts(ids);
  const byId = new Map(rows.map(row => [row.id, row.n]));
  return { calls, rows: ids.map(id => ({ id, n: byId.get(id) ?? 0 })) };
```

`flatMap` gọi hàm ba lần, mỗi lần với mảng một mã. Nhánh sau gửi cả mảng một lần. Cả hai dựng cùng bảng tra theo mã, nên chỉ kiểm số đơn sẽ không phát hiện số cuộc gọi tăng theo độ dài trang.

</details>

**Khôi phục.** Bỏ cờ, chạy lại trên bản sao và kiểm cả số cuộc gọi lẫn kết quả sau khi phát lại.

```bash
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

Khi xem một truy vấn xuyên ranh giới, hãy ghi cạnh mỗi cột tên người có thể sửa dữ liệu sai và việc người đọc sẽ làm tiếp. Dùng bốn câu hỏi để quyết định phần nào cần lưu riêng.

| Câu hỏi | Cách làm ít việc hơn | Khi cần cách khác |
|---|---|---|
| Ai sở hữu các bảng? | Cùng chủ thì JOIN tại chỗ | Khác chủ thì lấy qua giao diện đã thoả thuận |
| Bên nào chọn được trang? | Một bên chọn đủ mã thì hỏi theo lô | Lọc và xếp theo cả hai bên thì cân nhắc bản đọc |
| Người xem có thể chờ không? | Có thể chờ kho thì hỏi trực tiếp | Kho dừng vẫn phải tra được thì giữ bản sao có mốc cập nhật |
| Dữ liệu cũ dẫn tới việc gì? | Chỉ để tìm kiếm thì cho phép lệch có hạn | Quyết định giao hàng thì kiểm lại ở kho lúc ghi |

Nếu màn chỉ cần lịch và giá của gói, giữ JOIN giữa `subscriptions` và `plans`. Cả hai thuộc Subscriptions, thêm một dịch vụ giá chỉ để đọc cột hiện có sẽ tạo thêm lượt chờ.

Nếu hỗ trợ mỗi lần chỉ mở một gói và cần biết trạng thái mới nhất, hỏi thẳng kho khi mở. Bản sao đòi thêm xử lý sự kiện mà người trực vẫn phải hỏi lại trước khi sửa địa chỉ.

Nếu đang chuyển một báo cáo cũ và chưa có API thay thế, có thể tạm giữ chung database. Để kho công bố một view chỉ đọc với các cột đã thoả thuận, ghi tên bên dùng, người chịu trách nhiệm chuyển và ngày kiểm tra lại. Khi báo cáo mới khớp từng gói trong kỳ đối soát đã chọn và không còn lượt đọc cũ, thu hồi quyền. Trong thời gian đó kho còn phải giữ view chạy được và hai bên vẫn có thể tranh tài nguyên. Với s4 chỉ có một kết nối, cần kiểm bằng code hoặc đổi cách cấp kết nối nếu muốn cưỡng chế quyền riêng.

Kể cả khi đáng giữ bản sao, thông báo từ hôm nay không tự tạo lại đơn hôm qua. Lấy danh sách mã đơn và mã gói từ kho tại một mốc xác định, nạp dữ liệu cũ rồi áp các thay đổi từ mốc ấy. Đối chiếu hai chiều ở cùng mốc để tìm đơn thiếu, đơn thừa và đơn sai gói. Yêu cầu kho xác nhận trường hợp lệch rồi sửa hoặc dựng lại bản đọc. Đừng tạo thêm đơn thật chỉ vì bản sao thiếu một dòng.

## 6. Tự kiểm

**1. Vì sao cấp quyền SELECT vẫn làm kho phải hỏi bên báo cáo trước khi đổi tên cột?**

<details>
<summary>Đáp án</summary>

Truy vấn của báo cáo chứa tên cột thật. Quyền chỉ đọc không giữ tên ấy tồn tại. Đi qua API hoặc view do kho duy trì cho phép kho đổi cách lưu trong lúc vẫn giữ cách trả lời cũ.

</details>

**2. Vì sao một trang có đủ ba gói và tổng đúng ba đơn vẫn có thể sai?**

<details>
<summary>Đáp án</summary>

Một đơn của A có thể bị gắn sang B. So cặp mã đơn và mã gói với nguồn rồi mới tính số đếm. So tổng không phát hiện được hai sai lệch bù nhau.

</details>

**3. Vì sao nhận thông báo mới nhất cách đây một giây vẫn chưa chứng minh bản đọc đạt giới hạn 20 giây?**

<details>
<summary>Đáp án</summary>

Có thể thiếu một thông báo cũ ở giữa. Kiểm mốc liên tục đã xử lý so với mốc nguồn, rồi đối soát các đơn trong khoảng nghi thiếu.

</details>

**Ôn lại — Bài 29. Vì sao tách kho sang tiến trình riêng mà vẫn chờ nó và tự sửa bảng của nó có thể dẫn tới distributed monolith?**

<details>
<summary>Đáp án</summary>

Kho dừng vẫn làm bên gọi dừng theo. Đổi một cột còn buộc hai tiến trình lên đúng cặp phiên bản. Nhóm phải vận hành hai nơi mà chưa tự phát hành hay chịu lỗi riêng được.

</details>

## 7. Đi sâu

- [[ds-20-saga]] — Đọc khi một thao tác cần nhiều bên ghi dữ liệu và phải xử lý trường hợp một bên thất bại.
- [[msg-16-cqrs]] — Đọc khi cân nhắc chi phí duy trì mô hình đọc riêng cho nhiều truy vấn.
- [[ds-21-idempotency]] — Đọc khi một thông báo có thể tới nhiều lần và bạn cần xác định khoá nhận diện lần xử lý.

→ **Bài 31 — Contract giữa các phần** — Nếu kho đổi cách biểu diễn gói không có đơn, làm sao giữ cho bên gọi cũ vẫn hiểu đúng?
