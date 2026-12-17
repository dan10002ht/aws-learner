# Bài 34 — Micro-frontend

## 1. Tình huống

Hai team cùng sửa trang tài khoản của khách đặt cà phê. Team Giao hàng đổi một dòng chữ từ “Giao thứ ba” thành “Giao thứ tư”, nhưng phải chờ ba ngày vì nhánh của team Thanh toán chưa xong. Hai phần nằm ở hai thư mục, không có lấy một dòng xung đột khi gộp code. Vướng ở chỗ bản dùng để nghiệm thu đã ghép cả hai, muốn đưa ra cho khách thì phải duyệt lại cả trang. Làm sao để Giao hàng sửa ngày rồi tự đưa lên, kể cả khi Thanh toán đang dở việc?

## ⏸ Dừng lại — đoán trước

Phép thử nào cho thấy hai team đã tách được lịch phát hành?

- A. Chuyển mỗi thư mục sang một repo, chạy test ở cả hai nơi.
- B. Đưa phiên bản mới của Giao hàng lên rồi quay về bản cũ, giữ nguyên bản đang phục vụ của Thanh toán và phần khung trang trong cả hai lượt.
- C. Chia JavaScript thành hai file để trình duyệt có thể tải song song.

## 2. Cơ chế

### 2.1 Đi theo việc khách muốn làm

Chọn B. Sau mỗi lượt, mở trang như khách và kiểm cả ngày giao lẫn biên lai. Hai repo vẫn có thể cùng phải chờ một lệnh đóng gói. Hai file tải song song vẫn có thể do chính lệnh ấy sinh ra. Thử quay về bản cũ còn cho biết một điều mà lần đưa lên thành công chưa chứng minh được. Khi ngày giao bị ghi nhầm, Giao hàng có thể tự sửa hậu quả đến đâu?

Micro-frontend là cách ghép các ứng dụng giao diện có thể phát hành độc lập thành một sản phẩm thống nhất. **Chỉ nên tách giao diện theo năng lực nghiệp vụ khi nhóm phụ trách có thể tự phát hành và thu hồi thay đổi của mình mà các phần còn lại vẫn làm được việc.**

Hãy giao cho một nhóm toàn bộ việc xem lịch nhận cà phê. Khi kho đổi giờ chốt đơn, nhóm ấy sửa lời nhắc, cách hiện ngày, phản hồi khi khách chọn quá giờ và bài kiểm thử tương ứng. Cũng nhóm đó trả lời khi khách thấy hai ngày khác nhau trên điện thoại và máy tính. Thanh toán giữ việc xem biên lai, kể cả khi nhân viên vừa hoàn một phần tiền. Cả hai có thể dùng cùng kiểu nút bấm.

<svg viewBox="0 0 480 191" role="img" aria-labelledby="arch34-page-t arch34-page-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch34-page-t">Một trang, ba chủ sở hữu</title><desc id="arch34-page-d">Trang vỏ bao cả hai cột. Mỗi nhóm giữ từ tiêu đề đến dữ liệu trong cột của mình.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="6" y="5" width="468" height="180" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="240" y="29">Nhóm tài khoản · điều hướng và bố cục</text><rect x="20" y="44" width="215" height="126" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="127" y="71">Thanh toán</text><text x="127" y="108">Biên lai</text><text x="127" y="145">Số tiền đã thu</text><path d="M34 84h187" stroke="currentColor"/><rect x="245" y="44" width="215" height="126" rx="5" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/><text x="352" y="71">Giao hàng</text><text x="352" y="108">Lịch nhận</text><text x="352" y="145">Ngày và phí giao</text><path d="M259 84h187" stroke="currentColor"/>
</g>
</svg>

Thử kẻ đường ngang qua hình. Nếu một nhóm giữ các tiêu đề, nhóm khác giữ các dòng dữ liệu, đổi từ ngày dự kiến sang ngày đã xác nhận có thể buộc cả hai cùng sửa. Chia nhỏ hơn nữa, giao riêng ô chọn ngày cho nhóm thứ ba, thì ai chịu trách nhiệm khi ô vẫn cho chọn một ngày đã khoá? Một widget, tức một thành phần giao diện như ô chọn ngày, đáng để dùng lại khi nhiều màn cần nó. Nhu cầu dùng lại tự nó chưa tạo ra một lịch phát hành riêng.

Trang vỏ là phần nhận yêu cầu mở trang, đặt từng mảnh vào đúng chỗ và cung cấp phần dùng chung. Trong hình, nhóm Tài khoản giữ đường dẫn, điều hướng, kiểm tra phiên đăng nhập và bố cục khi chỉ có một mảnh trả lời. Nhóm ấy cũng trực khi cả trang trắng. Nếu chưa giao việc này cho ai, hai nhóm có thể cùng báo “test của tôi xanh” đúng vào lúc khách cần hỗ trợ nhất.

> **Nguồn.** Cam Jackson định nghĩa micro-frontend qua khả năng giao từng phần độc lập và đề nghị tổ chức nhóm theo lát cắt nghiệp vụ. Trong ví dụ của ông, một nhóm thường giữ cả trang. Ở đây ta cố ý đặt hai phần trên cùng một trang để thấy chỗ chúng có thể cản nhau. [Micro Frontends](https://martinfowler.com/articles/micro-frontends.html)

### 2.2 Lúc nào bản mới đến tay khách?

Lần theo dòng chữ “Giao thứ tư” từ lúc Giao hàng xuất bản đến lúc khách nhìn thấy nó. Nếu nhóm phát hành một gói thư viện và trang vỏ lấy gói ấy lúc build, nghĩa là lúc tạo bản chạy, file khách đang tải vẫn chứa chữ cũ. Phải cho vỏ lấy phiên bản mới, đóng gói lại và phát hành. Đổi lại, công cụ đóng gói có thể gộp hai bản thư viện tương thích và báo sớm nếu một bên gọi sai kiểu tham số. Jackson liệt kê cách này để chỉ ra chỗ lịch phát hành lại bị buộc vào nhau.

Đẩy thời điểm ghép đến lúc có yêu cầu mở trang, server của vỏ có thể gọi hai địa chỉ cố định để lấy HTML. Mỗi lần đổi chữ, Giao hàng chỉ cần thay server trả mảnh đó. Khách nhận một tài liệu đã có nội dung kể cả trước khi chạy JavaScript. Hai server có thể dùng thư viện khác nhau để tạo HTML mà trình duyệt chẳng phải tải thư viện nào trong số ấy. Nhưng nếu cả hai đều nhúng mã định dạng tiền cho trình duyệt, cả hai bản mã cùng đến máy khách. Và khi vỏ chờ đủ hai câu trả lời mới gửi trang, một server đứng im là đủ để khách phải chờ.

Cũng có thể để trình duyệt ghép. Với iframe, vỏ chừa một khung để tải một tài liệu khác bằng URL. Quy tắc tô màu nút trong tài liệu con không tự tô nút bên ngoài. Đổi lại, khi danh sách kỳ giao dài ra, bên trong phải báo chiều cao cho bên ngoài nếu muốn tránh hai thanh cuộn. Phím quay lại và vị trí con trỏ khi đóng hộp thoại cũng cần được thử trên cả trang. Mỗi tài liệu có môi trường chạy riêng, nên dù bộ nhớ đệm giúp tránh tải lại cùng một file, hai bên vẫn có thể khởi tạo thư viện hai lần.

Với JavaScript tải lúc chạy, vỏ lấy mã mới rồi gọi hàm dựng lịch vào một vùng đã dành sẵn. Thay vì khai báo một hàm chung trên trang, nhóm có thể đăng ký một thẻ riêng như `<delivery-calendar>` bằng cơ chế web component. Trình duyệt gọi mã của thẻ khi nó được gắn vào tài liệu. Nếu thẻ dùng Shadow DOM, tức cây phần tử riêng gắn dưới thẻ, phần lớn quy tắc CSS bên ngoài không chọn trực tiếp được các nút bên trong. Những giá trị kế thừa như phông chữ vẫn có thể đi vào. Mã của thẻ vẫn chạy trong trang và có thể làm bận luồng xử lý chung.

Đặt năm cách cạnh nhau. Cột giữa giả sử địa chỉ tải ổn định và bản mới vẫn hiểu dữ liệu vỏ giao cho nó. Nếu muốn đổi địa chỉ phải phát hành lại vỏ, hãy tính luôn bước đó.

| Ghép ở đâu? | Ai cần phát hành để khách thấy chữ mới? | Phần được cô lập và phần có thể trùng |
|---|---|---|
| Lúc build | Giao hàng rồi đến vỏ | Cùng tài liệu, có cơ hội gộp thư viện khi đóng gói |
| Server ghép HTML | Giao hàng | Server riêng, HTML chung, mã nhúng có thể lặp |
| iframe | Giao hàng đổi trang con | Tài liệu riêng, có thể tải hai bản thư viện ở hai URL |
| JavaScript lúc chạy | Giao hàng thay file mà vỏ tải | Chung trang và biến toàn cục, mỗi file có thể mang một bản |
| Web component | Giao hàng nếu mã đăng ký thẻ được tải riêng | Có thể tách CSS, tên thẻ và thư viện vẫn cần phối hợp |

#### ⏸ Dừng lại — đoán trước

Giao hàng chuyển sang thẻ riêng. Vỏ vẫn import gói đăng ký thẻ khi build. Nhóm vừa phát hành gói sửa ngày. Khách tải lại trang, xoá cả bộ nhớ đệm. Họ thấy gì?

- A. Ngày mới vì tên thẻ không đổi.
- B. Ngày mới nếu thẻ có Shadow DOM.
- C. Ngày cũ vì mã đăng ký thẻ đang được phục vụ vẫn là bản cũ.

Chọn C. Mở danh sách tài nguyên mà trang yêu cầu và tìm chỗ chọn phiên bản. Nếu bản vỏ đã chứa mã cũ thì tải lại chỉ lấy đúng những byte ấy. Thẻ riêng cho biết cách gắn một mảnh vào trang. Muốn biết ai quyết định ngày phát hành, phải tìm nơi chọn bản mã sẽ chạy.

### 2.3 Một mảnh biến mất thì trang còn hứa được gì?

Biên lai của lần thu trước vẫn có nghĩa khi thiếu lịch giao. Vì thế nếu lịch không về kịp, vỏ có thể hiện biên lai kèm lời báo chưa lấy được lịch. Ngược lại, nếu trang cho xác nhận cả ngày nhận mới lẫn phí giao mới, việc hiện ngày mới cạnh phí cũ có thể khiến khách đồng ý nhầm. Khi thiếu báo giá ứng với ngày đang chọn, phải khoá thao tác xác nhận và cho phép lấy lại báo giá. Chính lời hứa với khách quyết định chỗ được phép thiếu.

Còn một kiểu hỏng mà server trả 200 không phát hiện được. Giao hàng thêm quy tắc CSS cho mọi nút bị vô hiệu, làm nút tải biên lai trông như bấm được. Hai nhóm nên thống nhất bộ màu, trạng thái nút và một trang thử đặt hai mảnh cạnh nhau. Nhóm vỏ giữ bài thử mở trang, đi bằng bàn phím qua cả hai phần và thử thiếu từng phần. Nhóm giữ lịch kiểm chi tiết ngày nào chọn được. Nếu mọi lần sửa chữ đều phải đợi người giữ bộ nút duyệt, ta vừa dựng lại hàng chờ ở một chỗ khác.

> **Suy luận.** Để chọn ranh giới, lấy vài yêu cầu đã phát hành và lần theo cả lượt đưa lên lẫn lượt quay lui. Ghi riêng thời gian chờ bản của nhóm khác và thời gian chờ chính sách duyệt chung. Tách server chỉ xử lý được phần chờ mà hai bên thực sự được phép bỏ.

## 3. Con số và một phép tính thử

Trong lab, cả phí giao lẫn tiền đã thu đều dùng hàm đổi cent thành chuỗi có hai chữ số sau dấu thập phân. Để thấy đúng chi phí lặp, ta gửi cùng một đoạn mã nhỏ ngay trong HTML. Dòng sau ở `demo.ts` chứa toàn bộ thư viện của phép thử.

```ts
const library = '<script>window.money = n => (n / 100).toFixed(2)</script>';
```

Khi mỗi mảnh tự mang mã, thân phản hồi cho lịch thứ tư dài 485 byte. Khi vỏ cấp một bản trước cả hai mảnh, thân phản hồi dài 428 byte. Phần màu cam trong hình tính cả hai thẻ bao mã. Đoạn màu xanh giữ nguyên cả chữ, số tiền và hai nơi gọi hàm.

<svg viewBox="0 0 480 154" role="img" aria-labelledby="arch34-size-t arch34-size-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch34-size-t">Dung lượng thân HTML</title><desc id="arch34-size-d">Hai thanh có chung 371 byte. Mỗi đoạn màu cam dài 57 byte.</desc>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="80" y="23">Mỗi mảnh tự cấp</text><text x="411" y="23">485 byte</text><rect x="20" y="33" width="334" height="34" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="55">371</text><rect x="354" y="33" width="51" height="34" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="379" y="55">57</text><rect x="405" y="33" width="51" height="34" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="430" y="55">57</text><text x="80" y="93">Vỏ cấp dùng chung</text><text x="411" y="93">428 byte</text><rect x="20" y="103" width="334" height="34" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><text x="187" y="125">371</text><rect x="354" y="103" width="51" height="34" rx="5" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/><text x="379" y="125">57</text>
</g>
</svg>

Lấy 485 − 428 = 57 byte cho một bản. Bỏ cả hai bản ra để đối chiếu, 485 − 2 × 57 = 371 byte, đúng bằng 428 − 57. Nếu có thêm mảnh thứ ba dùng cùng hàm, giữ nguyên cách nhúng, phần tiết kiệm so với ba bản riêng sẽ là 2 × 57 = 114 byte. Không thể cộng 57 vào 485 rồi gọi đó là kích thước trang ba mảnh vì còn thiếu HTML của mảnh mới.

Số byte giảm đi kèm một phụ thuộc mới. Nếu vỏ thay hàm nhận cent bằng hàm nhận đơn vị tiền chính, mảnh cũ vẫn gọi với 1890 và hiển thị sai gấp 100 lần. Cách ít ràng buộc nhất cho hai con số chỉ đọc này là định dạng sẵn ở server. Lab cố tình giữ phép tính ở trình duyệt để đo chi phí của lựa chọn ấy.

> **Chưa đo.** Đây là byte UTF-8 của thân HTML chưa nén, chưa tính header, lượt gọi nội bộ hay thời gian thực thi. Chưa có số đo tốc độ hiện trang. Muốn so trên thiết bị thật, giữ nguyên dữ liệu và tốc độ mạng, đo cả lần mở đầu lẫn lần quay lại vì file ngoài có thể còn trong bộ nhớ đệm.

## 4. Thực hành

Dùng Node từ 22.18, chạy từ gốc repo. Ta sẽ giữ nguyên địa chỉ của mảnh giao hàng khi thay server của nó, một lần ở lệnh thường và thêm một lần khi chạy với `--down`. Bản sao tạm cho phép sửa cách xử lý lỗi rồi bỏ đi sau buổi thử.

```bash
work=$(mktemp -d)
cp -R labs/architecture/arch-34-micro-frontend/. "$work/"
cd "$work"
node demo.ts
```

```text
/shared 200 427 Đã thu | Giao thứ ba
/own 200 485 Đã thu | Giao thứ tư
/shared 200 428 Đã thu | Giao thứ tư
```

Đọc dòng đầu và cuối để kiểm bản phát hành. Đọc hai dòng cuối để so dung lượng. Chữ “tư” và “ba” cùng có hai ký tự nhưng “ư” chiếm hai byte UTF-8, nên nếu lấy dòng đầu làm mốc bạn sẽ quy nhầm một byte cho thư viện.

Trong `demo.ts`, mỗi lần gọi `listen` tạo một HTTP server riêng trên máy cục bộ. Tìm hai dòng nằm giữa lần đo đầu và lần đo thứ hai.

```ts
  await stop(delivery);
  delivery = await listen(fragment("Giao thứ tư", 0), deliveryPort);
```

Không có lệnh dừng `billing` hay `shell` ở giữa. Vỏ giữ số cổng, nên yêu cầu sau đi tới server mới. Cả ba cùng nằm trong một tiến trình Node để bạn chạy bằng một lệnh. Nếu tiến trình ấy chết thì cả ba cùng mất. Phép thử chỉ thay một server, cũng chưa kiểm việc phục vụ liên tục trong khoảng từ lúc dừng đến lúc nghe lại.

Mở hàm `fragment`. Vỏ ghép nguyên HTML từ hai server do cùng hệ thống quản lý. Tên khách lại là dữ liệu được đặt vào phần chữ của HTML, nên chính nơi tạo mảnh phải mã hoá ký tự đặc biệt trước khi chèn.

```ts
function escapeText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
```

Hàm đo kiểm tra có chuỗi `An &lt;A&amp;B&gt;` và không còn tên thô `An <A&B>`. Chỉ dùng hàm này cho vị trí văn bản vừa thấy. Mã hoá cả mảnh ở vỏ sẽ khiến khách nhìn thấy chính các thẻ. Lab kiểm nội dung nhận được qua HTTP, không chạy JavaScript trong trình duyệt.

Giờ chủ động ngắt server Giao hàng. Tìm `Promise.all` trong vỏ và đoán dòng nào còn giữ được biên lai. Thử xác định chỗ mất biên lai trước khi mở lời giải.

```bash
node demo.ts --down
```

```text
/shared 200 427 Đã thu | Giao thứ ba
/own 200 485 Đã thu | Giao thứ tư
/shared 200 428 Đã thu | Giao thứ tư
/strict 502 0 trắng
/shared 200 315 Đã thu | Giao hàng tạm gián đoạn
/shared 200 428 Đã thu | Giao thứ tư
```

<details>
<summary>Vì sao hai lần gọi cùng lúc server đã dừng lại khác nhau?</summary>

Ở đường `/strict`, lỗi kết nối đi thẳng ra khỏi `slot`. Chỉ một lời hứa bị từ chối là `Promise.all` thất bại. Vỏ đi vào nhánh trả 502 trước khi ghép bất cứ HTML nào. Bọc cả phép ghép trong một khối bắt lỗi giúp trả mã lỗi nhưng đã bỏ luôn biên lai.

```ts
async function slot(port: number, path: string, name: string) {
  if (path === "/strict") return read(port, path);
  try {
    return await read(port, path, AbortSignal.timeout(300));
  } catch {
    return `<section>${name} tạm gián đoạn</section>`;
  }
}
```

Ở `/shared`, từng lời gọi tự trả nội dung thay thế khi gặp lỗi. Nếu kết nối được mà server cứ im lặng, tín hiệu huỷ sau 300 ms cũng đi vào nhánh này. Lần chạy trên ngắt hẳn server nên không chứng minh thời gian chờ là 300 ms. Dòng cuối chạy lại sau khi mở đúng cổng cũ và đã có lịch. Chạy lại `node demo.ts` để trở về phép thử bình thường.

</details>

Khi đưa cách ghép này vào ứng dụng, ghi số lần trả nội dung thay thế theo từng mảnh. Nếu chỉ đếm mã 200 của vỏ, một buổi sáng không khách nào xem được lịch cũng có thể trông như một buổi sáng bình thường.

## 5. Khi nào không dùng

Trước khi tách, kiểm ba câu trên lịch sử thay đổi, cấu hình đóng gói và màn hình khi thiếu dữ liệu. Dùng cột bên phải làm điều kiện để thử tách một phần nhỏ.

| Câu hỏi | Giữ module trong một bản | Thử phát hành riêng |
|---|---|---|
| Vì sao lần trước phải chờ? | Một nhánh dở được gộp quá sớm | Nhiều đợt độc lập phải xếp sau lịch nhóm khác |
| Khi quay lui phải đổi gì? | Cả hai nửa của cùng một biểu mẫu | Một mảnh vẫn hiểu dữ liệu của vỏ cũ |
| Khi thiếu một nửa, nửa kia làm được gì? | Không xác nhận được lựa chọn nào | Vẫn tải được biên lai mà không cần lịch |

Nếu chỉ có một đợt kẹt nhánh như đầu bài, thử giữ nhánh chính luôn phát hành được, giấu phần chưa xong sau cờ bật tính năng và giao quyền duyệt theo thư mục. Một repo với hai module rõ ràng đã cho phép sửa chữ mà không bật màn thanh toán mới. Đếm lại số ngày còn phải chờ trước khi nuôi thêm server.

Nếu hai nửa luôn đổi cùng một biểu mẫu, giữ một chủ sở hữu cho cả thao tác xác nhận. Tách hàm tính phí và thành phần chọn ngày bên trong module đã cho phép thử riêng từng phần. Đẩy chúng sang hai bản phát hành còn buộc bạn thử trường hợp ngày mới đi với phí cũ.

Nếu mục tiêu duy nhất là bớt JavaScript ở lần mở đầu, xem file nào được tải dù khách chưa mở lịch. Tải phần lịch khi khách mở nó rồi đo lại. Bạn có thể làm việc đó trong một bản phát hành và giữ một bản thư viện.

Ngay cả khi tách có lợi, khách có thể giữ tab cũ suốt nhiều ngày. Hãy giữ bản dữ liệu cũ làm mẫu thử với mảnh mới, thử cả vỏ cũ với mảnh vừa quay lui và thống nhất khi nào được bỏ cách đọc cũ. Nhóm vỏ vẫn phải lo những tổ hợp ấy và trả chi phí vận hành trang thử chung.

## 6. Tự kiểm

**1. Vì sao hai repo và hai lượt build xanh vẫn có thể khiến Giao hàng chờ ba ngày?**

<details>
<summary>Đáp án</summary>

Nếu cả hai chỉ xuất bản gói để vỏ lấy lúc build, lần phát hành quyết định vẫn thuộc về vỏ. Hãy kiểm bản mà khách tải sau khi riêng Giao hàng thay đổi.

</details>

**2. Vì sao trang có thể nhẹ hơn mà lần quay lui lại khó hơn?**

<details>
<summary>Đáp án</summary>

Vỏ cấp một bản hàm dùng chung tiết kiệm 57 byte. Mảnh được khôi phục có thể vẫn truyền cent cho hàm nay nhận đơn vị tiền chính. Cần thử cặp phiên bản ấy hoặc giữ cách gọi cũ còn hoạt động.

</details>

**3. Vì sao chỉ thêm thời hạn chờ vào hai lời gọi của đường ghép chặt `/strict` chưa giữ được biên lai?**

<details>
<summary>Đáp án</summary>

Hết hạn làm lời gọi thất bại sớm hơn. Nếu lỗi vẫn thoát ra ngoài, cả phép ghép vẫn thất bại. Phải xử lý ngay tại mảnh được phép thiếu và trả về thứ có thể ghép.

</details>

**Ôn lại — Bài 3. Hai mảnh không import nhau nhưng cứ đổi đơn vị phí là cả hai phải sửa. Có thể kết luận coupling bằng không không?**

<details>
<summary>Đáp án</summary>

Không. Thay đổi đơn vị ở một bên buộc bên kia sửa để kết quả vẫn đúng. Hãy tìm nơi hai bên ngầm thoả thuận về dữ liệu, kể cả khi đồ thị import không có cạnh nối chúng.

</details>

## 7. Đi sâu

- [[be-10-api-gateway-lb]] — Đọc khi cần phân biệt chỗ gom dữ liệu cho từng loại thiết bị với chỗ ghép HTML của trang.
- [[be-03-caching]] — Đọc khi bản giao hàng đã thay nhưng khách quay lại vẫn tải mã cũ.
- [[fe-08-testing]] — Đọc khi cần chọn bài thử cho từng mảnh và cho thao tác đi qua cả trang.

→ **Bài 35 — Fitness function** — Nếu đã thống nhất hai mảnh chỉ liên lạc qua vỏ, làm sao phát hiện ngay lần đầu một bên import thẳng code của bên kia?
