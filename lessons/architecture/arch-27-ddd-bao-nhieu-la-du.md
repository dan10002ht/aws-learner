# Bài 27 — DDD bao nhiêu là đủ

## 1. Tình huống

Bạn mới vào nhóm gửi một bản sửa tự nguyện mang tên “Cho màn danh sách admin dùng aggregate giống phần còn lại”. Trước đây mỗi hàng trên màn hình lấy năm trường để nhân viên tra gói cà phê. Bây giờ chương trình đọc đủ sáu kỳ, dựng lại gói rồi mới tìm ngày giao tiếp theo. Bạn ấy mở hai cửa sổ đặt cạnh nhau, các hàng giống hệt, kể cả ô để trống ở gói đã huỷ. Nếu muốn từ chối bản sửa mà vẫn thuyết phục được bạn ấy giữ aggregate cho nút bỏ kỳ ngay trên hàng đó, bạn sẽ chứng minh điều gì?

## ⏸ Dừng lại — đoán trước

Bạn có thời gian viết thêm một phép thử trước khi quyết định. Phép thử nào phân biệt được trách nhiệm của hai phần trên màn hình?

- A. Đếm số trường của hàng và số trường của gói, dùng kiểu nào có nhiều trường hơn.
- B. Đối chiếu cả năm trường khi thay cách đọc, rồi thử bỏ một kỳ nối hai đoạn đã bỏ và kiểm lịch sau khi lưu.
- C. Kiểm tra cả danh sách lẫn nút bỏ kỳ có gọi cùng một repository hay không.

## 2. Cơ chế

Chọn B. Một hàng có thể hiển thị chính xác dù người viết màn hình chưa từng biết cửa hàng giới hạn số kỳ được bỏ liên tiếp. Nhưng ngay khi nhân viên chọn kỳ muốn bỏ, giới hạn đó quyết định câu trả lời. Nếu bỏ qua nó, màn hình lần sau vẫn có thể hiển thị rất chính xác một lịch mà cửa hàng không cho phép tồn tại.

**Chọn mức áp dụng DDD cho từng phần việc bằng cách tìm những luật phải cùng được giữ khi dữ liệu thay đổi, xem chúng đổi thường xuyên đến đâu và cân nhắc giá trị của việc tự làm chủ các luật ấy.**

### 2.1 Hàng chỉ có dữ liệu có phải là mô hình thiếu hành vi?

Mở `s3-domain/src/app/admin.ts`. Cùng một hàm `administration` trả ra hai thao tác. Đọc phần lấy danh sách trước. Để ý cả chỗ còn dùng một khái niệm nghiệp vụ từ chương này.

```ts
  function listSubscriptions() {
    return store.list().map(row => ({
      id: row.id, email: row.customer_email, status: row.status, nextDue: row.nextDue,
      total: new Money(row.price_cents).total(row.quantity, row.discount_percent).cents / 100,
    }));
  }
```

Một hàng ở đây là bản chiếu (projection), tức tập dữ liệu được chọn và tính sẵn cho một nhu cầu đọc. Ngày `nextDue` là ngày của kỳ đầu tiên còn `scheduled` theo thứ tự số kỳ. Khi không có kỳ nào như vậy, truy vấn trả `null`. Màn hình chỉ cho biết trên lịch còn hẹn ngày nào. Muốn biết hôm nay có được thu tiền hay không phải xét thêm trạng thái gói. Một gói đang tạm dừng vẫn có thể hiện ngày hẹn.

Martin Fowler dùng tên *anemic domain model* cho mô hình trông như có đủ đối tượng nghiệp vụ nhưng các đối tượng ấy chỉ cho lấy và gán dữ liệu, còn các service bên ngoài làm hết việc tính toán, kiểm luật và thay đổi chúng. Giả sử bạn đã dựng đủ gói và lịch, rồi để cả màn khách lẫn admin tự đếm kỳ, tự gán trạng thái và chuyển gói về để lưu. Bây giờ bạn vừa phải viết code dựng lại gói từ bảng, vừa phải dò từng nơi được quyền gán để biết luật có được giữ hay không. Đó là chi phí Fowler phê bình.

> **Nguồn.** Trong [Anemic Domain Model](https://martinfowler.com/bliki/AnemicDomainModel.html), Fowler gọi việc rút hết hành vi khỏi mô hình như trên là một phản mẫu. Ông cũng nói có những bài toán dùng domain model không phù hợp. Phần phân biệt hàng chỉ đọc với đối tượng có quyền đổi lịch dưới đây là cách áp dụng nhận xét ấy vào lab.

Một thủ tục kiểm tên hiển thị rồi ghi một cột có thể diễn đạt trọn yêu cầu. Khi chủ động chọn transaction script như Bài 11, bạn dùng bản ghi trực tiếp và tránh được cả hai hàm chuyển đổi giữa dòng dữ liệu và đối tượng.

Quay lại giá trên hàng. Gỡ việc dựng cả gói vẫn giữ được `Money` vì phần này thực sự có một quyết định dùng chung. Gói giá 1.890 cent giảm 25% cho một túi ra 1.417,5 cent. Nếu danh sách tự cắt phần lẻ, người hỗ trợ sẽ đọc 14,17 trong khi phép tính ở cổng cho ra 14,18. Vì thế lựa chọn của ta có thể nhỏ đến mức giữ một đối tượng giá trị ngay giữa một hàm trả dữ liệu thuần.

Đổi tab để xem phần nào biến mất khỏi đường đọc. Cả hai cách vẫn lấy giá và vẫn cần lịch trên đường ghi. Hình lược phần truy vấn để bạn tập trung vào đối tượng nào phải dựng trong ứng dụng.

<ab-toggle data-labels="Qua gói|Đọc thẳng">
<svg viewBox="0 0 480 245" role="img" aria-labelledby="arch27-0-t arch27-0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch27-0-t">Đọc và dựng lại lịch để vẽ từng hàng</title><desc id="arch27-0-d">Đường trên là danh sách. Đường dưới vẫn buộc thao tác bỏ kỳ đi qua gói.</desc>
<defs><marker id="arch27-0-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="15" text-anchor="middle">
<rect x="6" y="14" width="110" height="50" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="61" y="44">Danh sách</text>
<rect x="6" y="177" width="110" height="50" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="61" y="207">Bỏ kỳ</text>
<rect x="176" y="150" width="142" height="85" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="247" y="178">Subscription</text><rect x="185" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="206" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="227" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="248" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="269" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="290" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/>
<rect x="363" y="14" width="113" height="50" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="419" y="44">Money</text>
<path d="M116 202H176" stroke="currentColor" fill="none" marker-end="url(#arch27-0-tip)"/><path d="M61 64V112H211V150" stroke="currentColor" fill="none" marker-end="url(#arch27-0-tip)"/><path d="M283 150V112H419V64" stroke="currentColor" fill="none" marker-end="url(#arch27-0-tip)"/><text x="131" y="101">nạp lịch</text><text x="355" y="101">tính tổng</text>
<text x="246" y="135">× 3</text>
</g>
</svg>
<svg viewBox="0 0 480 245" role="img" aria-labelledby="arch27-1-t arch27-1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch27-1-t">Giữ Money ở đường đọc</title><desc id="arch27-1-d">Đường trên là danh sách. Đường dưới vẫn buộc thao tác bỏ kỳ đi qua gói.</desc>
<defs><marker id="arch27-1-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="15" text-anchor="middle">
<rect x="6" y="14" width="110" height="50" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="61" y="44">Danh sách</text>
<rect x="6" y="177" width="110" height="50" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="61" y="207">Bỏ kỳ</text>
<rect x="176" y="150" width="142" height="85" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="247" y="178">Subscription</text><rect x="185" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="206" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="227" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="248" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="269" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><rect x="290" y="193" width="18" height="24" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/>
<rect x="363" y="14" width="113" height="50" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="419" y="44">Money</text>
<path d="M116 202H176" stroke="currentColor" fill="none" marker-end="url(#arch27-1-tip)"/><path d="M116 39H363" stroke="currentColor" fill="none" marker-end="url(#arch27-1-tip)"/><text x="237" y="30">hàng truy vấn</text>

</g>
</svg>
<ab-note>Muốn hiện ngày kế tiếp cho ba gói, đường trên đi qua ba lịch. Đường dưới cần lịch để xét cả chuỗi kỳ đã bỏ.</ab-note>
<ab-note>Truy vấn chọn ngày kế tiếp. Phép tính tổng vẫn dùng <code>Money</code>, còn đường ghi giữ nguyên cả sáu kỳ.</ab-note>
</ab-toggle>

### 2.2 Đếm quyết định, rồi mở lịch sử sửa

Thử dùng lại cách phân tích này khi bạn nhận một module lạ. Bắt đầu bằng một yêu cầu người dùng đã làm được. Ghi ra các cặp đầu vào nhìn giống nhau nhưng người phụ trách nghiệp vụ muốn kết quả khác nhau. Mỗi cặp giúp gọi tên một điều kiện cần bảo vệ. Chỉ đếm câu `if` sẽ bỏ sót điều kiện trong SQL và đếm thừa các lần kiểm cùng một luật ở nhiều nơi.

Với một kỳ có thật, thử giữ nguyên số kỳ rồi thay riêng trạng thái gói từ hoạt động sang tạm dừng. Tiếp đó giữ gói hoạt động và đổi kỳ đang chờ thành kỳ đã thu. Cuối cùng, giữ nguyên cả hai trạng thái mà thay lịch hai bên. Ta vừa tìm được ba câu hỏi độc lập, gói có cho thao tác không, kỳ còn bỏ được không và lịch sau khi bỏ có vượt giới hạn không. Màn admin còn có quy ước riêng về việc bỏ qua số trùng và kỳ không còn chờ. Quy ước nhận đầu vào theo lô có thể khác màn khách trong khi giới hạn trên lịch vẫn dùng chung.

Giờ lấy những lần thay đổi gần nhất liên quan đến module. Với mỗi lần, ghi lại câu mà người dùng muốn đổi rồi tìm các chỗ phải sửa để câu mới đúng. Ba lần đổi thứ tự cột không làm luật bỏ kỳ biến động. Một lần thay ngưỡng phải sửa cả màn khách, tác vụ nền và công cụ nhập lại lịch cho thấy một luật có ba nơi cần nhớ. Nếu chưa có lịch sử, hãy ghi “chưa đo” rồi thử đổi yêu cầu trên một bản sao như ở mục 4.

Bài 19 cho thêm một câu hỏi về phần nghiệp vụ, hay subdomain, mà nhóm đang phục vụ. Giả sử khách chọn cửa hàng vì họ có thể đi vắng rồi xếp lại các kỳ theo lịch rang. Khi ấy chính sách đổi lịch thuộc phần cốt lõi. Bảng tra của nhân viên có thể phục vụ chính sách ấy mà chỉ làm công việc hỗ trợ. Còn chuyển thư tới hộp thư khách là việc phổ thông, có thể dùng giải pháp sẵn có. Việc quyết định khách được báo huỷ khi nào vẫn thuộc cửa hàng như ở Bài 26.

> **Suy luận.** [DDD Reference của Eric Evans, mục Core Domain](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) khuyên tập trung người giỏi vào phần cốt lõi. Bảng sau là cách chọn mức đầu tư cho từng thao tác trong một module. Không có ngưỡng số luật mà cứ vượt qua là phải dựng aggregate.

| Câu hỏi đem vào buổi review | Nghiêng về truy vấn hoặc thủ tục ngắn | Nghiêng về mô hình giữ luật |
|---|---|---|
| Có bao nhiêu điều kiện phải cùng đúng sau khi ghi? | Chỉ đổi một giá trị, kiểm được ngay trên đầu vào | Phải xét cả trạng thái, lịch và thứ tự thao tác |
| Những lần sửa vừa qua động đến đâu? | Đổi cột hoặc đổi một phép lọc tại một chỗ | Nhiều đường ghi phải sửa theo cùng một ngoại lệ |
| Phần nào tạo khác biệt cho sản phẩm? | Nhu cầu phổ thông hoặc một báo cáo hỗ trợ | Chính sách riêng mà nhóm cần thử và đổi thường xuyên |
| Nếu đoán sai thì phát hiện ở đâu? | Xem được ngay trên bản xem trước, làm lại được | Đã hứa với khách hoặc đã thu tiền mới thấy sai |

Đừng cộng phiếu. Một công cụ hỗ trợ chỉ chạy cuối tháng nhưng sửa lịch hàng nghìn gói vẫn nên gọi lại phép bỏ kỳ hiện có.

#### ⏸ Dừng lại — đoán trước

Nhân viên muốn tô mờ nút bỏ kỳ khi dự đoán thao tác sẽ bị từ chối. Trước khi họ bấm, khách có thể tự bỏ thêm một kỳ trên điện thoại. Bạn chọn cách nào?

- A. Tính lúc vẽ danh sách rồi tin kết quả đó khi nhận lệnh.
- B. Dựng aggregate cho mọi hàng để khỏi cần đọc lại lúc bấm.
- C. Coi màu nút là gợi ý, kiểm lại trên lịch hiện hành khi xử lý lệnh.

Chọn C. Ngay cả một dự đoán hoàn hảo lúc vẽ cũng hết hạn khi khách đổi lịch. Nếu cần dự đoán chính xác, có thể dùng lại phép kiểm của gói lúc nhân viên mở một hàng rồi kiểm lại khi ghi.

### 2.3 Đặt test ở nơi có thể làm sai

Nếu làm tròn sai nửa cent, thay SQLite bằng mảng trong bộ nhớ vẫn sai. Một test domain thuần chỉ tạo `Money`, gọi `total` và so số cent là đủ để bạn sửa phép tính. Trong `s3-domain/test/domain.test.ts` còn có ca gọi `skip` trên lịch đã bỏ kỳ 1 và 3. Nó kiểm cả việc kỳ 2 trở lại trạng thái chờ sau khi bị từ chối.

Nhưng nếu admin không gọi `skip` thì toàn bộ test trên gói vẫn xanh. Lúc này cần test use case, tức chạy đúng công việc người dùng yêu cầu qua điểm vào của ứng dụng. Bạn có thể đưa vào một kho giả ghi lại số lần lưu, yêu cầu bỏ một lô sai và kiểm rằng không có lần lưu nào. Trong s3, `test/use-cases.test.ts` dùng cách ghi lại lời gọi để kiểm thứ tự thu, lưu, giao và gửi thư. Ở lab dưới đây ta chạy luôn thao tác admin với SQLite để nhìn được cả dữ liệu còn lại.

Đến lượt ngày hẹn bị sai, kho giả trả sẵn ngày đúng sẽ che mất lỗi. Cần test adapter, phần nối chương trình với công cụ thật. Tạo lịch trong SQLite, bỏ kỳ đầu rồi kiểm ngày kế tiếp, sau đó thử gói không còn kỳ chờ. Với lỗi phiên bản, `test/sqlite.test.ts` còn dùng hai kết nối. Còn nếu cần biết ngoại lệ tới màn hình thành mã HTTP nào, hãy đi qua route như `test/behavior.test.ts`.

## 3. Con số và một phép tính thử

Từ `labs/architecture`, dùng cùng cách đếm cho hai bản. Mỗi dòng trắng cũng tính một dòng. Chỉ đếm file TypeScript trong `src` và `test`, rồi cộng hai file ở gốc. Bộ so hành vi mà s2 mượn từ `s1-clean` nằm ngoài phép đếm này.

```bash
for d in s2-hexagonal s3-domain; do
  (cd "$d" && wc -l src/*.ts src/*/*.ts && wc -l test/*.ts && wc -l package.json check-imports.ts)
done
```

| Phạm vi | s2, file / dòng | s3, file / dòng | Chênh số dòng |
|---|---:|---:|---:|
| Mã ứng dụng | 12 / 404 | 15 / 512 | +108 |
| Kiểm thử và dữ liệu hỗ trợ | 2 / 111 | 6 / 497 | +386 |
| Cấu hình và kiểm import | 2 / 26 | 2 / 30 | +4 |
| Tổng | 16 / 541 | 23 / 1.039 | +498 |

<svg viewBox="0 0 480 219" role="img" aria-labelledby="arch27-count-t arch27-count-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch27-count-t">Đếm dòng trong hai bản</title><desc id="arch27-count-d">Cùng tỉ lệ cho cả bốn thanh. Số dòng test tăng nhiều hơn số dòng nguồn.</desc>
<defs><marker id="arch27-count-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="15" text-anchor="middle">
<text x="138" y="22">Mã ứng dụng</text><text x="133" y="128">Mã kiểm thử</text>
<text x="28" y="54">s2</text><rect x="52" y="34" width="282.79999999999995" height="28" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="363.79999999999995" y="54">404</text>
<text x="28" y="90">s3</text><rect x="52" y="70" width="358.4" height="28" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="439.4" y="90">512</text>
<text x="28" y="160">s2</text><rect x="52" y="140" width="77.69999999999999" height="28" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="158.7" y="160">111</text>
<text x="28" y="196">s3</text><rect x="52" y="176" width="347.9" height="28" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="428.9" y="196">497</text>
</g>
</svg>

Nếu chỉ nhìn tổng, bạn có thể kết luận đưa DDD vào làm code gần gấp đôi. Tách ra thì 386 / 498 ≈ 77,5% số dòng tăng nằm trong thư mục test. Mã ứng dụng tăng 108 / 404 ≈ 26,7%. S3 còn thêm mở lại gói, sửa cách làm tròn, kiểm phiên bản và xử lý mất phản hồi từ cổng. Không thể gán cả 108 dòng cho việc đưa luật vào đối tượng.

Thử đo thêm số file phải mở để giải thích một yêu cầu. Bắt đầu từ hàm trong `app/admin.ts`, đếm mỗi file một lần, bỏ qua khai báo kiểu, chỗ nối phụ thuộc và HTTP. Để trả lời “ngày và giá từ đâu ra?”, ở s2 cần đọc thêm `adapters/sqlite.ts` và `app/pricing.ts`. Ở s3 cần `adapters/sqlite.ts` và `domain/money.ts`. Vẫn là ba file mỗi bên, ngay cả `app/admin.ts` cũng cùng 23 dòng.

Đổi câu hỏi thành “admin ghi bỏ kỳ theo đường nào?”. S2 đi từ `admin.ts` tới `sqlite.ts`, hai file. S3 đi từ `admin.ts` qua `adapters/repository.ts` để lấy và lưu, qua `domain/subscription.ts` để xét lịch, ba file nếu dừng ở nơi thực thi luật và SQL. File tăng thêm chứa phép kiểm mà s2 bỏ qua. So số file mà không ghi câu hỏi bên cạnh dễ khiến bạn chọn luôn đường có lỗi.

Đếm tiếp số lần chuẩn bị câu SQL bằng `db.prepare`. Trong test HTTP thứ 11 của s3, cùng ba gói, s2 có một lần lấy danh sách rồi hai lần mỗi gói để lấy giá và ngày, tức 1 + 2 × 3 = 7. S3 dùng một câu có `JOIN` và truy vấn con. Bản đề nghị của bạn mới trong lab lại có một lần lấy mã rồi ba lần mỗi gói để đọc gói, lịch và giá, tức 1 + 3 × 3 = 10. Ba con số này thuộc ba cách đọc khác nhau.

> **Chưa đo.** Từ 10 lần chuẩn bị câu lệnh xuống 1 không suy ra màn hình nhanh gấp 10. SQLite vẫn phải tìm kỳ phù hợp cho từng gói. Muốn kết luận về độ trễ cần đo trên phân bố lịch, số hàng và chỉ mục của nơi sẽ chạy.

## 4. Thực hành

Dùng Node.js từ 22.18, không cần cài package. Bản trước là đề nghị dựng gói mà lab viết thêm để thử. Bản sau gọi thẳng đường đọc sẵn có của s3. Từ gốc repo chạy lệnh dưới đây, kết quả trích các dòng chương trình in.

```bash
cd labs/architecture/arch-27-go-ddd
npm run truoc
```

```text
qua gói | prepare: 10 | a/2030-01-14/18.9 b/2030-01-07/14.18 c/null/18.9
```

Mở `truoc.ts`, tìm phần đọc lại gói ngay sau khi đã có danh sách mã.

```ts
    const s = store.get(String(id))!.snapshot();
    const plan = store.plan(s.plan_id)!;
```

Trong `list.ts`, gói a đã bỏ kỳ đầu nên hẹn sau một tuần. Gói b tạm dừng và được giảm 25%. Gói c đã huỷ nên không có ngày hẹn. Hàm `measure` chỉ bắt đầu đếm sau khi tạo dữ liệu. Nó so cả mã, email, trạng thái, ngày và tổng mỗi hàng với kết quả viết sẵn trước khi in ba trường cho gọn. Nhờ vậy hai bản cùng sai giá cũng không thể qua chỉ bằng việc giống nhau.

Bây giờ bỏ lần dựng gói trên đường đọc bằng cách chọn `administration(store).listSubscriptions`. Lệnh sau chạy cả hai cách trên cùng kết nối rồi so hai mảng, kể cả thứ tự.

```bash
npm run sau
npm test
```

Đây là bốn dòng từ `npm test`. Hai dòng đầu cũng là kết quả của `npm run sau`.

```text
qua gói | prepare: 10 | a/2030-01-14/18.9 b/2030-01-07/14.18 c/null/18.9
đọc thẳng | prepare: 1 | a/2030-01-14/18.9 b/2030-01-07/14.18 c/null/18.9
gói | chặn kỳ 2
admin | skipped scheduled skipped scheduled scheduled scheduled
```

Đọc `skip.ts` trước khi làm hỏng. Phép thử đầu gọi trực tiếp trên gói. Sau đó lab lưu gói đã bỏ kỳ 1 và 3, yêu cầu admin bỏ cùng lúc kỳ 2 và 5. Kỳ 5 đứng riêng vẫn hợp lệ, nhưng cả lô phải bị từ chối vì kỳ 2. Lab đọc các dòng thật trước khi kiểm loại lỗi và so lại toàn bộ gói với bản trước khi bấm.

**Cố ý bỏ gói khỏi đường ghi.** Tạo bản sao tạm. Chỉ cần hai thư mục vì lab nhập trực tiếp các hàm s3 và không chạy bộ HTTP ở bản sao.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R ../arch-27-go-ddd ../s3-domain "$WORK/" && cd "$WORK/arch-27-go-ddd"
pwd
```

Kiểm tra đường dẫn dưới `$WORK`. Trong `skip.ts` của bản sao, thay `const skip = admin.adminSkipCycles;` bằng `const skip = direct;`. Hàm `direct` có sẵn, cập nhật từng kỳ đúng mã gói, đúng số và còn chờ. Chạy lại `npm test`. Hai dòng danh sách giữ nguyên. Đọc tiếp hai dòng sau và thông báo lỗi.

```text
gói | chặn kỳ 2
admin | skipped skipped skipped scheduled skipped scheduled
```

```text
AssertionError [ERR_ASSERTION]: admin phải chặn cả lô
```

**Tự tìm.** Vì sao phần kiểm gói vẫn in “chặn kỳ 2”? Nếu chỉ kiểm kỳ 5 hoặc bọc hai câu ghi trong một transaction thì bạn có bắt được hết lỗi không?

<details>
<summary>Đọc hai dấu vết độc lập</summary>

Phần đầu vẫn gọi `sub.skip`, chỉ phần sau đổi hàm. Đường ghi thẳng chưa hỏi ai về hai kỳ bên cạnh, nên cả hai câu cập nhật đều có thể thành công trong một giao dịch. Kỳ 5 cho biết lô đáng lẽ bị từ chối vẫn được ghi. Muốn thấy chính luật nào bị phá, phải đọc thêm ba kỳ đầu. Lab đọc SQL thẳng vì dựng lại một gói có lịch sai cũng có thể ném lỗi ngay trong constructor.

</details>

**Khôi phục.** Quay về bản gốc và chạy lại. Đối chiếu cả vị trí 2 lẫn 5 trên dòng cuối.

```bash
cd "$LAB"
npm test
```

## 5. Khi nào không dùng

Nếu một bảng tra cứu chỉ đổi tên cột và cách sắp xếp, giữ một truy vấn trả đúng các trường và test kết quả trên dữ liệu mẫu. Dựng đủ lịch ở đây còn khiến người hỗ trợ có thể không tra được gói mà họ đang cần tìm để sửa dữ liệu.

Nếu nhiều màn chỉ dùng chung một phép tính không cần lịch sử, tách hàm thuần hoặc đối tượng giá trị. Với phép tính giá trong bài, đưa vào đơn giá, số túi và phần trăm là đủ. Ép nơi báo giá tạo gói trước sẽ buộc người hỏi giá cung cấp cả thông tin chưa có như ngày bắt đầu.

Nếu module chỉ chuyển thư theo địa chỉ và tiêu đề đã chọn, giữ một hàm gửi cùng test adapter kiểm cách chuyển tham số. Khi cửa hàng thêm quy định ai được nhận thư, đặt luật ấy ở nơi có dữ liệu về quyền nhận. Dựng lại gói trong bộ gửi thư không trả lời được câu hỏi về sự đồng ý của khách.

Còn khi cần giữ luật trên gói, phải trả cả chi phí nhận dữ liệu cũ. Constructor s3 từ chối lịch thiếu kỳ, sai thứ tự hoặc đã bỏ ba kỳ liền. Trước khi chuyển, hãy đếm và tách riêng các gói vi phạm, thống nhất với người vận hành cách xử lý rồi thử đọc lại. Một truy vấn danh sách vẫn trả được hàng không chứng minh gói ấy mở ra được để sửa. S2 và s3 còn khác schema tiền và phiên bản, lab dùng database mới cho từng bản.

## 6. Tự kiểm

**1. Vì sao hàng admin không có phương thức vẫn chưa đủ để kết luận mô hình thiếu hành vi?**

<details>
<summary>Đáp án</summary>

Hàng chỉ trả lời câu hỏi hiển thị. Cần nhìn vào nơi có quyền sửa lịch. Nếu gói đã được dựng nhưng mọi đường gọi vẫn tự gán trạng thái và tự xét luật, lúc đó mới thấy chi phí Fowler phê bình.

</details>

**2. Vì sao bản sau chỉ chuẩn bị một câu SQL mà vẫn cần test giá nửa cent?**

<details>
<summary>Đáp án</summary>

Truy vấn lấy dữ liệu, còn `Money` tính tổng. Một câu truy vấn hoàn toàn có thể lấy sai đơn giá hoặc hàm ánh xạ có thể bỏ mức giảm. Gói b kiểm cả kết quả hai phần ghép lại.

</details>

**3. Vì sao test gói đúng vẫn cần chạy thử thao tác admin với cả kỳ 5?**

<details>
<summary>Đáp án</summary>

Người viết admin có thể bỏ qua gói hoặc lưu riêng phần hợp lệ của lô. Kiểm lịch sau yêu cầu mới phát hiện kỳ 5 bị ghi dù người gọi nhận kết quả từ chối.

</details>

**Ôn lại — Bài 11. Một thủ tục kiểm tên mới rồi cập nhật một dòng có cần biết cách tự lưu trên đối tượng đại diện dòng đó để được gọi là transaction script không?**

<details>
<summary>Đáp án</summary>

Không. Thủ tục tổ chức các bước theo công việc được yêu cầu. Đặt cả cách đọc và ghi lên đối tượng đại diện dòng là lựa chọn Active Record, một quyết định khác về cách truy cập dữ liệu.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi muốn chọn ca nào chạy với database thật và ca nào chỉ cần hàm thuần.
- [[msg-16-cqrs]] — Đọc khi nhu cầu xem bảng và sửa dữ liệu ngày càng khác nhau.
- [[sd-27-hotel-reservation]] — Đọc khi muốn thử phân biệt việc hiển thị phòng còn trống với quyền xác nhận đặt phòng.

→ **Bài 28 — Modular monolith** — Khi phần xếp lịch và phần giao hàng cùng chạy trong một ứng dụng, làm thế nào để mỗi bên chỉ gọi được những thao tác bên kia cho phép?
