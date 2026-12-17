# Bài 38 — Đánh giá kiến trúc

## 1. Tình huống

Hội đồng hỏi việc tách Delivery ở s5 có đáng không. Người phụ trách kho thấy yên tâm hơn vì có thể khởi động lại phần giao hàng riêng. Người trực thấy bất an vì bây giờ phải trông hai tiến trình. Lập trình viên vừa mở danh sách gói vài lần, cảm giác hai bản nhanh như nhau. Nếu chỉ còn một buổi để đưa ra nhận xét có thể kiểm chứng, bạn sẽ dành buổi đó cho phép thử nào?

## ⏸ Dừng lại — đoán trước

Cửa hàng vẫn ưu tiên nhân viên hẹn đúng ngày với khách như ở Bài 2. Bằng chứng nào liên quan trực tiếp nhất tới ưu tiên ấy?

- A. Số lần mở danh sách thành công trong một phút.
- B. Số lần danh sách trả đúng từng mã và ngày giao khi có một gói vừa huỷ giữa 999 gói mới.
- C. Số tiến trình còn sống sau khi tắt Delivery.
- D. Số dòng code thay đổi khi tách Delivery.

## 2. Cơ chế

### 2.1 Từ điều cần bảo vệ tới đoạn code có thể làm hỏng nó

Chọn B. Một danh sách có đủ nghìn dòng vẫn có thể hẹn nhầm người vừa huỷ. Câu trả lời của người phụ trách kho cũng đáng kiểm tra, nhưng để kiểm nó bạn cần một tình huống khác, có lần khởi động lại và cách xác định đơn nào đã được tiếp nhận.

**Đánh giá kiến trúc là lần theo từng kịch bản chất lượng được ưu tiên tới quyết định thiết kế chi phối kết quả, rồi dùng bằng chứng để chỉ ra rủi ro còn lại.**

Kịch bản chất lượng (quality scenario) ở Bài 2 cho biết ai gây ra việc gì, phần nào chịu tác động, trong hoàn cảnh nào, phải đáp lại ra sao và đo bằng gì. Viết đủ một câu giúp phát hiện ngay hai người đang nói về hai hệ quả khác nhau. “Kho vẫn làm việc được” có thể là xem được đơn cũ, cũng có thể là nhận đủ đơn mới trong lúc một tiến trình đang khởi động lại.

Nếu kho cần mọi đơn đã thu trước giờ xe chạy, hãy ghi mốc xe chạy, khoảng được phép thiếu đơn và cách phát hiện đơn trùng. Mốc 5 ms của màn admin không trả lời được câu hỏi ấy.

Với ba ưu tiên đã biết, hãy vẽ đường đi trước khi bấm giờ. Ở cả hai bản, `listSubscriptions` lấy dữ liệu từ `store.list()`. Phần tính ngày tới nằm ở câu SQL đọc lịch. Còn `chargeDueCycles` phải lưu kết quả rồi mới yêu cầu giao. Chuyển qua lại giữa hai hình và tìm cạnh đi qua biên tiến trình.

<ab-toggle data-labels="s4|s5">
<svg viewBox="0 0 476 212" role="img" aria-labelledby="arch38-s4-t arch38-s4-d" style="width:100%;max-width:476px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch38-s4-t">Đường đọc và đường thu ở s4</title>
<desc id="arch38-s4-d">Danh sách dừng ở SQLite của gói. Sau khi thu, lệnh giao ở cùng tiến trình.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<defs><marker id="arch38-tip4" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="8" y="9" width="460" height="190" rx="14" fill="#3b82f6" fill-opacity="0.13" stroke="currentColor"/>

<text x="132" y="33">Tiến trình ứng dụng</text>

<rect x="23" y="52" width="106" height="39" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="76">Danh sách</text>
<rect x="23" y="127" width="106" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="152">Thu kỳ</text>
<path d="M129 71H177" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip4)"/>
<path d="M129 139L183 94" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip4)"/>
<path d="M129 152H347" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip4)"/>
<ellipse cx="214" cy="72" rx="36" ry="27" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="214" y="77">Lịch</text>
<text x="261" y="142">Gọi hàm</text>
<rect x="348" y="132" width="102" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="399" y="157">Delivery</text>
</g>
</svg>
<svg viewBox="0 0 476 212" role="img" aria-labelledby="arch38-s5-t arch38-s5-d" style="width:100%;max-width:476px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch38-s5-t">Đường đọc và đường thu ở s5</title>
<desc id="arch38-s5-d">Danh sách dừng ở SQLite của gói. Sau khi thu, lệnh giao qua HTTP sang tiến trình khác.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<defs><marker id="arch38-tip5" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="8" y="9" width="261" height="190" rx="14" fill="#3b82f6" fill-opacity="0.13" stroke="currentColor"/>
<rect x="331" y="9" width="137" height="190" rx="14" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="132" y="33">Tiến trình ứng dụng</text>
<text x="398" y="33">Tiến trình 2</text>
<rect x="23" y="52" width="106" height="39" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="76">Danh sách</text>
<rect x="23" y="127" width="106" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="76" y="152">Thu kỳ</text>
<path d="M129 71H177" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip5)"/>
<path d="M129 139L183 94" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip5)"/>
<path d="M129 152H347" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch38-tip5)"/>
<ellipse cx="214" cy="72" rx="36" ry="27" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="214" y="77">Lịch</text>
<text x="300" y="142">HTTP</text>
<rect x="348" y="132" width="102" height="40" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="399" y="157">Delivery</text>
</g>
</svg>
<ab-note>Lỗi khi thêm đơn vẫn có thể xảy ra sau khi lưu lịch, dù cả hai cùng ở một tiến trình.</ab-note>
<ab-note>Dừng Delivery làm đứt đường dưới. Đường đọc phía trên không có lời gọi sang tiến trình thứ hai.</ab-note>
</ab-toggle>

Không có HTTP trên đường đọc nên chưa thể quy chênh lệch thời gian danh sách cho mạng. Hai tiến trình vẫn có thể tranh CPU và đĩa. Muốn kiểm điều đó, cần đo thêm khi có lượt thu đồng thời.

### 2.2 Thu nhỏ một cuộc đánh giá ATAM

ATAM (Architecture Tradeoff Analysis Method) là phương pháp đánh giá kiến trúc theo mục tiêu chất lượng, đặc biệt chú ý khi một quyết định ảnh hưởng tới nhiều mục tiêu. Điểm bắt đầu của buổi làm việc là lý do kinh doanh. Cửa hàng cần nhân viên giữ lời hẹn giao và cần sửa kịp luật huỷ sắp áp dụng. “Có hai service” mô tả một phương án, chưa cho biết vì sao cửa hàng cần nó.

> **Nguồn.** [Software Engineering Institute, Architecture Tradeoff Analysis Method Collection](https://www.sei.cmu.edu/library/architecture-tradeoff-analysis-method-collection/) mô tả chín bước, có nhóm đánh giá, người ra quyết định và những bên chịu ảnh hưởng cùng xếp ưu tiên kịch bản. Bài này rút gọn để một nhóm tự rà hai bản code trong một buổi.

Cây tiện ích (utility tree) nối mục tiêu chung với thuộc tính chất lượng rồi tới kịch bản có thể kiểm. Dưới mục tiêu giữ lời hẹn, ghi độ tin cậy rồi gắn ca 999 + 1. Dưới mục tiêu kịp đợt đổi chính sách, ghi khả năng sửa đổi rồi gắn ca đóng kỳ thu lỗi.

Mời nhân viên hỗ trợ và người trực thêm tình huống có thể đảo kết luận. Chẳng hạn, nếu Delivery nhận đơn nhưng bên thu không nghe câu trả lời thì sao? Ưu tiên ca hậu quả lớn mà chưa ai có bằng chứng.

Khi đọc từng đường đi, tìm một quyết định có thể thay đổi được và thử đổi nó trong đầu. Điểm nhạy (sensitivity point) là chỗ mà thay đổi một đặc tính của thiết kế có thể làm một kết quả chất lượng thay đổi đáng kể. Ở đây, điều kiện lọc trạng thái khi tìm ngày tới quyết định có đưa ngày của kỳ đã huỷ lên màn hình hay không. Ta sẽ bỏ nó trên bản sao để xem phép thử có phát hiện được.

Điểm đánh đổi (tradeoff point) là chỗ nhiều thuộc tính chất lượng cùng nhạy với một quyết định. Ví dụ, tăng thời gian chờ Delivery có thể cho yêu cầu chậm kịp xác nhận, giảm số lượt cần xử lý thủ công. Nhưng vòng lặp thu chạy tuần tự: dịch vụ chậm mà vẫn trả lời thì mỗi lần chờ cộng vào cả lượt; dịch vụ im hẳn thì job vẫn dừng ở gói đầu, chỉ muộn hơn. Hai bên cùng xem phân bố thời gian trả lời và hạn cả lượt rồi mới chọn số.

#### ⏸ Dừng lại — đoán trước

Nhóm thử mất phản hồi sau khi ghi. Hai lần gửi tới Delivery để lại một dòng. Bạn sẽ ghi gì vào biên bản?

- A. Mọi lỗi mạng đã được xử lý.
- B. Có hai lần gọi nên chắc chắn khách nhận hai túi.
- C. Trong ca mất phản hồi sau khi ghi, cùng khoá gói và kỳ không tạo thêm dòng. Vẫn phải thử mất kết nối trước khi ghi.

Chọn C. Một rủi ro (risk) là quyết định hoặc phần còn bỏ ngỏ có thể khiến một mục tiêu cụ thể trượt. Chẳng hạn, gửi đơn sau khi lưu kỳ và chỉ thử thêm một lần có thể khiến kho thiếu đơn tới khi có người chạy đối soát. Viết “rủi ro mạng” không chỉ cho người trực nên kiểm kỳ nào.

Một non-risk là quyết định đã có cơ sở để yên tâm trong điều kiện vừa xét. Ở đây, ràng buộc duy nhất theo gói và kỳ cùng phép thử cắt kết nối sau khi ghi cho phép gác lại lo ngại thêm hai dòng cho cùng khoá. Nếu cho phép chia một kỳ thành hai kiện hoặc cần chứng minh máy in không in trùng, phải mở lại kết luận. Một điểm nhạy có thể đã được kiểm soát tốt và được ghi nhận là non-risk trong phạm vi ấy.

### 2.3 Viết kết quả để người khác có thể bác lại

Thay câu “hệ thống có thể gặp sự cố” bằng một nhận xét có thể kiểm tra. Khi Delivery ngừng suốt cả hai lần gửi, kỳ đã thu không còn nằm trong tập job quét lại. Kho thiếu đơn tới khi có người đối soát và bù.

Giao người trực thử dừng Delivery, mở lại, đo từ lúc lưu kỳ tới lúc đơn xuất hiện rồi so với hạn của kho. Nếu chưa ai chốt hạn, ghi rõ ai cần trả lời.

Khi áp dụng cho hệ khác, xét ba câu sau theo thứ tự, ưu tiên mục tiêu bắt buộc.

| Câu hỏi | Có cơ sở giữ cách hiện tại | Có cơ sở thử thay đổi |
|---|---|---|
| Kịch bản quan trọng nào trượt? | Cả hai đạt cùng ngưỡng, chưa thấy khác biệt có ích | Bản cũ trượt lặp lại, lần được tới quyết định gây trượt |
| Bản mới thay đổi đúng đường đi đó không? | Phần bị thay nằm ngoài đường vừa đo | Đã đổi đúng điểm nhạy và kiểm lại cùng điều kiện |
| Khi phần mới hỏng, ai khôi phục được trước hạn? | Chưa có người nhận hoặc chưa thử bù | Đã thử lỗi, đo được thời gian hồi phục và kiểm được dữ liệu sau bù |

Nhóm các rủi ro theo hậu quả. Chết sau khi lưu kỳ và hết cả hai lần chờ cùng đe doạ việc giao đủ hàng đã thu. Hãy giao một người theo dõi tuổi đơn thiếu xuyên suốt cả hai hệ.

## 3. Con số và một phép tính thử

Ở s5, đọc `src/delivery/api.ts`. Mỗi lần gửi có hẹn giờ 200 ms, nghỉ 20 ms nếu cần thử lại và tối đa hai lần gửi. Trục dưới giả sử cả hai lần đều chờ đến hết hạn. Chiều rộng hai đoạn bằng nhau vì lần thử lại không được cấp thêm thời gian.

<svg viewBox="0 0 464 171" role="img" aria-labelledby="arch38-wait-t arch38-wait-d" style="width:100%;max-width:464px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch38-wait-t">Hai lần chờ khi không bên nào trả lời</title>
<desc id="arch38-wait-d">Trục thời gian tính bằng mili giây. Hai đoạn 200 ms cách nhau 20 ms.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="232" y="24">Nếu cả hai lần đều hết hạn</text>
<rect x="22" y="44" width="200" height="42" rx="5" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<rect x="242" y="44" width="200" height="42" rx="5" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="122" y="70">Lần đầu · 200 ms</text><text x="342" y="70">Thử lại · 200 ms</text>
<path d="M22 96H442 M22 90V102 M222 90V102 M242 90V102 M442 90V102 M232 52V132" stroke="currentColor" fill="none"/>
<text x="22" y="120">0</text><text x="205" y="120">200</text><text x="259" y="120">220</text><text x="432" y="120">420</text>
<text x="232" y="151">Nghỉ 20 ms</text>
</g>
</svg>

Tổng các khoảng đã đặt là 200 + 20 + 200 = 420 ms. Nếu tăng hạn mỗi lần lên 350 ms thì tổng thành 720 ms, thêm 300 ms trước khi bỏ cuộc. Lỗi từ chối kết nối có thể đến gần như ngay lập tức. Ngược lại, tiến trình bận có thể chạy hàm hẹn giờ trễ. Đừng ghi 420 ms là thời gian tối đa của job.

Cũng đừng nhân 420 với 1.000 gói. Trong `src/subscriptions/app/charge.ts`, khối bắt lỗi chỉ bao quanh lần gọi cổng thanh toán. Lỗi từ `saveAndPublish` có thể dừng job ở gói đầu. Job kết thúc sớm trong khi các gói sau còn chưa được thử.

Để có mốc cho đường thực sự thay đổi, chạy `node measure.ts` trong `labs/architecture/s5-extracted/`. Mỗi lượt thêm một gói ngoài đoạn bấm giờ, chỉ có một kỳ mới đến hạn. Bỏ 10 lượt làm nóng rồi xếp 100 thời gian gọi hàm thu, lấy hạng 50 và 95 từ nhỏ lên như Bài 2.

```text
v22.23.4 darwin arm64 Apple M4
version p50_ms p95_ms orders
s4 0.090 0.103 110
s5 0.745 1.432 110
```

Chênh hai p95 là 1,432 − 0,103 = 1,329 ms. Con số 110 gồm cả đơn lúc làm nóng. Cả hai bản dùng SQLite trong bộ nhớ cho lịch, riêng s5 ghi đơn vào file qua HTTP trên cùng máy. Phép trừ bao gồm cả khác biệt lưu trữ. Nó cũng không cho biết p95 của phần thời gian tăng trên từng cặp yêu cầu vì hai mẫu ở hạng 95 có thể thuộc hai lượt khác nhau.

> **Chưa đo.** Chưa có thời gian người trực phát hiện và bù đơn, thời gian lập trình viên đổi luật hay số phút tiết kiệm được khi phát hành Delivery riêng. Muốn dùng một trong ba lợi ích ấy để duyệt tách, cần bổ sung phép thử tương ứng.

## 4. Thực hành

Từ gốc repo với Node từ 22.18, lập bảng gồm kịch bản, quyết định ảnh hưởng, kết quả từng bản, điều chưa biết và người cần kiểm tiếp. Mỗi phép thử tạo database mới.

```bash
work=$(mktemp -d)
cp -R labs/architecture/{s4-modular,s5-extracted,arch-38-review} "$work/"
cd "$work/arch-38-review"
export NODE_NO_WARNINGS=1
nice -n 15 node review.ts
```

```text
v22.23.4 darwin arm64 Apple M4
s4
full=100 within5=100 p50_ms=1.209 p95_ms=1.371
correct=100 badDates=0
customer paid,skipped,failed,cancelled,cancelled,cancelled mail=5 rule=FAIL
automatic paid,skipped,failed,cancelled,cancelled,cancelled mail=6 rule=FAIL
s5
full=100 within5=100 p50_ms=1.225 p95_ms=1.531
correct=100 badDates=0
customer paid,skipped,failed,cancelled,cancelled,cancelled mail=5 rule=FAIL
automatic paid,skipped,failed,cancelled,cancelled,cancelled mail=6 rule=FAIL
```

Đọc `lists` trong `review.ts`. Phần đầu đo hàm lấy danh sách với 1.000 gói mới trong bộ nhớ, gọi tuần tự sau 10 lần làm nóng. Cần trả đủ cả 100 lần và ít nhất 95 lần trong 5 ms. Phần sau huỷ gói thứ 500 đã tạo, kiểm 100 lần không có người ghi. So tập mã, số dòng, ngày của 999 gói còn lại và ngày rỗng của gói đã huỷ. Không dựa vào thứ tự SQL trả về.

Đọc tiếp `cancellation`. Một kỳ đã trả, một kỳ đã bỏ, kỳ thứ ba thu lỗi. Một nhánh khách tự huỷ sau lần lỗi đầu, nhánh kia để thu lỗi đủ ba lần. Yêu cầu mới phải đóng cả kỳ lỗi lẫn kỳ chờ, giữ kỳ đã trả và đã bỏ, giữ nguyên người nhận, nội dung và thứ tự thư. `rule=FAIL` cho biết lịch hiện tại khác yêu cầu mới. Việc lập trình viên có sửa được trong 30 phút hay không vẫn để trống.

Thử phá riêng s5. Trong câu SQL lấy ngày kế tiếp, bỏ điều kiện chỉ chọn kỳ đang chờ. Dự đoán xem số nào trong hai dòng đầu tiên của s5 sẽ buộc người review phải đổi kết luận.

```bash
f=../s5-extracted/src/subscriptions/adapters/sqlite.ts
cp "$f" "$work/original.ts"
sed "s/ AND status = 'scheduled'//" "$work/original.ts" > "$f"
nice -n 15 node review.ts --lists
```

```text
v22.23.4 darwin arm64 Apple M4
s4
full=100 within5=100 p50_ms=1.219 p95_ms=1.385
correct=100 badDates=0
s5
full=100 within5=100 p50_ms=1.195 p95_ms=1.399
correct=0 badDates=100
```

Tự tìm xem một trăm ngày sai thuộc về bao nhiêu gói khác nhau. Theo `ORDER BY number LIMIT 1`, kiểm tra kỳ đầu của gói đã huỷ còn giữ ngày nào. Khôi phục trước khi làm phép thử tiếp theo.

```bash
cp "$work/original.ts" "$f"
nice -n 15 node review.ts --lists
```

```text
v22.23.4 darwin arm64 Apple M4
s4
full=100 within5=100 p50_ms=1.199 p95_ms=1.340
correct=100 badDates=0
s5
full=100 within5=100 p50_ms=1.216 p95_ms=1.428
correct=100 badDates=0
```

Muốn đo công sửa, dừng đọc và giao yêu cầu cho người chưa xem đáp án. Tính từ lúc bắt đầu sửa tới khi kiểm cả hai đường huỷ và thư, kể cả thời gian xem xét test cũ.

<details>
<summary>Mở cách sửa thử và kiểm tra chi phí phát sinh</summary>

Tìm `#move` trong `src/subscriptions/domain/subscription.ts`. Cả hai đường đi qua cùng điều kiện khi gói chuyển sang `cancelled`. Thay đúng một điều kiện trong mỗi bản sao rồi chạy lại.

```bash
for dir in ../s4-modular ../s5-extracted; do
  file="$dir/src/subscriptions/domain/subscription.ts"
  sed 's/if (c.status === "scheduled") c.status/if (c.status === "scheduled" || c.status === "failed") c.status/' "$file" > "$work/change.ts"
  cp "$work/change.ts" "$file"
done
nice -n 15 node review.ts --rule
(cd ../s5-extracted && nice -n 15 npm test |tail -9)
```

```text
v22.23.4 darwin arm64 Apple M4
s4
customer paid,skipped,cancelled,cancelled,cancelled,cancelled mail=5 rule=PASS
automatic paid,skipped,cancelled,cancelled,cancelled,cancelled mail=6 rule=PASS
s5
customer paid,skipped,cancelled,cancelled,cancelled,cancelled mail=5 rule=PASS
automatic paid,skipped,cancelled,cancelled,cancelled,cancelled mail=6 rule=PASS
```

Nhưng bộ test s5 vừa báo 32/33. Chạy lại không lọc output, tìm dòng sau.

```text
not ok 16 - huỷ lần từ chối thứ ba, không gọi cổng kỳ bốn, chỉ một thư huỷ
```

Đọc `test/use-cases.test.ts`. Ca này có bốn kỳ quá hạn, ba kỳ khác nhau bị từ chối. Kỳ vọng cũ giữ ba kỳ lỗi. Xác nhận yêu cầu đóng mọi kỳ lỗi rồi mới sửa kỳ vọng đó, giữ nguyên kiểm tra chỉ gọi cổng ba lần và gửi một thư huỷ. Thử trên hai bản sao để hai bên tiếp tục diễn đạt cùng luật.

```bash
for dir in ../s4-modular ../s5-extracted; do
  testfile="$dir/test/use-cases.test.ts"
  sed 's/"failed", "failed", "failed"/"cancelled", "cancelled", "cancelled"/' "$testfile" > "$work/test.ts"
  cp "$work/test.ts" "$testfile"
done
(cd ../s5-extracted && nice -n 15 npm test | tail -9)
```

```text
1..16
# tests 33
# suites 0
# pass 33
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2704.22775
```

Đây là bộ test s5 so với s4 đã sửa cùng luật. Bản sao s4 thì còn `# fail 3`: test đối chiếu s3 với s4 đỏ vì s3 chưa đổi luật. s5 xanh chỉ vì bản s4 nó đối chiếu đã đổi trước. So hai bản cùng đổi có thể bỏ lọt lỗi chung, nên giữ phép kiểm lịch độc lập của `review.ts`.

</details>

Ghi một lý do giữ s4, điều kiện để xem lại và một việc phải làm dù quyết định giữ.

<details>
<summary>Biên bản mẫu gửi hội đồng</summary>

Với ưu tiên hẹn đúng ngày và đổi luật huỷ, giữ s4 trong đợt này. Cả hai cùng qua ca danh sách. Mỗi bản sửa một điều kiện, một kỳ vọng test và một test đối chiếu với bản trước. Công sửa tương đương, chưa có bằng chứng tách Delivery rút ngắn thời gian sửa. Giao người phụ trách thu thử phục hồi đơn thiếu ở s4 trước đợt bán tiếp theo.

| Kịch bản | s4 | s5 | Nhận định và việc tiếp theo |
|---|---|---|---|
| 999 + 1, không được sai | 100/100 đúng | 100/100 đúng | Non-risk trong bộ dữ liệu này. Giữ ca hồi quy vì bỏ điều kiện lọc làm sai cùng một gói 100 lần |
| 1.000 gói mới, 95 lượt trong 5 ms | 100 lượt đạt | 100 lượt đạt | Chưa có lý do chọn theo tốc độ. Nếu cần đo khi thu đồng thời, giao người phụ trách admin chạy lại có tải |
| Đóng cả kỳ lỗi trong 30 phút | Hai đường qua sau sửa | Hai đường qua sau sửa | Chưa kết luận về công sửa. Nhờ hai người chưa xem đáp án làm độc lập |
| Lỗi tạo đơn sau khi lưu kỳ | H17 (kịch bản lỗi tạo đơn sau commit, Bài 26) thiếu đơn, chạy lại job không bù | Cũng thiếu, có lệnh bù theo kỳ đã thu | Rủi ro chung. Người trực cần đo tuổi đơn thiếu và thời gian bù so với giờ xe chạy |
| Mất phản hồi giao sau khi ghi | Không có chặng HTTP này | Hai POST, một đơn | Non-risk cho việc thêm trùng cùng khoá trong ca đã thử. Chưa kiểm máy in |

Đề nghị xem lại khi kho nêu được thời hạn cần phục hồi độc lập. Diễn tập cùng sự cố trên s4 có bổ sung đối soát và s5, đo xem bên nào giao đủ trước hạn. So như vậy để tách lợi ích của lệnh bù khỏi lợi ích của việc chạy riêng tiến trình.

</details>

## 5. Khi nào không dùng

Nếu thay đổi chỉ sửa câu chữ trong thư, đường phát sự kiện và người nhận giữ nguyên, một test so nội dung cùng người phụ trách duyệt mẫu thường đủ. Không cần mời cả kho xếp lại ưu tiên cho một quyết định có thể hoàn tác ngay.

Nếu hiện tại đã có ca tái hiện danh sách trả sai ngày trên bản đang chạy, sửa điều kiện lọc và thêm test trước. Một cuộc đánh giá nhiều phương án không giúp phân xử một lỗi đã có đầu vào, đầu ra và luật đúng rõ ràng.

Nếu hai sơ đồ chỉ khác tên module, chưa ai mô tả ai gọi ai hoặc ai ghi bảng nào, hãy vẽ một lượt thành công và một lượt lỗi trước. Khi chưa chỉ được quyết định nào khác nhau, bảng điểm sẽ phản ánh sở thích của người chấm.

Ngay cả khi đáng tổ chức review, nhóm vẫn tốn công dựng dữ liệu, mời đúng người, bảo trì phép thử và xem lại kết luận khi tải hay luật đổi. Ca huỷ ở đây chỉ áp dụng cho lần huỷ mới. Lịch sử có kỳ lỗi còn tồn tại có thể cần quyết định riêng trước khi đội báo cáo đổi cách đếm. Ghi rõ giới hạn ấy để lần sau không dùng kết quả của một bản sao sạch để duyệt chuyển dữ liệu cũ.

## 6. Tự kiểm

**1. Vì sao p95 danh sách ngang nhau chưa chứng minh tách Delivery có ích?**

<details>
<summary>Đáp án</summary>

Đường đọc không gọi Delivery. Cả hai đã qua ngưỡng trong điều kiện không có người ghi. Cần đo đúng việc được hứa cải thiện, chẳng hạn thời gian phục hồi sau sự cố ở kho.

</details>

**2. Vì sao thời gian chờ là điểm đánh đổi?**

<details>
<summary>Đáp án</summary>

Chờ lâu hơn nhận được xác nhận đến muộn, nhưng mỗi lần chờ cộng vào cả lượt thu tuần tự; dịch vụ im hẳn thì job vẫn dừng ở gói đầu. Cần đo cả tỉ lệ xác nhận lẫn thời gian của cả lượt.

</details>

**3. Vì sao một test cũ trượt dù cả hai đường huỷ đã đúng yêu cầu mới?**

<details>
<summary>Đáp án</summary>

Test ấy giữ trạng thái cũ của ba kỳ bị từ chối. Phải đối chiếu với chính sách mới, sửa đúng kỳ vọng bị thay thế và giữ các kiểm tra số lần gọi cổng cùng số thư huỷ.

</details>

**Ôn lại — Bài 2. Với 100 lượt đã xếp từ nhanh đến chậm, có sáu lượt vượt 5 ms thì p95 có đạt mốc 5 ms không?**

<details>
<summary>Đáp án</summary>

Không. Chỉ còn 94 lượt trong hạn nên hạng 95 đã vượt 5 ms. Cần kiểm thêm số dòng vì một lượt thiếu dữ liệu vẫn có thể trả rất nhanh.

</details>

## 7. Đi sâu

- [[sre-01-principles-slo]] — Đọc khi muốn chuyển hạn người dùng chấp nhận thành mục tiêu vận hành.
- [[sre-05-reliability-patterns]] — Đọc khi cần thiết kế thử nghiệm mất phản hồi và giới hạn thử lại.
- [[be-05-testing]] — Đọc khi cần chọn phép kiểm độc lập với bộ so hành vi cũ.
- [[sd-08-tradeoff-strategy]] — Đọc khi phải giải thích chi phí cơ hội của một phương án với người ra quyết định.

→ **Bài 39 — Chọn kiến trúc** — Nếu đổi đội ngũ, nghiệp vụ và tải, những bằng chứng nào còn đủ sức giữ nguyên lựa chọn vừa rồi?
