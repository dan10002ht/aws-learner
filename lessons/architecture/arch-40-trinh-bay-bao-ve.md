# Bài 40 — Trình bày và bảo vệ quyết định

## 1. Tình huống

Phút thứ chín của cuộc họp mười phút, bạn vừa giải thích xong vì sao tách phần giao hàng sẽ cho phép kho phát hành bản sửa riêng. Người duyệt hỏi “Thế tháng này tôi phải lùi việc nào, và kho sẽ bớt đợi được bao lâu?”. Trên màn hình còn ba sơ đồ, không có con số nào trả lời được hai vế ấy. Hết giờ, đề xuất bị bác dù lập luận kỹ thuật về khả năng phát hành độc lập là đúng. Nếu được trình bày lại trên một trang, bạn sẽ dành dòng đầu tiên cho điều gì?

## ⏸ Dừng lại — đoán trước

- A. Tên kiến trúc đích và danh sách công nghệ dự kiến dùng.
- B. Xin hai ngày công để thử xem có thể giảm thời gian chờ bản sửa kho xuống tối đa một giờ bằng cách đổi lịch hay phải tách phần giao hàng.
- C. Lời cam kết từ nay kho sẽ không phải chờ bất kỳ ai.

## 2. Cơ chế

Chọn B. Người duyệt có thể đồng ý cho thử nhưng chưa muốn trả chi phí duy trì một dịch vụ mới. Nếu bạn gộp hai việc thành một yêu cầu “duyệt kiến trúc”, người ấy phải bác cả phần họ sẵn lòng tài trợ.

**Muốn bảo vệ một quyết định kiến trúc, hãy nói rõ người nghe cần chốt việc gì, họ phải bỏ ra bao nhiêu, kết quả nào đáng để làm tiếp và ai sẽ dừng khi rủi ro xảy ra.**

### 2.1 Từ lời than của kho đến phép kiểm sau khi phát hành

Bài 39 giúp bạn chọn phương án. Trước khi xin duyệt, kiến trúc sư cần làm rõ yêu cầu với người chịu ảnh hưởng. Hỏi trưởng kho lần gần nhất phải đợi, ai đã sẵn sàng lúc mấy giờ, tới mấy giờ mới dùng được bản sửa. Tách thời gian từ lúc hoàn tất kiểm thử tới lúc được phép phát hành khỏi thời gian nhân viên đợi duyệt nghiệp vụ. Một dịch vụ riêng vẫn phải chờ chữ ký nếu quy trình duyệt giữ nguyên.

Tiếp theo là quyết định phạm vi. Trong app cà phê, Delivery là phần nhận việc tạo đơn giao sau khi thu tiền. Mở `labs/architecture/s4-modular/src/subscriptions/app/events.ts`, lần từ `saveAndPublish` đến `afterCommit`. Bạn sẽ thấy thao tác lưu diễn ra trước khi phát sự kiện, và nhánh `CyclePaid` gọi hàm giao hàng. Trong `src/delivery/api.ts`, hàm đó thêm một dòng vào `deliveries`. Chỗ cần thảo luận với kho là ai đảm bảo kỳ đã thu có đơn nếu việc tạo đơn bị gián đoạn.

Khi giao tiếp, giữ nguyên một yêu cầu nhưng đổi cách diễn đạt theo việc người nghe phải làm. Với kho, nói “mở danh sách kỳ đã thu quá năm phút mà chưa có đúng một đơn”. Với người viết test, yêu cầu nhóm theo cặp mã gói và số kỳ, đếm số đơn khớp với từng cặp. Với người duyệt, nói rõ nếu thử thất bại thì mất hai ngày công và chưa có đơn khách nào chuyển qua đường mới.

Việc còn lại là theo đến khi code và vận hành thực hiện được điều đã chốt. Nhìn hình dưới, thử đóng vai người duyệt chỉ được xem tổng số hai bên, sau đó lần từng đường nối. Đơn thuộc cùng một gói trong ví dụ này.

<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch40-pairs-t arch40-pairs-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch40-pairs-t">Ba kỳ đã thu, ba đơn nhưng giao sai</title><desc id="arch40-pairs-d">Kỳ 1 có một đơn, kỳ 2 có hai đơn, kỳ 3 không có đơn nào. Đếm tổng không phát hiện được sai lệch.</desc>
<text x="98" y="22">Gói A đã thu</text><text x="366" y="22">Đơn giao</text>
<path d="M158 55H310 M158 110H310 M158 110L310 165" stroke="currentColor" fill="none" stroke-width="2"/>
<rect x="38" y="37" width="120" height="36" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="98" y="60">Kỳ 1</text>
<rect x="310" y="37" width="112" height="36" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="366" y="60">Đơn 1</text>
<rect x="38" y="92" width="120" height="36" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="98" y="115">Kỳ 2</text>
<rect x="310" y="92" width="112" height="36" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="366" y="115">Đơn 2</text>
<rect x="38" y="147" width="120" height="36" rx="9" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="98" y="170">Kỳ 3</text>
<rect x="310" y="147" width="112" height="36" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="366" y="170">Đơn 3</text>
<text x="175" y="175" text-anchor="start">thiếu đơn</text><text x="175" y="98" text-anchor="start">trùng đơn</text>
</svg>

Ba kỳ đã thu, ba đơn, chênh lệch tổng bằng không. Kỳ 2 lại có hai đơn và kỳ 3 không có đơn. Nếu quyết định chỉ ghi “có đối soát”, người triển khai có thể viết phép trừ tổng và báo đạt. Chốt luôn ví dụ ba kỳ này làm ca kiểm thử phải phát hiện hai sai lệch, giao người phụ trách kho xem báo cáo và xác nhận cách xử lý. Tên người nhận báo cáo quan trọng khi lỗi xảy ra sau lúc nhóm phát hành đã về.

> **Nguồn.** [iSAQB, LG 01-04](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) liệt kê việc làm rõ ràng buộc, quyết định cách chia hệ thống, truyền đạt, đồng hành khi triển khai và kiểm tra code có khớp kiến trúc. Cách kiểm theo cặp và mốc năm phút là lựa chọn của bài tập.

### 2.2 Một trang để xin ý kiến

RFC viết tắt của Request for Comments. Ở đây đó là bản đề nghị đưa cho những người sẽ chịu hệ quả để họ góp ý khi lựa chọn vẫn còn thay đổi được. Đặt việc xin duyệt vào tiêu đề. Viết sáu mục bên dưới sao cho người phụ trách từng phần có thể chỉ vào một câu và sửa được nó.

Trong phần vấn đề, cho người đọc biết ai đang mất thời gian ở đoạn nào, trong khoảng quan sát nào. “Sáu trong tám bản sửa phải đợi lịch chung trong bốn tuần” cho người khác cơ hội hỏi hai bản còn lại có gì khác. Có thể chính hai bản ấy đã đi theo một cách phát hành mà nhóm chưa thử áp dụng rộng hơn.

Trong phần phương án, đặt cạnh đề xuất một cách rẻ hơn có cùng mục tiêu. Chẳng hạn dành riêng một khung giờ cho kho trong lịch chung. Viết rõ nếu cách rẻ đạt yêu cầu thì bạn sẽ chọn nó. Câu này buộc bạn thiết kế phép thử mà cả hai phía đều có cơ hội thắng.

Phần chi phí cần tách khoản trả một lần khỏi khoản lặp hàng tháng. Phần rủi ro cần một dấu hiệu có thể thấy, mức thiệt hại và người phản ứng. Đặt cách đảo lại ngay sau rủi ro để người đọc tự kiểm xem nó có giải quyết đúng hậu quả vừa nêu. Nếu một túi cà phê đã lên xe, đổi cấu hình sẽ không đưa túi đó về kho.

Cuối cùng, viết câu hỏi mở kèm người có thể trả lời và thời điểm cần câu trả lời. “Ai được xác nhận một đơn đã đóng gói ngoài giờ?” có thể còn mở khi thử bằng dữ liệu giả. Đến lúc định chuyển đơn thật thì câu đó trở thành điều kiện phải giải quyết.

#### ⏸ Dừng lại — đoán trước

Trưởng nhóm đồng ý cho thử hai ngày. Bạn ghi gì để tháng sau người khác không hiểu nhầm là đã duyệt tách hẳn?

- A. Đổi trạng thái ADR “Tách Delivery” thành `accepted`.
- B. Ghi phạm vi thử đã được duyệt và giữ việc chuyển đơn thật ở trạng thái đề xuất.
- C. Xoá các phương án bị loại khỏi RFC vì đã họp xong.

Chọn B. RFC giữ các phương án, dự toán và câu hỏi trong lúc xin ý kiến. ADR của Bài 4 giữ bối cảnh, quyết định, trạng thái và hệ quả để người sau biết họ có thể dựa vào đâu. Một ADR cũng có thể mang trạng thái `proposed`. Điểm phân biệt hữu ích là bạn đang mời sửa phương án hay đang ghi lại một lựa chọn với phạm vi và trạng thái rõ ràng.

> **Nguồn.** [Michael Nygard, Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions) nêu cả trạng thái đề xuất và chấp nhận. Sáu mục RFC và giới hạn độ dài là quy ước luyện viết ở lab này. Nhóm có thể lưu liên kết đến bản RFC đã dùng trong buổi duyệt ngay trong ADR.

### 2.3 Nghe xem người phản biện cần điều gì để đổi ý

Nghe câu “tách thế này đắt quá”, thử hỏi “nếu cùng tin dự toán tám ngày thì anh chị có chọn việc này trong tháng không?”. Người cho rằng còn thiếu công chuyển dữ liệu đang phản biện dữ kiện. Người tin đủ tám ngày nhưng muốn dành tháng này cho hoàn tiền đang xếp thứ tự giá trị. Người sẵn sàng trả tiền nhưng sợ giao trùng đang hỏi về rủi ro. Cùng một câu ban đầu, ba cách trả lời khác nhau.

Dùng bảng này trong cuộc họp. Cột cuối cho biết khi nào nên dừng tranh luận và làm một việc cụ thể bên ngoài phòng họp.

| Câu hỏi để phân loại | Nếu câu trả lời là có | Nếu câu trả lời là không |
|---|---|---|
| Ta đang dùng cùng khoảng đo và cách đếm? | So xem còn bất đồng về ưu tiên không | Mở nhật ký, thống nhất mốc đầu và cuối |
| Cùng tin con số thì vẫn chọn việc khác? | Đưa hai việc cho người giữ ngân sách xếp thứ tự | Kiểm lại giả định làm thay đổi dự toán |
| Biết cách phát hiện và dừng sẽ đủ để đồng ý thử? | Hẹn diễn tập với người chịu trách nhiệm | Hỏi hậu quả nào vẫn không thể chấp nhận |

## 3. Con số và một phép tính thử

Dùng bộ số giả định cho buổi họp. Bốn tuần có tám bản sửa kho. Sáu bản chờ lịch chung trung bình ba giờ mỗi bản, hai bản lên ngay. Đồng hồ bắt đầu khi đã đủ kiểm thử và phê duyệt, dừng khi bản sửa tới tay kho. Tổng thời gian chờ cộng theo từng bản là 6 × 3 = 18 giờ.

Giả sử hai bản không chờ vẫn lên ngay, sáu bản kia đều còn chờ một giờ. Mức giảm khi ấy là 18 − 6 = 12 giờ chờ cộng theo bản. Nếu cả tám bản đều phải chờ một giờ, mức giảm chỉ còn 10 giờ. Cả hai kết quả đều thoả trần một giờ mỗi bản. Vì thế đừng hứa tiết kiệm đúng 12 giờ chỉ từ một con số mục tiêu.

> **Chưa đo.** Nhân viên có thể làm việc khác lúc chờ, hai bản sửa còn có thể chờ cùng một khung giờ. Muốn đổi thành tiền công, phải biết từng người thật sự bị ngừng việc trong bao lâu và tránh đếm hai lần khoảng trùng nhau.

Nhóm có mười ngày công trống trong tháng, việc cải tiến hoàn tiền cần năm ngày công. Đợt thử mất hai ngày công. Nếu làm hết phương án tách, tổng cộng mất tám ngày công đã gồm thử. Đếm ô trống ở từng hàng để xem việc nào còn xếp vừa tháng này.

<svg viewBox="0 0 480 174" role="img" aria-labelledby="arch40-cost-t arch40-cost-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch40-cost-t">Quỹ mười ngày công</title><desc id="arch40-cost-d">Hai ngày thử nằm trong tám ngày của phương án tách. Nếu chỉ thử còn tám ngày, nếu làm cả đợt còn hai.</desc>
<text x="255" y="20">Quỹ 10 ngày công</text>
<text x="95" y="58" text-anchor="end">Chỉ thử</text><rect x="108" y="36" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="123" y="57">T</text><rect x="143" y="36" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="158" y="57">T</text><rect x="178" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="193" y="57">·</text><rect x="213" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="57">·</text><rect x="248" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="263" y="57">·</text><rect x="283" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="298" y="57">·</text><rect x="318" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="333" y="57">·</text><rect x="353" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="368" y="57">·</text><rect x="388" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="403" y="57">·</text><rect x="423" y="36" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="438" y="57">·</text>
<text x="95" y="106" text-anchor="end">Cả đợt</text><rect x="108" y="84" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="123" y="105">T</text><rect x="143" y="84" width="30" height="30" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="158" y="105">T</text><rect x="178" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="193" y="105">L</text><rect x="213" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="105">L</text><rect x="248" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="263" y="105">L</text><rect x="283" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="298" y="105">L</text><rect x="318" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="333" y="105">L</text><rect x="353" y="84" width="30" height="30" rx="4" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="368" y="105">L</text><rect x="388" y="84" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="403" y="105">·</text><rect x="423" y="84" width="30" height="30" rx="4" fill="none" fill-opacity="0.15" stroke="currentColor"/><text x="438" y="105">·</text>
<text x="240" y="146">T = thử · L = làm tiếp · ô chấm = còn lại</text>
</svg>

Chỉ thử thì còn tám ngày, làm tiếp hoàn tiền vẫn dư ba. Tách trọn đợt và làm hoàn tiền cần 8 + 5 = 13 ngày công, thiếu ba. Khoản vận hành tăng thêm giả định là 120 USD và bốn giờ trực mỗi tháng. Trong sáu tháng đủ sau khi chuyển, đó là 720 USD và 24 giờ trực. Chưa có đơn giá giờ trực thì cứ để hai đơn vị riêng.

## 4. Thực hành

Bạn phụ trách đề xuất tách Delivery khỏi app cà phê. Dùng ngân sách và lịch ở mục 3. Trưởng kho yêu cầu mỗi kỳ đã thu có đúng một đơn trong năm phút tính từ lúc thu thành công. Đội thử có 100 kỳ giả đã thu, trong đó 10 kỳ theo định dạng cũ. Dùng cùng bộ kỳ cho hai cách làm, cùng tám lượt phát hành giả lập. Chưa có kết quả thử. Bạn chỉ được xin quyết định có thể đưa ra hôm nay.

Từ gốc repo, dùng Node 22.18 trở lên. Đọc bản chỉ nêu lợi ích và thử chấm cả mẫu trống.

```bash
cd labs/architecture/arch-40-rfc
cat truoc.md
node check.ts truoc.md
node check.ts mau.md
```

```text
truoc.md: 1/6 mục, 18/300 đơn vị
Thiếu Vấn đề, Chi phí, Rủi ro, Cách đảo lại, Câu hỏi mở
mau.md: 0/6 mục, 19/300 đơn vị
Thiếu Vấn đề, Phương án, Chi phí, Rủi ro, Cách đảo lại, Câu hỏi mở
```

Đọc `check.ts` và tìm vì sao file có đủ tiêu đề lại được không điểm. Script lấy nội dung sau từng dòng mở đầu bằng `## `, bỏ khoảng trắng thừa rồi mới kiểm. Ba dòng sau kiểm mục và đếm độ dài.

```ts
const missing = required.filter(key => !sections.get(key));
const limit = 300;
const count = text.replace(/^#{1,6} +/gm, "").match(/\S+/g)?.length ?? 0;
```

Một đơn vị là một cụm ký tự liền nhau giữa các khoảng trắng, tính cả chữ trong tiêu đề sau khi bỏ dấu đầu mục Markdown. “Giao hàng” tính hai đơn vị. Đây là cách đặt cùng giới hạn cho mọi người mà không phụ thuộc cỡ chữ. Script không đo số trang in và cũng không biết dự toán của bạn có đáng tin hay không.

```bash
WORK=$(mktemp -d)
cp mau.md "$WORK/de-xuat.md"
echo "$WORK"
```

Mở bản sao, viết RFC, rồi chạy `node check.ts "$WORK/de-xuat.md"`. Đọc to tiêu đề và phần chi phí trong nửa phút. Nhờ một người nói lại họ vừa được xin duyệt điều gì. Sau đó viết mỗi câu trả lời dưới đây trong tối đa hai câu, ghi bên lề đó là phản biện về dữ kiện, giá trị hay rủi ro.

1. “Sáu bản chờ có phải vì kiểm thử chậm? Lấy đâu ra ba giờ?”
2. “Vì sao không đổi lịch phát hành trước cho rẻ?”
3. “Nếu duyệt hôm nay thì việc hoàn tiền tháng này có trễ không?”
4. “Kho đã tạo đơn rồi mà bên gọi không nhận được trả lời thì ai chặn túi thứ hai?”
5. “Quay về bản cũ trong lúc còn mười kỳ định dạng cũ, làm sao biết kỳ nào cần gửi lại?”

<details>
<summary>Mở RFC mẫu sau khi đã viết cả năm câu trả lời</summary>

```md
# Xin hai ngày công thử tách Delivery trên dữ liệu giả

## Vấn đề
Trong 4 tuần, 6/8 bản sửa giao hàng chờ lịch phát hành chung, mỗi bản chờ trung bình 3 giờ. Kho muốn tự phát hành mà mỗi kỳ đã thu vẫn có đúng một đơn trong 5 phút.

## Phương án
Thử đổi lịch chung trước. So với chạy Delivery riêng trên cùng 100 kỳ giả, gồm 10 kỳ cũ. Chọn lịch chung nếu cả 8 bản phát hành thử đều chờ tối đa 1 giờ và đủ đơn.

## Chi phí
Xin 2 ngày công từ quỹ 10 ngày, chưa chuyển đơn thật. Nếu tách, dự toán cả đợt 8 ngày công gồm phần thử, sau đó thêm 120 USD và 4 giờ trực mỗi tháng.

## Rủi ro
Mất phản hồi có thể làm giao hai lần. Nhóm kho so từng cặp mã gói và số kỳ với danh sách đã thu. Dừng ngay khi trùng, hoặc khi quá 5 phút còn thiếu đơn.

## Cách đảo lại
Trưởng ca dừng nơi nhận mới, kiểm yêu cầu đang xử lý và đối chiếu đơn đã tạo. Chỉ gửi lại kỳ chắc chắn thiếu qua đường cũ. Giữ riêng kỳ chưa rõ để kho xác nhận.

## Câu hỏi mở
Ai ở kho có quyền xác nhận kỳ chưa rõ ngoài giờ? Trưởng kho cần chốt trước khi xin chuyển bất kỳ đơn thật nào.
```

</details>

<details>
<summary>Đối chiếu cách trả lời năm phản biện</summary>

1. Dữ kiện. “Ba giờ là trung bình của sáu khoảng từ khi đã đủ kiểm thử và phê duyệt tới khi kho dùng được bản mới. Tôi sẽ mở tám cặp thời điểm cùng anh chị và tách các lần phải chạy lại kiểm thử.”
2. Giá trị và dữ kiện. “Tôi cũng muốn thử lịch trước trên tám lượt. Nếu không lượt nào chờ quá một giờ và từng kỳ đều có đúng một đơn đúng hạn thì chọn lịch chung, khỏi trả chi phí trực thêm.”
3. Giá trị. “Duyệt thử và làm hoàn tiền dùng bảy trong mười ngày công. Nếu muốn làm trọn cả hai trong tháng thì thiếu ba ngày, cần người giữ kế hoạch chọn việc lùi.”
4. Rủi ro. “Trưởng ca kho giữ lại yêu cầu chưa rõ và tra đơn theo mã gói cùng số kỳ trước khi cho đóng gói tiếp. Tôi sẽ cho ngắt phản hồi sau khi tạo đơn trong phép thử và yêu cầu chứng minh gửi lại vẫn chỉ có một đơn trước khi xin chạy thật.”
5. Rủi ro và dữ kiện. “Mười kỳ cũ là nhóm cần kiểm tương thích, tuổi bản ghi không cho biết đã có đơn hay chưa. Dừng nhận mới, kiểm cả việc đang chạy, đối chiếu từng kỳ với kho và chỉ chuyển về đường cũ những kỳ đã xác nhận chưa tạo đơn.”

Câu thứ tư chứa một cam kết phải thực hiện. Mở lại `src/delivery/api.ts` ở `s4-modular`. Khoá chính hiện là `id` của đơn. Trong câu tạo bảng không có ràng buộc duy nhất trên cặp mã gói và số kỳ. Không thể lấy riêng khoá chính đó làm bằng chứng chống giao trùng.

</details>

Chạy bản sau rồi cố ý bỏ phần chi phí trên bản sao. Trước khi đọc output, thử tìm xem việc giữ lại dòng xin hai ngày công trong tiêu đề có cứu được mục vừa xoá hay không.

```bash
node check.ts sau.md
cp check.ts package.json sau.md "$WORK/"
cd "$WORK"
sed '/^## Chi phí$/,/^$/d' sau.md > loi.md
node check.ts loi.md
echo $?
```

```text
sau.md: 6/6 mục, 234/300 đơn vị
loi.md: 5/6 mục, 197/300 đơn vị
Thiếu Chi phí
1
```

Cùng đề xuất tách Delivery, bản đầu đủ một mục, bản sau đủ sáu. Bản hỏng ngắn hơn 37 đơn vị nhưng mất cả khoản trực hàng tháng. Tìm tên mục trong mảng `required` để thấy vì sao một con số đứng ở tiêu đề không thay được mục chi phí.

Thử riêng giới hạn độ dài bằng cách nối hai bản đầy đủ, sau đó khôi phục bản mất chi phí. Dòng cuối dưới đây là lần chạy lại sau khôi phục.

```bash
cat sau.md sau.md > dai.md
node check.ts dai.md
echo $?
cp sau.md loi.md
node check.ts loi.md
```

```text
dai.md: 6/6 mục, 468/300 đơn vị
Vượt 168 đơn vị
1
loi.md: 6/6 mục, 234/300 đơn vị
```

Sau buổi duyệt thử, ghi ai sẽ mang tám khoảng chờ và danh sách kỳ lệch tới lần xem lại. Nếu cả hai cách đều trượt, kết luận hợp lệ là chưa chuyển. Nếu cả hai cùng đạt, người đề nghị tách cần chỉ ra một lợi ích khác đủ bù chi phí trước khi xin tiền.

## 5. Khi nào không dùng

**Một thay đổi cục bộ đã có quy ước.** Nếu bản sửa chỉ đổi tên biến trong một hàm, không đổi dữ liệu, giao kèo hay người trực, ghi lý do ngay trong phần mô tả bản sửa. Người duyệt có thể đối chiếu toàn bộ tác động qua diff và test tại chỗ.

**Đang có đơn trùng ngoài kho.** Khi danh sách đối soát cho thấy một kỳ đã có hai đơn đang đóng, dùng quy trình dừng giao và gọi trưởng ca trước. Chờ lấy ý kiến sáu mục có thể khiến cả hai túi lên xe. Sau khi kiểm soát được sự cố mới bàn cách thay đường tạo đơn.

**Một trang không chứa đủ bằng chứng để ký chuyển dữ liệu.** Nếu diễn tập còn những dòng cũ không ánh xạ được sang mã kỳ, lập bảng ngoại lệ có người xử lý từng nhóm và đính kèm kết quả diễn tập. Giữ trang đầu cho yêu cầu duyệt. Ép bảng ngoại lệ vào giới hạn 300 đơn vị sẽ làm mất chính các ca người ký cần kiểm.

Ngay cả khi nên viết RFC, nhóm còn phải duy trì cam kết sau buổi họp. Chỉ định người cập nhật dự toán khi hoá đơn đầu tiên về, giữ kết quả đối soát cả kỳ cũ và kiểm lại quyền dừng của trưởng ca khi đổi lịch trực. Một bản đã được đồng ý có thể lỗi thời trước ngày triển khai.

## 6. Tự kiểm

<details>
<summary>Vì sao không thể lấy 18 giờ chờ nhân đơn giá giờ công?</summary>

Đó là tổng thời gian theo bản phát hành. Hai bản có thể cùng chờ và nhân viên vẫn làm việc khác. Muốn tính giờ công mất cần đo khoảng ngừng việc của từng người.

</details>

<details>
<summary>Vì sao cấp đủ tám ngày vẫn có thể chưa giải quyết phản biện của kho?</summary>

Người giữ ngân sách giải quyết được nguồn lực. Trưởng kho cần biết khi mất phản hồi thì ai chặn đóng gói lần hai và căn cứ vào đâu. Phải diễn tập tình huống ấy.

</details>

<details>
<summary>Vì sao cần giữ hai bản lên ngay trong mẫu đo?</summary>

Đo riêng sáu bản từng chờ sẽ bỏ sót khả năng lịch mới làm chậm hai bản còn lại. Trần một giờ áp cho cả tám lượt.

</details>

<details>
<summary>Ôn lại — Bài 4. Vì sao ADR có trạng thái accepted vẫn chưa cho biết đường giao nào đang chạy?</summary>

Trạng thái cho biết lựa chọn đã được nhận trong phạm vi ghi ở Decision. Muốn biết bản triển khai thực tế phải kiểm nơi nối hàm giao hàng, cấu hình đang dùng và bằng chứng đơn đã đi qua đường nào.

</details>

## 7. Đi sâu

- [[ds-21-idempotency]] giúp chuẩn bị phép thử khi yêu cầu tạo đơn bị gửi lại.
- [[msg-17-saga-outbox]] dành cho lúc phải giải thích khoảng trống giữa lưu kỳ và báo cho kho.
- [[sre-01-principles-slo]] giúp chuyển lời hứa về thời gian giao việc thành chỉ số có thể theo dõi sau buổi duyệt.

→ **Bài 41 — Thiết kế lại một app CRUD khác** — Khi bỏ app cà phê sang một bên, bạn sẽ tìm bằng chứng nào để bảo vệ quyết định đầu tiên trên một codebase lạ?
