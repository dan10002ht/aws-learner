# Bài 20 — Event storming

## 1. Tình huống

Trên tường có hai mẩu giấy nhớ cùng ghi “Đã huỷ gói”, cách nhau gần một sải tay. Nhân viên hỗ trợ dán tờ của mình ngay sau lúc khách gọi đến nhờ ngừng giao cà phê. Người phụ trách thu tiền lại dán tờ kia sau lần thứ ba ngân hàng từ chối thẻ. Cả hai đều mở được một gói đã huỷ để chứng minh, nhưng khi lật lịch các kỳ còn lại thì một người thấy đã huỷ, người kia vẫn thấy đang chờ. Bạn sẽ gỡ tờ nào xuống hay viết thêm gì để cả hai kể tiếp được câu chuyện?

## ⏸ Dừng lại — đoán trước

- A. Giữ một tờ vì cả hai gói có cùng giá trị ở cột trạng thái.
- B. Giữ tờ của nhân viên hỗ trợ vì khách mới có quyền huỷ.
- C. Giữ cả hai, ghi điều gì dẫn đến từng lần huỷ rồi hỏi sau đó còn được làm gì với kỳ kế tiếp.

## 2. Cơ chế

Chọn C. Hãy lấy hai gói còn một kỳ chưa tới hạn, mỗi gói đi qua một đường huỷ. Nhờ người phụ trách mỗi đường chỉ xem kỳ đó còn hiện thế nào hôm sau. Giữ cả hai đường nếu câu trả lời khác nhau.

Event storming là một buổi làm việc trong đó những người hiểu các phần khác nhau của nghiệp vụ cùng dựng lại điều đã xảy ra trên một mặt bảng đủ rộng để tìm ra chỗ họ hiểu khác nhau. Alberto Brandolini khởi xướng cách làm này năm 2013. Phát giấy nhớ và bút cho từng người.

**Khi cần tìm chỗ chia trách nhiệm trong một quy trình, hãy xếp những việc đã xảy ra theo thời gian, giữ lại các chỗ lời kể mâu thuẫn và kiểm tra ai được quyết định bước tiếp theo ở mỗi bên.**

> **Nguồn.** [Trang chính thức](https://www.eventstorming.com/) giới thiệu nhiều cách tổ chức theo mục đích. [Giới thiệu tác giả](https://www.eventstorming.com/book/) ghi mốc 2013. Trong [bài viết gốc](https://ziobrando.blogspot.com/2013/11/introducing-event-storming.html), Brandolini lưu ý cách ông tổ chức đã thay đổi kể từ lần mô tả đầu tiên.

### 2.1 Viết gì lên tờ giấy đầu tiên?

Sự kiện là một việc đã xảy ra mà người làm nghiệp vụ quan tâm. Viết nó ở thì quá khứ, với chủ thể và kết quả cụ thể, chẳng hạn “Ngân hàng đã từ chối lần thu kỳ 3”. Người trực có thể dựa vào câu ấy để hỏi có cần gọi khách đổi thẻ. Còn “đã cập nhật bảng gói” cũng là chuyện đã xảy ra nhưng người trực chưa biết nên chúc mừng khách đã trả tiền hay hỏi về thẻ bị từ chối.

Đặt cạnh sự kiện một tờ “Huỷ gói”. Đây là lệnh, tức yêu cầu làm một việc mà bên nhận có thể chấp nhận hoặc từ chối. Nếu khách gọi nhầm mã gói, ta vẫn có lời yêu cầu nhưng chưa thể ghi “Đã huỷ gói”. Khi trên bảng tờ nào cũng bắt đầu bằng động từ như “thu”, “gửi”, “tạo”, hãy thử hỏi việc nào đã thành công và việc nào mới có người yêu cầu.

Người thực hiện là người đưa ra lệnh, được ghi theo vai trò. Khách nhờ nhân viên thao tác hộ thì ghi cả người đề nghị và người bấm nút nếu quyền của họ khác nhau. Có thể lúc khách tự bấm, hệ thống đã khoá nút, trong khi nhân viên vẫn được thao tác. Gộp họ thành “người dùng” sẽ giấu mất câu hỏi về quyền.

Chính sách là quy tắc cho biết khi có một sự kiện, trong điều kiện nào ta sẽ yêu cầu làm tiếp việc gì. Thử đọc thành câu “khi thu lỗi, nếu đã đủ ba lần thì huỷ gói”. Gạch chân chữ “lần”. Ba lần thử trên cùng một kỳ và ba kỳ khác nhau cùng bị từ chối có được tính như nhau không? Ai có quyền đổi cách đếm ấy?

Hệ thống ngoài là thành phần nằm ngoài phần việc đang khảo sát mà nhóm phải nhờ làm việc hoặc chờ trả lời. Với cửa hàng, cổng thanh toán thuộc loại này. Đặt nó cạnh kết quả thu để người kể phân biệt được “cổng đã thu” với “cửa hàng đã ghi nhận tiền”.

Điểm nóng là chỗ còn bất đồng, thiếu dữ kiện hoặc có nguy cơ làm sai cần người trả lời. Viết thành câu hỏi kiểm được, chẳng hạn “sau lần lỗi thứ ba, kỳ đã nằm trong danh sách thu sáng nay có bị dừng không?”. Ghi thêm người có thể trả lời và một ví dụ họ có thể mở ra xem. Tờ “thanh toán có vấn đề” thường bị bỏ lại trên tường vì không ai biết phải tìm gì.

Màu dưới đây là quy ước của buổi thực hành. Viết cả tên loại giấy để người đọc bản chụp đen trắng vẫn lần được câu chuyện. Lúc bắt đầu chỉ phát giấy sự kiện. Khi câu chuyện đã có thứ tự mới thêm những tờ giải thích vì sao.

| Giấy | Màu | Ví dụ viết trên giấy |
|---|---|---|
| Sự kiện | Cam | Khách đã yêu cầu ngừng giao |
| Lệnh | Xanh dương | Huỷ gói |
| Người thực hiện | Vàng | Nhân viên hỗ trợ |
| Chính sách | Tím | Khi thu lỗi đủ ba lần thì huỷ |
| Hệ thống ngoài | Hồng | Cổng thanh toán |
| Điểm nóng | Đỏ | Kỳ chờ giao có bị huỷ theo không? |

Đọc hình từ trên xuống theo từng cột. Tờ cam ở cuối cùng ghi một kết quả trên gói. Chỗ trống cần hỏi tiếp nằm ngay dưới mỗi tờ ấy, nơi người kho chờ biết số phận của kỳ tiếp theo.

<svg viewBox="0 0 360 254" role="img" aria-labelledby="arch20-a-t arch20-a-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch20-a-t">Hai đường tới quyết định huỷ</title><desc id="arch20-a-d">Đọc từ trên xuống. Bên trái khách yêu cầu huỷ. Bên phải lỗi lần ba kích hoạt quy tắc huỷ.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="91" y="19">Khách chủ động</text><text x="269" y="19">Thu tự động</text><path d="M91 153V178M269 79V104M269 153V178M180 5V245" stroke="currentColor" fill="none"/>
<rect x="10" y="107" width="162" height="46" rx="5" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="91" y="135">Lệnh · Huỷ gói</text>
<rect x="10" y="181" width="162" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="91" y="209">Sự kiện · Đã huỷ</text>
<rect x="188" y="33" width="162" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="269" y="61">Sự kiện · Lỗi lần 3</text>
<rect x="188" y="107" width="162" height="46" rx="5" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="269" y="135">Luật · Đủ 3 thì huỷ</text>
<rect x="188" y="181" width="162" height="46" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="269" y="209">Sự kiện · Đã huỷ</text><path d="M85 172l6 6 6 -6M263 98l6 6 6 -6M263 172l6 6 6 -6" stroke="currentColor" fill="none"/>
</g>
</svg>

### 2.2 Dẫn một buổi từ tường trống tới chỗ định chia việc

Chọn một câu hỏi có điểm dừng. “Khi thẻ bị từ chối, đến lúc nào cửa hàng ngừng đòi tiền và kho biết ngừng giao?” đủ để mời người thu tiền, người hỗ trợ, người làm kho và người viết tác vụ thu. Nếu chỉ mời trưởng nhóm, có thể không ai biết ca tối vẫn dùng một danh sách in từ đầu ngày. Dành một góc riêng cho những chuyện như khách đổi địa chỉ để còn quay lại sau.

Cho mọi người dán tự do, mỗi tờ một việc họ đã thấy. Đừng đứng cầm bút chép lại lời từng người, vì lúc đó cả phòng phải chờ bạn và mọi từ đều qua cách hiểu của bạn. Hai tờ trùng nhau cứ để nguyên. Hỏi người ít nói nhất xem chuyện gì xảy ra ngay trước lúc họ nhận việc, vì người kể từ đầu thường dừng ở bước bàn giao.

Khi tường đã có giấy, chọn một gói cụ thể và mời một người đi từ trái qua phải kể lại theo thời gian. Dời giấy theo lời kể, đặt việc có thể diễn ra song song ở hai hàng. Nếu chưa biết thư tới trước hay sau lúc kho in phiếu, đừng dùng khoảng cách trên tường để khẳng định thứ tự. Vẽ hai nhánh cho hai tình huống khác nhau. Khách tự huỷ và hệ thống tự huỷ không nhất thiết xảy ra nối tiếp trên cùng một gói.

Bây giờ đi ngược. Từ tờ “Đã huỷ gói”, hỏi ai yêu cầu, dựa vào đâu và có khi nào không được huỷ. Thêm lệnh, người, chính sách và hệ thống ngoài đúng nơi cần giải thích. Nếu kế toán bảo hết nợ mới được huỷ còn nhân viên đưa ra gói đang nợ đã huỷ, giữ ví dụ đó cạnh một điểm nóng. Đừng để cả phòng bỏ nửa buổi tranh luận về một câu có thể kiểm bằng một phiếu.

#### ⏸ Dừng lại — đoán trước

Người thu tiền nói “xong” khi cổng xác nhận. Kho nói “xong” khi đã bàn giao túi. Cả hai đang dùng một màn. Bạn kiểm gì trước khi vẽ đường chia?

- A. Màn ấy đang đọc mấy bảng để chia theo số bảng.
- B. Ai xử lý khi đã thu mà kho chưa có phiếu và hai bên chốt việc vào những lúc nào.
- C. Hai người có ngồi khác tầng không để tách theo phòng.

Chọn B. Ranh giới ứng viên là đường chia tạm giữa hai nhóm quyết định mà ta muốn thử xem có thể giao cho hai phía chịu trách nhiệm riêng hay không. Khoanh các tờ thường được giải thích cùng nhau, viết câu hỏi chính của mỗi cụm lên trên rồi đánh dấu chỗ kết quả của cụm này trở thành đầu vào của cụm kia.

Ở cửa hàng, một phía hỏi đã thu đủ cho kỳ nào, phía kia hỏi phải đóng mấy túi vào ca nào. Cụm từ “đã xong” đổi nghĩa. Người có thể quyết định thu lại khác người có thể cho in phiếu. Nhịp làm việc cũng đổi nếu cổng trả lời từng lần còn kho gom phiếu theo ca. Kiểm cả ba dấu hiệu bằng một ca ngoại lệ, chẳng hạn cổng báo tiền về ngay sau giờ kho chốt.

| Hỏi tại chỗ định chia | Nghiêng về tách trách nhiệm | Nghiêng về giữ chung |
|---|---|---|
| Cùng một từ có đòi hai bằng chứng khác nhau? | Một bên cần mã thu, một bên cần chữ ký nhận | Hai bên cùng kiểm một phiếu, chỉ gọi khác tên |
| Ai được xử lý ngoại lệ? | Hai người có thể quyết định riêng và bàn giao kết quả | Cùng một người phải xét đủ hai vế mới được quyết |
| Một bên có thể chờ bên kia tới ca sau? | Có cách giữ việc chờ và người nhận xử lý khi trễ | Hai kết quả phải cùng có trước lúc hứa với khách |

> **Suy luận.** Bảng này dùng để chọn chỗ hỏi sâu hơn. Nếu kho được phép đợi nhưng cửa hàng phải giữ đủ hạt ngay lúc thu, hãy tách câu hỏi giữ hàng ra khỏi chuyện in phiếu theo ca. Một đường bút trên tường chưa đủ để quyết định tách dịch vụ.

Trước khi tan buổi, cho một người ở phía nhận kể lại ca ngoại lệ. Người ấy phải chỉ được họ nhận thông tin gì, từ ai, lúc nào thì coi là trễ và báo ai nếu thiếu. Ghi câu hỏi chưa chốt cùng tên người sẽ tìm bằng chứng, giữ riêng bản hiện trạng và bản mọi người muốn sửa.

### 2.3 Không gom được mọi người thì bắt đầu ở đâu?

Dựng bản nháp từ một mã gói và một khoảng thời gian. Đọc code để liệt kê những đường có thể chạy. Tìm nhật ký chạy (log) để biết đường nào có dấu vết trong lần đó. Đọc phiếu hỗ trợ (ticket) để biết khách nhìn thấy gì và mong đợi điều gì. Ghi nguồn nhỏ bên cạnh mỗi tờ. Một nhánh trong code chỉ chứng minh chương trình có thể đi qua đó. Một phiếu “tôi nhận hai thư” chưa nói được có hai lần huỷ.

Thử xếp riêng ba câu “tác vụ đã yêu cầu gửi”, “dịch vụ thư đã nhận” và “khách đã đọc”. Nếu chỉ có log của tác vụ, đánh dấu hai câu cuối là chưa biết. Khi gặp người hỗ trợ, đưa họ đúng đoạn bảng này và hỏi “chị có thể chỉ hai thư của cùng gói, cùng ngày, cả tiêu đề lẫn giờ nhận không?”. Cuộc trao đổi ngắn có mục tiêu cụ thể hơn nhờ họ duyệt cả sơ đồ.

Làm một mình dễ bỏ sót việc thủ công và lý do một ngoại lệ được cho phép. Code còn có thể chứa chính lỗi cần tìm. Giữ câu “phần mềm đã làm gì” riêng với câu “cửa hàng muốn làm gì” cho đến khi người có quyền quyết định xác nhận. Nếu chưa gặp được họ, kết thúc bằng danh sách câu hỏi và ca chạy lại được.

## 3. Con số và một phép tính thử

Hãy thử dán trước khi đọc kết quả. Một khách mở gói tuần ngày 01/01/2026, sáu kỳ cách nhau bảy ngày. Từ đầu tháng chưa có lần chạy thu nào. Thẻ luôn bị từ chối. Tác vụ chỉ chạy một lần vào ngày 15 hoặc ngày 22, mỗi ca bắt đầu bằng gói mới. Luật được kể là thu lỗi lần thứ ba thì huỷ. Với mỗi ngày, ghi số lần thử, lúc gói chuyển trạng thái, số thư báo huỷ và trạng thái các kỳ còn lại.

Ngày đến hạn của kỳ thứ tư là ngày 1 + 3 × 7 = ngày 22. Vì truy vấn lấy cả ngày đang xét, ngày 15 có ba kỳ đến hạn, ngày 22 có bốn. Nếu “huỷ” đồng nghĩa với dừng mọi lần thử tiếp theo, cả hai ca phải dừng ở lần thứ ba. Giữ dự đoán của bạn rồi mở số đo.

<details>
<summary>So hai lần chạy trên cùng phiên bản code</summary>

| Quan sát trong một lần chạy | Trước, ngày 15 | Sau, ngày 22 |
|---|---:|---:|
| Kỳ đến hạn khi bắt đầu | 3 | 4 |
| Kỳ được ghi thu lỗi | 3 | 4 |
| Lần chuyển từ chưa huỷ sang đã huỷ | 1 | 1 |
| Thư báo huỷ trong hộp thư giả | 1 | 2 |
| Khoản thu thành công tại cổng giả | 0 | 0 |

Ngày 22 có 4 − 3 = 1 lần thử sau khi gói đã chuyển sang huỷ. Có hai lần ghi giá trị `cancelled` nhưng lần thứ hai đi từ `cancelled` tới chính nó. Nếu đếm số thư để tính số gói vừa mất, riêng gói này đã bị tính thừa một lần.

</details>

## 4. Thực hành

Dùng Node.js từ 22.18. Lab gọi trực tiếp code `s0-crud` với SQLite trong bộ nhớ, cổng và hộp thư giả. Không cần cài thư viện. Từ gốc repo, chạy ca ngày 15. Các khối kết quả chỉ chép đầu ra chuẩn, Node có thể in thêm cảnh báo SQLite.

```bash
cd labs/architecture/arch-20-event-storming
npm run --silent truoc
```

```text
Kỳ 1 thu lỗi | past_due | Thu tiền không thành công
Kỳ 2 thu lỗi | past_due | Thu tiền không thành công
Kỳ 3 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Gói: cancelled | lỗi: 3 | charges: 0 | outbox: 3
Kỳ: failed failed failed scheduled scheduled scheduled
```

Mở `trace.ts`. Sau khi tạo gói, chương trình xoá thư chào khỏi mảng `outbox` để chỉ đếm thư của tác vụ. Hai trigger, tức đoạn SQL tự chạy khi một dòng đổi, ghi số kỳ vừa lỗi và trạng thái gói sau lần ghi kế tiếp vào bảng tạm. Lab ghép các dòng này với thư theo thứ tự vì chỉ có một gói và vòng lặp chờ gửi xong từng thư. Mảng `charges` ở `../s0-crud/src/gateway.ts` chỉ nhận khoản thành công. Số 0 ở đó không đếm số lần thử.

Đọc `../s0-crud/src/jobs/charge.ts`. Tìm lúc danh sách được lấy so với lúc bắt đầu vòng lặp.

```ts
  const rows = db.prepare(`
    SELECT c.number, c.status AS cycle_status, s.*, p.price
    FROM cycles c JOIN subscriptions s ON s.id = c.subscription_id JOIN plans p ON p.id = s.plan_id
    WHERE c.status IN ('scheduled', 'failed') AND c.due_date <= ? ORDER BY s.id, c.number
  `).all(today) as any[];
  for (const r of rows) {
    if (r.status !== "active" && r.status !== "past_due") continue;
```

Chạy lại từ đầu với ngày 22, rồi đặt từng thư ngay dưới sự kiện bạn nghĩ đã khiến nó được gửi.

```bash
npm run --silent sau
```

```text
Kỳ 1 thu lỗi | past_due | Thu tiền không thành công
Kỳ 2 thu lỗi | past_due | Thu tiền không thành công
Kỳ 3 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Kỳ 4 thu lỗi | cancelled | Đã huỷ vì không thu được tiền
Gói: cancelled | lỗi: 4 | charges: 0 | outbox: 4
Kỳ: failed failed failed failed scheduled scheduled
```

<details>
<summary>So với bản dán mẫu sau khi đã đặt đủ bốn thư</summary>

Dán bốn tờ cam “Thu kỳ 1 đã bị từ chối” tới “Thu kỳ 4 đã bị từ chối”. Sau hai tờ đầu đặt hai thư báo lỗi, mỗi lần một thư. Ngay sau tờ thứ ba đặt chính sách đủ ba lần thì huỷ, sự kiện “Gói đã chuyển sang huỷ” và thư báo huỷ đầu tiên. Sau tờ thứ tư chỉ thêm thư báo huỷ thứ hai. Dán điểm nóng giữa thư huỷ đầu và lần thử thứ tư. Ai phải dừng các kỳ đã chọn sẵn?

`rows` đã chứa bốn dòng mang trạng thái gói lúc đầu. Ở lượt thứ tư, `r.status` vẫn là `active`. Trong khi đó code đọc lại `failed_count` từ database, cộng một thành bốn và lại đi vào nhánh `failed >= 3`. Hỏi thêm người kho vì sao kỳ 5 và 6 còn `scheduled`. Khách tự huỷ trong `routes/subscriptions.ts` có bước đổi cả các kỳ đang chờ, còn nhánh này thiếu bước đó.

</details>

Thử điểm nóng thứ hai. Đổi sang thẻ thu được, chỉ cho kỳ 1 đến hạn. Đặt một tờ “Cổng đã thu” và một tờ “Kỳ đã được ghi trả tiền”. Trước khi chạy, thử tách hai tờ bằng một lỗi ghi rồi dự đoán số khoản thu khi chạy lại.

```bash
npm run --silent thu
```

```text
Gói: active | lỗi: 0 | charges: 1 | outbox: 0
Kỳ: scheduled scheduled scheduled scheduled scheduled scheduled
Gói: active | lỗi: 0 | charges: 2 | outbox: 1
Kỳ: paid scheduled scheduled scheduled scheduled scheduled
```

Trong `trace.ts`, trigger `stop` chặn lần cập nhật kỳ đầu tiên rồi được gỡ trước lần chạy lại. Lần theo hai mũi tên tới cổng trên hình. Cần xem ở đâu để biết tiền đã đi dù lịch vẫn chưa đổi?

<step-flow>
<svg viewBox="0 0 360 301" role="img" aria-labelledby="arch20-b-t arch20-b-d" style="width:100%;max-width:360px;height:auto;display:block;margin:1.25rem auto">
<title id="arch20-b-t">Một kỳ được thu hai lần</title><desc id="arch20-b-d">Theo đường thời gian xuống dưới. Hai lần tới cổng, một lần ghi kỳ thành công.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="5" y="6" width="104" height="35" rx="5" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="57" y="29">Tác vụ</text><rect x="128" y="6" width="104" height="35" rx="5" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="180" y="29">Cổng</text><rect x="251" y="6" width="104" height="35" rx="5" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="303" y="29">Lịch kỳ</text><path d="M57 41V291M180 41V69M180 105V193M180 229V291M303 41V131M303 167V255" stroke="currentColor" fill="none"/>
<defs><marker id="arch20-b-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g data-step="1">
<path d="M57 87H141" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="78">Thu kỳ 1</text><rect x="143" y="69" width="74" height="36" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="180" y="92">Đã thu</text>
</g>
<g data-step="2">
<path d="M57 149H264" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="140">Ghi kỳ 1</text><rect x="266" y="131" width="74" height="36" rx="5" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="303" y="154">Lỗi ghi</text>
</g>
<g data-step="3">
<path d="M57 211H141" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="202">Thu lại</text><rect x="143" y="193" width="74" height="36" rx="5" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="180" y="216">Đã thu</text>
</g>
<g data-step="4">
<path d="M57 273H264" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch20-b-tip)"/>
<text x="99" y="264">Ghi kỳ 1</text><rect x="266" y="255" width="74" height="36" rx="5" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="303" y="278">Đã ghi</text>
</g>
</g>
</svg>
<step-note data-step="1">Cổng giả giữ lần thu thành công ở bộ nhớ riêng, ngoài SQLite.</step-note>
<step-note data-step="2">Chặn lần ghi đầu tiên khiến lịch vẫn coi kỳ 1 là đến hạn.</step-note>
<step-note data-step="3">Tác vụ chọn lại cùng kỳ vì không thấy bằng chứng đã trả tiền trên lịch.</step-note>
<step-note data-step="4">Lịch nay có một kỳ đã trả tiền. Muốn đếm khoản thu phải xem thêm phía cổng.</step-note>
</step-flow>

Mang câu “ai kiểm tra kết quả cũ trước khi cho thu lại?” tới người vận hành thanh toán. Cổng giả chỉ lưu số tiền và thông tin thẻ, không có mã kỳ. Ta biết hai khoản thuộc một kỳ vì đã cô lập đầu vào. Bài 26 sẽ quay lại thứ tự thu và ghi.

Cố ý làm hỏng bản dán trên bản sao.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy"
cp -R ../s0-crud "$WORK/"
cd "$WORK/copy"
pwd
```

Kiểm tra đường dẫn kết thúc bằng `/copy`. Trong `trace.ts` thay riêng dòng `console.log` bên trong `rows.forEach` bằng `console.log("Đã UPDATE subscriptions");` rồi chạy `npm run --silent sau`.

```text
Đã UPDATE subscriptions
Đã UPDATE subscriptions
Đã UPDATE subscriptions
Đã UPDATE subscriptions
Gói: cancelled | lỗi: 4 | charges: 0 | outbox: 4
Kỳ: failed failed failed failed scheduled scheduled
```

Tự tìm lần đầu gói bị huỷ chỉ bằng sáu dòng trên. Nếu cửa hàng huỷ ở lần thứ tư thì sáu dòng có khác không? Hai số tổng vẫn còn, nhưng mất mốc huỷ nên bạn không thể chỉ ra lần thử nào xảy ra sau đó. Khôi phục và kiểm tra hai dòng cuối của vòng lặp đều có tiêu đề thư huỷ.

```bash
cp "$LAB/trace.ts" .
npm run --silent sau
cd "$LAB"
```

## 5. Khi nào không dùng

Khi chỉ sửa lỗi chính tả trong tiêu đề một thư, tìm chỗ tạo thư và kiểm nội dung đầu ra là đủ. Không có quyết định nào về lúc gửi thay đổi.

Khi mọi người đã thống nhất thứ tự và chỉ còn nghi một nhánh chạy sai, viết test cho đúng đầu vào ấy. Một lần chạy với bốn kỳ sẽ phân xử được điều mà thêm mười tờ giấy cũng không chứng minh được.

Khi cần biết câu SQL nào làm ca sáng chậm, đo thời gian từng truy vấn trước. Khoảng cách giữa hai tờ trên tường không đo được số mili giây chờ database.

Ngay cả khi cần họp, nhóm vẫn mất thời gian kiểm lại những chuyện kể theo trí nhớ. Dữ liệu cũ chỉ giữ trạng thái cuối có thể thiếu hẳn lúc gói đổi trạng thái. Ghi rõ đoạn nào không dựng lại được, đừng lấy thứ tự của phiên bản hôm nay điền vào sự cố tháng trước.

## 6. Tự kiểm

**1. Vì sao không gộp hai tờ huỷ ở đầu bài?**

<details>
<summary>Đáp án</summary>

Hai đường dẫn tới cùng trạng thái gói nhưng xử lý kỳ đang chờ khác nhau. Gộp sớm sẽ làm mất câu hỏi dành cho kho.

</details>

**2. Vì sao bốn lần thu lỗi mà `charges` rỗng?**

<details>
<summary>Đáp án</summary>

Cổng giả trả về ngay khi thẻ bị từ chối. Mảng chỉ ghi khoản thu thành công. Muốn biết số lần thử trong ca này phải xem thêm các kỳ lỗi và vòng lặp.

</details>

**3. Vì sao hai nhóm chốt việc khác giờ chưa đủ để tách dịch vụ?**

<details>
<summary>Đáp án</summary>

Kho có thể in phiếu muộn nhưng vẫn phải giữ hàng ngay lúc thu. Cần hỏi quyết định nào được phép chờ và ai chịu trách nhiệm nếu bàn giao trễ.

</details>

**Ôn lại — Bài 19. Dùng phản ví dụ nào để kiểm nghĩa “đã thanh toán”?**

<details>
<summary>Đáp án</summary>

Lấy kỳ cổng đã thu nhưng lịch chưa ghi được. Hỏi kế toán và người chạy tác vụ xem họ dựa vào bằng chứng nào để cho phép thu tiếp.

</details>

## 7. Đi sâu

- [[ds-21-idempotency]] — Đọc khi cần thử lại một yêu cầu mà tránh thu thêm tiền.
- [[sd-28-payment-system]] — Đọc khi cần đối chiếu sổ cửa hàng với cổng thanh toán.
- [[msg-14-event-driven]] — Đọc khi một bên muốn nhận tin ngay lúc bên kia hoàn tất công việc.

→ **Bài 21 — Bounded context** — Ta sẽ xác định phạm vi mà từ “gói” giữ được một nghĩa khi đi từ thu tiền sang giao hàng.
