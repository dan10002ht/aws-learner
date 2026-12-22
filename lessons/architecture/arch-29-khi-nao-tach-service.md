# Bài 29 — Khi nào tách service

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm thu tiền rồi mới giao cà phê

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền của kỳ đó. Mỗi kỳ thu thành công phải có đúng một đơn giao hàng. Nếu kho tạm đóng, tiệm cho phép mở đơn muộn, nhưng kho phải làm bù đủ trước giờ xe chạy.

Mỗi gói có một **lịch** ghi ngày đến hạn và trạng thái của từng kỳ. Mỗi sáng, phần quản lý gói hỏi bên thu tiền xem đã thu được chưa. Nếu bên thu xác nhận thành công, phần quản lý gói ghi kỳ đã trả tiền vào lịch, nhờ kho mở đơn rồi mới sang gói tiếp theo.

### 1.2 Kho ngừng ghi đơn, khách tiếp theo cũng bị ảnh hưởng

Sáng nay, gói của Lan và gói của Bình cùng đến hạn. App xử lý gói của Lan trước.

1. Tiệm thu được tiền kỳ 2 của Lan. App ghi kỳ 2 đã trả tiền.
2. Kho không ghi được đơn. Lỗi này làm cả lượt xử lý buổi sáng dừng lại, nên app chưa thu tiền của Bình.
3. Kho sửa xong, nhân viên cho app tìm các kỳ đến hạn chưa trả tiền để thu tiếp. App tìm thấy Bình nhưng bỏ qua kỳ 2 của Lan vì kỳ đó đã trả tiền rồi.

Đến giờ xe chạy, Lan vẫn thiếu đơn. Nhóm kho đề nghị cho phần mềm của kho chạy riêng để lần tới kho có thể dừng sửa mà tiệm vẫn thu tiền. Ta cần xem việc chạy riêng thay đổi bước nào trong ba bước trên.

### 1.3 Service là gì

**Service là một chương trình có thể cập nhật riêng, nhận yêu cầu từ chương trình khác theo cách hai bên đã thoả thuận.** Việc đưa phiên bản mới vào sử dụng gọi là **phát hành**.

Hình dung ban đầu nhân viên thu ngân tự viết đơn giao hàng. Bây giờ tiệm có một quầy kho riêng. Thu ngân đưa mã gói và số kỳ qua ô nhận phiếu, kho tự chọn máy in và cách xếp đơn. Kho đổi máy in thì thu ngân vẫn đưa hai thông tin cũ.

Trong app, nếu tách kho thành một service, việc mở đơn diễn ra như sau.

1. Phần quản lý gói gửi mã gói của Lan và số kỳ 2 qua mạng tới chương trình kho.
2. Kho ghi đơn rồi trả về mã đơn. Quy ước gửi gì và nhận lại gì được gọi là **API**, tức giao diện để hai chương trình làm việc với nhau.
3. Phần quản lý gói nhận mã đơn rồi mới chuyển sang Bình. Cách gọi mà bên gửi phải đợi kết quả để đi tiếp gọi là **gọi đồng bộ**.

Kho đã chạy riêng, nhưng thu ngân vẫn đứng đợi ở ô nhận phiếu. Nếu kho đóng cửa thì bước 3 vẫn bị chặn.

### 1.4 Service khác module thế nào

**Module** là một nhóm code phụ trách một việc. App có thể chia thành ba module quản lý gói, thu tiền và kho nhưng vẫn phát hành cả ba cùng lúc.

| Module kho trong cùng app | Kho chạy thành service riêng |
|---|---|
| Phần quản lý gói gọi hàm mở đơn trong cùng chương trình. | Phần quản lý gói gửi yêu cầu qua mạng. |
| Đổi cách chọn máy in thì phát hành lại app chứa cả ba phần. | Nếu cách gọi vẫn như cũ, chỉ cần phát hành kho. |
| Hàm trả mã đơn trực tiếp cho phần quản lý gói. | Kho có thể đã ghi đơn nhưng phản hồi bị mất trên đường về. |

Khi chờ mãi chưa thấy mã đơn, phần quản lý gói chưa biết Lan đã có đơn hay chưa. Nếu cứ gửi lại và kho cứ tạo đơn mới, Lan có thể nhận hai thùng cà phê.

### 1.5 Câu hỏi của bài này

Khi nào đáng tách kho để phát hành riêng? Nếu mục tiêu là vẫn thu được tiền của Bình khi kho dừng, ta phải đổi thêm điều gì để Lan nhận đủ và đúng một đơn?

## 2. Ý chính

**Chỉ nên tách một module thành service khi đã chỉ ra việc nó cần làm độc lập, kiểm chứng được lợi ích ấy và chấp nhận được chi phí gọi qua mạng, vận hành riêng.**

### 2.1 Việc gì đang phải chờ?

Kho thử xong mẫu nhãn từ thứ Hai nhưng phải chờ tới thứ Sáu vì bên thu còn sửa giá. Nếu hai thay đổi độc lập, kho có thể lấy lại bốn ngày chờ bằng cách tự đưa mẫu mới lên ngay thứ Hai. Lợi ích này gọi là **phát hành độc lập**.

Bốn lý do khác cũng cần phép thử riêng.

| Điều tiệm cần | Cách kiểm tra |
|---|---|
| Mở rộng riêng phần in nhãn | Chạy thêm vài bản của riêng phần in nhãn. Giữ nguyên lượng khách xem lịch để so số nhãn in được mỗi phút trước và sau. |
| Cô lập lỗi, tức giữ cho việc khác tiếp tục khi kho hỏng | Dừng kho lúc mở đơn cho Lan. Kiểm tra cả việc thu tiền của Bình lẫn số đơn từng kỳ sau khi kho chạy lại. |
| Giao trọn việc cho nhóm kho | Để nhóm kho tự phát hành rồi tự quay lui, tức đưa bản cũ trở lại khi bản mới lỗi. Xem họ còn phải gọi nhóm nào cùng sửa. |
| Dùng công nghệ riêng | Nếu máy in cần hệ điều hành khác, thử cho riêng chương trình điều khiển máy chạy trên hệ đó trước khi chuyển cả kho. |

Mỗi chương trình cần nơi chạy và **người trực** (on-call), tức người nhận cảnh báo và xử lý sự cố. Phần quản lý gói gắn một mã riêng cho mỗi yêu cầu. Cả hai bên ghi mã này vào nhật ký (log), nơi lưu những việc chương trình đã làm. Nếu mất phản hồi, người trực tìm mã yêu cầu ở cả hai nhật ký rồi tra đơn theo mã gói và số kỳ.

> **Nguồn.** Martin Fowler phân tích lợi ích phát hành độc lập và chi phí gọi từ xa, vận hành trong [Microservice Trade-Offs](https://martinfowler.com/articles/microservice-trade-offs.html).

### 2.2 Ai phải tham gia khi kho đổi nhãn?

Để đổi nhãn, nhóm màn hình nhờ nhóm API, rồi nhóm API nhờ nhóm cơ sở dữ liệu. Ba nhóm có hai lần bàn giao. Code dễ chia thành ba phần, mỗi phần ứng với một nhóm. Xu hướng thiết kế phản ánh cách các nhóm giao tiếp gọi là **định luật Conway**.

**Inverse Conway** là chọn trước ranh giới trong code rồi sắp nhóm người cho khớp. Muốn kho tự đổi nhãn, hãy giao cho nhóm kho cả mẫu nhãn lẫn cách lưu đơn. Nếu nhóm quản lý gói vẫn quản lý cấu trúc bảng đơn vì trước đây họ tạo bảng, kho vẫn phải nhờ họ đổi tên cột.

> **Nguồn.** [Conway’s Law](https://martinfowler.com/bliki/ConwaysLaw.html) giải thích cả ảnh hưởng của cách tổ chức nhóm lên thiết kế lẫn cách chủ động thay đổi sự phối hợp giữa các nhóm.

### 2.3 Chạy riêng mà vẫn phải sửa cùng nhau

Giả sử nhóm quản lý gói vẫn giữ quyền đó. Trong hình, họ vừa gọi kho mở đơn qua API vừa có thể đổi tên cột trạng thái `status` mà kho dùng để ghi đơn.

<svg viewBox="0 0 460 215" role="img" aria-labelledby="arch29-map-t arch29-map-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch29-map-t">Hai chương trình cùng dùng bảng đơn</title>
<desc id="arch29-map-d">Phần quản lý gói chờ kho và còn có quyền đổi tên cột trong bảng đơn.</desc>
<defs><marker id="arch29-map-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<rect x="10" y="15" width="156" height="52" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="46">Quản lý gói</text><rect x="294" y="15" width="156" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="372" y="46">Kho</text>
<path d="M166 41H292" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch29-map-a)"/><text x="230" y="31">đợi kết quả</text>
<rect x="108" y="150" width="244" height="50" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="180">Bảng đơn</text>
<path d="M88 67V116H160V149" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch29-map-a)"/><path d="M372 67V116H300V149" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch29-map-a)"/>
<text x="143" y="102">đổi tên cột</text><text x="323" y="102">ghi đơn</text>
</g>
</svg>

Nhóm quản lý gói đổi `status` thành `state`. Mã gói và số kỳ gửi qua mạng vẫn đúng, nhưng kho cũ ghi vào cột không còn tồn tại. Muốn đổi theo cách này, hai nhóm phải hẹn nhau đưa cả hai bản mới lên cùng lúc. Nếu quay lui riêng kho, lỗi lại xuất hiện.

Hệ thống chạy thành nhiều chương trình nhưng vẫn phải thay đổi hoặc vận hành như một khối gọi là **distributed monolith**. Hai bên dùng chung máy chủ dữ liệu chưa đủ để kết luận. Điều cần tìm là thay đổi nội bộ nào của bên này buộc bên kia phải sửa theo.

## 3. Con số và một phép tính thử

Trước hết đếm số lượt chờ khi thu thành công một kỳ. Nếu chỉ tách kho, app gọi qua mạng một lần để mở đơn. Nếu tách cả bên thu tiền, app phải đợi kết quả thu rồi mới yêu cầu mở đơn. Hai lượt này nối tiếp nhau dù bên thu không hề gọi kho.

Giả sử mỗi lượt đi về mất trung bình 8 mili giây (ms) và có xác suất lỗi 1%, độc lập với thời gian và các lượt khác. Gặp lỗi thì dừng. Hình chỉ tính phần thời gian mạng tăng thêm khi thành công.

<svg viewBox="0 0 460 183" role="img" aria-labelledby="arch29-time-t arch29-time-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch29-time-t">Thời gian mạng trung bình khi thành công</title>
<desc id="arch29-time-d">Mỗi chặng nối tiếp thêm tám mili giây theo giả định.</desc>
<defs><marker id="arch29-time-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<text x="46" y="54">1 lượt</text><rect x="98" y="30" width="94" height="34" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="52">8</text><text x="230" y="52">8 ms</text>
<text x="46" y="100">2 lượt</text><rect x="98" y="76" width="94" height="34" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="98">8</text><rect x="192" y="76" width="94" height="34" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="239" y="98">8</text><text x="324" y="98">16 ms</text>
<text x="46" y="146">3 lượt</text><rect x="98" y="122" width="94" height="34" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="145" y="144">8</text><rect x="192" y="122" width="94" height="34" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="239" y="144">8</text><rect x="286" y="122" width="94" height="34" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="333" y="144">8</text><text x="418" y="144">24 ms</text>
</g>
</svg>

Hai lượt thêm trung bình 8 + 8 = 16 ms. Xác suất cả hai thành công là 0,99 × 0,99 = 0,9801, nên xác suất gặp lỗi là 1 − 0,9801 = **1,99%**. Trong 10.000 lần bắt đầu, dự kiến 100 lần dừng ở lượt đầu và 99 lần ở lượt sau.

Thử chấm điểm từng phương án tách riêng. Giả sử trong tháng phần quản lý gói có 2 bản sửa riêng, bên thu có 1 và kho có 8. Chỉ kho cần cô lập lỗi và đã có sẵn nhóm trực.

- Cộng 3 điểm nếu có ít nhất 4 bản sửa riêng sẵn sàng phát hành, 2 nếu đã có nhóm trực riêng vì khỏi phải lập thêm nhóm, 1 nếu cần cô lập lỗi.
- Mỗi chỗ phải đợi qua mạng bị trừ 2 điểm vì thêm trung bình 8 ms và có 1% nguy cơ lỗi mỗi lượt. Trừ thêm 2 cho việc vận hành service, 1 cho mỗi cặp chương trình cần tra nhật ký và 3 cho mỗi bảng dùng chung.

| Tách riêng | Chỗ phải đợi | Cặp cần tra | Bảng chung | Điểm |
|---|---:|---:|---:|---:|
| Quản lý gói | 2 | 2 | 0 | 0 − 2 − 4 − 2 = −8 |
| Thu tiền | 1 | 1 | 0 | 0 − 2 − 2 − 1 = −5 |
| Kho | 1 | 1 | 0 | 6 − 2 − 2 − 1 = 1 |

Bảng giả sử chỉ kho dùng bảng đơn. Nếu phần quản lý gói cũng sửa bảng như mục 2.3, kho còn 1 − 3 = −2 điểm. Ngay cả khi bảng đã tách, bỏ giả định có người trực riêng thì kho còn 1 − 2 = −1 điểm. Nhóm tự chọn trọng số để xếp thứ tự xem xét.

> **Chưa đo.** Tiệm chưa đo thời gian chờ phát hành, tải hay lỗi mạng thực tế. Hai lượt cùng dùng một đường mạng có thể hỏng cùng lúc. Tỉ lệ lỗi cuộc gọi cũng không cho biết tỉ lệ mất đơn vì kho có thể đã ghi xong.

## 4. Mô hình hoá từng bước

Lần này, phần quản lý gói lưu trạng thái đã trả tiền và yêu cầu mở đơn trong cùng một **giao dịch**, tức ghi cả hai hoặc không ghi gì. Danh sách yêu cầu chờ gửi gọi là **outbox**. Một chương trình khác đọc danh sách rồi gửi sang kho.

| Lượt | Chỉ đưa kho ra chạy riêng, vẫn chờ | Lưu việc rồi gửi sau |
|---:|---|---|
| 1 | App ghi kỳ 2 của Lan đã trả tiền. | App ghi kỳ 2 đã trả tiền cùng việc mở đơn cho Lan. |
| 2 | Kho dừng, yêu cầu mở đơn lỗi và app dừng lượt thu. | Kho dừng, việc của Lan vẫn nằm trong danh sách chờ. |
| 3 | Bình chưa được thu tiền. | App thu được tiền của Bình và lưu thêm việc mở đơn cho Bình. |
| 4 | Kho chạy lại. Tìm kỳ chưa trả tiền chỉ thấy Bình. | Chương trình gửi lần lượt hai việc. Kho mở hai đơn và báo lại để đánh dấu từng việc đã xong. |

Ở cột phải, app vẫn thu được tiền của Bình khi kho dừng. Mỗi kỳ đã thu có đúng một đơn trước giờ xe chạy với hai giả định là kho làm bù kịp và không mất phản hồi. Ngay trong app cũ, ta cũng có thể lưu việc rồi gửi sau.

**Đổi một chi tiết.** Ở lượt 4, kho ghi đơn cho Lan nhưng mất phản hồi. Việc của Lan vẫn còn chờ nên chương trình gửi lại. Nếu mỗi yêu cầu đều sinh đơn mới, cuối buổi Lan có hai đơn, Bình có một.

<details>
<summary>Kho làm sao nhận ra lần gửi lại, kể cả khi hai yêu cầu tới gần như cùng lúc?</summary>

Kho buộc mỗi cặp mã gói và số kỳ chỉ xuất hiện một lần trong bảng đơn. Nếu cặp đó đã có, kho trả mã đơn cũ. Gửi cùng yêu cầu nhiều lần mà kết quả vẫn như làm một lần gọi là **tính luỹ đẳng** (idempotency). Trước khi buộc từng cặp phải duy nhất, kho cần đối chiếu các đơn trùng đã có để biết đơn nào thực sự được giao.

</details>

## 5. Khi nào không dùng

**Hai phần luôn phải lưu cùng nhau.** Nếu tạo gói bắt buộc phải có đủ sáu kỳ ngay khi lưu, hãy giữ việc tạo gói và lịch trong cùng một giao dịch. Tách phần ghi kỳ ra máy khác sẽ buộc nhóm giải quyết thêm ca gói đã lưu nhưng lịch chưa có.

**Hai nhóm thường sửa cùng một luật.** Nếu mỗi lần đổi cách xác định kỳ đã trả tiền đều phải sửa cả kho lẫn bên thu, hãy để bên thu quyết định một lần rồi gửi kết quả cho kho. Khi ấy kho chỉ cần biết kỳ nào được mở đơn.

**Cả app chậm vì cùng đợi ghi dữ liệu.** Nếu tại một thời điểm chỉ một chương trình được ghi vào cùng tệp dữ liệu, chạy thêm chương trình chỉ làm dài hàng chờ. Hãy tìm lần ghi giữ quyền ghi lâu nhất và rút ngắn thời gian đó trước.

## 6. Tự kiểm

**1. Vì sao kho không gọi phần nào khác mà vẫn có thể làm Bình không được thu tiền?**

<details>
<summary>Đáp án</summary>

Phần quản lý gói đang đợi kho mở đơn cho Lan mới chuyển sang Bình. Phải tìm cả những ai đang đợi kho mới thấy ảnh hưởng khi kho dừng.

</details>

**2. Vì sao hai lượt gọi có xác suất lỗi 1% mỗi lượt lại không cho tổng 2%?**

<details>
<summary>Đáp án</summary>

Chỉ 99% số lần bắt đầu đi tới lượt hai. Lượt hai làm hỏng thêm 1% của 99%, tức 0,99 điểm phần trăm trên tổng ban đầu.

</details>

**3. Vì sao kho được điểm cao nhất mà vẫn chưa đủ căn cứ để tách?**

<details>
<summary>Đáp án</summary>

Điểm dựa trên giả định có người trực và không dùng chung bảng. Nó cũng chưa chứng minh được rằng khi kho dừng, Bình vẫn được thu tiền và mỗi kỳ đã thu có đúng một đơn trước giờ xe chạy.

</details>

**Ôn lại — Bài 28. Vì sao chỉ kiểm tra các module gọi nhau qua API công khai vẫn bỏ lọt việc kho đọc thẳng bảng thanh toán?**

<details>
<summary>Đáp án</summary>

Kho có thể tự truy vấn bảng thanh toán bằng kết nối cơ sở dữ liệu mà không cần gọi hàm nào của bên thu. Cần kiểm thêm quyền truy cập bảng của từng bên.

</details>

## 7. Đi sâu

- [[sd-08-tradeoff-strategy]] — So sánh chi phí vận hành với thời gian chờ phát hành tiết kiệm được.
- [[msg-17-saga-outbox]] — Xem cách giữ việc mở đơn khi chương trình dừng ngay sau khi lưu lịch.
- [[ds-21-idempotency]] — Xem cách nhận lại cùng một yêu cầu mà chỉ tạo một đơn.

→ **Bài 30 — Ai sở hữu dữ liệu** — Nếu chỉ kho được đọc bảng đơn, màn hình chăm sóc khách lấy cả lịch lẫn thông tin giao hàng bằng cách nào?
