# Bài 9 — Pattern bọc ranh giới

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm thu tiền qua cổng thanh toán

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Đến hạn mỗi kỳ, app thu tiền qua một **cổng thanh toán**, tức dịch vụ của một công ty bên ngoài. App gửi mã thẻ của khách và số tiền, cổng trừ tiền thẻ rồi báo đã thu hay thẻ bị từ chối.

Mã thẻ (`token`) là chuỗi do cổng cấp thay cho số thẻ thật. App lưu tiền bằng số nguyên cent: 18,90 đô la là 1.890 cent. Hiện app gọi **cổng A** ở hai chỗ:

1. **Gia hạn**: mỗi sáng thu tiền kỳ đến hạn. Thu được thì kỳ thành "đã trả", thẻ bị từ chối thì gói chuyển sang "nợ" (`past_due`).
2. **Trả nợ**: khách đang nợ bấm nút trả khoản còn thiếu. Thẻ bị từ chối thì gói vẫn ở "nợ".

### 1.2 Cổng A đổi cách gọi

Cổng A báo còn 30 ngày nữa sẽ tắt phiên bản API đang dùng. API ở đây là cách gọi mà cổng công bố cho bên ngoài. Trường `cents` nhận số nguyên sẽ đổi thành `amount` nhận chuỗi tính bằng đô la, nên 1.890 cent phải gửi thành `"18.90"`. Đây là đoạn gia hạn hiện tại:

```ts
const reply = await gateA.debit({ token, cents });
return reply.ok ? "paid" : "past_due";
```

Tên hàm `debit`, tên trường `cents` và cách đọc `ok` đều là quy ước của cổng A, và đoạn trả nợ chép y hệt. Muốn chuyển phiên bản, nhóm phải:

1. Tìm mọi chỗ tạo đối tượng gửi cho cổng A (hiện có hai chỗ).
2. Sửa cả hai đúng ngày cổng A chuyển phiên bản.
3. Báo người đang viết tính năng thứ ba, **thu trước nhiều kỳ** (khách trả một lần cho vài kỳ tới), vì người đó vừa chép đoạn này vào nhánh của mình.

Người thứ ba phải theo dõi ngày cổng A đổi phiên bản, vì code nghiệp vụ của tiệm đang nói bằng ngôn ngữ của cổng A.

### 1.3 Lớp bọc là gì

**Lớp bọc là một hàm hay đối tượng đứng giữa code của mình và một thứ bên ngoài. Code của mình gọi lớp bọc theo cách mình chọn, còn lớp bọc nói chuyện với bên ngoài theo cách của bên kia.**

Hình dung ổ chuyển phích cắm khi đi nước ngoài: máy sấy giữ phích cũ, ổ chuyển lo khớp với ổ điện trên tường; ổ điện đổi kiểu thì chỉ thay ổ chuyển.

Cách gọi mà bên dùng dựa vào gọi là **interface**: tên hàm, tham số, kết quả và cách báo lỗi. Tiệm tự đặt interface thu tiền tên `Charge`: nhận mã thẻ và số cent, trả `"paid"` nếu đã thu, `"declined"` nếu thẻ bị từ chối.

```ts
type Charge = (token: string, cents: number) => Promise<"paid" | "declined">;

// gia hạn sau khi đổi
const result = await charge(token, cents);
return result === "paid" ? "paid" : "past_due";
```

Lúc app khởi động, ta bọc cổng A thành một hàm kiểu `Charge`. Bên trong, hàm này gọi `gateA.debit` và đổi `ok` thành `"paid"` hay `"declined"`. Gia hạn, trả nợ và thu trước nhiều kỳ chỉ nhận hàm đó, nên khi cổng A đổi `cents` thành `amount`, chỉ ruột hàm bọc phải sửa. `Charge` chỉ báo kết quả của lần thu; chuyện kỳ thành "đã trả" hay gói thành "nợ" vẫn do gia hạn quyết định, nằm ngoài lớp bọc.

Lớp bọc đổi cách gọi của một thứ có sẵn cho khớp với interface mà bên dùng cần gọi là **adapter**, đúng vai trò của ổ chuyển phích cắm. Từ đây gọi hàm bọc cổng A là **adapter A** (`adaptA`). Adapter là một **pattern**, tức một cách giải có tên cho bài toán hay gặp; bài này xét bốn pattern lớp bọc và một pattern tạo đối tượng.

### 1.4 Adapter khác facade thế nào

Facade cũng là lớp bọc nhưng giải bài toán khác. Để hiện biên lai, màn xem biên lai phải gọi ba hàm của cổng theo thứ tự: tìm mã giao dịch theo kỳ, lấy chi tiết, rồi xin đường dẫn tải. **Facade** gom ba bước đó thành một thao tác "lấy biên lai của kỳ", giấu thứ tự gọi và dữ liệu trung gian.

| Adapter | Facade |
|---|---|
| Bọc một thao tác có cách gọi không khớp với interface mình cần | Bọc một chuỗi thao tác mà người gọi phải nhớ thứ tự |
| Ví dụ: adapter A dịch `cents` sang `amount`, dịch `ok` sang `"paid"` | Ví dụ: "lấy biên lai của kỳ" thay cho ba lần gọi nối nhau |

Với cả hai, chỗ gọi không còn gọi thẳng hàm của cổng mà gọi một interface mới do tiệm đặt. Mục 2.2 có thêm hai loại lớp bọc giữ nguyên interface của thứ được bọc.

### 1.5 Câu hỏi của bài này

Không phải lớp bọc nào cũng chặn được thay đổi. Đặt lớp bọc ở đâu để cổng A đổi mà code nghiệp vụ không phải sửa? Chọn loại lớp bọc nào cho việc nào? Và vì sao một lớp bọc giữ nguyên interface vẫn có thể làm khách mất tiền?

## 2. Ý chính

**Đặt lớp bọc sao cho code nghiệp vụ chỉ nói bằng ngôn ngữ của tiệm (mã thẻ, số cent, đã thu hay bị từ chối), còn mọi quy ước của bên ngoài nằm trong lớp bọc; rồi kiểm bằng cách đổi thử đúng quy ước đó.**

### 2.1 Adapter dịch cả chiều đi lẫn chiều về

Tiệm ký thêm **cổng B** cho một số khách. Cổng B nhận hai đối số, số tiền là chuỗi đô la, và khi từ chối thẻ thì ném lỗi `Refused` thay vì trả `ok: false`. Adapter cho cổng B:

```ts
const adaptB = (gateB: GateB): Charge => async (token, cents) => {
  try {
    await gateB.collect(token, toDollars(cents));
    return "paid";
  } catch (error) {
    if (error instanceof Refused) return "declined";
    throw error;
  }
};
```

Chiều đi đổi số cent thành chuỗi đô la. Chiều về chỉ đổi đúng lỗi `Refused` thành `"declined"`, mọi lỗi khác được ném tiếp. Nếu `catch` trả `"declined"` cho mọi lỗi, thì cả lỗi do chính code của tiệm gửi số tiền sai định dạng cũng biến thành "thẻ bị từ chối". Khi đó khách có thay bao nhiêu thẻ cũng không trả được tiền.

Adapter chỉ chặn được thay đổi khi quy ước của cổng không lọt ra ngoài. Giả sử adapter A không chỉ trả `"declined"` mà trả luôn mã từ chối gốc của cổng, ví dụ `D05` là mã cổng A dùng cho "thẻ hết tiền". Trả nợ so `D05` để nhắc khách nạp tiền, nên cổng A đổi mã là phải sửa trả nợ, dù file đó không import gì từ cổng A. Phép kiểm là đổi thử tên trường và một mã lỗi, rồi đếm file ngoài adapter phải sửa: phải bằng 0.

> **Nguồn.** Trong [Gateway](https://martinfowler.com/articles/gateway-pattern.html), Martin Fowler phân biệt việc làm gọn một API phức tạp (facade) với việc làm cho một interface khớp interface khác (adapter).

### 2.2 Proxy và decorator giữ nguyên interface

Khi đã có `Charge`, ta có thể bọc thêm một lớp nhận vào một `Charge` và trả ra một `Charge`. Người viết gia hạn không biết mình nhận hàm gốc hay hàm đã bọc. Có hai lý do để bọc như vậy:

- **Proxy** đứng thay hàm thật để quyết định lời gọi có được đi tiếp hay không. Ví dụ bản chạy thử trên máy lập trình viên chặn mọi lời gọi tới cổng thật và báo lỗi trước khi gửi.
- **Decorator** để lời gọi đi tiếp nhưng làm thêm việc trước hoặc sau: đo thời gian, ghi log, hoặc thử lại khi **hết hạn chờ**, tức app đợi quá thời gian quy định mà chưa nhận được câu trả lời.

Nhìn chữ ký hàm, tức kiểu tham số và kết quả, thì hai loại giống hệt nhau. Để phân biệt, thử bỏ lớp bọc và hỏi mất gì. Nếu bản chạy thử bỗng thu tiền thật, bạn vừa bỏ một proxy. Nếu vẫn thu như cũ nhưng mất số đo thời gian, bạn vừa bỏ một decorator.

Giữ nguyên interface không có nghĩa là giữ nguyên hậu quả. Hết hạn chờ chưa chắc là cổng chưa trừ tiền, vì có thể chỉ câu trả lời bị chậm. Khi đó **decorator thử lại** gửi lần hai sẽ trừ tiền khách lần nữa (mục 4).

### 2.3 Factory tạo đúng adapter ở một chỗ

Giờ tiệm có adapter A và adapter B. Nếu gia hạn tự tạo adapter, lần thêm cổng C lại phải mở file gia hạn. **Factory** là hàm chỉ làm một việc: nhận thông tin cần thiết và trả về bản cụ thể phù hợp.

```ts
function makeCharge(gate: GateA | GateB): Charge {
  return gate instanceof GateA ? adaptA(gate) : adaptB(gate);
}
```

Gọi factory ở chỗ app ghép các phần lúc khởi động (Bài 7 gọi là composition root). Nếu hợp đồng từng khách quy định cổng, tạo sẵn cả hai `Charge` lúc khởi động rồi để phần đọc hợp đồng chọn hàm cho từng kỳ. "Khoản này thu theo hợp đồng nào" là quyết định kinh doanh; tạo ra hàm biết gọi cổng ấy là việc của factory.

## 3. Con số và một phép tính thử

Hình dưới tô cam mọi chỗ phải biết tên trường `cents` của cổng A, trước và sau khi có adapter A.

<ab-toggle data-labels="Gọi thẳng|Qua adapter">
<svg viewBox="0 0 480 172" role="img" aria-labelledby="arch09-0-t arch09-0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch09-0-t">Gia hạn và trả nợ gọi thẳng cổng A</title>
<desc id="arch09-0-d">Màu cam đánh dấu chỗ phải biết tên trường cents. Gia hạn và trả nợ đều tô cam.</desc>
<defs><marker id="arch09-0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="8" y="10" width="127" height="63" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="71" y="35">Gia hạn</text><text x="71" y="56">debit • cents</text><path d="M135 41 L366 74" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-0-m)"/>
<rect x="8" y="98" width="127" height="63" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="71" y="123">Trả nợ</text><text x="71" y="144">debit • cents</text><path d="M135 129 L366 96" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-0-m)"/>
<rect x="368" y="55" width="104" height="60" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="420" y="91">Cổng A</text>
</g>
</svg>
<svg viewBox="0 0 480 172" role="img" aria-labelledby="arch09-1-t arch09-1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch09-1-t">Gia hạn và trả nợ gọi qua adapter A</title>
<desc id="arch09-1-d">Gia hạn và trả nợ chỉ biết Charge. Chỉ adapter A tô cam vì biết tên trường cents.</desc>
<defs><marker id="arch09-1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="8" y="10" width="127" height="63" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="71" y="35">Gia hạn</text><text x="71" y="56">Charge</text><path d="M135 41 L203 74" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-1-m)"/>
<rect x="8" y="98" width="127" height="63" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="71" y="123">Trả nợ</text><text x="71" y="144">Charge</text><path d="M135 129 L203 96" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-1-m)"/>
<rect x="204" y="53" width="122" height="64" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="265" y="79">Adapter A</text><text x="265" y="100">debit • cents</text><path d="M326 85H366" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-1-m)"/>
<rect x="368" y="55" width="104" height="60" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="420" y="91">Cổng A</text>
</g>
</svg>
<ab-note>Đổi tên trường phải sửa cả hai đường.</ab-note>
<ab-note>Chỉ adapter A biết tên trường của cổng A.</ab-note>
</ab-toggle>

Đếm số file phía app phải sửa khi cổng A đổi `cents` thành `amount`:

| Khi cổng A đổi tên trường và đơn vị | Gọi thẳng | Qua adapter A |
|---|---:|---:|
| File nghiệp vụ (gia hạn, trả nợ) | 2 | 0 |
| File adapter | 0 | 1 |
| Tổng | 2 | 1 |
| Tổng khi thêm thu trước nhiều kỳ | 3 | 1 |

Với hai chỗ gọi, adapter chỉ bớt một file, chưa tính công chuyển hai chỗ sang `Charge` lần đầu. Lợi ích tăng theo số chỗ gọi: N chỗ gọi thẳng thì sửa N file, qua adapter vẫn là 1, miễn là tính năng mới dùng `Charge`.

> **Chưa đo.** Đây là phép đếm trên mô hình hai chỗ gọi, chưa đo công sửa thật.

## 4. Mô hình hoá từng bước

Gia hạn thu kỳ 1 của một gói, 1.890 cent, qua decorator thử lại bọc ngoài adapter A. **Sổ thu** là danh sách các khoản cổng A đã trừ tiền.

<svg viewBox="0 0 480 298" role="img" aria-labelledby="arch09-s-t arch09-s-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch09-s-t">Một chữ paid, hai khoản trong sổ thu</title>
<desc id="arch09-s-d">Thời gian đi xuống. Decorator thử lại gửi hai lần tới cổng A, sổ thu có hai khoản 1.890.</desc>
<defs><marker id="arch09-s-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="80" y="22">Decorator thử lại</text><text x="300" y="22">Cổng A</text><text x="411" y="22">Sổ thu (cent)</text><path d="M68 32V284M300 32V284" fill="none" stroke="currentColor" stroke-width="1.5"/><g data-step="1"><text x="184" y="54">thu kỳ 1</text><path d="M68 65H300" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/><rect x="358" y="48" width="106" height="34" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="411" y="71">1.890</text><path d="M300 65H356" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
<g data-step="2"><text x="184" y="117">hết hạn chờ</text><path d="M300 128H68" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#arch09-s-m)"/></g>
<g data-step="3"><text x="184" y="180">gửi lại kỳ 1</text><path d="M68 191H300" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/><rect x="358" y="174" width="106" height="34" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="411" y="197">1.890</text><path d="M300 191H356" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
<g data-step="4"><text x="184" y="243">paid</text><path d="M300 254H68" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
</g>
</svg>

| Bước | Decorator thử lại | Cổng A | Sổ thu |
|---:|---|---|---|
| 1 | Gửi yêu cầu thu kỳ 1, 1.890 cent | Trừ tiền, ghi sổ, chuẩn bị trả lời | 1.890 |
| 2 | Chờ quá hạn, nhận lỗi hết hạn chờ | Câu trả lời chưa tới nơi | 1.890 |
| 3 | Gửi lại yêu cầu thu kỳ 1 | Thấy một yêu cầu mới, trừ tiền lần nữa | 1.890; 1.890 |
| 4 | Nhận `"paid"`, trả cho gia hạn | Trả lời thành công | 1.890; 1.890 |

Gia hạn ghi kỳ 1 đã trả một lần, nhưng khách mất 1.890 × 2 = 3.780 cent. Yêu cầu ở bước 3 chỉ mang mã thẻ và số tiền, mà một khách có thể có hai gói cùng giá 18,90 đô la thu cùng ngày bằng một thẻ, nên cổng không được tự gộp hai yêu cầu trùng hai thông tin đó.

**Đổi một chi tiết.** Adapter A gửi kèm một **mã lần thu** cố định cho mỗi kỳ, ví dụ mã gói nối với số kỳ. Ở bước 3, cổng A thấy mã này đã có trong sổ thu, nên không trừ tiền nữa mà trả lại kết quả của lần đầu. Sổ chỉ còn một khoản 1.890. Gửi lại nhiều lần mà kết quả vẫn như gửi một lần gọi là **tính luỹ đẳng** (idempotency), và mã lần thu còn gọi là khoá idempotency.

<details>
<summary>Nếu cổng không nhận mã lần thu thì decorator thử lại nên làm gì?</summary>

Không tự thử lại. Khi hết hạn chờ, trả một kết quả thứ ba là "chưa rõ" để người đối soát so với sổ của cổng. Thêm kết quả thứ ba là đổi `Charge`, nên gia hạn cũng phải quyết định làm gì với kỳ "chưa rõ".

</details>

> **Nguồn.** [AWS Builders' Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) lưu ý một lời gọi hết hạn chờ vẫn có thể đã có tác dụng ở phía bên kia, và khuyên làm API luỹ đẳng để thử lại được an toàn.

## 5. Khi nào không dùng

**Chỉ một chỗ gọi, chạy một lần.** Dấu hiệu: công cụ nhập dữ liệu chạy một lần, gọi đúng một hàm bên ngoài. Cách đơn giản hơn: gọi thẳng. Lý do: bên kia đổi thì sửa một dòng ngay chỗ đọc, còn thêm factory và adapter bắt người đọc mở thêm hai file.

**Facade gom thừa bước.** Dấu hiệu: màn tra cứu chỉ cần mã giao dịch, màn tải biên lai cần cả đường dẫn. Cách đơn giản hơn: thay vì cho cả hai màn dùng facade "lấy biên lai của kỳ", giữ hàm tìm mã riêng, chỉ ghép bước xin đường dẫn ở màn tải. Lý do: facade luôn xin đường dẫn sẽ gọi thừa mỗi lần mở danh sách, và lỗi ở bước đó làm hỏng cả danh sách.

**Không nhận ra được lần gửi lại.** Dấu hiệu: cổng không nhận mã lần thu. Cách đơn giản hơn: bỏ decorator thử lại khỏi đường thu tiền, trả "chưa rõ" như mục 4. Lý do: decorator giữ nguyên interface, nên nhìn chữ ký không thấy rủi ro thu hai lần.

## 6. Tự kiểm

**1. Vì sao tìm thấy đúng một chỗ gọi thư viện của cổng A vẫn chưa chứng minh được đổi API chỉ phải sửa một file?**

<details>
<summary>Đáp án</summary>

Chỗ tạo đối tượng gửi đi và chỗ đọc mã lỗi trả về có thể nằm ngoài file đó. Phải đổi thử tên trường và một mã lỗi, rồi đếm file phải sửa.

</details>

**2. Vì sao adapter B chỉ đổi lỗi `Refused` thành `"declined"` mà không đổi mọi lỗi?**

<details>
<summary>Đáp án</summary>

Vì gia hạn dựa vào `"declined"` để chuyển gói sang "nợ" và báo khách đổi thẻ. Lỗi do app gửi sai định dạng không phải lỗi của thẻ, nên khách đổi thẻ cũng không trả được. Lỗi đó phải được ném tiếp để lập trình viên thấy.

</details>

**3. Vì sao decorator thử lại trả đúng kiểu `Charge` mà vẫn có thể làm khách mất thêm tiền?**

<details>
<summary>Đáp án</summary>

Kiểu `Charge` chỉ mô tả một lần trả về. Bên trong, decorator có thể đã gửi hai yêu cầu trước khi trả về một lần. Muốn biết khách mất bao nhiêu, phải đối chiếu sổ thu của cổng.

</details>

**Ôn lại — Bài 3. Hai file không import nhau, nhưng lần nào cổng A đổi mã từ chối cũng phải sửa cả hai. Chúng phụ thuộc vào điều gì?**

<details>
<summary>Đáp án</summary>

Cả hai cùng dựa vào quy ước mã lỗi của cổng A. Bài 3 gọi đây là coupling: hai phần phải sửa cùng nhau dù không gọi nhau. Cách gỡ là dịch mã lỗi một lần trong adapter.

</details>

## 7. Đi sâu

- [[ds-21-idempotency]] — cách dùng mã lần thu để gửi lại yêu cầu mà chỉ trừ tiền một lần.
- [[sd-28-payment-system]] — làm gì khi sổ của tiệm và sổ của cổng cho hai câu trả lời khác nhau.

→ **Bài 10 — Thiết kế interface của module** — `Charge` đã giấu cổng, nhưng người gọi còn phải nhớ bao nhiêu điều nữa để thu đúng một kỳ?
