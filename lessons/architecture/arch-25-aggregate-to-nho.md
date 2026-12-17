# Bài 25 — Aggregate to hay nhỏ

## 1. Tình huống

Trong cùng một phút, nhân viên bỏ kỳ 1 trên màn admin còn khách bỏ kỳ 6 trên điện thoại. Cả hai vừa mở cùng một gói cà phê có sáu kỳ đang chờ giao. Nhân viên lưu được, khách nhận lỗi xung đột và phải tải lại lịch. Đến lần bấm thứ hai, kỳ 6 được bỏ dù khách chẳng sửa gì trong yêu cầu. Nếu cho mỗi kỳ một phiên bản riêng để khách khỏi phải bấm lại, cửa hàng sẽ đánh mất điều gì?

## ⏸ Dừng lại — đoán trước

Nhóm định thử cả hai cách trên cùng một danh sách lệnh. Kết quả nào đủ để bác bỏ cách chia theo kỳ?

- A. Bản chia theo kỳ đọc cả sáu kỳ trước khi quyết định.
- B. Bản chia theo kỳ chấp nhận hai yêu cầu mà không có thứ tự xử lý lần lượt nào cho phép cả hai cùng thành công.
- C. Bản cả gói ghi nhiều dòng hơn dù chỉ một kỳ đổi trạng thái.

## 2. Cơ chế

### 2.1 Hai người có thể cùng đúng mà chỉ một người lưu được

Chọn B. Nếu xử lý ai trước cũng phải từ chối người còn lại theo luật của cửa hàng, trả thành công cho cả hai là một lời hứa không giữ được. A cho biết phạm vi đọc, C cho biết lượng ghi. Cả hai đều đáng đo khi so chi phí, nhưng chưa cho biết lịch nào sẽ sai.

**Hãy chọn aggregate nhỏ nhất vẫn giữ được mọi luật phải đúng ngay khi lưu, vì mỗi thao tác đưa thêm vào cùng một phiên bản đều có thể làm những thao tác khác phải thử lại.**

Hai gói S1 và S2 cùng ở phiên bản 1 vẫn có thể lưu độc lập vì câu ghi so cả mã gói lẫn phiên bản. Khi cùng sửa S1, số kỳ khác nhau không giúp được gì vì phép so đầu tiên nằm trên dòng S1.

Lấy lịch sáu kỳ của `s3-domain`, dài hơn lịch bốn kỳ trong Bài 24. Cho nhân viên và khách cùng đọc trước, rồi nhân viên lưu trước. Đổi tab để xem số phiên bản nào đã đổi trước khi yêu cầu của khách tới chỗ ghi. Mỗi ô ứng với một kỳ từ trái sang phải.

<ab-toggle data-labels="Cả gói|Từng kỳ">
<svg viewBox="0 0 480 183" role="img" aria-labelledby="arch25-v0-t arch25-v0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch25-v0-t">Phiên bản chung</title><desc id="arch25-v0-d">Admin ghi kỳ 1 trước, khách ghi kỳ 6 sau. Hai lần ghi kiểm cùng phiên bản gói hoặc hai phiên bản kỳ.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="65" y="22">Admin · kỳ 1</text>
<text x="415" y="22">Khách · kỳ 6</text>
<path d="M65 30 V40 H415 V30 M240 40 V60" stroke="currentColor" fill="none"/><rect x="30" y="60" width="420" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="240" y="82">Phiên bản gói 1 → 2</text>
<rect x="40" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="65" y="116">Bỏ</text>
<rect x="110" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="135" y="116">Chờ</text>
<rect x="180" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="205" y="116">Chờ</text>
<rect x="250" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="275" y="116">Chờ</text>
<rect x="320" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="345" y="116">Chờ</text>
<rect x="390" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="415" y="116">Chờ</text>
<text x="65" y="166">Đã lưu</text>
<text x="415" y="166">Xung đột</text>

</g>
</svg>
<svg viewBox="0 0 480 183" role="img" aria-labelledby="arch25-v1-t arch25-v1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch25-v1-t">Phiên bản riêng</title><desc id="arch25-v1-d">Admin ghi kỳ 1 trước, khách ghi kỳ 6 sau. Hai lần ghi kiểm cùng phiên bản gói hoặc hai phiên bản kỳ.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="65" y="22">Admin · kỳ 1</text>
<text x="415" y="22">Khách · kỳ 6</text>
<path d="M65 30 V60 M415 30 V60" stroke="currentColor"/><rect x="35" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="65" y="82">1 → 2</text>
<rect x="40" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="65" y="116">Bỏ</text>
<rect x="105" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="135" y="82">1</text>
<rect x="110" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="135" y="116">Chờ</text>
<rect x="175" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="205" y="82">1</text>
<rect x="180" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="205" y="116">Chờ</text>
<rect x="245" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="275" y="82">1</text>
<rect x="250" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="275" y="116">Chờ</text>
<rect x="315" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="345" y="82">1</text>
<rect x="320" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="345" y="116">Chờ</text>
<rect x="385" y="60" width="60" height="78" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="415" y="82">1 → 2</text>
<rect x="390" y="94" width="50" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="415" y="116">Bỏ</text>
<text x="65" y="166">Đã lưu</text>
<text x="415" y="166">Đã lưu</text>

</g>
</svg>
<ab-note>Khách mang phiên bản 1 đến khi gói đã lên 2. Kỳ 6 vẫn chờ giao.</ab-note>
<ab-note>Kỳ 6 còn nguyên phiên bản 1 sau lần ghi của admin nên khách cũng lưu được.</ab-note>
</ab-toggle>

Trong ca mở bài, nếu xếp hai người lần lượt từ đầu, người đến sau luôn bỏ được kỳ của mình. Bỏ kỳ 1 không thể kéo dài một chuỗi chứa kỳ 6 khi bốn kỳ giữa vẫn chờ giao. Ta có thể nhận ra một lần phải làm lại bằng cách lấy đúng ý định “bỏ kỳ 6”, đọc lịch mới và xét lại. Nếu được phép, hãy lưu trên bản vừa đọc. Gửi lại nguyên bản lịch cũ vẫn mang phiên bản đã hết hiệu lực.

Muốn biết bao nhiêu khách phải bấm lại vô ích, hãy đếm lệnh còn hợp lệ sau khi đọc lại và loại các lần hệ thống tự thử lại thành công. HTTP 409 còn bao gồm cả từ chối nghiệp vụ, chẳng hạn gói đang tạm dừng.

### 2.2 Tìm những kỳ buộc phải biết về nhau

Bây giờ kỳ 3 đã bỏ. Nhân viên xin bỏ kỳ 2, khách xin bỏ kỳ 4. Trên bản mỗi người vừa đọc, nhân viên thấy cặp 2–3, khách thấy cặp 3–4. Cả hai cặp đều dài hai. Cho nhân viên lưu trước rồi xét lại từ đầu, khách sẽ nối thành 2–3–4. Đổi thứ tự thì chính nhân viên nối thành chuỗi ấy. Đây là phép thử B, chỉ cần hai yêu cầu và một kỳ đã bỏ từ trước.

Nhân viên tăng phiên bản kỳ 2, khách kiểm phiên bản kỳ 4. Dù cả hai đã đọc đủ sáu kỳ và chạy đúng hàm kiểm ở Bài 24, lúc lưu mỗi bên chỉ xác nhận dòng mình sửa còn nguyên.

Với sáu kỳ, có bốn bộ ba liên tiếp có thể vi phạm luật. Mỗi thanh trong hình bao một bộ ba. Thử chia lịch ở đường đứt giữa kỳ 3 và 4.

<svg viewBox="0 0 480 223" role="img" aria-labelledby="arch25-window-t arch25-window-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch25-window-t">Bốn bộ ba cần giữ</title><desc id="arch25-window-d">Mỗi hàng là một nhóm ba kỳ liên tiếp. Đường chia giữa kỳ 3 và 4 cắt ngang hai nhóm.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="65" y="23">Kỳ 1</text>
<text x="135" y="23">Kỳ 2</text>
<text x="205" y="23">Kỳ 3</text>
<text x="275" y="23">Kỳ 4</text>
<text x="345" y="23">Kỳ 5</text>
<text x="415" y="23">Kỳ 6</text>
<rect x="33" y="36" width="200" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="65" y="58">1</text>
<text x="135" y="58">2</text>
<text x="205" y="58">3</text>
<rect x="103" y="81" width="204" height="34" rx="8" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/>
<text x="135" y="103">2</text>
<text x="205" y="103">3</text>
<text x="275" y="103">4</text>
<rect x="173" y="126" width="204" height="34" rx="8" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/>
<text x="205" y="148">3</text>
<text x="275" y="148">4</text>
<text x="345" y="148">5</text>
<rect x="247" y="171" width="200" height="34" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="275" y="193">4</text>
<text x="345" y="193">5</text>
<text x="415" y="193">6</text>
<path d="M240 6 V219" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>
</g>
</svg>

Hai thanh ở giữa vượt đường chia. Nếu nửa đầu chỉ bảo vệ 1–2–3 và nửa sau chỉ bảo vệ 4–5–6, cả hai nửa đều có thể hợp lệ trong lúc 2–3–4 sai. Dời đường chia sang khe khác vẫn cắt ít nhất một thanh. Đó là lý do chia thành hai nhóm ba kỳ theo đúng độ dài của chuỗi cấm cũng không giải quyết được bài toán.

#### ⏸ Dừng lại — đoán trước

Để đủ dữ liệu, nhóm cho nửa đầu đọc thêm kỳ 4 và 5, nửa sau đọc thêm kỳ 2 và 3. Mỗi nửa vẫn chỉ so phiên bản của mình khi lưu. Với kỳ 3 đã bỏ, hai yêu cầu trên sẽ ra sao nếu cả hai đọc xong rồi mới ghi?

- A. Đã đọc chồng lên nhau nên một bên chắc chắn gặp xung đột.
- B. Cả hai vẫn lưu được vì không bên nào làm đổi phiên bản mà bên kia kiểm.
- C. Chỉ cần cho phía khách ghi trước là đủ giữ luật.

Chọn B. Hãy phân biệt dữ liệu cần nhìn để ra quyết định với dữ liệu mà lần ghi bảo đảm chưa bị ai thay đổi. Muốn hai nửa thật sự độc lập, phải tìm được một chỗ ngắt mà nghiệp vụ bảo đảm không bao giờ nối chuỗi qua đó. Ví dụ một kỳ đã giao xong, vĩnh viễn không thể chuyển sang bỏ, sẽ chặn chuỗi. Một đường kẻ sau mỗi ba ô trên giao diện không có tính chất này.

> **Suy luận.** Với cách mỗi lần lưu chỉ so một phiên bản và mỗi kỳ thuộc đúng một nhóm, các bộ ba chồng lên nhau buộc sáu kỳ còn có thể bỏ vào chung một nhóm. Hệ quản trị dữ liệu vẫn có thể cho một transaction kiểm và ghi nhiều nhóm. Khi chọn cách đó, phải chỉ ra cơ chế ngăn hai quyết định dựa trên dữ liệu cũ cùng được ghi, rồi thử lại chính hai thứ tự trên.

Thêm một dòng chung mà mọi lần bỏ kỳ phải cập nhật sẽ đưa điểm tranh chấp trở lại. Ngược lại, giữ phiên bản gói và chỉ ghi kỳ đổi trạng thái sẽ giảm lượng ghi nhưng kỳ 1 và 6 vẫn tranh nhau.

### 2.3 Đưa phần nào ra khỏi gói?

Trong loạt bài Effective Aggregate Design, Vaughn Vernon bắt đầu từ những luật thực sự cần giữ trong một lần lưu rồi khuyên giữ aggregate nhỏ. Khi một aggregate cần nhắc tới aggregate khác, ông ưu tiên lưu định danh của bên kia. Với thay đổi có thể chờ bên ngoài biên, ông đề nghị dùng nhất quán sau, tức cho phép hai bên tạm thời chưa khớp và có cách đưa chúng về cùng kết quả sau đó.

> **Nguồn.** [Vaughn Vernon, phần I, Effective Aggregate Design](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf) bàn về luật và kích thước. [Phần II](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_2.pdf) bàn về tham chiếu bằng định danh và độ trễ mà người phụ trách nghiệp vụ có thể chấp nhận.

Thử áp dụng vào đơn giao. Trong s3, một dòng `deliveries` có mã riêng và giữ `subscription_id` cùng `cycle_number` để biết đơn phát sinh từ đâu. Nhìn từ phía gói, `Subscription.snapshot()` không mang theo danh sách đơn đang đóng. Nếu kho đổi vị trí đặt thùng, hãy hỏi thay đổi đó có làm một yêu cầu bỏ kỳ đang hợp lệ thành sai hay không. Với kỳ đã thu, bản thân trạng thái đã thu đủ để chặn bỏ kỳ. Vị trí thùng không góp gì vào quyết định.

Hỏi kho có chấp nhận lúc tiền vừa ghi xong nhưng đơn chưa xuất hiện trong danh sách đóng hàng hay không. Nếu có, hỏi tiếp ai sẽ tìm các kỳ đã thu mà vẫn thiếu đơn khi hết thời gian chờ.

Giả sử kho cho phép chậm đến lượt lập danh sách tiếp theo. Có thể đối chiếu các cặp mã gói và số kỳ đã thu với các đơn hiện có, tạo bù phần thiếu và ngăn tạo trùng nếu hai lượt cùng xử lý. Đây là một phương án thiết kế. Trong s3, hàm tạo đơn chạy sau khi lưu, chưa có lượt đối chiếu ấy. Bài 26 sẽ lần theo chỗ bàn giao này. Với lời xác nhận bỏ kỳ cho khách, sửa bù ngày mai đồng nghĩa phải rút lại một lời đã hứa, nên cùng cách trì hoãn đó không dùng được.

Ở codebase khác, chọn hai lệnh thường gặp ở hai đầu một quan hệ. Dùng câu đầu để xét có thể tách hay không, hai câu sau để cân nhắc có đáng tách và cần chuẩn bị gì.

| Câu hỏi cần trả lời bằng ca cụ thể | Nghiêng về giữ chung | Nghiêng về tách |
|---|---|---|
| Nếu hai lệnh cùng được xác nhận, có thể vi phạm điều gì ngay lúc đó? | Có cặp lệnh ghép lại thành trạng thái cấm | Mỗi bên tự kiểm được mọi điều đã hứa |
| Khi thử lại lệnh thua trên dữ liệu mới, điều gì xảy ra? | Lệnh kia hay làm đổi quyết định nghiệp vụ | Thường vẫn được phép, chỉ phải làm lại |
| Nếu việc thứ hai chậm một lượt, ai chịu hậu quả? | Phải rút lại xác nhận với người dùng | Có hạn chờ, người xử lý và cách tìm việc còn thiếu |

## 3. Con số và một phép tính thử

Để đo riêng phần phải làm lại, lấy các kỳ theo thứ tự 1, 6, 3, 4 trên gói mới. Bỏ đủ bốn kỳ vẫn còn kỳ 2 và 5 ngắt chuỗi. Vì vậy bất kỳ tập con nào của bốn yêu cầu cũng hợp lệ. Đây là lý do không lấy luôn bốn kỳ đầu để đo chi phí xung đột giữa những lệnh có thể cùng thành công.

Với mỗi N, lab lấy N phần tử đầu, cho tất cả đọc xong rồi lần lượt lưu theo thứ tự đã chọn. Mẫu số là số lần lưu đầu tiên, chưa có lần thử lại. Bản cả gói chấp nhận đúng một lần do phiên bản gói tăng ngay sau lần đầu. Tỉ lệ xung đột là (N − 1) / N. Bản từng kỳ kiểm N phiên bản khác nhau nên cả N lần đều khớp.

| N | Các kỳ xin bỏ | Xung đột cả gói | Xung đột từng kỳ | Số dòng ghi cả gói / từng kỳ |
|---:|---|---:|---:|---:|
| 1 | 1 | 0/1 | 0/1 | 7 / 1 |
| 2 | 1, 6 | 1/2 | 0/2 | 7 / 2 |
| 3 | 1, 6, 3 | 2/3 | 0/3 | 7 / 3 |
| 4 | 1, 6, 3, 4 | 3/4 | 0/4 | 7 / 4 |

Ở hàng cuối, 3 / 4 = 75%. Số 7 đến từ một dòng gói và sáu dòng kỳ mà repository s3 cập nhật, kể cả năm kỳ giữ nguyên trạng thái. Ba lần sau không tìm thấy phiên bản gói phù hợp nên chưa vào vòng ghi kỳ. Số 4 ở cột bên kia là bốn lần cập nhật thành công, mỗi lần một dòng. Hai bên chưa hoàn thành cùng số yêu cầu nên không thể lấy 7 chia 4 để kết luận chi phí cho mỗi lệnh.

Thử tính tiếp nếu ba người còn lại lần lượt đọc lại và lưu, người sau chỉ đọc khi người trước đã xong. Tất cả đều hợp lệ, nên bản cả gói sẽ cần tổng cộng 4 + 3 = 7 lượt thử cho bốn thành công, ghi 4 × 7 = 28 dòng theo cách lưu hiện tại. Nếu ngay từ đầu từng người đợi người trước lưu rồi mới đọc, vẫn ghi 28 dòng nhưng chỉ cần bốn lượt thử. Số người trong cùng một phút không cho biết hai lần đọc có chồng lên nhau hay không.

> **Chưa đo.** Lab mô phỏng thứ tự thực hiện trên một kết nối SQLite trong bộ nhớ. Bảng chỉ đo lượt đầu. Phần thử lại là phép tính với lịch giả định. Chưa đo tải thật, thời gian chờ khoá, độ trễ hay tỉ lệ khách gặp lỗi ngoài thực tế.

## 4. Thực hành

Dùng Node.js từ 22.18 và giữ thư mục `s3-domain` cạnh lab. Từ gốc repo, chạy bản giữ cả gói trước. Node có thể in thêm cảnh báo về SQLite trên luồng lỗi.

```bash
cd labs/architecture/arch-25-bien
npm run goi
```

```text
N=1 xung đột=0/1 (0.0%) ghi=7 bỏ=1 hợp lệ=true
N=2 xung đột=1/2 (50.0%) ghi=7 bỏ=1 hợp lệ=true
N=3 xung đột=2/3 (66.7%) ghi=7 bỏ=1 hợp lệ=true
N=4 xung đột=3/4 (75.0%) ghi=7 bỏ=1 hợp lệ=true
Đã bỏ 3, xin bỏ 2 và 4 { conflicts: [ 4 ], rows: 7, skipped: [ 2, 3 ], valid: true }
```

Mở `schedule.ts`. Mỗi lần gọi `simulate` tạo database mới, lưu gói mẫu rồi thêm cột phiên bản kỳ cho thí nghiệm. Phần khởi tạo nằm ngoài khoảng đo `total_changes()`. Tìm chỗ `map` tạo các hàm lưu và chỗ vòng lặp mới gọi chúng.

```ts
    const pending = numbers.map(n => {
      const copy = store.get(sub.id)!;
      copy.skip(n);
      const expected = version.get(sub.id, n)!.version;
      return () => {
        if (boundary === "goi") store.save(copy);
        else if (update.run(sub.id, n, expected).changes !== 1) throw new Conflict();
      };
    });
```

Hai bản đều dùng `skip` thật trên bản đọc riêng. Bản từng kỳ chỉ mô phỏng cách lưu tách theo kỳ. Trong câu SQL này, tham số nào đổi nếu người khác vừa sửa kỳ bên cạnh?

```ts
    const update = db.prepare(`
      UPDATE cycles SET status = 'skipped', version = version + 1
      WHERE subscription_id = ? AND number = ? AND version = ?
    `);
```

Không tham số nào mang phiên bản kỳ bên cạnh. Chạy bản sau, đối chiếu hàng cuối với cùng hàng ở bản trước.

```bash
npm run ky
npm test
```

```text
N=1 xung đột=0/1 (0.0%) ghi=1 bỏ=1 hợp lệ=true
N=2 xung đột=0/2 (0.0%) ghi=2 bỏ=1,6 hợp lệ=true
N=3 xung đột=0/3 (0.0%) ghi=3 bỏ=1,3,6 hợp lệ=true
N=4 xung đột=0/4 (0.0%) ghi=4 bỏ=1,3,4,6 hợp lệ=true
Đã bỏ 3, xin bỏ 2 và 4 { conflicts: [], rows: 2, skipped: [ 2, 3, 4 ], valid: false }
```

Cả bốn test qua vì test cuối chủ ý đòi tái hiện sai phạm theo cả hai thứ tự ghi. Lab đọc trực tiếp các số kỳ đã bỏ từ SQLite trước, sau đó mới gọi `store.get` để dựng lại gói. Constructor ném `TooManySkips` thì lab ghi nhận `valid: false`. Nếu chỉ đọc qua đối tượng, bạn sẽ thấy ngoại lệ mà không thấy được ba dòng đã lưu.

**Cố ý làm hỏng bộ yêu cầu độc lập.** Sao chép lab và thư mục nguồn vào chỗ tạm rồi kiểm tra đường dẫn.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy"
cp -R ../s3-domain "$WORK"
cd "$WORK/copy"
pwd
```

Ở bản `/copy`, mở `schedule.ts`, đổi phần tử cuối của `targets` từ 4 sang 2. Giữ nguyên cả hai cách lưu. Dự đoán dòng đầu tiên đổi kết quả rồi chạy.

```bash
npm run ky
npm test
```

Ba dòng đầu vẫn như cũ. Dòng thứ tư đổi thành

```text
N=4 xung đột=0/4 (0.0%) ghi=4 bỏ=1,2,3,6 hợp lệ=false
```

**Tự tìm.** Test thứ hai báo lỗi dù cả bốn lần ghi đều thành công. Lúc tính `skip(2)`, kỳ 1 và 3 ở trạng thái nào? Nếu chuyển riêng lần đọc cho lệnh này xuống sau ba lần ghi đầu, chương trình sẽ dừng ở hàm nào?

<details>
<summary>Đối chiếu thứ tự đọc và ghi</summary>

Khi tạo hàm lưu cuối cùng, cả kỳ 1 và 3 vẫn đang chờ trong database. Ba hàm lưu trước mới được tạo, chưa chạy. Nếu đọc sau ba lần ghi, lịch đã bỏ 1, 3 và 6 vẫn hợp lệ nên `get` dựng được gói. Chính `skip(2)` sẽ ném `TooManySkips` trước khi có câu cập nhật kỳ 2. Đó là từ chối vì luật, không tính vào số xung đột phiên bản.

</details>

Khôi phục bản sao. Kiểm tra dòng N bằng 4 trở về lịch 1, 3, 4, 6 hợp lệ, ca cuối vẫn phát hiện chuỗi ba và cả bốn test qua.

```bash
cp "$LAB/schedule.ts" .
npm run ky
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

**Đừng tách chỉ vì thấy nhiều câu ghi.** Nếu số liệu cho thấy hầu hết thời gian nằm ở vòng cập nhật các kỳ giữ nguyên, còn xung đột hiếm, thử ghi đúng các kỳ đã đổi cùng lần tăng phiên bản gói. Kiểm thêm lệnh huỷ vì một lệnh ấy có thể đổi nhiều kỳ. Cách này nhắm vào lượng ghi và giữ được phép kiểm chung của lịch.

**Đừng gộp chỉ để mở một màn hình.** Nếu quan hệ duy nhất giữa lịch và dữ liệu kho trong code là một truy vấn danh sách, dùng truy vấn ghép theo mã hoặc một bản đọc riêng như Bài 17. Nhu cầu nhìn hai cột cạnh nhau chưa tạo ra lý do để lần dời thùng hàng buộc khách tải lại lịch.

**Đừng dựng cơ chế đồng bộ sau cho một phép tính có thể đọc trực tiếp.** Nếu nhân viên chỉ thỉnh thoảng mở một gói để xem số kỳ đã bỏ, đếm trên sáu kỳ khi đọc. Lưu thêm một bộ đếm ở nơi khác sẽ phát sinh khoảng trễ và một việc đối chiếu mà truy vấn trực tiếp không cần.

Ngay cả khi giữ lịch chung là đúng, vẫn phải trả chi phí đọc lại khi hai lệnh độc lập gặp nhau. Chỉ thử lại khi có thể xét lại ý định từ dữ liệu mới và biết bước nào đã gây tác động bên ngoài. Nếu thao tác đã thu tiền, chạy lại cả quy trình chỉ vì lưu xung đột có thể gửi thêm một yêu cầu thu.

Dữ liệu cũ cũng giới hạn đường chuyển đổi. Trước khi gom phiên bản, tìm các gói đã có ba kỳ bỏ liên tiếp và đối chiếu lời xác nhận đã gửi cho khách. Tự ý đổi kỳ giữa về chờ giao sẽ tạo một lần giao khách đã được hứa bỏ. Trong thời gian chuyển, nếu vẫn còn lệnh cũ sửa kỳ mà không tăng phiên bản chung, người đọc qua gói không phát hiện được lần sửa ấy. Cần kiểm kê cả tác vụ nền và công cụ sửa tay trước khi dựa vào con số mới.

## 6. Tự kiểm

**1. Vì sao 75% xung đột trong lab chưa dự báo được tỉ lệ xung đột lúc cao điểm?**

<details>
<summary>Đáp án</summary>

Bốn yêu cầu đều đọc cùng một phiên bản của cùng một gói trước lần ghi đầu. Ngoài thực tế chúng có thể rơi vào nhiều gói hoặc đọc sau khi lần ghi trước đã xong. Cần đo cả phân bố theo mã gói và thứ tự đọc, ghi.

</details>

**2. Vì sao chia sáu kỳ thành hai nhóm ba vẫn có thể bỏ lọt chuỗi ba?**

<details>
<summary>Đáp án</summary>

Chuỗi 2–3–4 và 3–4–5 nằm vắt qua đường chia. Khi hai nhóm tự xác nhận phiên bản riêng, mỗi nhóm có thể dựa vào dữ liệu của nửa kia vừa bị thay đổi.

</details>

**3. Vì sao đơn giao giữ mã gói vẫn cần cách tìm đơn bị thiếu?**

<details>
<summary>Đáp án</summary>

Mã trên đơn giúp tra ngược về gói sau khi đã tạo được đơn. Nếu tiến trình dừng ngay sau khi lưu tiền, chưa có dòng đơn nào để tra. Phải đi từ các kỳ đã thu sang danh sách đơn để tìm phần thiếu.

</details>

**Ôn lại — Bài 24. Nếu bên ngoài sửa được trực tiếp trạng thái một kỳ qua snapshot, luật ở root còn bảo vệ được gì?**

<details>
<summary>Đáp án</summary>

Nếu snapshot dùng chung đối tượng kỳ với root, người gọi có thể đổi lịch mà không qua phép kiểm của `skip`. Cần tách cả các phần tử bên trong khi trả bản sao, rồi thử sửa bản sao và đọc lại root.

</details>

## 7. Đi sâu

- [[ds-06-isolation-vs-consistency]] — Đọc khi cần kiểm tra mức cô lập nào cho phép hai lệnh đọc chung dữ liệu rồi ghi hai dòng khác nhau.
- [[sd-27-hotel-reservation]] — Đọc khi muốn thử cách tìm biên trên các đêm đặt phòng chồng lấn.
- [[msg-16-cqrs]] — Đọc khi muốn ghép dữ liệu từ nhiều nơi cho một màn hình mà vẫn giữ các đường ghi riêng.

→ **Bài 26 — Domain event và hai loại service** — Sau khi gói ghi nhận đã thu tiền, ai sẽ báo cho phía giao hàng và ai chịu trách nhiệm gọi các bước theo đúng thứ tự?
