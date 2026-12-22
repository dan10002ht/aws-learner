# Bài 31 — Contract giữa các phần

## 1. Bắt đầu từ ví dụ

### 1.1 Màn chăm sóc khách hỏi kho

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Mỗi kỳ thu tiền thành công phải có đúng một đơn giao, nhưng từ lúc thu tiền tới lúc kho mở đơn có thể cách nhau vài phút.

Kho có một **hàm tra đơn**: nhận mã gói và số kỳ, trả về `{ "status": "preparing" }` nếu đơn đã có và kho đang chuẩn bị hàng, hoặc `null` nếu kỳ đó chưa có đơn. Hai màn hình dùng hàm này. **Màn chăm sóc khách** do nhóm quản lý gói làm, để nhân viên trả lời khách "đơn của chị đang được chuẩn bị" hay "chưa có đơn". **Màn kho** do chính nhóm kho làm, cho nhân viên đóng hàng.

### 1.2 Đổi tên một trường, màn cũ trắng trang

1. Chiều thứ Sáu, nhóm kho đổi tên trường `status` thành `state` trong câu trả lời của hàm tra đơn, cho khớp với màn kho mới. Họ sửa luôn test của mình; mọi test đều xanh.
2. Màn kho mới đọc `state` và chạy tốt.
3. Sáng thứ Hai, Lan gọi hỏi đơn kỳ 2. Màn chăm sóc khách vẫn đọc `status` ra `undefined`, code dùng tiếp giá trị đó nên ném lỗi và trang trắng.

Đơn của Lan vẫn nằm nguyên trong kho, không dữ liệu nào bị mất. Thứ duy nhất thay đổi là hình dạng câu trả lời, nhưng màn chăm sóc khách đã dựa vào hình dạng đó.

### 1.3 Contract là gì

**Contract là những điều bên trả lời hứa với bên hỏi: gửi gì, nhận lại gì, mỗi giá trị nghĩa là gì, lỗi được báo ra sao và trả lời trong bao lâu. Bên hỏi viết code dựa trên những lời hứa đó.**

Bên trả lời gọi là **provider** (bên cung cấp), ở đây là kho. Bên hỏi gọi là **consumer** (bên dùng), ở đây là hai màn hình.

Hình dung nhà cung cấp sữa hẹn với tiệm: mỗi sáng đặt thùng ở cửa sau, ngày hết hạn ghi trên nắp. Một hôm họ chuyển nhãn xuống thân thùng. Sữa vẫn tốt, nhưng nhân viên quen nhìn nắp sẽ tưởng thùng không có hạn và bỏ đi.

Với hàm tra đơn, contract gồm bốn phần:

| Phần của contract | Với hàm tra đơn |
|---|---|
| Hình dạng | Nhận mã gói và số kỳ; trả đối tượng có trường `status` kiểu chuỗi, hoặc `null` |
| Ý nghĩa | `preparing` là kho đã nhận đơn và đang chuẩn bị; `null` là chưa có đơn |
| Lỗi khác kết quả rỗng | Kho không đọc được dữ liệu thì báo lỗi, không trả `null` |
| Thời gian | Trả lời trong một hạn chờ hai bên đã thống nhất |

Nhóm kho ở mục 1.2 chỉ nhìn phần thứ nhất, và chỉ nhìn từ phía mình.

### 1.4 Thay đổi tương thích khác thay đổi phá vỡ thế nào

Một thay đổi là **tương thích** (backward compatible) nếu bên dùng cũ, không sửa dòng nào, vẫn chạy đúng. Thay đổi là **phá vỡ** (breaking) nếu bên dùng cũ phải sửa mới chạy đúng.

| Thường tương thích | Phá vỡ |
|---|---|
| Thêm trường mới `state` bên cạnh `status` | Đổi tên hoặc bỏ trường `status` |
| Nhận thêm một tham số không bắt buộc | Bắt buộc thêm một tham số mới |
| Trả lời nhanh hơn | Số kỳ đổi từ kiểu số sang kiểu chuỗi |
| | Giữ chữ `preparing` nhưng trả nó sớm hơn, trước khi kho nhận đơn |
| | Trả `{}` thay vì `null` cho "chưa có đơn" |

Cột trái ghi "thường" vì tương thích còn tuỳ cách bên dùng đọc. Một bên dùng từ chối mọi trường lạ sẽ vỡ ngay khi kho thêm `state`.

### 1.5 Câu hỏi của bài này

Kho muốn đổi `status` thành `state`, làm thế nào để màn chăm sóc khách không vỡ ngày nào? Và trước khi phát hành, kho làm sao biết thay đổi của mình phá vỡ ai?

## 2. Ý chính

**Contract là lời hứa với từng bên đang dùng, nên thay đổi phá vỡ phải đi từng bước: thêm cái mới, chờ mọi bên chuyển, rồi mới bỏ cái cũ; và phép kiểm chặn bản phát hành nên do chính bên dùng viết.**

### 2.1 Bên dùng nên đọc chặt tới đâu

**Schema** là bản mô tả hình dạng dữ liệu: trường nào bắt buộc, kiểu nào được phép. Bên dùng có thể đọc theo hai cực, và cả hai đều có hại.

- Đọc quá chặt: yêu cầu câu trả lời có đúng một trường `status`, từ chối mọi trường khác. Kho thêm `state`, màn vỡ dù `status` vẫn còn.
- Đọc quá lỏng: thiếu `status` thì coi như "chưa có đơn". Màn không vỡ, nhưng nhân viên báo sai cho Lan và có thể bấm tạo đơn bù, thành hai đơn.

Cách ở giữa gọi là **tolerant reader** (bên đọc dễ tính): kiểm đúng những trường mình cần, bỏ qua những trường khác. Màn chăm sóc khách chấp nhận `null`, với đối tượng có đơn thì đòi trường `status`, và không quan tâm kho thêm gì.

Mức "dễ tính" còn tuỳ hậu quả. Giả sử kho thêm trạng thái mới `held` khi cần kiểm lại địa chỉ. Màn chăm sóc khách chỉ in chữ, nên in nguyên `held` là đủ. Màn kho có nút "cho xuất kho" thì phải khoá nút khi gặp trạng thái nó chưa hiểu, vì đoán sai ở đây là gửi hàng đi.

> **Nguồn.** Trong [Tolerant Reader](https://martinfowler.com/bliki/TolerantReader.html), Martin Fowler dựa vào nguyên tắc Postel: cẩn trọng với thứ mình gửi, rộng rãi với thứ mình nhận. Ian Robinson, trong [Consumer-Driven Contracts](https://martinfowler.com/articles/consumerDrivenContracts.html), gọi việc chỉ kiểm phần dữ liệu mình thật sự dùng là kiểm tra vừa đủ.

### 2.2 Đổi phá vỡ theo ba bước

Cách đổi tên an toàn gọi là **expand/contract** (mở rộng rồi thu hẹp). Bấm tab để so với cách đổi thẳng.

<ab-toggle data-labels="Đổi thẳng|Giữ hai tên">
<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch31-a-t arch31-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch31-a-t">Kho đổi thẳng tên trường</title><desc id="arch31-a-d">Kho chỉ còn trả state. Màn kho đọc được, màn chăm sóc khách không còn trường status để đọc.</desc>
<defs><marker id="arch31-a-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<text x="95" y="24">Kho trả</text><text x="370" y="24">Bên dùng</text>
<rect x="20" y="40" width="150" height="44" rx="7" fill="none" stroke="currentColor" stroke-dasharray="5 4"/><text x="95" y="67" opacity="0.5">status (đã bỏ)</text>
<rect x="20" y="120" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="95" y="147">state</text>
<rect x="270" y="40" width="200" height="44" rx="7" fill="#ef4444" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="67">Màn chăm sóc khách ✗</text>
<rect x="270" y="120" width="200" height="44" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="147">Màn kho ✓</text>
<path d="M170 142H268" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-a-m)"/>
</g>
</svg>
<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch31-b-t arch31-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch31-b-t">Kho trả cả hai tên</title><desc id="arch31-b-d">Kho trả status và state cùng một giá trị. Màn chăm sóc khách đọc status, màn kho đọc state.</desc>
<defs><marker id="arch31-b-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<text x="95" y="24">Kho trả</text><text x="370" y="24">Bên dùng</text>
<rect x="20" y="40" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="95" y="67">status</text>
<rect x="20" y="120" width="150" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="95" y="147">state</text>
<rect x="270" y="40" width="200" height="44" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="67">Màn chăm sóc khách ✓</text>
<rect x="270" y="120" width="200" height="44" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="147">Màn kho ✓</text>
<path d="M170 62H268" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-b-m)"/>
<path d="M170 142H268" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-b-m)"/>
</g>
</svg>
<ab-note>Đơn vẫn còn, nhưng màn chăm sóc khách mất đúng trường nó đọc.</ab-note>
<ab-note>Hai tên lấy từ cùng một giá trị, nên mỗi màn chuyển sang tên mới vào lúc của mình.</ab-note>
</ab-toggle>

1. **Mở rộng.** Kho trả cả `status` lẫn `state`, cùng một giá trị. Màn chăm sóc khách vẫn đọc `status`, bỏ qua `state`, nên không vỡ.
2. **Chuyển.** Từng bên dùng phát hành bản đọc `state`, vào lúc của mình. Kho kiểm kê ai còn đọc `status`: bản màn nào đang chạy, việc nào chỉ chạy cuối tháng, bản cũ nào có thể được bật lại khi có sự cố.
3. **Thu hẹp.** Khi không còn bên nào đọc `status`, kho bỏ nó.

Thứ tự phát hành quan trọng. Màn kho đọc `state` chỉ được phát hành sau khi kho đã trả `state`. Trong bước 2, nếu bản phát hành mới của kho lỗi phải lùi lại, chỉ được lùi về bản trả cả hai tên; lùi xa hơn về bản chỉ có `status` sẽ làm vỡ màn kho đã đọc `state`.

Đừng tận dụng lần đổi tên để đổi luôn nghĩa. Nếu `preparing` cần tách thành "kho đã nhận yêu cầu" và "đang đóng hàng", hãy đặt hai giá trị riêng. Khi một nghĩa cũ không còn diễn đạt được nữa, ví dụ một kỳ giờ có thể tách thành nhiều kiện hàng nên không còn một trạng thái đại diện, thì cần một **phiên bản** contract mới: bên dùng chọn rõ đọc bản cũ hay bản mới, còn kho phục vụ cả hai trong thời gian đã hẹn.

### 2.3 Để bên dùng viết phép kiểm

Test của kho ở mục 1.2 xanh vì chính người đổi tên đã sửa nó. Muốn bắt lỗi, phép kiểm phải do bên còn đọc `status` giữ. Cách làm này gọi là **consumer-driven contract test** (kiểm contract do bên dùng dẫn dắt).

1. Nhóm chăm sóc khách viết **kỳ vọng**: với gói của Lan có đơn kỳ 2 đang chuẩn bị, kỳ 3 chưa có đơn, thì kỳ 2 phải có `status` bằng `preparing`, kỳ 3 phải là `null`. Họ chỉ ghi đúng hai điều mình dựa vào.
2. Nhóm kho viết kỳ vọng tương tự cho `state`.
3. Trước mỗi lần phát hành, bộ kiểm của kho dựng dữ liệu của Lan, gọi hàm tra đơn **thật** của bản sắp phát hành và chạy cả hai kỳ vọng.

<svg viewBox="0 0 480 236" role="img" aria-labelledby="arch31-c-t arch31-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch31-c-t">Ai kiểm tra ai</title><desc id="arch31-c-d">Hai bên dùng gửi kỳ vọng vào bộ kiểm của kho. Bộ kiểm gọi hàm tra đơn thật của bản sắp phát hành và đối chiếu câu trả lời.</desc>
<defs><marker id="arch31-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="10" y="14" width="200" height="52" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="110" y="36" font-size="14">Kỳ vọng của</text><text x="110" y="56" font-size="14">màn chăm sóc khách</text>
<rect x="270" y="14" width="200" height="52" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="370" y="36" font-size="14">Kỳ vọng của</text><text x="370" y="56" font-size="14">màn kho</text>
<rect x="140" y="100" width="200" height="44" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="127">Bộ kiểm của kho</text>
<rect x="110" y="176" width="260" height="52" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="198" font-size="14">Hàm tra đơn thật</text><text x="240" y="218" font-size="14">của bản sắp phát hành</text>
<path d="M110 66V122H138" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-c-m)"/>
<path d="M370 66V122H342" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-c-m)"/>
<path d="M210 144V174" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-c-m)"/>
<path d="M270 176V146" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch31-c-m)"/>
</g>
</svg>

Bản đổi thẳng ở mục 1.2 bị chặn ngay khi bộ kiểm chạy, vì kỳ vọng của màn chăm sóc khách không tìm thấy `status`. Nó chỉ qua khi chính nhóm chăm sóc khách gỡ kỳ vọng đó, tức là khi họ đã chuyển xong.

Hai lỗi hay gặp làm phép kiểm vô dụng. Nếu bộ kiểm dùng một câu trả lời viết sẵn thay cho hàm thật, xoá `status` trong code kho sẽ không làm phép kiểm đỏ. Nếu kỳ vọng so bằng toàn bộ đối tượng, chính màn chăm sóc khách lại cấm kho thêm trường. Ngoài ra, kỳ vọng phải lấy từ bản màn **đang chạy**, vì nhân viên đang dùng bản đó. Bản trên nhánh chưa phát hành có thể đã bỏ `status`, nên kỳ vọng của nó không bắt được lỗi cho bản đang chạy.

## 3. Con số và một phép tính thử

**Hạn chờ.** Khi màn hình đợi câu trả lời mới làm tiếp, gọi là gọi **đồng bộ**, thì contract phải có hạn chờ. Giả sử màn chăm sóc khách có 800 ms cho cả lượt tra, trong đó 200 ms để dựng trang, và được gọi kho tối đa hai lần, nghỉ 100 ms giữa hai lần. Mỗi lần gọi được chờ tối đa:

(800 − 200 − 100) / 2 = 250 ms

Nếu đặt mỗi lần 400 ms, riêng phần gọi đã tới 400 + 100 + 400 = 900 ms, vượt cả 800. Hết hạn chờ không có nghĩa là chưa có đơn, vì kho có thể vẫn đang xử lý. Màn phải hiện "chưa xác minh được", không hiện "chưa có đơn", để nhân viên không bấm tạo đơn bù.

Khi gọi **bất đồng bộ**, tức gửi yêu cầu rồi nhận kết quả sau, contract còn phải nói tín hiệu nào nghĩa là "đã nhận", tín hiệu nào là "đã tạo", và quá hạn thì làm gì.

**Đếm tổ hợp.** Hai màn và ba dạng câu trả lời cho 2 × 3 = 6 cặp. Bảng ghi màn nào đọc được kỳ 2.

| Kho trả | Màn chăm sóc khách, đọc `status` | Màn kho, đọc `state` |
|---|---|---|
| Chỉ `status` | ✓ | ✗ |
| Cả hai tên | ✓ | ✓ |
| Chỉ `state` | ✗ | ✓ |

Bốn trong sáu cặp chạy được. Đừng đọc 4/6 thành xác suất một nhân viên gặp lỗi: nếu sáng thứ Hai mọi nhân viên còn dùng màn chăm sóc khách bản cũ mà kho đã chỉ trả `state`, thì 100% lượt tra của họ lỗi. Ba bước ở mục 2.2 là con đường chỉ đi qua các ô ✓.

> **Chưa đo.** Các mốc thời gian là giả định để tập chia hạn chờ. Chưa đo thời gian trả lời thật của kho.

## 4. Mô hình hoá từng bước

Đi qua ba bước, mỗi dòng là một lần phát hành; bước chuyển gồm hai lần phát hành (dòng 2, 3). Cả hai màn lúc đầu đọc `status`; bản mới của cả hai đọc `state`.

| Lần | Phát hành | Kho trả | Màn chăm sóc khách | Màn kho |
|---:|---|---|---|---|
| 1 | Kho bản mở rộng | `status`, `state` | Bản cũ ✓ | Bản cũ ✓ |
| 2 | Màn kho đọc `state` | `status`, `state` | Bản cũ ✓ | Bản mới ✓ |
| 3 | Màn chăm sóc khách đọc `state` | `status`, `state` | Bản mới ✓ | Bản mới ✓ |
| 4 | Kho bỏ `status` | `state` | Bản mới ✓ | Bản mới ✓ |

Ở mỗi dòng, mọi bên dùng đang chạy đều ở ô ✓.

**Đổi một chi tiết.** Đảo dòng 1 và 2: màn kho đọc `state` được phát hành trước. Trong khoảng giữa hai lần phát hành, kho vẫn chỉ trả `status`, nên màn kho gặp ô ✗. Một chi tiết khác: ở dòng 4, một máy ở quầy vẫn mở màn chăm sóc khách bản cũ từ thứ Sáu, chưa tải lại trang. Máy đó vỡ dù nhóm đã phát hành bản mới.

<details>
<summary>Trước dòng 4, kho làm sao biết không còn ai đọc `status`?</summary>

Log của kho chỉ cho biết kho đã gửi trường nào, không cho biết bên dùng đọc trường nào. Cần cho mỗi bên dùng gửi kèm phiên bản của mình trong từng lời gọi, rồi đối chiếu phiên bản đó với code đọc của nó. Phải tìm cả việc chạy theo tháng và bản cũ có thể bật lại khi sự cố. Với trang đang mở lâu như máy ở quầy, cần bắt trang tải lại khi phát hiện phiên bản quá cũ.

</details>

## 5. Khi nào không dùng

**Hai bên luôn được phát hành cùng nhau.** Nếu hàm tra đơn chỉ được gọi trong cùng một app, không có dữ liệu nào lưu lại theo hình dạng cũ (bộ nhớ đệm, tin trong hàng đợi, bản ghi đã lưu) và không lúc nào hai bản chạy lẫn, đổi tên bằng công cụ refactor rồi chạy test tích hợp là đủ.

**Dữ liệu chỉ để trang trí.** Giả sử kho trả thêm màu nhãn cho mỗi trạng thái. Nếu thiếu màu thì màn vẫn đúng, dùng màu mặc định và đừng ghi màu vào kỳ vọng. Ghi vào sẽ khiến đổi giao diện kho chặn phát hành cả việc tra đơn. Nhưng đừng dùng mặc định kiểu này để đoán trạng thái đơn.

**Không biết hết bên dùng.** Một tệp xuất công khai mà nhiều đối tác tự tải không có danh sách đầy đủ người đọc, nên không gom được kỳ vọng của mọi bên. Thay vào đó, công bố schema, tệp mẫu và thời hạn hỗ trợ phiên bản cũ.

## 6. Tự kiểm

**1. Vì sao thêm một trường mới vẫn có thể làm một màn cũ vỡ?**

<details>
<summary>Đáp án</summary>

Màn đó có thể đọc quá chặt, từ chối mọi trường không có trong danh sách của nó. Muốn biết, phải chạy chính bản màn đang dùng với câu trả lời đã thêm trường.

</details>

**2. Vì sao không được trả `preparing` sớm hơn dù cả hai màn vẫn in đúng chữ ấy?**

<details>
<summary>Đáp án</summary>

Nhân viên dùng chữ ấy để nói với khách rằng kho đã nhận đơn. Trả sớm hơn là đổi nghĩa, tức một thay đổi phá vỡ mà phép kiểm kiểu dữ liệu (schema) không bắt được.

</details>

**3. Kho chạy kỳ vọng của màn kho mới trên bản chỉ trả `state` và thấy qua. Vì sao chưa đủ để bỏ `status`?**

<details>
<summary>Đáp án</summary>

Phép kiểm đó chỉ đại diện cho màn kho. Màn chăm sóc khách bản cũ, trang đang mở lâu, hay bản cũ có thể bật lại khi sự cố vẫn cần `status`. Phải kiểm kê mọi bên dùng còn được hỗ trợ trước khi gỡ kỳ vọng của họ.

</details>

**Ôn lại — Bài 30. Màn chăm sóc khách cần trạng thái đơn. Ai nên viết câu truy vấn đọc trạng thái đó?**

<details>
<summary>Đáp án</summary>

Kho, vì kho sở hữu dữ liệu đơn và cách hiểu trạng thái. Màn chăm sóc khách gọi API của kho, tức hàm kho mở cho bên khác gọi như hàm tra đơn, rồi ghép kết quả theo mã gói và số kỳ. Nếu cần nhiều gói một lúc, hỏi kho theo lô thay vì gọi một lần cho mỗi dòng.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đặt phép kiểm contract cạnh test tích hợp và test toàn luồng.
- [[msg-12-schema-registry]] — Kiểm phiên bản nào đọc được thông điệp đã lưu từ lâu.
- [[be-04-async-jobs]] — Khi bên gọi đi tiếp trước lúc kho làm xong việc.

→ **Bài 32 — Kiến trúc multi-tenant** — Nếu hai tiệm cùng có gói mang cùng mã, làm sao bảo đảm người tra chỉ thấy đơn của tiệm mình?
