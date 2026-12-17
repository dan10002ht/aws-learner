# Bài 26 — Domain event và hai loại service

## 1. Tình huống

Xe sắp rời kho thì nhân viên phát hiện thiếu một túi cà phê trong danh sách đóng hàng. Cổng thanh toán đã trừ tiền kỳ này, màn khách cũng ghi đã thu, nhưng kho tìm theo mã gói vẫn không ra đơn giao. Người trực nhớ tác vụ thu tiền sáng nay báo lỗi nên chạy lại, lần này màn hình báo thành công. Danh sách của kho vẫn thiếu đúng túi ấy. Nếu không ai biết phải chạy lại việc gì, bạn lần từ đâu để vừa giao được hàng vừa tránh thu tiền lần nữa?

## ⏸ Dừng lại — đoán trước

Trong bản `s3-domain`, kỳ 1 là `paid`, chưa có dòng nào trong `deliveries` và các kỳ sau chưa tới hạn. Bạn đã sửa được lỗi ghi đơn. Chạy lại tác vụ thu tiền với cùng ngày sẽ thấy gì?

- A. Cổng nhận lại cùng khoá, trả thành công và ứng dụng tạo đơn.
- B. Ứng dụng tìm kỳ đã thu còn thiếu đơn rồi gọi kho, bỏ qua cổng.
- C. Cả cổng lẫn kho đều không nhận được lời gọi nào cho kỳ 1.

## 2. Cơ chế

### 2.1 Đọc động từ để tìm điểm bắt đầu

Chọn C. Mở `s3-domain/src/adapters/sqlite.ts`, tìm `dueCycles`. Câu truy vấn chỉ chọn kỳ đến hạn có trạng thái `scheduled` hoặc `failed`. Nó không đọc bảng đơn giao. Ngay cả khi bảng ấy trống, kỳ 1 vẫn trượt điều kiện đầu tiên. Khoá chống thu trùng ở cổng chỉ có tác dụng khi chương trình đi xa tới chỗ gọi cổng.

Thử kể lại chuyện này cho người ở kho. “Hàm thu tiền trả về thành công” chưa cho biết túi nào cần đóng. “Đã thu tiền kỳ 1 của gói a” thì đủ để họ tra lịch và đối chiếu đơn. Một domain event là bản ghi về một việc đã xảy ra có ý nghĩa với người làm nghiệp vụ. Câu “hãy thu kỳ 1” là một yêu cầu, có thể bị từ chối. Câu “đã thu kỳ 1” chỉ xuất hiện trên nhánh mà mô hình đã chấp nhận kết quả thu.

Trong `src/domain/subscription.ts`, tìm đoạn cuối của `Subscription.record`. Đọc từ chỗ gán trạng thái kỳ xuống để xem ai đủ thông tin gọi tên chuyện vừa xảy ra.

```ts
    cycle.status = payment ? "paid" : "failed";
    cycle.amount_cents = payment?.cents ?? null;
    this.#move(payment ? "pay" : "fail");
    if (payment) return { type: "CyclePaid", number };
    if (this.#s.status === "cancelled") return { type: "SubscriptionCancelled", reason: "failures" };
    return { type: "PaymentDeclined" };
```

Cùng một câu trả lời từ chối của ngân hàng, lần đầu khách nhận thư thu lỗi, lần thứ ba khách nhận thư huỷ. Ngân hàng không biết hai lần trước của gói. Chính gói biết số lần lỗi và trạng thái sau khi áp luật nên chọn được một kết quả để trả về. Nếu phần gửi thư tự đếm lại, lần sau đổi ngưỡng huỷ bạn phải nhớ đổi cả ở đó.

Ở đây “phát từ aggregate” bắt đầu bằng một câu `return`. Giá trị `CyclePaid` chỉ mang loại và số kỳ. Hai gói đều có kỳ 1 nên gửi riêng giá trị ấy cho kho sẽ không đủ. Hàm gọi còn cầm gói, lấy thêm `sub.id` để chỉ đúng lịch và `sub.email` cho nơi gửi thư. Mở `src/main.ts` để thấy hai nơi nhận được nối vào cùng một hàm. Không có hàng đợi ở giữa.

<svg viewBox="0 0 480 236" role="img" aria-labelledby="arch26-owner-t arch26-owner-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch26-owner-t">Ai quyết định và ai thực hiện?</title><desc id="arch26-owner-d">Hàm điều phối nhận sự kiện từ gói. Chỉ hàm sau commit biết cả kho và thư.</desc>
<defs><marker id="arch26-owner-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="15" text-anchor="middle">
<rect x="8" y="10" width="208" height="62" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="112" y="36">chargeDueCycles</text><text x="112" y="57">điều phối</text>
<rect x="282" y="10" width="190" height="62" rx="6" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="377" y="36">Subscription</text><text x="377" y="57">record</text>
<path d="M216 24H282" stroke="currentColor" fill="none" marker-end="url(#arch26-owner-tip)"/><path d="M282 60H216" stroke="currentColor" fill="none" marker-end="url(#arch26-owner-tip)"/><text x="249" y="48">kết quả</text>
<path d="M112 72V154" stroke="currentColor" fill="none" marker-end="url(#arch26-owner-tip)"/><text x="168" y="108">lưu xong</text><text x="168" y="129">CyclePaid</text>
<rect x="8" y="154" width="208" height="60" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="112" y="190">afterCommit</text>
<path d="M216 184H248V149H310" stroke="currentColor" fill="none" marker-end="url(#arch26-owner-tip)"/><path d="M248 184V209H310" stroke="currentColor" fill="none" marker-end="url(#arch26-owner-tip)"/>
<rect x="310" y="128" width="162" height="42" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="391" y="155">1. Tạo đơn</text>
<rect x="310" y="188" width="162" height="42" rx="6" fill="#14b8a6" fill-opacity="0.15" stroke="#14b8a6"/><text x="391" y="215">2. Gửi thư</text>
</g>
</svg>


> **Nguồn.** Eric Evans phân biệt sự kiện trong nghiệp vụ với hoạt động nội bộ của phần mềm và mô tả sự kiện như một bản ghi về quá khứ. [DDD Reference, mục Domain Events và Services, trang 13–14](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf). Trong lab, đối tượng này sống trong bộ nhớ và kiểu TypeScript không cấm sửa nó.

### 2.2 Hai người cùng nói “đưa vào service”


Để biết nên đặt luật ở đâu, thử liệt kê dữ liệu cần thiết. Nếu đưa vào trạng thái hiện tại, số lần lỗi và hành động, bạn tính được trạng thái kế tiếp cùng bộ đếm. Đó là phép tính trong `domain/state.ts`. Một domain service là một thao tác biểu đạt luật nghiệp vụ khi khó giao trọn trách nhiệm ấy cho riêng một thực thể hay một đối tượng giá trị. Trong s3 chưa có domain service nào. `transition` trông giống vì nó là hàm độc lập: nhận các giá trị, áp bảng chuyển trạng thái và trả kết quả, không giữ một gói riêng qua các lần gọi. Nhưng chỉ `Subscription` gọi nó, nên đó vẫn là việc của gói được viết tách ra cho dễ thử.

```ts
  const failed_count = action === "pay" ? 0 : failures + Number(action === "fail");
  const next: State = cell === "failure" ? (failed_count >= 3 ? "cancelled" : "past_due") : cell;
  return { status: next, failed_count };
```

Đưa `past_due`, 2 và `fail` vào, bạn tính được 2 + 1 = 3, trạng thái mới là `cancelled`. Nhưng không có kỳ nào trong ba đối số ấy. Việc huỷ nốt các kỳ đang chờ thuộc về `Subscription.#move`, nơi có cả lịch. S3 chưa có một service riêng phối hợp nhiều aggregate. Nếu bảng trên chỉ dùng cho gói và bạn đặt nó làm hàm riêng của gói, luật vẫn có chủ rõ ràng. Chỉ vì một hàm nằm ngoài class chưa đủ kết luận cần thêm một class service.

Ví dụ rõ hơn là cửa hàng muốn chia một khoản bù cho hai gói bị chậm giao của cùng khách theo giá trị từng gói. Cả hai gói đều có thể tính giá của mình, nhưng giao cho gói thứ nhất quyết định gói thứ hai nhận phần lẻ thì thứ tự đọc gói bỗng có ý nghĩa. Hãy hỏi kế toán quy tắc chia phần lẻ rồi viết một phép phân bổ nhận cả hai giá và tổng tiền bù. Đó là chỗ hợp lý cho domain service nếu yêu cầu này xuất hiện. Bạn thử nó bằng hai số tiền và kiểm tổng trả về, chưa cần mở database.

Còn để thu các kỳ đến hạn hôm nay, đầu vào là một ngày. Bạn phải tìm từng gói, đọc lại lịch, lấy giá, đợi cổng, đưa kết quả cho gói rồi lưu và chuyển tiếp sự kiện. Application service là phần điều phối một công việc của ứng dụng qua các bước như vậy. Trong `app/charge.ts`, `billing` nhận các phụ thuộc và trả về application service `chargeDueCycles`. Đọc hai dòng cuối vòng lặp sẽ thấy nó nhường quyết định về tên sự kiện cho gói.

```ts
      const event = sub.record(number, today, result.ok ? total : null);
      await saveAndPublish(store, publish, sub, event);
```

Để phân biệt, thử bỏ mạng và database khỏi câu hỏi. Bạn vẫn trả lời được “lần từ chối này có kết thúc gói không?”. Còn “hôm nay gói nào cần gọi cổng và phải làm gì khi cổng im lặng?” cần cả dữ liệu lẫn cách điều phối. S3 hoãn các kỳ còn lại của riêng gói đó trong lượt quét, vì chưa biết tiền đã trừ chưa. Tự đổi im lặng thành một lần từ chối có thể khiến khách bị huỷ oan.

#### ⏸ Dừng lại — đoán trước

Lệnh `record` đã trả về `CyclePaid`. Ngay sau đó `save` báo phiên bản gói đã cũ. Ở thời điểm bắt lỗi, điều nào chắc chắn đúng với lần chạy này của s3?

- A. Cổng đã hoàn tiền vì database vừa hoàn tác.
- B. Phần tạo đơn và gửi thư cho sự kiện này chưa được gọi.
- C. Lần quét kế tiếp sẽ tìm lại sự kiện trong SQLite.

Chọn B. Trong `app/events.ts`, hai dòng dưới đây là toàn bộ thân hàm `saveAndPublish`. Nếu dòng đầu ném lỗi thì dòng sau chưa chạy. Cả hai dòng đều không yêu cầu cổng hoàn tiền hay lưu bản sao sự kiện.

```ts
  repo.save(sub);
  await publish(sub.id, sub.email, event);
```

### 2.3 Đánh dấu chỗ có thể dừng

**Aggregate trả về sự kiện để nói nghiệp vụ vừa thay đổi thế nào, còn application service chọn lúc chuyển sự kiện cho bên nhận và phải tính đến việc tiến trình có thể dừng ngay sau khi lưu.**

Trong `adapters/repository.ts`, `get` đọc gói và lịch trong một giao dịch ngắn rồi kết thúc. Lúc chờ cổng, ứng dụng không giữ giao dịch đó. Sau khi gói tính xong, `save` mở `BEGIN IMMEDIATE`, kiểm phiên bản khi cập nhật gói, ghi sáu kỳ rồi `COMMIT`. Nếu một dòng kỳ ghi lỗi, `ROLLBACK` hoàn tác những thay đổi của lần ghi ấy, kể cả số phiên bản. Cổng thẻ đã chạy ở ngoài.

<step-flow>
<svg viewBox="0 0 480 307" role="img" aria-labelledby="arch26-seq-t arch26-seq-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch26-seq-t">Bốn mốc hoàn tất của kỳ đầu</title><desc id="arch26-seq-d">Đọc từ trên xuống. Dải xanh chỉ bao quanh lần ghi gói và lịch. Đơn dùng cùng SQLite nhưng nằm dưới dải.</desc>
<defs><marker id="arch26-seq-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="15" text-anchor="middle">
<text x="40" y="22">Job</text><path d="M40 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/><text x="166" y="22">Cổng</text><path d="M166 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/><text x="315" y="22">SQLite</text><path d="M315 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/><text x="444" y="22">Thư</text><path d="M444 32V300" stroke="currentColor" opacity=".4" stroke-dasharray="4 4"/>
<g data-step="1"><path d="M40 80H166" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="103" y="70">collect</text><circle cx="166" cy="80" r="5" fill="#3b82f6"/></g>
<g data-step="2"><rect x="190" y="103" width="150" height="62" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><path d="M40 145H315" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="265" y="135">save · COMMIT</text><circle cx="315" cy="145" r="5" fill="#10b981"/></g>
<g data-step="3"><path d="M40 218H315" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="228" y="208">deliver</text><circle cx="315" cy="218" r="5" fill="#3b82f6"/></g>
<g data-step="4"><path d="M40 285H444" stroke="currentColor" fill="none" marker-end="url(#arch26-seq-tip)"/><text x="242" y="275">mail</text><circle cx="444" cy="285" r="5" fill="#3b82f6"/></g>
</g>
</svg>
<step-note data-step="1">Cổng đã có thể trừ tiền khi SQLite còn giữ lịch cũ. Chờ cổng không giữ khoá ghi.</step-note>
<step-note data-step="2">Sau khi <code>record</code> trả về, gói và lịch được chốt cùng nhau. Dải xanh giới hạn phần mà lỗi ghi có thể hoàn tác.</step-note>
<step-note data-step="3">Đơn đi vào chính SQLite ấy bằng một lần ghi riêng. Dừng ở khoảng trống phía trên mũi tên này sẽ để lại kỳ đã thu mà kho chưa thấy.</step-note>
<step-note data-step="4">Thư chỉ được gọi khi tạo đơn trả về bình thường. Một lỗi ở đây không xoá được đơn đã ghi.</step-note>
</step-flow>

Hãy dừng hình sau bước hai. Nếu SQLite dùng file và tiến trình chết ở đây, lần khởi động sau còn thấy `paid` nhưng biến `event` đã mất. Dừng sau bước ba thì đơn đã ở trạng thái `preparing`, chỉ còn thiếu thư báo thu. Mặc định lab dùng SQLite trong bộ nhớ nên tắt hẳn tiến trình sẽ mất cả database. Ta sẽ ép lỗi ở đúng câu ghi đơn và giữ kết nối để nhìn được trạng thái còn lại.

Hàm nhận sự kiện thường được gọi là listener. Trong `afterCommit`, lời gọi `deliver` chạy đồng bộ trước `await notify`. Lỗi tạo đơn đi thẳng lên hàm gọi, khiến dòng gửi thư không chạy. Vòng lặp chỉ bắt lỗi khi đợi `collect`, nên các ứng viên đứng sau cũng không được xử lý trong lượt này. Lần quét mới còn cơ hội nhặt những kỳ vẫn chờ, riêng kỳ đã thu thì không.

> **Suy luận.** Nếu cửa hàng cam kết mọi kỳ đã thu đều phải có đơn ngay khi đọc lại, với cùng SQLite có thể đưa câu tạo đơn vào giao dịch ghi kỳ. Khi kho nhận việc qua một hệ thống khác và được phép làm sau, phải để lại bằng chứng bền vững về việc còn nợ. Xem [[msg-17-saga-outbox]] về transactional outbox. Mảng `outbox` của bộ gửi thư giả trong s3 chỉ dùng đếm thư.

Khi review một sự kiện mới, thử viết tên thao tác có thể chạy lại ở từng khoảng trống trên hình. Bảng này giúp chọn nơi đặt thao tác trước khi chọn công cụ chuyển tin.

| Câu hỏi khi đọc code | Dấu hiệu nên giữ cùng lần ghi | Dấu hiệu có thể xử lý sau |
|---|---|---|
| Người đọc ngay sau commit có được thấy thiếu kết quả không? | Thiếu dòng đối ứng làm sai số dư | Báo cáo cho phép cập nhật trễ |
| Lỗi ở bước sau có buộc từ chối thay đổi ban đầu không? | Thiếu chỗ thì không được xác nhận đặt chỗ | Lỗi gửi thư vẫn phải giữ chỗ |
| Có tìm lại được việc còn thiếu không? | Không có dấu vết, phải ghi cả kết quả hoặc việc cần làm | Có danh sách bền vững và cách nhận ra việc đã làm |


## 3. Con số và một phép tính thử

So cùng yêu cầu “thu thành công kỳ 1 thì tạo một đơn và báo khách”. Trong `s2-hexagonal/src/app/charge.ts`, sau khi cổng trả thành công chỉ thấy hai lời gọi.

```ts
        store.recordPayment(cycle, amount);
        await notify(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
```

Đơn nằm đâu? Mở `adapters/sqlite.ts` của s2. Trong `recordPayment` có ba câu ghi nối tiếp, sửa kỳ, sửa gói rồi thêm đơn, không có `BEGIN` bao cả ba. Sang s3, tìm `deliver` trong `app/events.ts` để thấy thứ tự mà người trực cần biết.

```ts
    if (event.type === "CyclePaid") deliver(id, event.number);
    await notify(email, subject(event));
```

Đếm số câu ghi thực thi trên một gói có sẵn, lịch sáu kỳ, chỉ kỳ 1 đến hạn. Bỏ qua lần tạo dữ liệu, các câu đọc và lệnh điều khiển giao dịch.

| Cùng một lần thu thành công | s2 | s3 |
|---|---:|---:|
| Ghi gói và kỳ | 1 + 1 | 1 + 6 |
| Thêm đơn | 1 | 1 |
| Tổng câu ghi | 3 | 8 |
| Đơn còn thiếu sau khi ép lỗi thêm đơn rồi quét lại (ca H17, mục 4) | 1 | 1 |

Chênh 8 − 3 = 5 câu đều do ghi lại năm kỳ còn lại. Tạo đối tượng `CyclePaid` không thêm câu SQL nào. Đổi lại, lỗi khi ghi kỳ cuối của s3 sẽ kéo cả lần cập nhật gói về trạng thái cũ. Nếu bạn tính cả đơn vào nhóm đó chỉ vì nó cũng nằm trong SQLite, hãy đối chiếu hàng cuối.

Đếm tiếp kiểu `DomainEvent` trong `domain/subscription.ts`. Có bảy tên sự kiện, trong đó chỉ một tên mở đơn. Cả bảy tên đều có tiêu đề thư trong `subject()` của `app/events.ts`, nên tên nào được chuyển tới `afterCommit` cũng sinh một thư; riêng `CyclePaid` còn tạo đơn trước khi gửi. Có hai chỗ đáng kiểm khi tìm thiếu thư. Lúc tạo gói, `app/subscriptions.ts` tự dựng `SubscriptionCreated` sau khi gọi hàm tạo. Khi admin bỏ kỳ hộ khách, `app/admin.ts` gọi `skip` nhưng bỏ qua giá trị trả về và chỉ lưu. Vì thế đếm số lần gói trả sự kiện chưa cho ra số thư.

## 4. Thực hành

Dùng Node.js từ 22.18, giữ hai thư mục s2 và s3 cạnh lab. Từ gốc repo chạy bản trước. Các khối kết quả chỉ lấy dòng do chương trình in, bỏ phần tiêu đề npm và cảnh báo SQLite.

```bash
cd labs/architecture/arch-26-event
npm run truoc
```

```text
collect → recordPayment → mail | đơn: 1
```

Trong `truoc.ts`, chỗ bọc `recordPayment` chỉ ghi dấu khi hàm đã trả về. Vì vậy thấy một đơn ở cuối dù không có chữ `deliver`. Cả hai bản dùng cổng giả trả thành công và chỉ xét thứ tự, không so số cent. Bản trước bỏ qua thư tạo gói. Bản sau lưu thẳng gói mẫu trước khi bắt đầu ghi dấu.

Mở `sau.ts` và tìm ba chỗ đẩy vào `trace` sau khi lưu gói, khi nhận sự kiện và sau khi thêm đơn. Dấu `CyclePaid` đo lúc bên nhận được gọi, trễ hơn lúc `record` tạo ra giá trị. Hãy thử dự đoán dòng nào còn in dấu ấy nếu lệnh thêm đơn thất bại.

```bash
npm run sau
```

```text
lỗi lưu | collect | scheduled | đơn: 0
đúng | collect → save → CyclePaid → deliver → mail | paid | đơn: 1
lỗi đơn | collect → save → CyclePaid | paid | đơn: 0
```

Ở dòng cuối, lab đã tháo trigger gây lỗi rồi chạy lại cùng ngày. Dấu `collect` chỉ xuất hiện một lần trong cả hai lượt. Để kiểm qua HTTP, chạy tiếp bộ test gốc và tìm ca “sau commit” trong `test/behavior.test.ts`.

```bash
(cd ../s3-domain && npm test)
```

Ca ấy là ca thứ 17 trong bộ test HTTP, gọi tắt là H17. Nó kiểm lần lỗi trả 500, sau lần chạy lại tổng cộng một lượt trừ tiền, không đơn và một thư. Thư ấy xác nhận tạo gói, nên vẫn khớp với việc lab không ghi dấu `mail` nào cho kỳ này. Mã 500 chỉ cho biết yêu cầu đã gặp lỗi, không cho biết đã đi qua mốc nào.

**Cố ý phát trước khi lưu.** Sao chép các thư mục cần cho hai lệnh lab. Bản sao này chỉ dùng để chạy `npm run sau`, không chạy bộ HTTP trong đó.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R ../arch-26-event ../s3-domain ../s2-hexagonal "$WORK/" && cd "$WORK/arch-26-event"
pwd
```

Kiểm tra đang ở dưới `$WORK`. Trong `../s3-domain/src/app/events.ts` của bản sao, chuyển dòng `repo.save(sub)` xuống dưới dòng `await publish(sub.id, sub.email, event)`. Chạy `npm run sau`. Chương trình dừng ở ca đầu, trước khi tới ca thu bình thường.

```text
lỗi lưu | collect → CyclePaid → deliver → mail | scheduled | đơn: 1
```

**Tự tìm.** Dòng kiểm tra nào báo `1 !== 0`? Vì sao lệnh hoàn tác không lấy lại đơn dù đơn và kỳ nằm cùng database? Thử đánh dấu vị trí `BEGIN IMMEDIATE` trên dòng kết quả vừa in.

<details>
<summary>Đối chiếu với câu lệnh gây lỗi</summary>

`assert.equal(orders.length, delivered ? 1 : 0)` chờ không có đơn. Lúc này `deliver` đã chạy xong trước khi `save` bắt đầu. Trigger chặn `UPDATE ON cycles` nên SQLite chỉ hoàn tác phần vừa ghi từ lúc bắt đầu lưu gói. Lệnh thêm đơn đứng trước cả giao dịch đó. Vì kỳ vẫn chờ, lần quét sau còn có thể tạo thêm đơn, bảng `deliveries` chỉ có khoá chính theo mã đơn.

</details>

**Khôi phục.** Về bản gốc, chạy lại cả hai đường và kiểm đủ ba dòng của bản sau.

```bash
cd "$LAB"
npm test
```

Quay lại chuyến xe đầu bài. Hãy đối chiếu khoản thu với mã gói và số kỳ, tìm đơn theo cùng cặp đó rồi kiểm cả phía kho trước khi bù đơn. Nếu đã có đơn, tách việc kiểm thư ra riêng. S3 chưa có lệnh bù đảm bảo an toàn khi hai người cùng chạy. Gọi lại toàn bộ `afterCommit` sẽ luôn thử thêm đơn trước, kể cả khi thứ duy nhất còn thiếu là thư.

## 5. Khi nào không dùng

Nếu màn hình chỉ cần báo “đã lưu” cho chính yêu cầu đang chờ và không có bên nào khác phản ứng, trả kết quả trực tiếp. Bạn có thể đọc một lần từ lời gọi đến chỗ hiển thị lỗi. Tạo thêm sự kiện rồi bắt màn hình đợi một hàm nhận chỉ làm khó tìm nơi trả lỗi.

Nếu hai dòng bắt buộc cùng có mặt và nằm trong cùng database, chẳng hạn phiếu chuyển hàng và các dòng hàng của phiếu, để một hàm ghi cả hai trong giao dịch. Tách phần chi tiết ra sau commit tạo thêm một trạng thái mà người in phiếu không được phép gặp.

Nếu chỉ có một công thức tính trên giá trị đã đủ dữ liệu, như tính tiền từ đơn giá, số lượng và mức giảm, giữ phép tính trên `Money`. Một domain service chỉ gọi lại `Money.total` khiến người sửa luật làm tròn phải mở thêm nơi chuyển tiếp mà không tìm được quyết định nào ở đó.

Ngay cả khi nhiều bên cần cùng một sự kiện, bạn vẫn phải trả lời ai theo dõi phần việc bị bỏ dở. Với dữ liệu cũ, đếm kỳ `paid` thiếu đơn chỉ giúp tìm ứng viên. Một đơn đã giao rồi được chuyển sang kho lưu trữ cũng có thể vắng trong bảng hiện hành. Nếu không còn lịch sử thư và địa chỉ cũ, đừng suy ra chưa gửi từ việc không tìm thấy thư trong bộ nhớ hôm nay.

## 6. Tự kiểm

**1. Vì sao cổng trả thành công chưa đủ để gửi ngay thư báo kỳ đã được ghi nhận?**

<details>
<summary>Đáp án</summary>

Cổng chỉ xác nhận phần của nó. Phiên bản gói có thể đã đổi, hoặc một dòng kỳ ghi lỗi. Trong cả hai ca, người nhận thư sẽ mở ra một lịch chưa phản ánh khoản thu. Cần đối chiếu khoản tiền riêng nếu lần lưu thất bại.

</details>

**2. Vì sao hai lần ngân hàng cùng từ chối lại có thể dẫn tới hai tiêu đề thư khác nhau?**

<details>
<summary>Đáp án</summary>

Gói áp luật trên cả bộ đếm cũ. Tới ngưỡng huỷ, nó trả sự kiện huỷ với lý do thu lỗi. Hàm chọn tiêu đề chỉ đọc kết quả ấy, không phải hỏi lại ngân hàng.

</details>

**3. Vì sao thêm cơ chế thử lại ở cổng vẫn không sửa được H17?**

<details>
<summary>Đáp án</summary>

Truy vấn đầu lượt đã loại kỳ vừa trả tiền. Không có lệnh gọi cổng nào để thử lại. Phần còn thiếu là tạo đơn, cần nhận diện được kỳ nào còn nợ việc ấy.

</details>

**Ôn lại — Bài 15. Hai người đọc gói ở phiên bản 4, người thứ nhất đã lưu thành 5. Người thứ hai dựa vào đâu để biết phải đọc lại?**

<details>
<summary>Đáp án</summary>

Câu cập nhật gói kiểm cả mã và phiên bản 4 nên không sửa được dòng nào. Repository báo xung đột. Lần đọc mới cho biết yêu cầu còn hợp lệ không, còn khoản đã thu ở ngoài giao dịch phải được kiểm riêng.

</details>

## 7. Đi sâu

- [[msg-17-saga-outbox]] — Đọc khi cần tìm lại việc phải chuyển cho kho sau khi tiến trình khởi động lại.
- [[ds-21-idempotency]] — Đọc khi một yêu cầu có thể tới cổng hai lần vì mất phản hồi.
- [[sd-28-payment-system]] — Đọc khi cần đối soát giữa phía ghi nhận tiền và hệ thống đặt hàng.

→ **Bài 27 — DDD bao nhiêu là đủ** — Khi chuyển sang màn chỉ liệt kê gói, còn phần nào trong đường đi vừa lần theo đáng giữ lại?
