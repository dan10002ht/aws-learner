# Bài 36 — Strangler fig

## 1. Tình huống

Bốn tháng qua, nhóm giao hàng viết lại Delivery trên một nhánh riêng. Đến ngày gộp nhánh, không ai dám bật bản mới. Trong bốn tháng ấy, bản cũ đã được sửa để xử lý cả trường hợp một khách có nhiều kỳ cà phê quá hạn cùng lúc. Người viết lại nhớ đã mang bản sửa sang, nhưng người trực kho muốn biết sáng mai có bao nhiêu đơn sẽ được tạo hai lần nếu anh nhớ nhầm. Có cách nào cho bản mới gặp chính những kỳ khó ấy trước khi giao cho nó quyền tạo đơn?

## ⏸ Dừng lại — đoán trước

Bạn có thể can thiệp ngay sau khi lưu kỳ đã thu tiền. Lần đầu cho bản mới chạy cùng bản cũ, bạn chọn cách nào?

- A. Gọi cả hai hàm tạo đơn rồi chỉ dùng kết quả trả về của bản cũ.
- B. Đưa cùng mã gói và số kỳ cho cả hai, chỉ cho bản cũ ghi vào nơi kho lấy đơn, rồi so hai bản ghi.
- C. Chuyển toàn bộ sang bản mới, nếu có lỗi thì trả mã nguồn về phiên bản hôm qua.

## 2. Cơ chế

B cho người trực kho xem được khác biệt mà vẫn giữ một bên có quyền ra đơn. Với A, hai hàm đều trả `void` nên chẳng có kết quả nào để chọn, còn hai lệnh ghi đã chạy. Với C, quay lại mã hôm qua không thu hồi được nhãn vận chuyển đã in sáng nay.

**Strangler fig là cách thay dần hệ thống cũ bằng cách chặn từng luồng ở nơi có thể chuyển nó sang bản mới, kiểm tra kết quả và chuyển lại nếu cần.**

### 2.1 Chọn luồng nhỏ nhất mà kho nhận ra được

Thử chia việc viết lại theo tầng kỹ thuật. Tháng đầu thay cách kết nối database, tháng sau thay lớp truy vấn, cuối cùng mới nối quy trình thu tiền vào. Đến cuối tháng thứ hai, nhân viên kho vẫn chưa thể cầm một đơn cụ thể để đối chiếu. Nếu phát hiện thiếu kỳ, bạn phải lần qua cả ba thay đổi để tìm chỗ đánh rơi nó.

Một cách chia khác là chọn việc “mở đơn cho kỳ vừa thu thành công”. Với một gói có ba kỳ cùng tới hạn, kho có thể kiểm ngay có đủ ba đơn khác số kỳ hay không. Tạm giữ nguyên cách thu, cách gửi thư và cách kho đọc đơn. Sản phẩm đầu tiên cần giao cho người kiểm là khả năng theo dõi trọn một lần mở đơn qua bản mới. Việc chuyển luồng in nhãn hay huỷ vận chuyển, nếu hệ thống có chúng, có thể ra quyết định riêng.

> **Nguồn.** Trong [Strangler Fig Application](https://martinfowler.com/bliki/StranglerFigApplication.html), Martin Fowler mô tả việc tìm những chỗ có thể chia hệ thống rồi thay từng phần. Hình ảnh cây mọc dần quanh cây chủ gợi ra một hệ quả thực tế, hệ cũ vẫn phải phục vụ trong thời gian chuyển.

Muốn biết có chặn được cả luồng không, bắt đầu ở chỗ kết quả có hiệu lực rồi tìm ngược mọi đường đi tới đó. Với s4, tìm câu `INSERT INTO deliveries` trong `src` rồi lần tới hàm `deliver`. Trong `src/subscriptions/app/events.ts`, sau khi lưu thành công, chỉ sự kiện `CyclePaid` mới dẫn tới lời gọi này. Xem lại Bài 26 nếu cần kiểm tra thứ tự lưu và phát sự kiện.

```ts
    if (event.type === "CyclePaid") deliver(id, event.number);
    await notify(email, subject(event));
```

Đến `src/subscriptions/api.ts`, bạn thấy nó nhập hàm giao đơn từ `src/delivery/api.ts`. Module `delivery/api.ts` ấy là điểm chặn của bài: thay nội dung của nó bằng một bộ định tuyến mà vẫn giữ tên hàm xuất ra thì `subscriptions/api.ts` không phải sửa, và vẫn giữ nguyên quyết định kỳ nào được giao và khi nào gửi thư.

```ts
  const publish = afterCommit(delivery(db), sendMail);
```

Nếu chặn từ đầu yêu cầu HTTP chạy tác vụ thu tiền, một yêu cầu có thể chứa nhiều gói. Bạn sẽ chuyển cả lô, kể cả những gói chưa định thử. Nếu chặn bên trong câu ghi SQLite thì lại quá muộn để so hai cách tạo đơn. Điểm ở giữa nhận đúng mã gói và số kỳ, đủ để chọn một đường đi cho từng gói. Ở hệ khác, nhớ tìm cả công cụ nhập tay và tác vụ chạy đêm. Một câu ghi nằm ngoài điểm vừa chọn là một đường chưa được chuyển.

### 2.2 Hai bản chạy cùng lúc, ai được ghi?

Branch by abstraction là cách đưa các chỗ gọi về cùng một giao diện rồi thay phần thực hiện phía sau giao diện đó trong khi phần mềm vẫn chạy được. Ở đây kiểu `Deliver` đã có sẵn. Bản cũ và bản mới cùng nhận hai đối số và phải hoàn tất việc ghi trước khi trả về. Nhóm có thể gộp phần mới dần vào dòng phát triển chung vì từng lần gộp vẫn có đường chạy qua bản cũ.

Strangler fig trả lời câu hỏi chọn phần nào của hệ thống để thay trước. Branch by abstraction trả lời cách giữ các chỗ gọi trong code hoạt động khi thay phần thực hiện. Nếu hai ứng dụng đã đứng sau cùng một cổng HTTP, có thể chuyển riêng đường dẫn tra đơn ngay tại cổng. Trong s4, lời gọi nằm trong một tiến trình và không đi qua cổng nào, nên bọc hàm là đủ.

> **Nguồn.** [Branch By Abstraction](https://martinfowler.com/bliki/BranchByAbstraction.html) của Fowler ghi nhận Paul Hammant giới thiệu thuật ngữ này và nhấn mạnh việc giữ phần mềm chạy được trong suốt quá trình thay. Trong [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html), Pete Hodgson mô tả cách giữ một nhóm người dùng nhất quán trên cùng một đường chạy. Lab chọn đơn vị là gói cà phê.

Cờ tính năng (feature toggle) là một giá trị cấu hình dùng để chọn hành vi khi chạy. Ban đầu cờ chỉ cho bản cũ ghi. Sang chế độ chạy bóng (shadow), cùng một đầu vào đến cả hai bản, nhưng kết quả bản mới chỉ dùng để đối chiếu. Sau đó, khi chuyển một phần gói thật, mỗi lần mở đơn chỉ chạy đúng một bên. Hai chế độ trả lời hai câu hỏi khác nhau. Chạy bóng cho biết hai bên làm gì với cùng kỳ. Chuyển một phần cho biết bản mới có thực sự phục vụ được kho hay không.

Đổi tab và theo nét đứt đến tận nơi lưu. Ở cả hai hình, số lần gọi hàm mới bằng nhau.

<ab-toggle data-labels="Chạy bóng|Ghi chung">
<svg viewBox="0 0 480 175" role="img" aria-labelledby="arch36-a-t arch36-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch36-a-t">Một lần gọi giao hàng</title><desc id="arch36-a-d">Bản cũ ghi bảng chính. Bản mới ghi bảng tách riêng.</desc>
<defs><marker id="arch36-a-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M132 87H148V32H166" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-a-m)"/>
<path d="M132 87H148V142H166" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-a-m)"/>
<path d="M283 32H322" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-a-m)"/>
<path d="M283 142H322" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-a-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="8" y="65" width="124" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="70" y="92">afterCommit</text>
<rect x="168" y="10" width="115" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="225.5" y="37">Bản cũ</text>
<rect x="168" y="120" width="115" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="225.5" y="147">Bản mới</text>
<rect x="324" y="10" width="149" height="44" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="398.5" y="37">Chính · 1 đơn</text>
<rect x="324" y="120" width="149" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="398.5" y="147">Bóng · 1 đơn</text>
</g>
</svg>
<svg viewBox="0 0 480 175" role="img" aria-labelledby="arch36-b-t arch36-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch36-b-t">Một lần gọi giao hàng</title><desc id="arch36-b-d">Bản cũ ghi bảng chính. Bản mới ghi cùng bảng gây trùng.</desc>
<defs><marker id="arch36-b-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M132 87H148V32H166" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-b-m)"/>
<path d="M132 87H148V142H166" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-b-m)"/>
<path d="M283 32H322" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-b-m)"/>
<path d="M283 142H303V60L322 42" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-b-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="8" y="65" width="124" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="70" y="92">afterCommit</text>
<rect x="168" y="10" width="115" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="225.5" y="37">Bản cũ</text>
<rect x="168" y="120" width="115" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="225.5" y="147">Bản mới</text>
<rect x="324" y="10" width="149" height="44" rx="8" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/><text x="398.5" y="37">Chính · 2 đơn</text>
<rect x="324" y="120" width="149" height="44" rx="8" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="398.5" y="147">Không còn bóng</text>
</g>
</svg>
<ab-note>Nét đứt đi tới một kết nối riêng trong bộ nhớ. Chỉ hàng ở bảng chính được dùng để giao.</ab-note>
<ab-note>Đổi đúng kết nối đích khiến hai lần ghi cùng có hiệu lực dù hai bản tính ra cùng một trạng thái.</ab-note>
</ab-toggle>

Vì hàm không trả dữ liệu, lab đọc lại mã gói, số kỳ và trạng thái vừa ghi ở từng kết nối SQLite. Mã đơn tự tăng có thể khác khi hai bảng có lịch sử khác nhau, nên không dùng nó để kết luận lệch. Tuy nhiên, nếu một bản ghi hai dòng giống hệt nhau, nhìn dòng cuối vẫn thấy khớp. Vì vậy còn phải đếm đơn và so cả bảng sau từng yêu cầu HTTP. Dùng riêng phép so cuối cùng cũng chưa đủ, vì test HTTP không nhìn vào bảng bóng.

#### ⏸ Dừng lại — đoán trước

Bản bóng ghi vào database riêng nhưng vẫn gọi hãng vận chuyển để mua nhãn trước khi ghi. Nếu bọc câu ghi trong một giao dịch rồi luôn hoàn tác, kho đã an toàn chưa?

<details>
<summary>Xem đáp án</summary>

Chưa. Hãng đã bán nhãn trước lúc SQLite hoàn tác. Cần thay chỗ gọi hãng bằng bộ ghi nhận yêu cầu dự kiến, đối chiếu địa chỉ, loại dịch vụ và số kiện trong môi trường được phép xử lý các dữ liệu ấy. Khi chưa cô lập được đường mua nhãn, chỉ chạy lại trên dữ liệu thử với cổng giả.

</details>

Trong s4 tác dụng phụ của Delivery chỉ là ghi bảng. Bản bóng dùng kết nối riêng và lỗi khi chạy thử được ghi nhận sau khi bản cũ thành công. Nó vẫn chiếm CPU và bộ nhớ của tiến trình. Cả hai hàm đều đồng bộ nên bản bóng chạy nối tiếp bản cũ trong cùng lượt xử lý, trước thư. Chạy song song hai phiên bản ở đây có nghĩa cho chúng cùng hoạt động trong một giai đoạn. Không có hai luồng CPU chạy đồng thời và cũng chưa có cơ chế ngắt một bản bóng bị treo.

### 2.3 Tập lùi trước khi tập xoá

Hãy theo một gói qua hai kỳ. Nếu tung đồng xu mỗi lần nhận yêu cầu, kỳ đầu có thể qua bản mới, kỳ sau lại về bản cũ ngay cả khi không ai đổi cấu hình. Khi điều tra đơn thiếu, nhóm phải tìm lại kết quả từng lần tung. Lab băm mã gói thành một số cố định từ 0 đến 99. Ngưỡng 25 chọn các số 0 đến 24. Khi nâng lên 50, nhóm đã thử vẫn ở bản mới và có thêm nhóm 25 đến 49.

Trước lần chuyển đầu tiên, thử hạ ngưỡng về 0. Kiểm tra yêu cầu mới đi qua bản cũ và bản cũ đọc được những đơn bản mới đã ghi. Hai việc này cần bằng chứng riêng. Một lệnh đổi cờ chỉ điều khiển lần gọi tiếp theo. Với kỳ đã lưu là `paid` nhưng ghi đơn thất bại, chạy lại tác vụ thu của s4 vẫn không tự phát lại việc giao. Phải đối chiếu kỳ đã thu với đơn thực có, xác minh kho chưa nhận rồi mới quyết định tạo bù. Với đơn trùng phải kiểm tra cả kiện đã xuất trước khi huỷ.

Để quyết định cách chuyển ở một codebase khác, thử điền bảng bằng tên hàm, câu truy vấn hoặc kết quả diễn tập. Nếu chỉ có lời hứa rằng “chắc không sao”, coi như chưa có bằng chứng cho cột giữa.

| Cần kiểm tra gì? | Có thể chuyển từng nhóm | Việc cần làm nếu chưa đạt |
|---|---|---|
| Mọi đường tạo cùng loại đơn đi qua đâu? | Đã lần từ từng chỗ ghi về cùng điểm chọn | Gom chỗ gọi hoặc khoanh riêng đường chưa chuyển |
| Có tách được tác dụng phụ? | Bản bóng không thể ghi bảng chính, mua nhãn hay gửi thư | Chạy lại ngoại tuyến với cổng giả |
| Bản cũ xử lý được dữ liệu vừa tạo? | Đã thử đọc và tiếp tục xử lý sau khi lùi | Giữ dạng dữ liệu tương thích hoặc viết bộ chuyển đổi trước |
| Biết khi nào phải dừng? | Đếm được đơn thiếu, trùng và thời gian chờ theo từng nhóm | Đặt phép đo và chỉ định người có quyền hạ cờ |

Tiêu chí bật hết cần gắn với một tập tình huống đã gặp. Ví dụ, trước khi tăng từ nhóm thử lên toàn bộ, yêu cầu đã quan sát đủ một đợt thu gồm cả gói nhiều kỳ quá hạn, không còn đơn thiếu hoặc trùng chưa giải thích, tỷ lệ lỗi và thời gian chờ nằm trong giới hạn nhóm kho đã chấp nhận. Nếu mọi gói thử đều mới tạo, một tuần không có lỗi vẫn chưa kiểm được tình huống bốn tháng trước.

Tiêu chí xoá khắt khe hơn. Sau khi bật hết, giữ đường lùi qua khoảng thời gian đã hẹn, kiểm tra không còn lượt gọi bản cũ, tác vụ cũ đã kết thúc và dữ liệu lịch sử vẫn đọc được. Thử khôi phục bằng bản phát hành còn giữ cả hai đường nếu cần lùi sau khi xoá cờ. Cuối cùng bỏ phần chọn đường, bản cũ, cấu hình thừa và cảnh báo dành riêng cho lượt so bóng. Giữ các test mô tả hành vi kho cần.

## 3. Con số và một phép tính thử

Với 100 gói từ `S0` đến `S99`, mỗi gói mở kỳ 1, đặt ngưỡng 25 thì bản mới nhận 24 gói. Nhìn hai thanh dưới để tách số ô được chọn khỏi số gói rơi vào các ô ấy.

<svg viewBox="0 0 480 165" role="img" aria-labelledby="arch36-c-t arch36-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch36-c-t">Ngưỡng chọn và số gói thật</title><desc id="arch36-c-d">25 trong 100 ô băm được chọn nhưng chỉ 24 trong 100 gói rơi vào đó.</desc>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<text x="43" y="45">Ô băm</text><rect x="84" y="20" width="95" height="40" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="179" y="20" width="285" height="40" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="131" y="45">25 mới</text><text x="320" y="45">75 cũ</text>
<text x="43" y="112">Gói</text><rect x="84" y="87" width="91.19999999999999" height="40" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="175.2" y="87" width="288.8" height="40" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="131" y="112">24 mới</text><text x="320" y="112">76 cũ</text>
<path d="M179 60V142" stroke="currentColor" stroke-dasharray="3 3"/><text x="179" y="159">Mốc 25%</text>
</g>
</svg>

Có 25/100 ô được chọn, nhưng nhiều mã gói có thể rơi vào cùng một ô, một số ô không có gói nào. Số đơn thực đo qua bản cũ là 100 − 24 = 76. Hạ ngưỡng về 0 thì cả 100 đi qua bản cũ. Tăng lên 100 thì cả 100 đi qua bản mới. Cả ba lần đều tạo 100 đơn chính.

Giả sử đúng 24 gói được chọn đều có ba kỳ tới hạn còn 76 gói kia chỉ có một kỳ. Bản mới sẽ nhận 24 × 3 = 72 lượt ghi trên tổng 72 + 76 = 148 lượt, tức khoảng 48,6%. Nếu năng lực ghi là điều đang lo, phải theo dõi số lượt ghi bên cạnh số gói. Tăng ngưỡng theo số gói có thể đẩy gần nửa công việc sang bản mới ngay đợt đầu.

> **Chưa đo.** Phép tính nhiều kỳ là giả định. Lab đếm theo một kỳ mỗi gói, không đo năng lực phục vụ, thời gian khôi phục hay độ trễ dưới tải thật. Mỗi lần chạy tạo database mới nên cũng chưa diễn tập lùi trên cùng kho dữ liệu lịch sử.

## 4. Thực hành

Dùng Node từ 22.18, không cần cài thêm gói. Từ gốc repo chạy bản đầu. Mỗi lệnh dựng bản sao tạm của `s4-modular` cạnh `s3-domain` để bộ kiểm HTTP có thể khởi động cả hai phiên bản. Lệnh dọn bản sao của lượt chạy khi kết thúc.

```sh
cd labs/architecture/arch-36-strangler
export NODE_NO_WARNINGS=1
node run.ts before
```

```text
before gói 100 đơn 100
before # pass 18 # fail 0
```

Mở `run.ts`. Bài giữ nguyên `subscriptions/api.ts` và thay phần thực hiện được nhập từ `delivery/api.ts`. Ở bước trung gian, file cũ được đổi tên thành `legacy.ts`, còn `router.ts` đứng ở vị trí công khai. Mở `next.ts` để xem bản mới chuẩn bị câu SQL một lần khi khởi tạo rồi truyền trạng thái vào cùng hai giá trị còn lại khi ghi. Bản cũ chuẩn bị câu SQL trong từng lượt gọi. Ta giữ yêu cầu nghiệp vụ như nhau, không giả định cách mới chạy nhanh hơn.

Đọc đoạn sau trong `router.ts`. Cả hai hàm nhận cùng đầu vào. Chú ý đối số của `next` và vị trí của `old` bên ngoài khối bắt lỗi. Lỗi ghi thật phải tiếp tục tới bên gọi như trước.

```ts
    const mirror = new DatabaseSync(":memory:");
    const compare = next(mirror);
    return (id: string, number: number) => {
      old(id, number);
      try {
        compare(id, number);
        const a = last(db), b = last(mirror);
```

Chạy cả tiến trình chuyển. Bước `drift` cố ý thay `preparing` bằng `queued` chỉ trong bản bóng và dùng một gói để dễ đọc log. Bước `shadow` dùng lại bản mới nguyên vẹn. Các bước số chọn một bên ghi. Bước `final` chép thẳng `next.ts` lên `api.ts` trong bản sao mới, không mang theo bộ chọn hay file cũ.

```sh
nice -n 15 npm test
```

```text
before gói 100 đơn 100
before # pass 18 # fail 0
Lệch S0 1 preparing queued
drift gói 1 đơn 1
drift # pass 18 # fail 0
shadow gói 100 đơn 100
shadow # pass 18 # fail 0
0 gói 100 đơn 100 mới 0 cũ 100
0 # pass 18 # fail 0
25 gói 100 đơn 100 mới 24 cũ 76
25 # pass 18 # fail 0
100 gói 100 đơn 100 mới 100 cũ 0
100 # pass 18 # fail 0
final gói 100 đơn 100
final # pass 18 # fail 0
```

Dòng lệch và 18 test qua cùng tồn tại vì hai phép kiểm nhìn hai nơi khác nhau. `probe.ts` gọi hàm giao trực tiếp để đếm, còn `test/behavior.test.ts` so sánh s4 với s3 sau từng yêu cầu HTTP, gồm phản hồi, thư, lượt trừ tiền và dữ liệu đã lưu. Node đếm cả test bao ngoài và 17 tình huống bên trong. Mỗi bước cũng chạy `check-boundaries.ts`. Muốn tập hạ cờ, chạy `node run.ts 25` rồi `node run.ts 0` và nhìn số lượt mỗi bên. Cờ trong lab được đọc khi khởi tạo mỗi tiến trình.

**Cố ý làm hỏng.** Chép cả lab và hai thư mục nền ra ngoài repo, giữ nguyên cửa sổ terminal. Thay đúng một dòng để bản bóng nhận kết nối chính. Lưu kết quả đầy đủ vì bộ kiểm sẽ chỉ ra cả nội dung hàng bị ghi thừa.

```sh
LAB=$PWD
D=$(mktemp -d)
mkdir "$D/lab"
cp *.ts package.json "$D/lab"
cp -R ../s3-domain ../s4-modular "$D"
cd "$D/lab"
node -e 'const fs=require("node:fs"), f="router.ts"; fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace(/const mirror = .*;/, "const mirror = db;"))'
node run.ts shadow > broken.log 2>&1
echo $?
grep -E '^shadow gói|^# (pass|fail)' broken.log
```

```text
1
shadow gói 100 đơn 200
# pass 13
# fail 5
```

**Tự tìm.** Tìm `deliveries` trong `broken.log` rồi đọc hàm `last`. Vì sao không có dòng báo hai trạng thái lệch nhau? Cả hai lần đọc sau khi ghi đều dùng cùng kết nối nên cùng nhìn vào dòng cuối. Hai lệnh ghi đã thành công vì bảng không có ràng buộc duy nhất trên cặp gói và kỳ. Số 5 gồm cả test bao ngoài thất bại, không thể suy ra có năm gói bị trùng từ con số ấy.

**Khôi phục.** Chép lại bộ chọn từ lab gốc. So cả số đơn lẫn kết quả HTTP với lần đầu.

```sh
cp "$LAB/router.ts" .
node run.ts shadow
cd "$LAB"
```

```text
shadow gói 100 đơn 100
shadow # pass 18 # fail 0
```

## 5. Khi nào không dùng

**Thay đổi nằm gọn trong một hàm thuần.** Nếu chỉ sửa cách định dạng số kỳ, mọi chỗ gọi phát hành cùng nhau và kiểm được hết sáu kỳ mà mỗi gói sinh ra lúc tạo bằng ví dụ, đổi trực tiếp rồi chạy test. Duy trì hai nhánh cùng một cờ khiến người sau phải tìm xem định dạng nào đang có hiệu lực.

**Không thể chia theo đơn vị định chuyển.** Nếu hãng vận chuyển chỉ nhận một bảng kê duy nhất cho cả ngày, chia theo gói rồi gửi hai bảng có thể làm hãng từ chối cả chuyến. Giữ một nơi gửi, đối chiếu tệp dự kiến ngoại tuyến và chuyển trọn một ngày sau khi đã diễn tập. Đơn vị chuyển lúc này là bảng kê.

**Không có chỗ cô lập tác dụng phụ.** Nếu thư viện vừa tính cước vừa mua nhãn bằng tài khoản thật, đừng chạy bóng trực tiếp để lấy số so sánh. Dùng dữ liệu ghi sẵn với thư viện giả hoặc tách bước tính cước ra trước. Chi phí mua và huỷ nhãn phát sinh dù không ai xem kết quả bản mới.

Ngay cả khi tách được, mỗi lần sửa luật trong giai đoạn chuyển đều phải quyết định sửa bên nào, chạy lại những cấu hình nào và giải thích khác biệt nào là chủ ý. Bảng bóng của lab còn tăng theo số lượt thử cho tới khi tiến trình kết thúc. Trên hệ chạy lâu cần giới hạn mẫu và thời gian lưu. Đơn đã ghi từ trước ngày chuyển vẫn có thể quay lại khi khách yêu cầu in lại nhãn, nên xoá code ghi cũ không đồng nghĩa được bỏ cách đọc dữ liệu cũ.

## 6. Tự kiểm

**1. Vì sao chuyển theo yêu cầu HTTP có thể không giữ cùng một gói trên cùng một bản?**

<details>
<summary>Xem đáp án</summary>

Một yêu cầu thu có thể chứa nhiều gói, còn cùng một gói có thể xuất hiện trong nhiều lượt thu. Chọn theo mã gói ở chỗ gọi giao giữ được lựa chọn qua các kỳ khi ngưỡng và hàm băm giữ nguyên.

</details>

**2. Vì sao cần chặn tăng tỷ lệ khi thấy `preparing` khác `queued` dù HTTP vẫn xanh?**

<details>
<summary>Xem đáp án</summary>

HTTP đang quan sát đơn của bản cũ. Khi chuyển quyền ghi, kho có thể chỉ lọc đơn đang chuẩn bị và bỏ sót toàn bộ đơn mang tên mới. Phải giải thích khác biệt với bên đọc trước.

</details>

**3. Vì sao hạ cờ về 0 không chữa được một kỳ đã thu mà thiếu đơn?**

<details>
<summary>Xem đáp án</summary>

Cờ chỉ chọn hàm cho lần gọi tiếp theo. Kỳ đã thu không tự đi qua lời gọi giao lần nữa trong s4. Cần tìm đúng cặp gói và kỳ, đối chiếu với kho trước khi bù.

</details>

**Ôn lại — Bài 35. Muốn chặn đường mới đi vòng qua API Delivery, vì sao chỉ đếm tổng số import sai là chưa đủ?**

<details>
<summary>Xem đáp án</summary>

Xoá một đường cũ và thêm một đường mới có thể giữ nguyên tổng số. Phép kiểm cần so từng đường với danh sách đã chấp nhận hoặc cấm hẳn import nội bộ khi không còn ngoại lệ.

</details>

## 7. Đi sâu

- [[be-05-testing]] khi cần chọn phép kiểm để so hành vi quan sát được qua HTTP.
- [[ds-21-idempotency]] khi cùng một yêu cầu giao có thể tới nơi ghi nhiều lần.
- [[dst-19-migrations-online-schema]] khi bản mới cần đổi cấu trúc bảng mà bản cũ còn phải đọc.

→ **Bài 37 — Tách database** — Khi Delivery chuyển sang kho dữ liệu riêng, làm sao biết đã mang đủ từng đơn cũ và mọi đơn vừa phát sinh?
