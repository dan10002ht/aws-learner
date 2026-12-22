# Bài 17 — CQRS ngay trong code

## 1. Bắt đầu từ ví dụ

### 1.1 App và một kiểu dữ liệu dùng chung

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Khách được bỏ kỳ, nhưng chỉ bỏ được kỳ đang chờ giao, và một gói không được bỏ quá 2 kỳ liền nhau. Khách cũng có thể xin **dời ngày giao** của một kỳ; kỳ đó vẫn giữ số của nó, các kỳ khác giữ nguyên ngày.

Dữ liệu nằm trong một database SQLite với ba bảng: `subscriptions` (gói), `cycles` (kỳ) và `plans` (giá của từng loại gói). Trong code, một gói được biểu diễn bằng kiểu `Subscription`. Ba nơi cùng dùng kiểu này:

1. Hàm tạo gói mới.
2. **Job thu tiền**: chương trình chạy định kỳ, tìm các kỳ tới hạn rồi thu tiền.
3. Màn danh sách gói của nhân viên, hiện email, trạng thái, giá mỗi kỳ và ngày giao kế tiếp.

### 1.2 Thêm một cột chỉ để xem

Nhân viên muốn thêm cột "Số kỳ đã bỏ" vào danh sách để biết nên gọi điện cho khách nào. Hàm trả danh sách hiện tại trông như sau:

```ts
return store.all().map((sub) => {
  const plan = store.plan(sub.plan_id)!;
  const nextDue = store.nextDue(sub.id);
  return {
    id: sub.id, email: sub.customer_email, status: sub.status,
    total: adminTotalRounded(plan.price, sub), nextDue,
  };
});
```

`store` là object đọc ghi database, `nextDue` là ngày giao kế tiếp. `adminTotalRounded` tính giá mỗi kỳ từ giá loại gói, số lượng mỗi kỳ và phần trăm giảm của gói, rồi làm tròn. Người nhận việc gặp ba ngả, ngả nào cũng tốn:

1. Thêm trường bắt buộc vào `Subscription`. Trình soạn thảo báo lỗi ở hàm tạo gói và job thu tiền: hai nơi này phải điền một con số mà chỉ màn danh sách cần.
2. Thêm trường tuỳ chọn. Mọi nơi nhận gói phải phân biệt "chưa đếm" với "đếm được 0".
3. Lưu sẵn bộ đếm trên dòng gói. Mỗi lần bỏ kỳ thành công phải tăng nó, lần bị từ chối thì không được tăng.

### 1.3 Command, query và CQRS là gì

Mọi việc app làm với dữ liệu chia được thành hai loại:

- **Command** (lệnh) là yêu cầu thay đổi dữ liệu, ví dụ "bỏ kỳ 4 của gói A". Nơi nhận lệnh phải kiểm luật trước khi ghi.
- **Query** (truy vấn) là câu hỏi, ví dụ "liệt kê các gói". Trả lời nó không được làm đổi dữ liệu: nhân viên tải lại danh sách năm lần, lịch giao vẫn phải y nguyên.

Bertrand Meyer gọi việc tách hai loại này ở mức từng hàm là **CQS** (Command Query Separation): hàm sửa dữ liệu thì không trả kết quả, hàm trả kết quả thì không sửa dữ liệu. Nguyên tắc này áp cho chữ ký hàm, nhưng chưa nói gì về kiểu dữ liệu mà hai bên dùng.

**CQRS (Command Query Responsibility Segregation) là cách dùng hai mô hình riêng: một mô hình để kiểm luật và ghi thay đổi, một mô hình để trả lời câu hỏi của màn hình, kể cả khi cả hai đọc chung một database.** "Mô hình" ở đây là các kiểu dữ liệu và hàm mà code dùng cho việc đó. Phía lệnh gọi là **đường ghi**, phía truy vấn gọi là **đường đọc**. Màn hình chỉ dùng để xem dữ liệu, như danh sách gói, được gọi là **màn đọc**.

Có thể hình dung kho của tiệm. Người nhập kho dùng phiếu nhập đầy đủ, kiểm từng dòng hàng. Người bán chỉ hỏi "còn bao nhiêu túi": cùng một kho, nhưng không cần cầm phiếu nhập.

Với app cà phê, hai đường đi riêng nhưng gặp nhau ở database:

1. Nhân viên bấm bỏ kỳ 1. Đường ghi nhận mã gói và số kỳ, đọc cả lịch sáu kỳ, kiểm luật, rồi ghi.
2. Nhân viên mở danh sách. Đường đọc chạy một câu SQL trả đúng các cột màn hình cần, không dựng `Subscription`.
3. Cả hai đường đọc ghi cùng ba bảng trong cùng một database.

<svg viewBox="0 0 480 262" role="img" aria-labelledby="arch17-rw-t arch17-rw-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<title id="arch17-rw-t">Một database, hai đường code</title><desc id="arch17-rw-d">Đường ghi nhận lệnh bỏ kỳ 1, đọc cả lịch, kiểm luật rồi ghi. Đường đọc chạy một câu SQL trả đúng các cột của danh sách. Cả hai dùng chung ba bảng trong một database SQLite.</desc>
<defs><marker id="arch17-rw-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="117" y="20" font-weight="bold">Đường ghi</text><text x="363" y="20" font-weight="bold">Đường đọc</text>
<rect x="20" y="32" width="194" height="38" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="117" y="57">Lệnh: bỏ kỳ 1</text>
<rect x="266" y="32" width="194" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="363" y="57">Truy vấn: danh sách</text>
<path d="M117 70V106" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-rw-tip)"/><path d="M363 70V106" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-rw-tip)"/>
<rect x="20" y="108" width="194" height="38" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="117" y="133">Đọc lịch, kiểm luật</text>
<rect x="266" y="108" width="194" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="363" y="133">Một câu SQL</text>
<path d="M72 206V148" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-rw-tip)"/><path d="M162 146V204" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-rw-tip)"/><path d="M363 206V148" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-rw-tip)"/>
<text x="48" y="182">đọc</text><text x="188" y="182">ghi</text><text x="392" y="182">đọc</text>
<rect x="20" y="207" width="440" height="38" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="232">SQLite: subscriptions, cycles, plans</text>
</svg>

### 1.4 CQRS trong code khác tách database và event sourcing thế nào

Ba thứ này hay bị gọi chung là CQRS, nhưng giải quyết ba việc khác nhau.

| | CQRS trong code | Tách database đọc và ghi | Event sourcing |
|---|---|---|---|
| Tách cái gì | Kiểu dữ liệu và code của đường đọc với đường ghi | Nơi lưu: màn đọc đọc từ một **bảng đọc**, tức bảng chỉ phục vụ màn đọc, đặt ở database riêng | Cách lưu: lưu chuỗi sự kiện ("đã bỏ kỳ 4") thay cho trạng thái hiện tại |
| Số database | Một | Hai hoặc hơn | Một kho sự kiện, thường kèm bảng đọc |
| Màn đọc thấy thay đổi | Ngay khi ghi xong | Sau khi bảng đọc được cập nhật, có thể trễ vài giây | Tuỳ cách cập nhật bảng đọc |

CQRS không buộc phải dùng event sourcing hay database thứ hai. Bài này chỉ làm cột đầu: một database, hai đường code.

### 1.5 Câu hỏi của bài này

Đường đọc lấy dữ liệu thế nào để mỗi gói đúng một dòng? Viết lại cách đọc thì làm sao giữ đúng nghĩa cũ? Và khi nào mới đáng lưu thêm một bảng đọc?

## 2. Ý chính

**Màn đọc nên có câu truy vấn trả đúng thứ nó hiển thị, còn mọi thay đổi vẫn đi qua đường ghi có kiểm luật; hai đường có thể dùng chung một database.** Thêm một cột để xem khi đó chỉ chạm đường đọc.

### 2.1 Đường đọc: một câu SQL, mỗi gói một dòng

"Ngày giao kế tiếp" (`nextDue`) là ngày của kỳ đang chờ giao (trạng thái `scheduled`) có số kỳ nhỏ nhất. Đường đọc lấy nó bằng một **truy vấn con**: một câu `SELECT` nhỏ đặt ở vị trí một cột, chạy riêng cho từng gói.

```sql
SELECT s.id, s.customer_email AS email, s.status,
       admin_total(p.price, s.quantity, s.discount_percent) AS total,
       (SELECT due_date FROM cycles c
        WHERE c.subscription_id = s.id AND c.status = 'scheduled'
        ORDER BY c.number LIMIT 1) AS nextDue
FROM subscriptions s JOIN plans p ON p.id = s.plan_id
```

`admin_total` chính là hàm `adminTotalRounded` ở mục 1.2, được đăng ký với SQLite để gọi được trong câu SQL; `quantity` là số lượng mỗi kỳ, `discount_percent` là phần trăm giảm của gói. Nhờ vậy đường đọc không phải viết lại công thức tính giá.

So với cách nối bảng: nếu `JOIN` thẳng `cycles` với điều kiện `c.status = 'scheduled'`, gói còn 5 kỳ đang chờ sẽ ra 5 dòng, còn gói đã huỷ không có kỳ nào khớp nên biến mất khỏi danh sách. Truy vấn con trả đúng một giá trị, hoặc `null` khi gói không còn kỳ đang chờ, nên mỗi gói luôn đúng một dòng.

Thêm cột "Số kỳ đã bỏ" lúc này là thêm một truy vấn con đếm kỳ có trạng thái `skipped` (đã bỏ), chỉ sửa một file. Kiểu `Subscription`, hàm tạo gói và job thu tiền giữ nguyên.

### 2.2 Đường ghi không tin dữ liệu của màn đọc

Số "đã bỏ 3 kỳ" đủ để nhân viên quyết định gọi điện, nhưng không đủ để quyết định cho bỏ thêm. Gói bỏ kỳ 1, 3, 5 và gói bỏ kỳ 1, 4, 5 cùng có số 3. Gói đầu bỏ thêm kỳ 6 được, vì chỉ có kỳ 5 và 6 liền nhau. Gói sau bị chặn, vì kỳ 4, 5, 6 thành 3 kỳ liền. Muốn quyết định, phải biết vị trí từng kỳ đã bỏ.

Vì vậy khi nhân viên bấm bỏ kỳ trên danh sách, màn hình chỉ gửi mã gói và số kỳ. Đường ghi tự đọc lại cả lịch và kiểm luật.

> **Nguồn.** Martin Fowler truy nguyên tên CQS về Meyer trong [Command Query Separation](https://martinfowler.com/bliki/CommandQuerySeparation.html). Trong [CQRS](https://martinfowler.com/bliki/CQRS.html), ông mô tả hai mô hình có thể dùng chung database, và cảnh báo rằng với đa số hệ thống, độ phức tạp thêm vào là một rủi ro.

### 2.3 Khi nào mới cần bảng đọc

Giả sử nhiều màn cùng đếm lịch, và đo thấy phép đếm chiếm phần lớn thời gian. Khi đó có thể lưu sẵn kết quả trong một **bảng đọc**: bảng chỉ phục vụ màn đọc, mỗi gói một dòng có sẵn số kỳ đã bỏ. Có hai cách giữ bảng này đúng, mỗi cách một cái giá:

- **Bảng đọc cập nhật cùng lúc với lệnh ghi.** Lệnh bỏ kỳ ghi lịch và sửa bảng đọc trong cùng một transaction, tức nhóm câu ghi được database chốt cùng nhau hoặc huỷ cùng nhau, nên màn đọc luôn thấy số mới. Đổi lại, lệnh bỏ kỳ chậm thêm, và nếu sửa bảng đọc lỗi thì cả lệnh thất bại.
- **Bảng đọc cập nhật sau.** Lệnh bỏ kỳ trả lời ngay, một tác vụ chạy nền cập nhật bảng đọc sau. Lệnh xong lúc 10:00:02, tác vụ xong lúc 10:00:09: 7 giây đó nhân viên thấy số cũ. Cách này thêm một kiểu sai mà truy vấn trực tiếp không có: trả kết quả đúng của một thời điểm đã qua. Nó còn buộc phải đo độ trễ, phát hiện lần cập nhật bị mất và biết cách dựng lại bảng đọc từ đầu.

Cách vận hành bảng đọc ở database riêng nằm ở [[msg-16-cqrs]].

## 3. Con số và một phép tính thử

Đếm số lần app gọi database để dựng danh sách. Bản cũ gọi một lần lấy mọi gói, rồi mỗi gói thêm hai lần: lấy giá và lấy ngày giao kế tiếp. Với N gói là 1 + 2 × N lần. Lỗi này có tên là **N+1 truy vấn**. Bản mới gọi một lần cho cả câu SQL.

Thời gian đo bằng **p95**: xếp 100 lượt đo từ nhanh tới chậm, lấy lượt thứ 95, nghĩa là 95% số lượt nhanh hơn hoặc bằng mức này.

| Số gói | Số lần gọi, bản cũ | Số lần gọi, bản mới | p95 bản cũ | p95 bản mới |
|---:|---:|---:|---:|---:|
| 10 | 21 | 1 | 0,103 ms | 0,031 ms |
| 100 | 201 | 1 | 3,002 ms | 0,210 ms |
| 1.000 | 2.001 | 1 | 17,261 ms | 1,369 ms |

Ở 1.000 gói, số lần gọi đi từ 2.001 xuống 1, nhưng thời gian 17,261 / 1,369 chỉ được khoảng 12,6 lần. Lý do: SQLite vẫn phải tìm kỳ cho từng gói, gọi hàm tính giá và trả đủ 1.000 dòng. Truy vấn con chạy một lần cho mỗi gói, nên việc bên trong câu SQL vẫn tăng theo N. Muốn biết nó tìm kỳ bằng cách nào, xem kế hoạch thực thi (bản kê database định đọc bảng nào, theo thứ tự nào) trước khi thêm chỉ mục (index).

> **Chưa đo.** Hai cột p95 đo SQLite trong bộ nhớ, một người đọc mỗi lúc, trên laptop với Node 22. Chưa đo đường truyền mạng hay lúc có người ghi cùng lúc.

## 4. Mô hình hoá từng bước

Viết lại cách đọc chỉ được đổi cách lấy, không được đổi nghĩa. Nghĩa của "ngày giao kế tiếp" đã được bản cũ chốt: `store.nextDue` lấy kỳ đang chờ có số nhỏ nhất, test giữ đúng kết quả đó, và nhân viên đã quen đọc cột theo nghĩa ấy.

Thử truy vấn con trên gói A: kỳ 1 ngày 06/01 đã bỏ; khách xin dời kỳ 2 từ 13/01 sang 01/02; kỳ 3 vẫn ngày 20/01; các kỳ sau đều muộn hơn. Kỳ 2 đến 6 đang chờ giao.

| Bước | Việc truy vấn con làm | Kết quả |
|---:|---|---|
| 1 | Lọc kỳ của gói A có trạng thái đang chờ | kỳ 2 đến 6 (kỳ 1 đã bỏ bị loại) |
| 2 | Xếp theo số kỳ | kỳ 2 đứng đầu |
| 3 | Lấy ngày của kỳ đầu tiên | 01/02 |

Bản cũ cũng trả 01/02, hai bản khớp nhau. Gói B đã huỷ, mọi kỳ đều huỷ: bước 1 không còn kỳ nào, truy vấn con trả `null`, và gói B vẫn có một dòng với ngày trống.

**Đổi một chi tiết.** Người viết câu SQL mới thấy tên `nextDue` và nghĩ "ngày gần nhất", nên xếp theo ngày thay vì số kỳ. Hình dưới cho thấy hai cách xếp làm kỳ 2 và kỳ 3 đổi chỗ.

<svg viewBox="0 0 456 223" role="img" aria-labelledby="arch17-due-t arch17-due-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch17-due-t">Chọn theo số kỳ hoặc theo ngày</title><desc id="arch17-due-d">Hàng trên xếp theo số kỳ: kỳ 1 đã bỏ ngày 06/01, kỳ 2 ngày 01/02, kỳ 3 ngày 20/01. Hàng dưới xếp theo ngày: kỳ 2 và kỳ 3 đổi chỗ.</desc>
<defs><marker id="arch17-due-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="97" y="16">Xếp theo số kỳ</text><g transform="translate(0,26)">
<text x="70" y="24">Kỳ 1 · đã bỏ</text><text x="228" y="24">Kỳ 2</text><text x="386" y="24">Kỳ 3</text><rect x="10" y="38" width="120" height="36" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="70" y="62">06/01</text><rect x="168" y="38" width="120" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="62">01/02</text><rect x="326" y="38" width="120" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="386" y="62">20/01</text><path d="M228 75L379 139" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-due-tip)"/><path d="M386 75L235 139" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-due-tip)"/><rect x="10" y="142" width="120" height="36" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="70" y="166">06/01</text><rect x="168" y="142" width="120" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="166">20/01</text><rect x="326" y="142" width="120" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="386" y="166">01/02</text><text x="97" y="113">Xếp theo ngày</text></g>
</svg>

Xếp theo ngày, bước 3 trả 20/01 thay vì 01/02. Con số 20/01 nghe hợp lý hơn, vì kỳ 3 giao trước kỳ 2. Nhưng câu SQL vừa âm thầm đổi nghĩa một cột mà nhân viên đang dùng, trong một lần sửa được báo là "chỉ đổi cách đọc". Nếu tiệm muốn cột hiện "ngày giao gần nhất", đó là một yêu cầu mới: hỏi tiệm, đổi test, báo cho nhân viên, và làm trong một lần sửa riêng.

<details>
<summary>Nếu lỡ lọc cả kỳ đã bỏ ở bước 1 thì sao?</summary>

Điều kiện `c.status IN ('scheduled', 'skipped')` đưa kỳ 1 trở lại, và cột hiện 06/01, đúng ngày khách đã xin không giao. Test của đường đọc vì vậy cần cả gói có kỳ đã bỏ đứng đầu lẫn gói có kỳ bị dời.

</details>

## 5. Khi nào không dùng

**Màn hiện đúng thứ vừa sửa.** Màn sửa tên một loại gói rồi hiện lại đúng tên ấy thì dùng một kiểu và một hàm đọc theo mã. Tách thêm một kiểu trùng mọi trường khiến mỗi lần đổi tên phải sửa hai nơi.

**Truy vấn chậm vì thiếu chỉ mục.** Truy vấn đã trả đúng các cột cần nhưng chậm vì quét cả bảng theo email. Xem kế hoạch thực thi và thêm chỉ mục phù hợp trước.

**Chỉ một báo cáo cuối tháng cần tổng hợp.** Viết một truy vấn riêng cho báo cáo đó. Chưa cần chia mọi thao tác với gói thành hai bộ mô hình, càng chưa cần thêm database.

## 6. Tự kiểm

**1. Vì sao tách `get` và `save` thành hai hàm chưa đủ để nói đã có CQRS?**

<details>
<summary>Đáp án</summary>

Hai hàm vẫn có thể nhận và trả cùng một kiểu `Subscription`. Thử thêm một cột tổng hợp cho màn đọc: nếu kiểu dùng để ghi vẫn phải mang thêm dữ liệu ấy thì hai đường chưa tách.

</details>

**2. Vì sao chỉ còn một lần gọi database mà danh sách vẫn chậm dần khi số gói tăng?**

<details>
<summary>Đáp án</summary>

Bên trong câu SQL, truy vấn con và hàm tính giá vẫn chạy cho từng gói, kết quả vẫn có N dòng. Số lần gọi chỉ đếm số lần app hỏi SQLite, không đếm việc SQLite làm bên trong.

</details>

**3. Vì sao nhân viên vừa tải lại danh sách mà đường ghi vẫn phải đọc lại lịch khi nhận lệnh bỏ kỳ?**

<details>
<summary>Đáp án</summary>

Số kỳ đã bỏ không cho biết các kỳ có liền nhau không. Ngay cả khi màn có đủ lịch, người khác vẫn có thể vừa sửa nó. Đường ghi phải kiểm trên dữ liệu hiện tại và chặn ghi đè khi hai người cùng sửa (Bài 15).

</details>

**Ôn lại — Bài 2. Trong 100 lượt đo, có 6 lượt lâu hơn 5 ms. Mục tiêu "p95 không quá 5 ms" có đạt không?**

<details>
<summary>Đáp án</summary>

Không. Chỉ 94 lượt đạt, nên lượt thứ 95 sau khi xếp từ nhanh tới chậm đã vượt 5 ms.

</details>

## 7. Đi sâu

- [[sql-02-joins]] — vì sao một gói xuất hiện nhiều lần hoặc biến mất khi nối bảng kỳ.
- [[sql-05-indexes-performance]] — xem database tìm kỳ đầu tiên cho từng gói bằng cách nào.
- [[msg-16-cqrs]] — lưu và đồng bộ bảng đọc ở database riêng.
- [[msg-15-event-sourcing]] — lưu chuỗi sự kiện và dựng lại lịch từ đó.

→ **Bài 18 — Pipeline và plugin** — đường đọc và đường ghi cùng gọi một hàm tính giá; ai quyết định thứ tự áp các khoản giảm trong hàm ấy?
