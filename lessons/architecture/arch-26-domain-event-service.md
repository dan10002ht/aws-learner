# Bài 26 — Domain event và hai loại service

## 1. Bắt đầu từ ví dụ

### 1.1 Việc thu tiền mỗi sáng

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Mỗi kỳ ở một trong ba trạng thái: chờ thu, thu lỗi, đã thu.

Mỗi sáng **việc thu tiền** (một chương trình chạy theo lịch) tìm các kỳ đến hạn đang chờ thu hoặc thu lỗi, gọi cổng thanh toán, rồi ghi kết quả. Tiệm giữ hai luật:

> 1. Kỳ nào đã thu thì phải có đúng một **đơn giao** để kho đóng hàng, và một thư báo cho khách.
> 2. Mỗi lần thu lỗi, bộ đếm lỗi của gói tăng 1 và khách nhận thư báo thu lỗi. Lần thứ 3 thì huỷ gói và gửi thư huỷ thay cho thư thu lỗi.

Đơn giao do phần **Giao hàng** của app quản lý. Như Bài 24, gói cùng sáu kỳ là một **aggregate**: một nhóm dữ liệu mà app đọc, kiểm luật và lưu cùng nhau như một khối.

### 1.2 Kỳ đã thu mà kho không có đơn

Sáng nay, kỳ 1 của gói S7 đến hạn.

1. Việc thu tiền gọi cổng. Cổng trừ tiền thẻ thành công.
2. App lưu kỳ 1 là "đã thu".
3. App ghi đơn giao, nhưng câu ghi lỗi vì database vừa mất kết nối. Thư báo cũng không được gửi.
4. Nhân viên thấy báo lỗi nên chạy lại việc thu tiền. Nó chỉ tìm kỳ chờ thu hoặc thu lỗi, nên bỏ qua kỳ 1. Không gọi cổng (tốt, khách không bị trừ hai lần), nhưng cũng không ghi đơn. Màn hình báo thành công.

Xe sắp rời kho thì thiếu đúng túi của S7. Không chỗ nào trong app ghi lại "kỳ 1 của S7 vừa được thu, còn nợ một đơn giao".

### 1.3 Domain event là gì

**Domain event là bản ghi về một việc đã xảy ra trong nghiệp vụ, đặt tên ở thì quá khứ bằng ngôn ngữ người làm nghiệp vụ dùng.** Ví dụ `CyclePaid`: "kỳ 1 của gói S7 đã được thu".

Event khác **lệnh**. "Thu kỳ 1" là lệnh, có thể bị từ chối. "Kỳ 1 đã được thu" là event, chỉ có khi việc đã xảy ra. Hình dung thu ngân dán một tờ biên nhận lên bảng: kho đọc để đóng hàng, người gửi thư đọc để báo khách, thu ngân không cần biết ai đọc.

Trong code, chính gói tạo ra event khi ghi kết quả thu, trong hàm `record` của gói (`payment` là số tiền đã thu, `null` nếu thu lỗi):

```ts
record(number: number, today: string, payment: Money | null): DomainEvent {
// ... tìm kỳ `cycle` theo số kỳ, kiểm kỳ đến hạn
cycle.status = payment ? "paid" : "failed";
this.#applyResult(payment ? "pay" : "fail"); // đổi bộ đếm lỗi, có thể huỷ gói
if (payment) return { type: "CyclePaid", number };
if (this.status === "cancelled") return { type: "SubscriptionCancelled", reason: "failures" };
return { type: "PaymentDeclined" };
}
```

Vì sao gói chọn tên event, chứ không phải nơi gửi thư? Cùng câu "thẻ bị từ chối" từ ngân hàng, lần đầu khách nhận thư thu lỗi, lần thứ ba nhận thư huỷ. Chỉ gói biết bộ đếm lỗi. Nếu nơi gửi thư tự đếm lại, đổi ngưỡng huỷ phải sửa hai chỗ.

Event đi qua bốn bước:

1. Việc thu tiền gọi cổng rồi đưa kết quả cho `record` của gói.
2. Gói áp luật và trả về một event, ví dụ `CyclePaid`.
3. Việc thu tiền lưu gói.
4. Lưu xong, việc thu tiền chuyển event cho các hàm đăng ký nhận nó (gọi là **listener**): một hàm ghi đơn giao khi gặp `CyclePaid`, một hàm gửi thư. Đây là lời gọi hàm bình thường, không có hàng đợi.

### 1.4 Domain event khác integration event thế nào

Nghe "event", nhiều dev nghĩ ngay tới message gửi qua Kafka hay RabbitMQ. Loại đó gọi là **integration event**: message một chương trình gửi cho chương trình khác qua mạng.

| Domain event | Integration event |
|---|---|
| Chuyển trong một chương trình, bằng lời gọi hàm | Đi qua mạng hoặc hàng đợi sang chương trình khác |
| Tên và kiểu là nội bộ, đổi cùng code bất cứ lúc nào | Là hợp đồng công khai, đổi phải báo trước và giữ chạy được cho bên nhận cũ |
| Chưa xử lý mà chương trình dừng thì mất | Phải được lưu bền để không mất |

Vì vậy domain event được mang ít dữ liệu: `CyclePaid` chỉ có số kỳ, vì listener nhận kèm cả gói (mục 2.1) và tự lấy mã gói, địa chỉ, số túi. Nếu Giao hàng tách thành chương trình riêng, integration event phải mang đủ mã gói, số kỳ, địa chỉ, số túi.

### 1.5 Application service và domain service là gì

**Application service là phần điều phối một việc của app**: đọc dữ liệu, gọi bên ngoài, đưa kết quả cho aggregate, lưu, rồi chuyển event. Nó không tự quyết luật nghiệp vụ. Việc thu tiền là một application service; trong code nó là hàm `chargeDueCycles`, và dùng hàm phụ `saveAndPublish` để lưu rồi chuyển event.

**Domain service là một phép tính nghiệp vụ không thuộc riêng aggregate hay value object nào** (value object là đối tượng chỉ mang giá trị, như số tiền, Bài 23). Ví dụ: tiệm bù 500 cent cho hai gói của một khách bị giao chậm, chia theo giá từng gói. Để gói thứ nhất quyết phần của gói thứ hai là sai chỗ, nên phép chia nằm trong một domain service nhận cả hai giá và tổng tiền bù.

| | Application service | Domain service |
|---|---|---|
| Gọi database, cổng, thư | Có | Không |
| Chứa luật nghiệp vụ | Không, chỉ điều phối | Có |

Phép thử: bỏ mạng và database ra, câu hỏi còn trả lời được không? "Lần từ chối này có huỷ gói không?" được, đó là luật. "Hôm nay gói nào cần gọi cổng?" thì không, đó là điều phối. Không phải hàm nào nằm ngoài class cũng là domain service: bảng chuyển trạng thái khi thu lỗi chỉ phục vụ gói, nên là hàm riêng của gói.

### 1.6 Câu hỏi của bài này

Chuyển event trước hay sau khi lưu gói? Chương trình dừng giữa lúc lưu và lúc ghi đơn thì làm sao không mất việc còn nợ?

## 2. Ý chính

**Aggregate quyết định chuyện gì đã xảy ra và trả về domain event; application service lưu aggregate rồi mới chuyển event, và phải tính trước chuyện chương trình dừng giữa hai bước đó.**

### 2.1 Lưu trước, chuyển event sau

Một **transaction** là một lần ghi mà database chốt hết hoặc huỷ hết các câu ghi bên trong. Phần lưu và chuyển event của việc thu tiền nằm trong `saveAndPublish`, chỉ có hai dòng:

```ts
await repo.save(sub);       // lưu gói và sáu kỳ trong một transaction
await publish(sub, event);  // gọi các listener, đưa kèm cả gói
```

Thiếu `await` ở dòng đầu, listener có thể chạy trước khi lưu xong.

Lần lưu có thể bị từ chối, ví dụ vì người khác vừa sửa gói (khoá lạc quan, Bài 15: database chỉ nhận lần lưu nếu số phiên bản gói chưa đổi). Nếu chuyển event trước, đơn đã được ghi cho một kỳ mà database vẫn ghi "chờ thu", và lần thu sau sẽ ghi thêm đơn thứ hai, trái luật 1. Nặng hơn, ở cả hai thứ tự: lưu bị từ chối thì kỳ vẫn chờ thu, sáng mai việc thu tiền gọi cổng lần nữa và khách bị trừ tiền hai lần. Chặn chỗ này bằng một khoá chống trùng gửi kèm mỗi lần gọi cổng, ví dụ mã gói + số kỳ, để cổng nhận ra yêu cầu đã thu rồi (idempotency, xem Đi sâu).

Bấm từng bước để xem bốn mốc của một lần thu. Dải xanh lá là transaction lưu gói và sáu kỳ.

<step-flow>
<svg viewBox="0 0 480 307" role="img" aria-labelledby="arch26-seq-t arch26-seq-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch26-seq-t">Bốn mốc của một lần thu thành công</title><desc id="arch26-seq-d">Đọc từ trên xuống. Dải xanh lá chỉ bao lần lưu gói và sáu kỳ. Đơn giao được ghi bằng một lần ghi riêng sau đó, rồi mới gửi thư.</desc>
<defs><marker id="arch26-seq-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="15" text-anchor="middle">
<text x="6" y="22" text-anchor="start">Việc thu tiền</text><path d="M40 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/><text x="166" y="22">Cổng</text><path d="M166 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/><text x="315" y="22">Database</text><path d="M315 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/><text x="444" y="22">Thư</text><path d="M444 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/>
<g data-step="1"><path d="M40 80H166" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="103" y="70">trừ tiền</text><circle cx="166" cy="80" r="5" fill="#3b82f6"/></g>
<g data-step="2"><rect x="190" y="103" width="150" height="62" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><path d="M40 145H315" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="252" y="128">lưu gói, sáu kỳ</text><circle cx="315" cy="145" r="5" fill="#10b981"/></g>
<g data-step="3"><path d="M40 218H315" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="228" y="208">ghi đơn giao</text><circle cx="315" cy="218" r="5" fill="#3b82f6"/></g>
<g data-step="4"><path d="M40 285H444" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="242" y="275">gửi thư</text><circle cx="444" cy="285" r="5" fill="#3b82f6"/></g>
</g>
</svg>
<step-note data-step="1">Cổng đã trừ tiền, database vẫn ghi kỳ 1 chờ thu.</step-note>
<step-note data-step="2">Gói trả <code>CyclePaid</code>. Gói và sáu kỳ được lưu trong một transaction.</step-note>
<step-note data-step="3">Listener ghi đơn ngoài dải xanh lá. Dừng trước mũi tên này là ca ở mục 1.2.</step-note>
<step-note data-step="4">Thư chỉ được gửi khi ghi đơn xong.</step-note>
</step-flow>

> **Nguồn.** Eric Evans, [DDD Reference, mục Domain Events và Services, trang 13–14](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf): event là bản ghi về việc đã xảy ra mà nghiệp vụ quan tâm; service là thao tác không có chỗ tự nhiên trong entity hay value object.

### 2.2 Khoảng trống sau khi lưu

Lưu trước chưa sửa được ca ở mục 1.2. Sau khi lưu gói (bước 2 trong hình), gói đã lưu "đã thu" còn `CyclePaid` chỉ là một biến trong bộ nhớ. Câu ghi đơn lỗi hoặc chương trình tắt lúc đó thì biến này mất theo.

Có hai cách lấp khoảng trống, tuỳ nơi đơn giao nằm:

- **Đơn nằm cùng database với gói.** Ghi đơn trong cùng transaction với gói và sáu kỳ: hoặc cả ba cùng được lưu, hoặc không cái nào. Đơn giao là một aggregate riêng (Bài 25 để nó ngoài gói, chỉ giữ mã gói và số kỳ), nên cách này phá quy ước "mỗi transaction chỉ sửa một aggregate", nhưng chấp nhận được khi luật 1 đòi có đơn ngay lúc kỳ được ghi đã thu.
- **Giao hàng là chương trình khác.** Hai database không chung một transaction được. Thay vào đó, trong transaction lưu gói, ghi thêm một dòng vào một bảng riêng: "cần gửi `CyclePaid`, gói S7, kỳ 1". Một chương trình khác đọc bảng, gửi message sang Giao hàng rồi đánh dấu đã gửi. Dừng giữa chừng thì dòng vẫn còn và được gửi lại; vì có thể trùng, Giao hàng phải bỏ qua message đã nhận (idempotency). Cách này gọi là **transactional outbox**.

## 3. Con số và một phép tính thử

So hai cách viết cho một lần thu thành công kỳ 1. Cách cũ: hàm thu tiền ghi kỳ, ghi gói, ghi đơn rồi gọi hàm gửi thư; cả hai hàm cùng tự đọc bộ đếm lỗi để biết đã tới ngưỡng huỷ chưa. Cách mới: gói trả event, việc thu tiền lưu cả aggregate rồi chuyển event. Đếm câu ghi vào database.

| Một lần thu thành công | Cách cũ | Gói trả event |
|---|---:|---:|
| Ghi gói và kỳ | 1 + 1 | 1 + 6 |
| Ghi đơn giao | 1 | 1 |
| Tổng câu ghi | 3 | 8 |
| Nơi biết ngưỡng huỷ gói | 2 (hàm thu tiền, hàm gửi thư) | 1 (gói) |
| Đơn còn thiếu sau ca ở mục 1.2 | 1 | 1 |

Chênh 8 − 3 = 5 câu là do cách mới lưu lại cả sáu kỳ, dù chỉ kỳ 1 đổi; đổi lại, luật huỷ gói chỉ còn một chỗ. Hàng cuối cho thấy event làm rõ ai quyết định, nhưng **tự nó không vá được** ca mục 1.2; phải thêm một cách ở mục 2.2.

> **Chưa đo.** Phép đếm trên code mẫu, chưa đo trên dữ liệu thật.

## 4. Mô hình hoá từng bước

Đi lại ca ở mục 1.2 với cách mới (lưu trước, chuyển event sau), chưa có outbox.

| Lượt | Việc xảy ra | Kỳ 1 trong database | Đơn | Thư |
|---:|---|---|---:|---:|
| 1 | Cổng trừ tiền | chờ thu | 0 | 0 |
| 2 | Gói trả `CyclePaid` (trong bộ nhớ) | chờ thu | 0 | 0 |
| 3 | Lưu gói và sáu kỳ | đã thu | 0 | 0 |
| 4 | Listener ghi đơn, câu ghi lỗi | đã thu | 0 | 0 |
| 5 | Chạy lại việc thu tiền | đã thu, không được chọn | 0 | 0 |

Event tạo ở lượt 2 chỉ nằm trong bộ nhớ, nên mất ngay khi câu ghi đơn ở lượt 4 lỗi; lượt 5 không còn gì để ghi đơn. Với outbox, lượt 3 lưu thêm dòng "cần gửi `CyclePaid`, S7, kỳ 1", và lượt 5 thấy dòng đó.

**Đổi một chi tiết.** Đảo hai dòng ở mục 2.1: chuyển event trước, lưu sau. Lần này câu ghi đơn chạy được, nhưng lần lưu gói bị từ chối vì phiên bản cũ. Kết quả: kỳ 1 vẫn chờ thu, đã có 1 đơn giao, khách đã nhận thư "đã thu". Sáng mai việc thu tiền chọn lại kỳ 1 và gọi cổng lần nữa: không có khoá chống trùng thì khách bị trừ tiền hai lần, và kho có 2 đơn cho cùng một kỳ.

<details>
<summary>Đơn và gói nằm cùng database, sao lần lưu lỗi không huỷ luôn đơn?</summary>

Transaction chỉ huỷ những câu ghi bên trong nó. Listener ghi đơn xong trước khi transaction lưu gói bắt đầu, nên lưu gói lỗi chỉ huỷ phần gói và sáu kỳ.

</details>

## 5. Khi nào không dùng

**Chỉ màn hình đang chờ cần biết kết quả.** Admin lưu ghi chú cho một kỳ, không bên nào khác phản ứng: trả kết quả thẳng cho màn hình.

**Hai dòng bắt buộc có mặt cùng nhau trong một database.** Phiếu xuất kho và các dòng hàng của phiếu phải luôn đi đôi: ghi cả hai trong một transaction, đừng tách dòng hàng ra sau event.

**Phép tính đã có chỗ trên một value object.** Tiền một kỳ đã được tính trên `Money` (Bài 23). Một domain service chỉ gọi lại `Money.total` bắt người sửa luật làm tròn mở thêm một file không chứa quyết định nào.

## 6. Tự kiểm

**1. Cổng báo trừ tiền thành công. Vì sao chưa nên gửi thư "đã thu" ngay lúc đó?**

<details>
<summary>Đáp án</summary>

Lần lưu gói sau đó có thể bị từ chối vì phiên bản gói đã đổi, khi đó database vẫn ghi kỳ chờ thu mà khách đã nhận thư.

</details>

**2. Hai lần ngân hàng trả cùng một câu "thẻ bị từ chối". Vì sao khách nhận hai thư khác nhau?**

<details>
<summary>Đáp án</summary>

Gói áp luật trên bộ đếm lỗi đã có: lần đầu trả `PaymentDeclined`, lần thứ ba huỷ gói và trả `SubscriptionCancelled`. Nơi gửi thư chỉ đọc loại event.

</details>

**3. Thêm cơ chế thử lại khi gọi cổng có sửa được ca ở mục 1.2 không? Vì sao?**

<details>
<summary>Đáp án</summary>

Không. Lần chạy lại không chọn kỳ 1 nên không có lời gọi cổng nào để thử lại. Thứ thiếu là đơn giao, cần một dấu vết bền (outbox hoặc ghi đơn cùng transaction).

</details>

**Ôn lại — Bài 25. Đơn giao không nằm trong aggregate gói, chỉ giữ mã gói và số kỳ. Vì sao thiết kế đó buộc tiệm phải chấp nhận một khoảng lệch giữa "đã thu" và "có đơn"?**

<details>
<summary>Đáp án</summary>

Theo quy ước mỗi lần lưu chỉ sửa một aggregate, gói và đơn được lưu ở hai lần khác nhau, nên có lúc gói "đã thu" mà đơn chưa có. Đó là nhất quán sau (eventual consistency), cần một việc chạy sau như outbox để đưa hai bên về khớp.

</details>

## 7. Đi sâu

- [[msg-17-saga-outbox]] — transactional outbox chi tiết.
- [[msg-14-event-driven]] — integration event giữa các service, hợp đồng và phiên bản message.
- [[ds-21-idempotency]] — bên nhận bỏ qua message trùng, cổng không trừ tiền hai lần.
- [[arch-29-khi-nao-tach-service]] — khi nào Giao hàng đáng tách thành chương trình riêng.

→ **Bài 27 — DDD bao nhiêu là đủ** — aggregate, event, hai loại service: phần nào đáng giữ cho một màn hình chỉ liệt kê gói?
