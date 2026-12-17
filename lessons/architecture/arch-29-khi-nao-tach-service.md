# Bài 29 — Khi nào tách service

## 1. Tình huống

Cuối buổi họp sau sự cố, giám đốc kỹ thuật đề nghị dành quý tới để tách ba module của app cà phê thành ba service. Sáng hôm xảy ra sự cố, kho không ghi được đơn và tác vụ thu tiền báo lỗi. Người trực đã chạy lại tác vụ, nhưng đến chiều vẫn phải dò lịch để tìm những khách đã trả tiền mà chưa có hàng. Giám đốc muốn lần tới kho có thể dừng để sửa mà bên thu vẫn làm xong việc của mình. Nếu được duyệt cả quý, bạn sẽ cam kết điều gì trước khi nhận tách cả ba?

## ⏸ Dừng lại — đoán trước

Phép thử nào cho biết đề nghị trên có giải quyết đúng sự cố?

- A. Khởi động từng service trên một cổng riêng rồi kiểm tra cả ba đều trả lời.
- B. Dừng kho đúng lúc thu, kiểm tra các gói tiếp theo và đếm đơn của từng kỳ đã trả tiền sau khi kho hoạt động lại.
- C. Cho kho phát hành một phiên bản mới trong lúc hai phần kia vẫn chạy.

## 2. Cơ chế

### 2.1 Muốn độc lập trong việc gì?

Chọn B. A kiểm tra được ba tiến trình khởi động. C kiểm tra được một lần phát hành. Cả hai đều có thể thành công trong khi người trực vẫn phải dò lịch bằng tay. Với B, ghi trước hai điều kiện đạt. Việc thu của gói kế tiếp vẫn diễn ra và mỗi kỳ đã thu có đúng một đơn trong thời gian kho cam kết xử lý bù, tức làm lại những đơn bị lỡ khi kho chạy lại. Nếu chỉ kiểm điều đầu, một chương trình nuốt hết lỗi ghi đơn cũng qua.

**Chỉ nên tách một module thành service khi chỉ ra được việc nó cần làm độc lập, kiểm được lợi ích đó lúc phần khác thay đổi hoặc ngừng chạy và chấp nhận được chi phí qua mạng.**

Một service ở đây là một phần mềm có thể phát hành riêng, cung cấp chức năng qua một giao diện mà tiến trình khác gọi được. Để cân nhắc có nên dựng thêm một service, lấy những lần công việc thực sự bị cản làm bằng chứng. Có năm lý do thường khiến một nhóm muốn tách.

Với phát hành độc lập, tìm những bản sửa đã qua kiểm thử nhưng phải chờ lịch của phần khác. Đo khoảng từ lúc bản sửa sẵn sàng đến khi người dùng nhận được nó, trừ đi thời gian chờ kho duyệt chính bản sửa ấy; phần còn lại là thời gian chờ ghép lịch với phần khác. Nếu kho muốn đổi cách chọn máy in mà bên thu còn đang sửa giá, ta có thể lấy lại khoảng chờ ghép bản. Nếu hai bên cùng đổi nghĩa của “đã trả”, phát hành riêng vẫn cần thoả thuận thứ tự.

Với tăng năng lực xử lý riêng, thử nhân đôi số tiến trình rồi xem tài nguyên nào bớt thiếu. Chẳng hạn việc kết xuất nhãn chiếm hết CPU vào cuối ca trong khi phần xem lịch còn dư. Chạy thêm riêng phần kết xuất có thể rẻ hơn nhân cả ứng dụng. Nếu tất cả cùng chờ một khoá ghi SQLite, thêm người chờ chưa giúp ghi nhanh hơn.

Với cô lập lỗi, gọi tên thứ sẽ hỏng. Một tiến trình kho hết bộ nhớ có thể chết riêng nếu được giới hạn tài nguyên. Nhưng nếu bên thu đợi tiến trình ấy trả lời mới sang gói tiếp theo, người dùng vẫn thấy cả hai dừng. Mở `src/subscriptions/app/events.ts` của s4, xem điều gì xảy ra trước khi gửi thư.

```ts
    if (event.type === "CyclePaid") deliver(id, event.number);
    await notify(email, subject(event));
```

Lời gọi đầu ném lỗi thì dòng sau không chạy. Ở Bài 26, ta đã thấy sự kiện trong tiến trình không tự lưu lại việc cần làm. Muốn qua phép thử B phải giữ được yêu cầu mở đơn qua lần dừng và nhận ra yêu cầu gửi lại. Có thể thử điều này ngay khi hai phần còn chung một bản phát hành.

Hai lý do còn lại liên quan tới người và công cụ. Một nhóm kho có thể tự sửa, tự đưa bản mới lên và tự trực khi kho lỗi. Khi ấy một lịch phát hành riêng có người chịu trách nhiệm. Hoặc máy in bắt buộc dùng thư viện chỉ chạy trên hệ điều hành khác. Khi ấy tách riêng chương trình điều khiển máy có thể đã đủ, kể cả khi Delivery còn nằm cùng ứng dụng. Hỏi ai sẽ vá thư viện và ai điều tra khi đơn có rồi mà không in được.

> **Nguồn.** Martin Fowler đặt lợi ích phát hành độc lập bên cạnh chi phí gọi từ xa, nhất quán sau (dữ liệu hai bên khớp nhau sau một khoảng trễ, Bài 30 nói kỹ) và vận hành trong [Microservice Trade-Offs](https://martinfowler.com/articles/microservice-trade-offs.html). Cách thử bằng việc dừng kho và điều kiện đếm đơn là lựa chọn cho cửa hàng này.

### 2.2 Khi sơ đồ tổ chức đi vào code

Định luật Conway mô tả xu hướng cấu trúc hệ thống phản ánh cách những người làm ra nó giao tiếp. Thử lần theo một yêu cầu đổi nhãn. Nếu người viết màn hình phải gửi phiếu cho nhóm API, nhóm API lại gửi phiếu cho nhóm database, ta dễ có ba giao diện bàn giao đúng theo ba nhóm đó. Chuyển ba tầng sang ba máy sẽ giữ nguyên số lần phải đợi người khác.

Inverse Conway là chủ động đổi cách phối hợp để khuyến khích ranh giới mình muốn. Cho nhóm kho quyền đổi từ mẫu nhãn tới cách lưu đơn, cùng quyền phát hành và trách nhiệm trực. Để nhóm này thống nhất với bên thu về mã gói và số kỳ cần giao. Thử vài yêu cầu khi vẫn còn cùng repo. Nếu một lần đổi phông chữ trên nhãn vẫn cần bên thu duyệt câu SQL thì phải tìm lý do họ còn tham gia.

> **Nguồn.** [Conway’s Law](https://martinfowler.com/bliki/ConwaysLaw.html) giải thích cả chiều tác động của giao tiếp lên thiết kế và cách đổi giao tiếp có chủ đích. Chia lại nhóm chỉ tạo điều kiện. Các bên vẫn có thể phụ thuộc nhau qua dữ liệu cũ.

Đọc theo hai đường đi từ bên gọi trong hình. Một đường yêu cầu kho làm việc. Đường còn lại cho phép chính bên gọi sửa cấu trúc bảng mà kho đang cần. Nếu chỉ vẽ giao diện gọi qua tiến trình, bạn sẽ bỏ sót đường thứ hai.

<svg viewBox="0 0 460 215" role="img" aria-labelledby="arch29-map-t arch29-map-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch29-map-t">Hai tiến trình, một bảng đơn</title>
<desc id="arch29-map-d">Bên gọi chờ kho và còn tự đổi cấu trúc bảng kho đang ghi.</desc>
<defs><marker id="arch29-map-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" text-anchor="middle" font-family="sans-serif" font-size="15">
<rect x="10" y="15" width="156" height="52" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="88" y="46">Bên gọi</text><rect x="294" y="15" width="156" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="372" y="46">Delivery</text>
<path d="M166 41H292" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch29-map-a)"/><text x="230" y="31">đợi kết quả</text>
<rect x="108" y="150" width="244" height="50" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="180">SQLite · deliveries</text>
<path d="M88 67V116H160V149" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch29-map-a)"/><path d="M372 67V116H300V149" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch29-map-a)"/>
<text x="143" y="102">đổi tên cột</text><text x="323" y="102">ghi đơn</text>
</g>
</svg>

Một distributed monolith là hệ thống đã phân tán ra nhiều tiến trình nhưng vẫn phải thay đổi hoặc vận hành như một khối. Dấu hiệu dễ kiểm là lịch phát hành theo bầy. Chọn bản mới của kho chạy với bản cũ của bên gọi rồi thử quay lui riêng kho. Nếu cả hai lần đều phải chọn lại đúng cặp phiên bản, hỏi xem thứ buộc chúng đi cùng nhau là tên cột, ý nghĩa trạng thái hay thứ tự khởi động.

Dấu hiệu thứ hai là chuỗi gọi đồng bộ, tức bên trước phải có kết quả của bên sau mới hoàn thành việc đang làm. Một hàm dùng `await` vẫn tạo quan hệ chờ như vậy dù luồng thực thi có thể tranh thủ làm việc khác. Nếu mỗi bên lại chờ thêm một bên nữa, dừng phần cuối có thể làm hỏng cả đường đi. Dấu hiệu thứ ba là cùng dùng database và tự ý đọc hoặc sửa bảng của nhau. Chỉ ở chung máy chủ dữ liệu chưa đủ kết luận. Hãy thử đổi một cột nội bộ rồi xem ai phải phát hành lại.

#### ⏸ Dừng lại — đoán trước

Billing và Delivery đều không import module nghiệp vụ nào khác. Nếu đưa cả hai ra mạng mà giữ thứ tự xử lý một kỳ thu thành công, có mấy lượt chờ qua mạng giữa ba phần?

- A. Không có vì hai module đều không có cạnh đi ra.
- B. Một vì Billing có thể gọi thẳng Delivery.
- C. Hai vì Subscriptions cần kết quả thu rồi mới yêu cầu mở đơn sau khi lưu lịch.

### 2.3 Những việc rẻ khi ở gần nhau

Chọn C. Trong `src/subscriptions/app/charge.ts`, tìm `await collect`. Subscriptions cần câu trả lời để chọn trạng thái kỳ. Lời gọi `deliver` nằm ở `src/subscriptions/app/events.ts`, chạy qua `saveAndPublish` sau khi đã lưu lịch; hiện nó là lời gọi hàm đồng bộ, chỉ thành một lượt chờ qua mạng khi Delivery tách ra. Hai lời gọi cùng xuất phát từ Subscriptions và nối tiếp nhau về thời gian. Đồ thị import không có cạnh Billing sang Delivery. Lượt chờ thứ hai chỉ có nếu đường xử lý đi tới bước mở đơn.

Khi hai thay đổi phải cùng thành công hoặc cùng bị huỷ, một giao dịch cục bộ cho phép database giữ lời hứa ấy. Chẳng hạn với s4, lưu gói cùng các kỳ trong một giao dịch tránh để lại gói thiếu lịch. Tách riêng phần ghi kỳ sẽ buộc ta tìm cách khác để giữ luật. Ngay cả khi hai lần ghi được phép cách nhau, vẫn cần quyết định có cho nhân viên thấy gói đã thu nhưng chưa có đơn hay không. Đó là hai câu hỏi khác nhau về giao dịch và về điều người đọc quan sát được.

Mỗi lượt ra mạng thêm thời gian chờ và khả năng mất phản hồi. Nếu người trực chỉ thấy bên thu báo hết giờ, họ chưa biết bên kho chưa nhận hay đã ghi xong. Trong một tiến trình có thể lần ngược các hàm trên cùng ngăn xếp. Qua hai tiến trình phải nối nhật ký bằng cùng mã yêu cầu, rồi tra mã đơn để biết dữ liệu đã ghi. Mỗi service còn cần nơi chạy, cách theo dõi, phát hành, quay lui và người trực. Những khoản này vẫn còn vào tháng không có lần sửa nào.

## 3. Con số và một phép tính thử

Giữ yêu cầu thu một kỳ và mở một đơn. Để so trước và sau, chỉ tính phần mạng thêm vào giữa các module. Giả sử mỗi lượt đi về mất từ 4 đến dưới 12 ms, phân bố đều, trung bình 8 ms. Mỗi lượt có xác suất lỗi 1%, độc lập với thời gian và các lượt khác. Lỗi thì dừng, không thử lại. Hình chỉ tính những lần đi hết đường thành công.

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

Với hai lượt, xác suất cả hai thành công là 0,99 × 0,99 = 0,9801. Vì vậy xác suất gặp ít nhất một lỗi là 1 − 0,9801 = 0,0199 hay 1,99%. Cộng thẳng 1% với 1% sẽ quên rằng chỉ 99% số lần bắt đầu mới tới lượt thứ hai. Trong 10.000 lần, kỳ vọng có 100 lần lỗi ở lượt đầu và 99 lần lỗi ở lượt sau. Ba lượt cho 1 − 0,99³ = 2,9701%.

> **Chưa đo.** Đây là xác suất hỏng đường gọi trong mô hình. Chưa đo mạng, tải, xác suất mất đơn hay thời gian phát hành của cửa hàng. Một lần mất phản hồi vẫn có thể đã ghi đơn. Hai service chung một đường mạng có thể lỗi cùng lúc, khi ấy không thể tự nhân hai xác suất thành công riêng lẻ.

Giờ chấm từng ứng viên nếu chỉ tách riêng nó. Cộng 3 điểm nếu có ít nhất bốn lần sửa riêng sẵn sàng phát hành trong tháng, 2 nếu có nhóm trực riêng, 1 nếu có nhu cầu cô lập lỗi tiến trình. Giả định lần lượt có 2, 1 và 8 lần sửa cho Subscriptions, Billing và Delivery. Chỉ kho có nhóm trực riêng và nhu cầu cô lập. Chưa có bằng chứng cần tăng tải hay công nghệ riêng nên cả hai yếu tố nhận 0 cho mọi ứng viên.

Trừ 2 cho mỗi vị trí gọi phải chờ qua biên mới, 3 cho mỗi bảng được nhiều module dùng, 2 cho việc vận hành thêm một service và 1 cho mỗi cạnh import qua biên phải lần khi gỡ lỗi. Cạnh và vị trí gọi tình cờ bằng nhau ở đây. Một API có thể được gọi tại mười chỗ, khi ấy vẫn chỉ có một cạnh giữa hai module. Trọng số phản ánh giả định nhóm coi chờ phát hành tốn hơn một lần phải nối log. Điểm dùng để xếp thứ tự điều tra.

| Tách riêng | Cạnh vào + ra | Vị trí chờ qua biên | Bảng chung | Điểm cộng | Điểm trừ | Tổng |
|---|---:|---:|---:|---:|---:|---:|
| Subscriptions | 0 + 2 | 2 | 0 | 0 | 8 | −8 |
| Billing | 1 + 0 | 1 | 0 | 0 | 5 | −5 |
| Delivery | 1 + 0 | 1 | 0 | 6 | 5 | 1 |

Kho được 3 + 2 + 1 − 2 − 2 − 1 = 1. Bỏ giả định có nhóm trực riêng thì còn −1. Nếu chấp nhận mở đơn sau, chưa thể xoá ngay khoản trừ 2 vì code hiện tại vẫn chờ. Phải chạy lại phép thử dừng kho trên thiết kế mới và tính thêm việc vận hành cơ chế xử lý bù. Một luật bắt buộc ghi cùng giao dịch mà thiết kế mới không giữ được sẽ loại phương án dù tổng điểm cao đến đâu.

## 4. Thực hành

Dùng Node.js từ 22.18. Từ gốc repo chạy bản trước, giữ s3 cạnh s4 để test HTTP chạy được. Hai dòng cuối dưới đây trích từ kết quả test.

```bash
cd labs/architecture/s4-modular
node check-boundaries.ts
npm test
```

```text
subscriptions -> billing, delivery
billing -> -
delivery -> -
```

```text
# pass 29
# fail 0
```

Mở `src/subscriptions/api.ts`. Cùng biến `db` được truyền cho cả ba phần. Theo hai hàm được truyền vào `renewals` và `afterCommit` tới hai vị trí chờ vừa xét. Tìm các câu tạo bảng trong ba thư mục. Subscriptions dùng ba bảng, Billing dùng bảng tạm `paid_keys` và Delivery dùng `deliveries`. Năm bảng trên một kết nối, không bảng nào trong năm bảng có hai module cùng dùng SQL.

```bash
cd ../arch-29-cham-diem
node score.ts
node network.ts
```

```text
module in out waitIn waitOut shared changes score
subscriptions 0 2 0 2 0 2 -8
billing 1 0 1 0 0 1 -5
delivery 1 0 1 0 0 8 1
0 ms 0 0.000 error% 0.0000 0.0000
1 ms 8 8.002 error% 1.0000 0.9950
2 ms 16 16.002 error% 1.9900 2.0072
3 ms 24 24.005 error% 2.9701 2.9704
```

`score.ts` lấy cạnh từ script của s4. Hai cột `waitIn` và `waitOut` đếm chỗ module được chờ và chỗ nó chờ bên khác. Script tìm đúng cách viết hai lời gọi và tên bảng trong SQL tĩnh của bản này. Đổi tên hàm hoặc ghép SQL lúc chạy có thể làm sai số đếm. Cột `changes` lấy từ mảng giả định.

`network.ts` chạy Monte Carlo, tức lấy mẫu ngẫu nhiên lặp đi lặp lại để ước lượng kết quả. Mỗi dòng dùng một triệu lần thử với bộ sinh số có giá trị khởi đầu cố định. Sau mỗi đơn vị là cặp số tính trước và mô phỏng. Hai lượt cho sai lệch 2,0072 − 1,9900 = 0,0172 điểm phần trăm, dưới ngưỡng kiểm 0,1 điểm phần trăm của lab. Dòng ba lượt để thử công thức cho đường dài hơn.

**Cố ý làm hỏng.** Sao chép cả lab và s4 vào thư mục tạm. Chạy một lần bình thường rồi thêm cờ đổi tên cột.

```bash
LAB=$PWD
T=$(mktemp -d)
cp -R ../s4-modular ../arch-29-cham-diem "$T"
cd "$T/arch-29-cham-diem"
node --no-warnings split.ts
node --no-warnings split.ts --break
```

```text
local 1
worker 0 ok rows 2
```

```text
local 1
worker 1 table deliveries has no column named status rows 1
```

Lần sau còn báo lỗi kiểm tra `1 !== 0`. Mỗi lần chạy, bên gọi mở đơn kỳ 1 tại chỗ, rồi dùng `spawnSync` để đợi một tiến trình khác mở kỳ 2 trên cùng file. Đây là phép thử tách tiến trình, không phát gói tin mạng.

**Tự tìm.** Cả hai lần đều truyền đúng mã gói và số kỳ. Tìm dòng khiến phiên bản cũ của kho không còn chạy được, rồi xác định bên nào đang có quyền thực hiện dòng ấy.

<details>
<summary>Đối chiếu hai chỗ chạm cùng cột</summary>

Bên gọi chạy `ALTER TABLE` đổi `status` thành `state`. Tiến trình kho vẫn ghi vào `status`. Lệnh tạo bảng nếu chưa có không sửa bảng đã tồn tại. Bên gọi vừa phải chờ kho vừa có thể phá kho bằng thay đổi riêng của mình. Muốn đổi ngay theo cách này phải đưa cả hai bản lên cùng đợt. Đó là distributed monolith thu nhỏ.

</details>

**Khôi phục.** Bỏ cờ phá, chạy trên file tạm mới rồi kiểm tra mã thoát và số đơn. Cách này đặt lại dữ liệu lab, không phải cách hoàn tác một lần đổi cột trên dữ liệu thật.

```bash
node --no-warnings split.ts
cd "$LAB"
npm test
```

## 5. Khi nào không dùng

Trước khi dành một quý để tách, điền bảng bằng một lần sửa và một lần hỏng cụ thể của hệ thống đang xét.

| Câu hỏi | Giữ chung trước | Đáng thử tách |
|---|---|---|
| Vì sao phải chờ phát hành? | Cùng sửa nghĩa một trường | Bản đã xong bị giữ vì lịch nhóm khác |
| Dừng bên nhận thì sao? | Bên gửi mất việc hoặc treo | Vẫn nhận việc và xử lý bù đã kiểm được |
| Phần nào hết tài nguyên? | Cùng chờ một khoá ghi | Một phần dùng hết CPU, phần kia còn dư |
| Ai xử lý khi quay lui? | Phải gọi cả hai nhóm đổi bảng | Một nhóm chạy được với phiên bản cũ của bên kia |

Nếu mỗi lần sửa đều đổi cả hai đầu cùng một luật, gom quyết định về một module và để bên kia nhận kết quả. Việc này giảm số nơi phải sửa ngay trong bản phát hành hiện có.

Nếu sự cố là mất việc sau khi lưu lịch như ở đầu bài, trước hết lưu lại việc cần giao và thử xử lý bù khi kho trở lại. Thêm một cổng mạng vẫn để nguyên khoảng trống giữa hai lần ghi.

Nếu phần chậm chỉ là một truy vấn quét bảng, đo lại kế hoạch truy vấn sau khi thêm chỉ mục phù hợp. Tách nguyên module mang theo đúng câu SQL chậm và thêm thời gian gọi.

Kể cả khi kho đủ lý do tách, cần giữ được đơn cũ. Bảng hiện tại không bắt cặp mã gói và số kỳ phải duy nhất. Đếm theo từng cặp và nhờ kho xác nhận cặp nào đã giao hai lần trước khi áp luật chống trùng. Còn phải dành người theo dõi lần phát hành đầu và thử quay lui với dữ liệu đã được bản mới ghi.

## 6. Tự kiểm

**1. Vì sao một module không import ai vẫn có thể làm cả job dừng?**

<details>
<summary>Đáp án</summary>

Đếm cạnh đi ra bỏ sót người đang chờ nó. Subscriptions gọi Delivery trước khi gửi thư và tiếp tục vòng lặp. Lỗi thoát khỏi hàm có thể chặn cả hai việc.

</details>

**2. Vì sao hai lượt lỗi 1% cho kết quả khác 2%?**

<details>
<summary>Đáp án</summary>

Chỉ 99% đi tiếp sau lượt đầu. Với giả định độc lập, lượt sau làm hỏng thêm 1% của 99%, tức 0,99 điểm phần trăm trên tổng ban đầu.

</details>

**3. Vì sao kho dẫn điểm vẫn có thể bị từ chối tách trong quý này?**

<details>
<summary>Đáp án</summary>

Hai điểm đến từ giả định có người trực riêng. Xác minh lịch trực có thể đảo dấu. Ngay cả khi có người trực, thiết kế vẫn phải chứng minh không mất yêu cầu mở đơn lúc kho dừng.

</details>

**Ôn lại — Bài 28. Vì sao chỉ kiểm import qua API công khai vẫn bỏ lọt việc kho đọc bảng thanh toán?**

<details>
<summary>Đáp án</summary>

Kho có thể dùng kết nối đã nhận để chạy SQL mà không nhập file của Billing. Cần kiểm cả tên bảng, chủ sở hữu và quyền của kết nối.

</details>

## 7. Đi sâu

- [[sd-08-tradeoff-strategy]] — Đọc khi muốn đặt quyết định chia service cạnh các đánh đổi khác của toàn hệ thống.
- [[msg-17-saga-outbox]] — Đọc khi cần giữ việc mở đơn qua lần dừng sau khi lưu lịch.
- [[ds-21-idempotency]] — Đọc khi muốn thử lại một yêu cầu kho có thể đã nhận.

→ **Bài 30 — Ai sở hữu dữ liệu** — Nếu chỉ kho được đọc bảng đơn, màn chăm sóc khách lấy cả gói lẫn thông tin giao hàng bằng cách nào?
