# Bài 40 — Trình bày và bảo vệ quyết định

## 1. Bắt đầu từ ví dụ

### 1.1 Nhóm kho muốn tự phát hành bản sửa

Tiệm cà phê bán **gói đăng ký** gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền của kỳ đó. Nhóm kho đặt một luật: mỗi kỳ đã thu phải có **đúng một** đơn giao trong 5 phút, tính từ lúc thu thành công. Bài này siết luật "trước giờ xe chạy" của Bài 38 thành 5 phút để có mốc đo.

Hiện phần kho là một **module**, tức một nhóm code trong cùng chương trình với phần quản lý gói và bên thu tiền. Cả chương trình được **phát hành** (đưa phiên bản mới vào dùng) theo một lịch chung. Trong 4 tuần qua, nhóm kho có 8 bản sửa; 6 bản phải chờ lịch chung, trung bình 3 giờ mỗi bản, 2 bản lên ngay. Trong lúc chờ, nhân viên kho phải xử lý tay lỗi mà bản sửa nhắm tới.

Kiến trúc sư đề xuất tách phần kho thành một **service**: chương trình chạy riêng, phát hành riêng, nhận yêu cầu mở đơn qua mạng (Bài 29). Đề xuất cần trưởng nhóm duyệt, vì trưởng nhóm giữ kế hoạch tháng: 10 **ngày công** trống (10 ngày làm việc của một người), trong đó việc cải tiến hoàn tiền đã cần 5.

### 1.2 Mười phút và một câu hỏi không có trong slide

1. Kiến trúc sư dùng 8 phút với ba sơ đồ để giải thích vì sao tách phần kho cho phép nhóm kho phát hành riêng.
2. Phút thứ chín, trưởng nhóm hỏi: "Tháng này tôi phải lùi việc nào, và nhóm kho bớt chờ được bao lâu?"
3. Không sơ đồ nào có con số trả lời hai vế đó. Hết giờ, đề xuất bị bác.

Lập luận kỹ thuật không sai, nhưng người duyệt không cần biết tách có đúng không; họ cần biết đồng ý thì mất gì và được gì.

### 1.3 RFC là gì

**RFC (Request for Comments) là một bản đề xuất ngắn, đưa cho những người sẽ chịu hệ quả để họ góp ý trong lúc lựa chọn còn thay đổi được.** Tiêu đề của nó nói thẳng điều đang xin duyệt.

Hình dung tờ báo giá của thợ sửa nhà. Chủ nhà không cần hiểu cách đi ống nước. Họ cần biết sửa gì, bao nhiêu tiền, mất mấy ngày, có thể hỏng gì, và nếu không ưng thì dừng ở bước nào mà không mất thêm.

Một RFC một trang có sáu mục, theo thứ tự.

1. **Vấn đề**: ai đang mất gì, đo trong khoảng nào.
2. **Phương án**: đề xuất, đặt cạnh ít nhất một cách rẻ hơn có cùng mục tiêu.
3. **Chi phí**: khoản trả một lần tách khỏi khoản lặp hàng tháng.
4. **Rủi ro**: dấu hiệu nhìn thấy được, mức thiệt hại, ai phản ứng.
5. **Cách đảo lại**: nếu rủi ro xảy ra thì quay về thế nào.
6. **Câu hỏi mở**: điều chưa biết, ai trả lời được, cần trả lời trước lúc nào.

### 1.4 RFC khác ADR thế nào

**ADR** (Architecture Decision Record, Bài 4) là văn bản ngắn ghi bối cảnh, quyết định, trạng thái và hệ quả của một lựa chọn kiến trúc. Hai loại hay bị nhầm vì cùng ngắn và cùng nói về quyết định.

| | RFC | ADR |
|---|---|---|
| Viết khi | Lựa chọn còn mở, đang xin ý kiến | Đã chọn, hoặc đang đề xuất một lựa chọn cụ thể |
| Giữ | Các phương án, dự toán, câu hỏi mở | Bối cảnh, quyết định, trạng thái, hệ quả |
| Người đọc | Người sẽ chịu hệ quả, để họ sửa | Người đến sau, để biết dựa vào đâu |

### 1.5 Câu hỏi của bài này

Một trang đề xuất phải viết gì để người duyệt chốt được trong mười phút? Khi bị phản biện, làm sao biết người kia đang cần gì để đổi ý?

## 2. Ý chính

**Bảo vệ một quyết định là nói rõ người nghe cần chốt việc gì, họ phải bỏ ra bao nhiêu, kết quả nào thì làm tiếp, và ai dừng lại khi rủi ro xảy ra.** Sơ đồ đẹp không thay được bốn câu trả lời đó.

### 2.1 Xin đúng việc có thể chốt hôm nay

Trưởng nhóm có thể sẵn lòng cho 2 ngày công để thử, nhưng chưa muốn trả chi phí trông thêm một service mỗi tháng. Nếu đề xuất gộp hai việc thành "duyệt tách kho", trưởng nhóm phải bác cả phần họ sẵn sàng cho.

Vì thế tiêu đề nên là: "Xin 2 ngày công thử xem có giảm thời gian chờ bản sửa kho xuống tối đa 1 giờ được không". Phương án đặt cạnh một cách rẻ hơn: giữ app chung nhưng dành riêng cho nhóm kho một khung giờ phát hành. Viết rõ: nếu cách rẻ đạt yêu cầu thì chọn nó. Câu này buộc phép thử công bằng với cả hai phía.

### 2.2 Theo tới khi code làm đúng điều đã chốt

Theo giáo trình chứng chỉ kiến trúc phần mềm iSAQB, việc của kiến trúc sư gồm làm rõ yêu cầu, quyết định cách chia hệ thống, truyền đạt, và theo sát lúc triển khai để code khớp với quyết định.

Ví dụ, nếu RFC chỉ ghi "có đối soát", người làm có thể chỉ so tổng số. **Đối soát** là so danh sách kỳ đã thu với danh sách đơn để tìm chỗ lệch. Hình dưới cho thấy so tổng bỏ lọt gì.

<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch40-pairs-t arch40-pairs-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch40-pairs-t">Ba kỳ đã thu, ba đơn nhưng giao sai</title><desc id="arch40-pairs-d">Kỳ 1 có một đơn, kỳ 2 có hai đơn, kỳ 3 không có đơn nào. So tổng số không phát hiện được sai lệch.</desc>
<text x="98" y="22">Gói A, kỳ đã thu</text><text x="366" y="22">Đơn giao</text>
<path d="M158 55H310 M158 110H310 M158 110L310 165" stroke="currentColor" fill="none" stroke-width="2"/>
<rect x="38" y="37" width="120" height="36" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="98" y="60">Kỳ 1</text>
<rect x="310" y="37" width="112" height="36" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="366" y="60">Đơn 1</text>
<rect x="38" y="92" width="120" height="36" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="98" y="115">Kỳ 2</text>
<rect x="310" y="92" width="112" height="36" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="366" y="115">Đơn 2</text>
<rect x="38" y="147" width="120" height="36" rx="9" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="98" y="170">Kỳ 3</text>
<rect x="310" y="147" width="112" height="36" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="366" y="170">Đơn 3</text>
<text x="175" y="175" text-anchor="start">thiếu đơn</text><text x="175" y="98" text-anchor="start">trùng đơn</text>
</svg>

Ba kỳ đã thu, ba đơn, tổng khớp. Nhưng kỳ 2 có hai đơn và kỳ 3 không có đơn nào. Vì vậy RFC phải ghi đối soát **theo từng cặp mã gói và số kỳ**, và lấy đúng ví dụ ba kỳ này làm ca thử phải phát hiện cả hai chỗ lệch.

Cùng một yêu cầu, mỗi người nghe cần một cách nói. Với nhân viên kho: "danh sách kỳ đã thu quá 5 phút mà chưa có đúng một đơn". Với người viết test: "nhóm theo cặp mã gói và số kỳ, đếm số đơn của từng cặp". Với trưởng nhóm: "nếu thử thất bại, mất 2 ngày công và chưa đơn thật nào đi qua đường mới".

> **Nguồn.** [iSAQB, LG 01-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) liệt kê việc làm rõ ràng buộc, quyết định cách chia hệ thống, truyền đạt, đồng hành khi triển khai và kiểm tra code có khớp kiến trúc. [Michael Nygard, Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) nêu cả trạng thái đề xuất và chấp nhận của ADR. Sáu mục RFC và mốc 5 phút là lựa chọn của bài.

### 2.3 Hỏi xem người phản biện cần gì để đổi ý

Nghe "tách thế này đắt quá", hãy hỏi lại: "Nếu cùng tin dự toán 8 ngày công, anh chị có chọn việc này trong tháng không?" Câu trả lời cho biết đây là loại phản biện nào.

| Loại | Người nói đang nghĩ | Làm gì |
|---|---|---|
| Dữ kiện | Con số sai, ví dụ thiếu công chuyển dữ liệu | Mở nhật ký, thống nhất cách đo rồi đếm lại |
| Giá trị | Tin con số, nhưng muốn dành tháng này cho việc khác | Đưa hai việc cho người giữ kế hoạch xếp thứ tự |
| Rủi ro | Sẵn sàng trả, nhưng sợ hậu quả, ví dụ giao trùng | Nêu cách phát hiện, người dừng, hẹn diễn tập |

## 3. Con số và một phép tính thử

Bài này không có số đo hiệu năng, nên ta đếm những thứ đếm được trong bản đề xuất.

| Đếm | Buổi họp đầu | RFC viết lại |
|---|---:|---:|
| Việc xin chốt | 1, gộp thử và tách | 1, chỉ xin thử |
| Phương án được so | 1 | 2 |
| Mục trong sáu mục RFC | 1 (Phương án, chỉ nêu lợi ích) | 6 |
| Rủi ro có dấu hiệu và người dừng | 0 | 1 |
| Phản biện đã lường trước | 0 | 5 |

Thời gian chờ. 6 bản chờ trung bình 3 giờ, cộng theo từng bản là 6 × 3 = 18 giờ. Nếu đạt mục tiêu tối đa 1 giờ mỗi bản và 6 bản đó đều còn chờ đúng 1 giờ, mức giảm là 18 − 6 = 12 giờ. Nếu lịch mới làm cả 8 bản đều chờ 1 giờ, mức giảm chỉ còn 18 − 8 = 10 giờ. Cả hai đều đạt mục tiêu, nên đừng hứa "tiết kiệm đúng 12 giờ".

Ngày công. Thử mất 2 ngày, tách cả đợt mất 8 ngày (đã gồm 2 ngày thử). Hình dưới vẽ quỹ 10 ngày công.

<svg viewBox="0 0 480 174" role="img" aria-labelledby="arch40-cost-t arch40-cost-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch40-cost-t">Quỹ mười ngày công</title><desc id="arch40-cost-d">Hai ngày thử nằm trong tám ngày của phương án tách. Nếu chỉ thử còn tám ngày, nếu làm cả đợt còn hai.</desc>
<text x="255" y="20">Quỹ 10 ngày công</text>
<text x="95" y="58" text-anchor="end">Chỉ thử</text><rect x="108" y="36" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="123" y="57">T</text><rect x="143" y="36" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="158" y="57">T</text><rect x="178" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="193" y="57">·</text><rect x="213" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="57">·</text><rect x="248" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="263" y="57">·</text><rect x="283" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="298" y="57">·</text><rect x="318" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="333" y="57">·</text><rect x="353" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="368" y="57">·</text><rect x="388" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="403" y="57">·</text><rect x="423" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="438" y="57">·</text>
<text x="95" y="106" text-anchor="end">Tách cả đợt</text><rect x="108" y="84" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="123" y="105">T</text><rect x="143" y="84" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="158" y="105">T</text><rect x="178" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="193" y="105">L</text><rect x="213" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="105">L</text><rect x="248" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="263" y="105">L</text><rect x="283" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="298" y="105">L</text><rect x="318" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="333" y="105">L</text><rect x="353" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="368" y="105">L</text><rect x="388" y="84" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="403" y="105">·</text><rect x="423" y="84" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="438" y="105">·</text>
<text x="240" y="146">T = thử · L = làm tiếp · ô chấm = còn trống</text>
</svg>

Chỉ thử thì còn 8 ngày, làm hoàn tiền (5 ngày) vẫn dư 3. Tách cả đợt cộng hoàn tiền cần 8 + 5 = 13 ngày, thiếu 3. Đây chính là câu trả lời cho vế "lùi việc nào". **Giờ trực** là giờ một người phải sẵn sàng nhận cảnh báo và xử lý sự cố. Nếu tách, chi phí lặp giả định là 120 USD và 4 giờ trực mỗi tháng; sáu tháng là 720 USD và 24 giờ.

> **Chưa đo.** Nhân viên kho có thể làm việc khác lúc chờ, và hai bản có thể chờ cùng một khung giờ. Muốn đổi 18 giờ chờ thành tiền công, phải đo từng người thật sự ngừng việc bao lâu.

## 4. Mô hình hoá từng bước

Buổi họp thứ hai, kiến trúc sư mang RFC một trang. Trưởng nhóm, trưởng kho (người phụ trách kho hàng) và người trực hỏi năm câu. Mỗi lượt hỏi được phân loại theo bảng ở mục 2.3 rồi mới trả lời.

| Lượt | Người hỏi | Câu phản biện | Loại | Trả lời |
|---:|---|---|---|---|
| 1 | Trưởng nhóm | "Lấy đâu ra 3 giờ? Hay chờ vì kiểm thử chậm?" | Dữ kiện | Mở nhật ký của cả 8 bản sửa, mỗi bản hai mốc: lúc được duyệt và lúc nhân viên kho dùng được |
| 2 | Trưởng nhóm | "Sao không đổi lịch phát hành trước cho rẻ?" | Giá trị và dữ kiện | Đồng ý thử lịch trước; nếu cả 8 lần phát hành chờ tối đa 1 giờ và đủ đơn thì chọn lịch |
| 3 | Trưởng nhóm | "Duyệt hôm nay thì hoàn tiền có trễ không?" | Giá trị | Thử cộng hoàn tiền dùng 7/10 ngày; tách cả đợt thì thiếu 3, cần chọn việc lùi |
| 4 | Trưởng kho | "Phần kho tạo đơn xong mà bên gọi không nhận được trả lời, ai chặn thùng thứ hai?" | Rủi ro | Trưởng ca kho (người phụ trách ca làm) tra đơn theo mã gói và số kỳ trước khi đóng thùng; sau khi thêm ràng buộc một đơn mỗi cặp, phép thử cắt phản hồi để chứng minh gửi lại vẫn chỉ một đơn |
| 5 | Người trực | "Quay về bản cũ giữa chừng, biết kỳ nào cần gửi lại?" | Rủi ro | Dừng nhận yêu cầu mới, đối soát từng kỳ với bảng đơn, chỉ gửi lại kỳ chắc chắn chưa có đơn |

Ba câu đầu giải quyết ngay trong phòng vì đã có số. Hai câu sau thành việc phải làm: một phép thử và một người có quyền dừng. Câu 4 còn kéo theo một cam kết: phần kho phải chặn hai đơn cho cùng cặp mã gói và số kỳ, vì bảng đơn của module kho hiện nay chưa có ràng buộc đó; chỉ bản tách ở Bài 38 mới có. Phép thử ở lượt 4 phải chạy sau khi thêm ràng buộc.

**Đổi một chi tiết.** Giữ nguyên nội dung, chỉ đổi tiêu đề thành "Duyệt kiến trúc tách kho". Trưởng nhóm thấy việc cần 8 ngày, cộng hoàn tiền thành 13, vượt quỹ 10, nên bác cả 2 ngày thử mà họ sẵn lòng cho.

<details>
<summary>RFC mẫu một trang</summary>

**Xin 2 ngày công thử xem có giảm thời gian chờ bản sửa kho xuống tối đa 1 giờ được không**

**Vấn đề.** Trong 4 tuần, 6/8 bản sửa kho chờ lịch phát hành chung, trung bình 3 giờ mỗi bản. Nhóm kho muốn chờ tối đa 1 giờ, vẫn giữ mỗi kỳ đã thu có đúng một đơn trong 5 phút.

**Phương án.** So khung giờ riêng trong lịch chung với chạy phần kho riêng. 2 ngày dùng để dựng một service kho tối thiểu và một khung giờ phát hành riêng; thời gian chờ đo bằng 8 lần phát hành thật trong 2 tuần, còn 100 kỳ giả chỉ dùng để kiểm đủ đơn. Chọn lịch chung nếu cả 8 lần chờ tối đa 1 giờ và đủ đơn.

**Chi phí.** 2 ngày công từ quỹ 10, chưa chuyển đơn thật. Nếu sau này tách: tổng 8 ngày công (gồm phần thử), rồi 120 USD và 4 giờ trực mỗi tháng.

**Rủi ro.** Mất phản hồi có thể sinh hai đơn. Nhân viên kho đối soát theo cặp mã gói và số kỳ; dừng ngay khi có đơn trùng hoặc quá 5 phút còn thiếu đơn.

**Cách đảo lại.** Trưởng ca dừng nhận yêu cầu mới, đối soát đơn đã tạo, chỉ gửi lại qua đường cũ những kỳ chắc chắn thiếu.

**Câu hỏi mở.** Ai ở kho hàng được xác nhận ngoài giờ những kỳ không biết đã có đơn hay chưa? Trưởng kho chốt trước khi chuyển đơn thật.

</details>

## 5. Khi nào không dùng

**Thay đổi cục bộ đã có quy ước.** Dấu hiệu: chỉ đổi tên biến trong một hàm, không đổi dữ liệu, cách gọi hay người trực. Cách đơn giản hơn: ghi lý do trong phần mô tả bản sửa. Lý do: người duyệt xem được toàn bộ tác động qua phần code thay đổi và test.

**Đang có sự cố.** Dấu hiệu: đối soát cho thấy một kỳ đang có hai đơn được đóng thùng. Cách đơn giản hơn: dừng giao và gọi trưởng ca theo quy trình sự cố. Lý do: chờ viết RFC sáu mục rồi xin ý kiến có thể để cả hai thùng lên xe; bàn cách sửa đường tạo đơn sau khi đã kiểm soát được.

**Một trang không đủ chỗ cho bằng chứng.** Dấu hiệu: diễn tập chuyển dữ liệu còn nhiều dòng cũ không khớp được với kỳ nào. Cách đơn giản hơn: giữ trang đầu cho việc xin duyệt, đính kèm bảng ngoại lệ có người xử lý từng nhóm. Lý do: ép vào một trang sẽ cắt mất chính các ca người ký cần kiểm.

## 6. Tự kiểm

**1. Vì sao không thể lấy 18 giờ chờ nhân với đơn giá giờ công?**

<details>
<summary>Đáp án</summary>

18 giờ là tổng thời gian chờ cộng theo bản sửa. Hai bản có thể chờ cùng lúc, và nhân viên vẫn làm việc khác trong lúc chờ. Muốn tính giờ công mất phải đo từng người thật sự ngừng việc bao lâu.

</details>

**2. Trưởng nhóm cấp đủ 8 ngày công. Vì sao phản biện ở lượt 4 vẫn chưa được giải quyết?**

<details>
<summary>Đáp án</summary>

Ngân sách giải quyết phản biện về giá trị. Lượt 4 là phản biện về rủi ro: trưởng kho cần biết khi mất phản hồi thì ai chặn thùng thứ hai và dựa vào đâu. Chỉ phép thử cắt phản hồi và một người được giao quyền dừng mới trả lời được.

</details>

**3. Vì sao phép thử đo cả 8 lần phát hành, không chỉ 6 bản từng phải chờ?**

<details>
<summary>Đáp án</summary>

Lịch mới có thể làm chậm 2 bản trước đây lên ngay. Mục tiêu tối đa 1 giờ áp cho mọi bản, nên chỉ đo 6 bản sẽ bỏ sót cái giá đó.

</details>

**Ôn lại — Bài 4. ADR có trạng thái "chấp nhận" thì đã cho biết phần kho đang chạy theo đường nào chưa?**

<details>
<summary>Đáp án</summary>

Chưa. Trạng thái chỉ cho biết lựa chọn đã được nhận trong phạm vi ghi ở mục quyết định. Muốn biết thực tế phải xem code đang gọi phần kho thế nào, cấu hình đang dùng, và bằng chứng đơn đã đi qua đường nào.

</details>

## 7. Đi sâu

- [[ds-21-idempotency]] — chuẩn bị phép thử khi yêu cầu mở đơn bị gửi lại mà vẫn chỉ một đơn.
- [[msg-17-saga-outbox]] — giải thích khoảng trống giữa lúc ghi kỳ đã thu và lúc báo cho phần kho.
- [[sre-01-principles-slo]] — biến lời hứa "đơn trong 5 phút" thành chỉ số theo dõi được sau buổi duyệt.

→ **Bài 41 — Thiết kế lại một app CRUD khác** — rời app cà phê, trên một codebase lạ thì tìm bằng chứng nào để bảo vệ quyết định đầu tiên?
