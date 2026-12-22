# Bài 36 — Strangler fig

## 1. Bắt đầu từ ví dụ

### 1.1 Kho viết lại phần mở đơn

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền của kỳ đó, và tiệm giữ một luật:

> Mỗi kỳ thu tiền thành công phải có đúng một đơn giao hàng.

App có hai phần liên quan. **Phần quản lý gói** thu tiền, ghi kỳ đã trả tiền, rồi gọi hàm `deliver(mã gói, số kỳ)` của kho. **Phần mở đơn** của kho nhận lời gọi đó và ghi một dòng vào **bảng đơn**, nơi nhân viên kho lấy danh sách để đóng hàng. Mọi đơn đều đi qua đúng một hàm này.

### 1.2 Bốn tháng viết lại, không ai dám bật

Nhóm kho viết lại phần mở đơn trên một nhánh riêng. Họ gọi bản đang chạy là **bản cũ**, bản viết lại là **bản mới**.

1. Trong bốn tháng đó, bản cũ được sửa một lỗi: khách có ba kỳ quá hạn cùng được thu trong một **buổi thu tiền**, tức một lượt chạy thu mọi kỳ đến hạn, thì phải ra ba đơn, mỗi kỳ một đơn.
2. Người viết lại nhớ là đã mang bản sửa sang bản mới, nhưng không có ca kiểm nào chứng minh.
3. Ngày gộp nhánh, kế hoạch là thay bản cũ bằng bản mới cho mọi khách cùng lúc. Người trực kho hỏi: nếu anh nhớ nhầm, sáng mai bao nhiêu đơn bị thiếu hoặc bị tạo hai lần?
4. Ai đó đề xuất: lỗi thì trả code về bản hôm qua. Nhưng trả code không thu hồi được nhãn vận chuyển đã in theo các đơn sai sáng nay.

### 1.3 Strangler fig là gì

**Strangler fig là cách thay hệ thống cũ từng phần.** Ta đặt một bộ chọn trên đường đi của một việc, và bộ chọn quyết định gọi bản cũ hay bản mới. Sau đó chuyển dần việc sang bản mới, kiểm kết quả ở mỗi bước, và đưa việc về bản cũ nếu sai, gọi là **lùi**. Suốt thời gian chuyển, bản cũ vẫn chạy và phục vụ phần chưa chuyển.

Tên lấy từ cây sung thắt cổ: nó mọc bám quanh cây chủ, đến khi cây chủ mục đi thì nó đã tự đứng được.

Với phần mở đơn, cách làm đi theo các bước:

1. Tìm một chỗ mà mọi lần mở đơn đều đi qua. Ở đây là hàm `deliver`.
2. Đặt ở đó một **bộ chọn**: một hàm cùng tên, cùng tham số, quyết định gọi bản cũ hay bản mới.
3. Lúc đầu bộ chọn chỉ gọi bản cũ. Rồi cho bản mới chạy thử bên cạnh để so (mục 2.2).
4. **Tập lùi** trước lần chuyển đầu tiên: thử đưa việc về bản cũ và kiểm bản cũ vẫn làm đúng. Rồi chuyển một nhóm nhỏ gói sang bản mới, theo dõi, tăng dần (mục 2.3).
5. Khi mọi gói đã qua bản mới, giữ đường lùi tới hết khoảng thời gian đã hẹn, rồi mới xoá bản cũ và bộ chọn.

> **Nguồn.** Martin Fowler, [Strangler Fig Application](https://martinfowler.com/bliki/StranglerFigApplication.html): tìm những chỗ có thể chia hệ thống rồi thay từng phần, hệ cũ vẫn phải phục vụ trong thời gian chuyển.

### 1.4 Strangler fig khác branch by abstraction thế nào

**Branch by abstraction** là đưa mọi chỗ gọi về cùng một giao diện, rồi thay phần thực hiện phía sau giao diện đó trong khi code vẫn chạy được và vẫn gộp vào nhánh chính hằng ngày.

| Strangler fig | Branch by abstraction |
|---|---|
| Trả lời: thay việc nào trước, chuyển ở đâu, lùi thế nào. | Trả lời: giữ code gọi không phải sửa khi đổi phần thực hiện. |
| Ví dụ: chuyển việc mở đơn của 25% số gói sang bản mới. | Ví dụ: kiểu hàm `deliver(mã gói, số kỳ)` giữ nguyên, phía sau đổi từ bản cũ sang bộ chọn. |

Trong app này, lời gọi `deliver` nằm trong cùng một chương trình, nên bọc hàm là đủ. Vì bản mới nằm sau bộ chọn và chưa được gọi, nhóm gộp được code bản mới vào nhánh chính từng ít một.

> **Nguồn.** Fowler, [Branch By Abstraction](https://martinfowler.com/bliki/BranchByAbstraction.html), ghi nhận Paul Hammant đặt tên kỹ thuật này và nhấn mạnh phần mềm phải chạy được suốt quá trình thay.

### 1.5 Câu hỏi của bài này

Làm sao cho bản mới gặp kỳ khó như ca ba kỳ quá hạn thu cùng buổi ở mục 1.2 trước khi giao cho nó quyền tạo đơn thật, và lúc hai bản cùng chạy thì bên nào được ghi vào bảng đơn? Khi chuyển một phần, chọn gói nào đi qua bản mới để một gói không nhảy qua lại giữa hai bản? Và lùi thế nào mà không làm thiếu đơn?

## 2. Ý chính

**Chuyển dần nghĩa là cho bản mới nhận từng phần việc qua một bộ chọn duy nhất, mỗi lúc chỉ một bản được ghi kết quả thật, và chỉ tăng phần của bản mới sau khi đã tập lùi được.**

### 2.1 Chọn việc nào, đặt bộ chọn ở đâu

Chia việc viết lại theo tầng kỹ thuật, như tháng đầu thay cách kết nối database, tháng sau thay lớp truy vấn, thì hết hai tháng kho vẫn chưa có đơn nào để kiểm. Chia theo việc thì chọn "mở đơn cho kỳ vừa thu thành công". Với một gói có ba kỳ cùng thu, kho kiểm ngay được có đủ ba đơn khác số kỳ hay không.

Muốn biết bộ chọn có bắt được mọi đơn không, đi ngược từ chỗ kết quả có hiệu lực: tìm mọi câu SQL thêm dòng vào bảng đơn, rồi lần tới chỗ gọi. Trong app này chỉ hàm `deliver` ghi bảng đơn. Ở hệ khác, nhớ tìm cả công cụ nhập tay và tác vụ chạy đêm, vì một câu ghi không đi qua bộ chọn là một đường chưa được chuyển.

Bộ chọn cũng phải đặt đúng tầm. Đặt ở yêu cầu HTTP chạy buổi thu tiền thì một yêu cầu chứa nhiều gói, nên bộ chọn chỉ chuyển được cả lô sang một bản, không chọn được từng gói. Đặt bên trong câu SQL thì quá muộn để so hai cách tạo đơn. Hàm `deliver` nhận đúng mã gói và số kỳ, đủ để chọn đường đi cho từng gói.

### 2.2 Chạy bóng: bản mới làm thử, bản cũ vẫn ghi thật

**Cờ tính năng** (feature toggle) là một giá trị cấu hình mà bộ chọn đọc để quyết định gọi bản nào. Đổi cờ không cần **phát hành**, tức đưa phiên bản code mới lên chạy.

Bước đầu tiên là **chạy bóng** (shadow): mỗi lần mở đơn, bộ chọn gọi bản cũ, ghi vào bảng đơn thật như mọi ngày. Sau đó nó gọi bản mới với cùng mã gói và số kỳ, nhưng bản mới ghi vào một **bảng bóng** riêng, không ai đóng hàng theo bảng này. Cuối cùng bộ chọn so dòng vừa ghi ở hai bảng. Đổi tab để xem điều gì xảy ra nếu bản mới lỡ ghi vào bảng đơn thật.

<ab-toggle data-labels="Chạy bóng|Ghi chung">
<svg viewBox="0 0 480 175" role="img" aria-labelledby="arch36-a-t arch36-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch36-a-t">Một lần mở đơn khi chạy bóng</title><desc id="arch36-a-d">Bộ chọn gọi cả hai bản. Bản cũ ghi bảng đơn, bản mới ghi bảng bóng.</desc>
<defs><marker id="arch36-a-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M132 87H148V32H166" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-a-m)"/>
<path d="M132 87H148V142H166" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-a-m)"/>
<path d="M283 32H322" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-a-m)"/>
<path d="M283 142H322" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-a-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="8" y="65" width="124" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="70" y="92">Bộ chọn</text>
<rect x="168" y="10" width="115" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="225.5" y="37">Bản cũ</text>
<rect x="168" y="120" width="115" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="225.5" y="147">Bản mới</text>
<rect x="324" y="10" width="149" height="44" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="398.5" y="37">Bảng đơn · 1</text>
<rect x="324" y="120" width="149" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="398.5" y="147">Bảng bóng · 1</text>
</g>
</svg>
<svg viewBox="0 0 480 175" role="img" aria-labelledby="arch36-b-t arch36-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch36-b-t">Một lần mở đơn khi ghi chung</title><desc id="arch36-b-d">Bộ chọn gọi cả hai bản. Cả hai cùng ghi vào bảng đơn nên kỳ đó có hai đơn.</desc>
<defs><marker id="arch36-b-m" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<path d="M132 87H148V32H166" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-b-m)"/>
<path d="M132 87H148V142H166" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-b-m)"/>
<path d="M283 32H322" stroke="currentColor" stroke-width="1.6" fill="none" marker-end="url(#arch36-b-m)"/>
<path d="M283 142H303V60L322 42" stroke="currentColor" stroke-width="1.6" fill="none" stroke-dasharray="5 4" marker-end="url(#arch36-b-m)"/>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<rect x="8" y="65" width="124" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="70" y="92">Bộ chọn</text>
<rect x="168" y="10" width="115" height="44" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="225.5" y="37">Bản cũ</text>
<rect x="168" y="120" width="115" height="44" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/><text x="225.5" y="147">Bản mới</text>
<rect x="324" y="10" width="149" height="44" rx="8" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/><text x="398.5" y="37">Bảng đơn · 2</text>
<rect x="324" y="120" width="149" height="44" rx="8" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="398.5" y="147">Bảng bóng · 0</text>
</g>
</svg>
<ab-note>Nét đứt là đường của bản mới. Chỉ dòng ở bảng đơn được dùng để đóng hàng.</ab-note>
<ab-note>Bản mới ghi nhầm vào bảng đơn: hai bản tính đúng như nhau mà kỳ này có hai đơn.</ab-note>
</ab-toggle>

Phép so xét mã gói, số kỳ và trạng thái của đơn. Không so mã đơn tự tăng, vì hai bảng có lịch sử khác nhau nên số tự tăng khác nhau. Ví dụ trên code mẫu của khoá học: bản mới ghi trạng thái `queued` (đang xếp hàng chờ), bản cũ ghi `preparing` (đang chuẩn bị). Hai bản cùng ra một đơn cho cùng kỳ, nhưng nếu kho lọc danh sách đóng hàng theo `preparing`, mọi đơn của bản mới sẽ biến mất khỏi danh sách.

Chạy bóng chỉ an toàn khi bản mới không gây **tác dụng phụ** thật, tức việc có hiệu lực bên ngoài bảng bóng. Nếu bản mới gọi hãng vận chuyển mua nhãn trước khi ghi, xoá dòng ở bảng bóng không trả lại được nhãn đã mua. Phải thay chỗ gọi hãng bằng một bản giả chỉ ghi lại yêu cầu định gửi.

### 2.3 Chuyển một phần, và tập lùi trước

Sau khi chạy bóng đủ lâu, cờ chuyển sang chế độ chia phần: mỗi lần mở đơn chỉ một bản chạy và ghi thật. Bộ chọn quyết định theo gói, không theo từng lần gọi. Nếu tung đồng xu mỗi lần gọi, kỳ 1 của một gói có thể qua bản mới, kỳ 2 lại về bản cũ. Khi điều tra một đơn thiếu, nhóm phải tìm lại từng lần tung.

Cách giữ một gói luôn ở cùng một bên là **băm** mã gói: biến mã thành một số từ 0 đến 99 theo một công thức cố định, cùng mã luôn ra cùng số. Cờ đặt **ngưỡng** 25 thì gói có số từ 0 đến 24 đi qua bản mới. Nâng ngưỡng lên 50 thì các gói đã ở bản mới vẫn ở đó, và thêm các gói có số từ 25 đến 49.

Trước lần chuyển đầu tiên, tập lùi: hạ ngưỡng về 0, rồi kiểm hai việc. Một là lần mở đơn tiếp theo đi qua bản cũ. Hai là bản cũ đọc và xử lý tiếp được những đơn bản mới đã ghi. Đổi cờ chỉ điều khiển lần gọi tiếp theo, nên không sửa được kỳ đã thu mà thiếu đơn. Kỳ đó phải được tìm bằng cách đối chiếu kỳ đã trả tiền với bảng đơn.

> **Nguồn.** Pete Hodgson, [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html): giữ một nhóm người dùng nhất quán trên cùng một đường chạy.

## 3. Con số và một phép tính thử

Đếm trên code mẫu của khoá học: 100 gói, mỗi gói mở kỳ 1, ngưỡng 25. Bản mới nhận 24 gói, không phải 25.

<svg viewBox="0 0 480 165" role="img" aria-labelledby="arch36-c-t arch36-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch36-c-t">Ngưỡng chọn và số gói thật</title><desc id="arch36-c-d">25 trong 100 số băm được chọn nhưng chỉ 24 trong 100 gói rơi vào đó.</desc>
<g fill="currentColor" font-size="15" font-family="sans-serif" text-anchor="middle">
<text x="43" y="45">Số băm</text><rect x="84" y="20" width="95" height="40" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="179" y="20" width="285" height="40" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="131" y="45">25 mới</text><text x="320" y="45">75 cũ</text>
<text x="43" y="112">Gói</text><rect x="84" y="87" width="91.2" height="40" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="175.2" y="87" width="288.8" height="40" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="131" y="112">24 mới</text><text x="320" y="112">76 cũ</text>
<path d="M179 60V142" stroke="currentColor" stroke-dasharray="3 3"/><text x="179" y="159">Ngưỡng 25</text>
</g>
</svg>

Ngưỡng chọn 25 trong 100 số băm, nhưng nhiều mã gói có thể ra cùng một số, và có số không gói nào rơi vào, nên bản mới nhận 24 gói, bản cũ nhận 100 − 24 = 76. Hạ ngưỡng về 0 thì cả 100 qua bản cũ, nâng lên 100 thì cả 100 qua bản mới. Mỗi lần chạy bắt đầu từ bảng đơn trống, và cả ba lần bảng đơn đều có đúng 100 đơn.

Giờ giả sử 24 gói được chọn đều có ba kỳ cùng đến hạn, còn 76 gói kia chỉ có một kỳ. Bản mới nhận 24 × 3 = 72 lần ghi trên tổng 72 + 76 = 148, tức khoảng 48,6% công việc, dù chỉ có 24% số gói. Nếu điều đang lo là sức chịu tải của bản mới, phải theo dõi số lần ghi bên cạnh số gói.

> **Chưa đo.** Phép tính nhiều kỳ là giả định. Chưa đo sức chịu tải, thời gian lùi hay độ trễ dưới tải thật.

## 4. Mô hình hoá từng bước

Theo bảng đơn qua cả quá trình. Mỗi hàng là một giai đoạn, cột cho biết ai nhận lời gọi, ai ghi bảng đơn, và lùi bằng cách nào.

| Giai đoạn | Bộ chọn gọi | Ai ghi bảng đơn | Bản mới ghi vào | Lùi bằng cách |
|---|---|---|---|---|
| 0. Trước khi bắt đầu | không có bộ chọn | bản cũ | chưa chạy | không cần |
| 1. Đặt bộ chọn, ngưỡng 0 | bản cũ | bản cũ | chưa chạy | gỡ bộ chọn |
| 2. Chạy bóng | cả hai | bản cũ | bảng bóng | tắt chạy bóng |
| 3. Ngưỡng 25 | một bản theo số băm | bản mới cho gói 0–24, bản cũ cho phần còn lại | bảng đơn | hạ ngưỡng về 0 |
| 4. Ngưỡng 100 | bản mới | bản mới | bảng đơn | hạ ngưỡng, bản cũ phải đọc được đơn mới |
| 5. Xoá bản cũ | không có bộ chọn | bản mới | bảng đơn | phát hành lại bản còn bộ chọn |

Ở mọi giai đoạn, mỗi lần mở đơn chỉ đúng một bản ghi vào bảng đơn, nên số đơn luôn bằng số kỳ đã thu. Giai đoạn 5 chỉ làm sau khi giữ đường lùi tới hết khoảng thời gian đã hẹn và không còn lời gọi nào tới bản cũ.

**Đổi một chi tiết.** Ở giai đoạn 2, người cấu hình đưa nhầm kết nối của bảng đơn thật cho bản mới. Trên code mẫu của khoá học, 100 gói tạo ra 200 đơn trong bảng đơn. Vậy mà phép so không báo lệch nào.

<details>
<summary>Vì sao phép so im lặng, và cái gì bắt được lỗi này?</summary>

Phép so đọc dòng cuối vừa ghi ở "bảng đơn" và ở "bảng bóng". Hai kết nối giờ trỏ cùng một bảng, nên cả hai lần đọc thấy cùng một dòng và luôn khớp. Bảng đơn nhận được hai dòng cùng mã gói và số kỳ, vì không có **ràng buộc duy nhất** (unique constraint) trên cặp đó.

Hai thứ bắt được lỗi. Một là đếm số đơn theo từng cặp (mã gói, số kỳ) sau mỗi buổi thu tiền: cặp nào có hơn một đơn là vi phạm luật ở mục 1.1. Hai là đặt ràng buộc duy nhất trên cặp đó trong bảng đơn, để lần ghi thứ hai bị database từ chối.

</details>

## 5. Khi nào không dùng

**Thay đổi nằm gọn trong một hàm thuần.** Dấu hiệu: chỉ đổi cách định dạng số kỳ, mọi chỗ gọi phát hành cùng nhau, và kiểm hết được bằng ví dụ. Cách đơn giản hơn: sửa thẳng rồi chạy test. Lý do: giữ hai nhánh sau một cờ khiến người sau phải tìm xem bản nào đang có hiệu lực.

**Không chia được theo đơn vị đã chọn.** Dấu hiệu: hãng vận chuyển chỉ nhận một **bảng kê**, tức một file liệt kê mọi kiện gửi trong ngày. Cách đơn giản hơn: giữ một nơi gửi, đối chiếu bảng kê dự kiến của bản mới ở chỗ riêng, rồi chuyển trọn một ngày. Lý do: chia theo gói thì phải gửi hai bảng kê, và hãng có thể từ chối cả chuyến.

**Không cô lập được tác dụng phụ.** Dấu hiệu: thư viện vừa tính cước vừa mua nhãn bằng tài khoản thật. Cách đơn giản hơn: chạy bản mới trên dữ liệu ghi sẵn với thư viện giả, hoặc tách bước tính cước ra trước. Lý do: chạy bóng trực tiếp sẽ mua nhãn thật dù không ai dùng kết quả của bản mới.

## 6. Tự kiểm

**1. Vì sao không đặt bộ chọn ở yêu cầu HTTP chạy buổi thu tiền?**

<details>
<summary>Đáp án</summary>

Một yêu cầu chứa nhiều gói, nên bộ chọn ở đó chỉ chuyển được cả lô sang một bản, không chọn được từng gói. Hàm `deliver` nhận đúng mã gói, nên chọn được theo số băm của từng gói.

</details>

**2. Vì sao phải dừng tăng ngưỡng khi thấy `preparing` khác `queued`, dù bảng đơn vẫn đủ đơn?**

<details>
<summary>Đáp án</summary>

Khi bản mới bắt đầu ghi bảng đơn thật, kho có thể đang lọc danh sách đóng hàng theo `preparing`, và sẽ bỏ sót mọi đơn mang trạng thái mới. Phải thống nhất với bên đọc trước khi chuyển.

</details>

**3. Vì sao hạ ngưỡng về 0 không chữa được một kỳ đã thu mà thiếu đơn?**

<details>
<summary>Đáp án</summary>

Cờ chỉ chọn bản cho lần gọi tiếp theo. Kỳ đã lưu là đã trả tiền thì không tự đi qua `deliver` lần nữa. Phải tìm đúng cặp (mã gói, số kỳ) bằng cách đối chiếu, xác minh kho chưa giao, rồi mới tạo bù.

</details>

**Ôn lại — Bài 35. Muốn chặn code mới gọi vòng qua bộ chọn để ghi thẳng bảng đơn, vì sao chỉ đếm tổng số import sai là chưa đủ?**

<details>
<summary>Đáp án</summary>

Gỡ một đường cũ và thêm một đường mới thì tổng không đổi. Phép kiểm phải so từng cặp (file nguồn, file đích) với danh sách đã duyệt.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Chọn phép kiểm để so hành vi của hai bản trên cùng đầu vào.
- [[ds-21-idempotency]] — Nhận cùng một yêu cầu mở đơn nhiều lần mà chỉ tạo một đơn.
- [[dst-19-migrations-online-schema]] — Khi bản mới cần đổi cấu trúc bảng mà bản cũ vẫn phải đọc.

→ **Bài 37 — Tách database** — Khi bảng đơn chuyển sang database riêng của kho, làm sao biết đã mang đủ từng đơn cũ và mọi đơn vừa phát sinh?
