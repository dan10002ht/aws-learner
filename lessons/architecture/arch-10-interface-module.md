# Bài 10 — Thiết kế interface của module

## 1. Bắt đầu từ ví dụ

### 1.1 Hai chỗ cùng thu tiền một kỳ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Đến hạn mỗi kỳ, app thu tiền qua **cổng thanh toán**, tức dịch vụ bên ngoài nhận mã thẻ và số tiền rồi trừ tiền thẻ. Thu một kỳ phải theo ba luật:

1. Số tiền tính bằng cent: lấy giá gói nhân 100 rồi làm tròn xuống. Đây là luật hiện hành; mục 3 bàn chuyện đổi nó.
2. Thu được thì gửi **biên lai** tới email của chủ gói, rồi mới tạo **đơn giao** để kho đóng thùng.
3. Thẻ bị từ chối thì không tạo đơn giao.

Hai chỗ trong app thu tiền. **Job buổi sáng** là chương trình tự chạy mỗi sáng, thu các kỳ đến hạn. **Nút Thu ngay** là nút nhân viên bấm khi khách gọi điện xin thu lại. Cả hai luôn phải thu thật và gửi biên lai.

### 1.2 Hai cờ bị đảo suốt hai tháng

Phần thu tiền có hàm `bill` nhận bảy tham số. Đây là cách job buổi sáng gọi nó:

```ts
const c = load(id, number);                        // đọc kỳ cần thu
const { cents } = toFlooredCents(c.price);        // tính tiền, chưa trừ
return bill(c.id, c.number, c.card_token, cents,
            c.customer_email, true, false);
```

Hai tham số cuối là **cờ**, tức giá trị true/false bật hoặc tắt một hành vi. Cờ thứ nhất là "gửi biên lai", cờ thứ hai là "xem thử": chỉ tính giá, không trừ tiền. Nút Thu ngay viết nhầm thành `false, true`:

1. Nhân viên bấm Thu ngay cho một khách.
2. `bill` nhận "không gửi biên lai" và "xem thử", nên chỉ tính giá rồi trả về bình thường. Nút Thu ngay không thấy lỗi nên tạo đơn giao.
3. Không có lỗi nào: hai giá trị đều đúng kiểu boolean, hàm chạy hết.

Hai tháng sau, kế toán so sổ mới thấy thiếu tiền. Đảo lại hai giá trị sửa được lần này, nhưng không ngăn người viết chỗ gọi thứ ba mắc lại đúng lỗi đó.

### 1.3 Interface của module là gì

**Module** là một phần code nhận trách nhiệm về một nhóm quyết định liên quan. Ở đây module **billing** quyết định thu bao nhiêu, thu thẻ nào và gửi biên lai cho ai.

**Interface của module là mọi điều bên ngoài buộc phải biết để dùng module cho đúng.** Nó gồm chữ ký hàm, tức tên hàm và kiểu tham số, kết quả. Nhưng nó còn gồm thứ tự gọi, đơn vị tiền, tác dụng của một lần gọi và cách nhận ra thất bại, kể cả khi chưa ai ghi những điều đó ra.

Hình dung quầy giữ đồ ở siêu thị: khách đưa vé số, nhận lại túi, không cần biết túi nằm kệ nào, nên quầy xếp lại kệ thì khách không phải học gì mới.

Với `bill`, chỗ gọi phải tự làm bốn việc trước khi gọi:

1. Đọc kỳ cần thu từ database.
2. Chọn hàm tính số cent, ở đây là hàm làm tròn xuống.
3. Lấy mã thẻ và email từ cùng một bản ghi. Lấy email của gói khác vẫn đúng kiểu.
4. Đặt hai cờ đúng thứ tự.

Cả bốn việc đều thuộc interface của `bill`. Cách chia module sao cho một quyết định đổi bên trong mà chỗ gọi không phải đổi theo gọi là **information hiding** (giấu thông tin).

> **Nguồn.** David Parnas, [On the Criteria To Be Used in Decomposing Systems into Modules, 1972](https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html), so hai cách chia cùng một chương trình. Ông đề nghị liệt kê các quyết định khó hoặc dễ thay đổi, rồi giao mỗi quyết định cho một module giấu nó đi, thay vì chia theo thứ tự các bước chạy.

### 1.4 Module sâu khác module nông thế nào

John Ousterhout đo **độ sâu** của module bằng cách so lượng việc nó làm giúp với độ phức tạp của interface.

| Module sâu | Module nông |
|---|---|
| Interface nhỏ, bên trong làm nhiều việc | Interface gần bằng khối lượng việc bên trong |
| Chỗ gọi đưa mã gói và số kỳ, billing lo phần còn lại | Chỗ gọi tự đọc kỳ, tính tiền, chọn thẻ, đặt cờ |
| Đổi cách tính tiền: sửa trong module | Đổi cách tính tiền: sửa mọi chỗ gọi |

Gộp bảy tham số thành một đối tượng có tên trường giúp khỏi đảo vị trí, nhưng module vẫn nông. Chỗ gọi vẫn phải điền đủ bảy trường và tự quyết mọi quy ước đi kèm; mục 3 đếm ra chín quy ước cho bảy tham số này.

> **Nguồn.** [Bản trích A Philosophy of Software Design, chương 6](https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf): Ousterhout chọn interface đủ dùng cho nhiều tình huống và cảnh báo việc giảm số hàm bằng cách thêm đối số.

### 1.5 Câu hỏi của bài này

Nên đưa job buổi sáng và nút Thu ngay một interface thế nào để không ai còn đảo được cờ? Giấu bớt thì giấu tới đâu là quá tay? Và việc ghi log (nhật ký chương trình), xử lý lỗi nên nằm ở đâu?

## 2. Ý chính

**Thiết kế interface bằng cách giấu những quyết định chỗ gọi không cần đưa ra, nhưng giữ rõ mọi kết quả có thể làm chỗ gọi đổi hành động tiếp theo.**

### 2.1 Giấu những quyết định chỗ gọi không cần đưa ra

Cả hai chỗ gọi đều thu thật, gửi biên lai, tính tiền cùng một cách. Vậy không chỗ nào cần chọn những điều đó. Billing đưa ra một hàm `collect` chỉ nhận mã gói và số kỳ:

```ts
export async function collect(key: { id: string; number: number }): Promise<"paid"> {
  const c = load(key.id, key.number);
  const { cents } = toFlooredCents(c.price);
  const result = await chargeCard(c.card_token, cents);
  if (!result.ok) throw new Declined(key);
  sendReceipt(c.customer_email, key);
  return "paid";
}
```

Job buổi sáng và nút Thu ngay giờ chỉ còn một dòng `await collect({ id, number })`. Không còn cờ nào để đảo, và billing tự lấy thẻ lẫn email từ cùng một bản ghi.

### 2.2 Giữ rõ kết quả chỗ gọi cần

Theo luật 3, thẻ bị từ chối thì không tạo đơn giao. Chỗ gọi chỉ biết điều đó nhờ `collect` ném lỗi `Declined`. Kết quả này đổi hành động tiếp theo của chỗ gọi, nên phải nằm trong interface. Mục 4 cho thấy chuyện gì xảy ra khi ai đó "giấu" luôn nó.

Nếu nhân viên cần phân biệt "thẻ bị từ chối" với "cổng chưa trả lời", hãy trả hai loại lỗi riêng. Bắt chỗ gọi dò chữ trong thông báo lỗi là đẩy quy ước của billing ra ngoài.

### 2.3 Lỗi, log và transaction thuộc về ai

**Mối quan tâm xuyên suốt** là việc nhiều phần của hệ thống cùng phải làm theo một cách, như ghi log, xử lý lỗi, mở transaction. Nếu mỗi chỗ gọi tự làm, thêm một chỗ gọi mới (ví dụ app điện thoại) là thêm một chỗ có thể quên.

- **Log** là dòng ghi lại việc chương trình đã làm. Ghi một lần trong billing: mã gói, số kỳ, kết quả, thời gian; không ghi mã thẻ. Nếu cả billing lẫn chỗ gọi (job hoặc nút) cùng ghi một lỗi, một lần thu hỏng ra hai dòng log, và người trực sự cố sẽ đếm thành hai lần.
- **Transaction** là nhóm thay đổi trong database cùng được lưu hoặc cùng bị huỷ. Sau khi `collect` trả `"paid"`, app chạy hàm `recordPayment`: ghi kỳ đã trả, cập nhật gói, tạo đơn giao. Hàm này chỉ gọi lần lượt ba việc nên gọi là hàm điều phối, và nó phải mở một transaction bao cả ba. Nếu mỗi hàm tự chốt phần mình, lỗi ở bước ba không huỷ được hai bước đã chốt.

Transaction của database không hoàn được tiền đã trừ ở cổng. Khi đã thu mà tạo đơn giao lỗi, phải báo "cần đối soát", tức so sổ của tiệm với sổ của cổng, chứ không được báo "thẻ bị từ chối".

> **Nguồn.** [iSAQB CPSA-F, LG 03-07 và 03-10](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) yêu cầu interface khó dùng sai và thiết kế cách xử lý các mối quan tâm xuyên suốt như lỗi và lưu trữ.

## 3. Con số và một phép tính thử

Đếm số điều chỗ gọi phải biết, với cùng một yêu cầu: thu thật và gửi biên lai. Mỗi điều là một quy ước mà hiểu sai thì chọn sai dữ liệu, sai hành động hoặc xử lý sai kết quả.

| Ô | Điều cần biết | `bill` | `collect` |
|---|---|---|---|
| 1 | Gói nào? | Mã gói | Mã gói |
| 2 | Kỳ nào? | Số kỳ | Số kỳ |
| 3 | Thẻ nào? | `card_token` của kỳ đã đọc | Billing lấy |
| 4 | Tính tiền bằng hàm nào? | Hàm làm tròn xuống | Billing chọn |
| 5 | Đơn vị? | Cent | Billing chọn |
| 6 | Gửi biên lai cho ai? | `customer_email` | Billing lấy |
| 7 | Gửi biên lai? | Tham số 6 là `true` | Luôn gửi khi thu được |
| 8 | Tránh xem thử? | Tham số 7 là `false` | Chỉ có thu thật |
| 9 | Khi nào được tạo đơn giao? | Khi không có lỗi | Khi không có lỗi |

<svg viewBox="0 0 480 232" role="img" aria-labelledby="arch10-a-t arch10-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch10-a-t">Điều chỗ gọi phải biết</title>
<desc id="arch10-a-d">Mỗi ô là một quy ước. Hai hàng cùng chín cột, hàng collect chuyển sáu ô vào billing.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="111" y="25">Chỗ gọi phải biết</text>
<rect x="24" y="11" width="16" height="16" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/>
<text x="350" y="25">Billing tự quyết</text>
<rect x="266" y="11" width="16" height="16" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/>
<text x="40" y="82">bill</text><rect x="83" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="101" y="82">1</text><rect x="126" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="144" y="82">2</text><rect x="169" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="187" y="82">3</text><rect x="212" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="230" y="82">4</text><rect x="255" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="273" y="82">5</text><rect x="298" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="316" y="82">6</text><rect x="341" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="359" y="82">7</text><rect x="384" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="402" y="82">8</text><rect x="427" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="445" y="82">9</text>
<text x="40" y="167">collect</text><rect x="83" y="139" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="101" y="167">1</text><rect x="126" y="139" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="144" y="167">2</text><rect x="169" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="187" y="167">3</text><rect x="212" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="230" y="167">4</text><rect x="255" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="273" y="167">5</text><rect x="298" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="316" y="167">6</text><rect x="341" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="359" y="167">7</text><rect x="384" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="402" y="167">8</text><rect x="427" y="139" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="445" y="167">9</text>
<path d="M169 192v8H421v-8" fill="none" stroke="currentColor" stroke-width="1.5"/>
<text x="295" y="221">6 quy ước chuyển vào billing</text>
</g>
</svg>

Mỗi chỗ gọi còn 9 − 6 = 3 điều phải biết. Trước đây sáu quy ước ở giữa được viết lại ở hai chỗ gọi, tức 2 × 6 = 12 lần áp dụng; nay billing áp dụng một bộ sáu cho cả hai.

Thử đổi một quyết định bên trong. Giá 18,90 đô la nhân 100 trên máy tính ra 1889,9999999999998 vì sai số khi máy lưu số thập phân, nên làm tròn xuống chỉ thu 1.889 cent. Tiệm muốn đổi sang làm tròn gần nhất để thu đúng 1.890 cent. Bảng dưới đếm số chỗ phải sửa cho việc đổi này.

| Đổi sang làm tròn gần nhất | Với `bill` | Với `collect` |
|---|---:|---:|
| Chỗ gọi phải sửa (job, nút Thu ngay) | 2 | 0 |
| Chỗ sửa trong billing | 0 | 1 |

> **Chưa đo.** Đây là phép đếm trên mô hình hai chỗ gọi; gộp câu hỏi cách khác sẽ ra số khác 9.

## 4. Mô hình hoá từng bước

Ba lần thu kỳ 1 của ba gói, của An, Bình và Chi. Thẻ của Chi bị từ chối. Giá mỗi gói 18,90 đô la; bảng vẫn dùng luật làm tròn xuống hiện hành nên mỗi lần thu ra 1.889 cent.

| Lượt | Ai gọi | Với `bill` | Với `collect` |
|---:|---|---|---|
| 1 | Job buổi sáng, gói của An | Thu 1.889 cent, gửi biên lai, tạo đơn giao | Như bên trái |
| 2 | Nút Thu ngay, gói của Bình, cờ viết `false, true` | Chỉ tính giá, không thu, không biên lai, trả về bình thường, tạo đơn giao | Không có cờ: thu 1.889 cent, gửi biên lai, tạo đơn giao |
| 3 | Nút Thu ngay, gói của Chi | Ném lỗi, không tạo đơn giao | Ném `Declined`, không tạo đơn giao |

Ở lượt 2, `bill` làm Bình nhận cà phê miễn phí, và lỗi chỉ lộ ra khi so sổ. `collect` không cho chỗ gọi chọn sai, vì không còn gì để chọn.

**Đổi một chi tiết.** Một người sửa billing cho rằng "lỗi làm phiền chỗ gọi", nên thay `throw new Declined(key)` bằng `return;` và đổi kiểu trả về thành `Promise<"paid" | void>`. Đi lại lượt 3: `collect` trả về bình thường, nút Thu ngay chạy tiếp dòng sau `await` và tạo đơn giao cho Chi. Không có khoản thu, không có biên lai, nhưng kho vẫn đóng thùng.

<ab-toggle data-labels="Ném lỗi|Trả về bình thường">
<svg viewBox="0 0 480 224" role="img" aria-labelledby="arch10-b0-t arch10-b0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch10-b0-t">collect ném lỗi khi thẻ bị từ chối</title>
<desc id="arch10-b0-d">Thẻ của Chi bị từ chối. collect ném lỗi, nút Thu ngay không tạo đơn giao.</desc>
<defs><marker id="arch10-b0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="150" y="5" width="180" height="38" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="240" y="30">Thẻ bị từ chối</text><path d="M240 43V76" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b0-m)"/><rect x="135" y="77" width="210" height="40" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="240" y="103">Nút Thu ngay chờ collect</text><g opacity="1"><path d="M205 117V136H115V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b0-m)"/><text x="115" y="130">ném lỗi</text><rect x="14" y="172" width="202" height="43" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="115" y="199">Không tạo đơn giao</text></g><g opacity="0.32"><path d="M275 117V136H365V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b0-m)"/><text x="380" y="130">trả về bình thường</text><rect x="264" y="172" width="202" height="43" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="365" y="199">Tạo đơn giao cho Chi</text></g>
</g>
</svg>
<svg viewBox="0 0 480 224" role="img" aria-labelledby="arch10-b1-t arch10-b1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch10-b1-t">collect trả về bình thường khi thẻ bị từ chối</title>
<desc id="arch10-b1-d">Thẻ của Chi bị từ chối. collect trả về bình thường, nút Thu ngay tạo đơn giao.</desc>
<defs><marker id="arch10-b1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="150" y="5" width="180" height="38" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="240" y="30">Thẻ bị từ chối</text><path d="M240 43V76" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b1-m)"/><rect x="135" y="77" width="210" height="40" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="240" y="103">Nút Thu ngay chờ collect</text><g opacity="0.32"><path d="M205 117V136H115V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b1-m)"/><text x="115" y="130">ném lỗi</text><rect x="14" y="172" width="202" height="43" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="115" y="199">Không tạo đơn giao</text></g><g opacity="1"><path d="M275 117V136H365V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b1-m)"/><text x="380" y="130">trả về bình thường</text><rect x="264" y="172" width="202" height="43" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="365" y="199">Tạo đơn giao cho Chi</text></g>
</g>
</svg>
<ab-note>Lỗi nhảy qua dòng tạo đơn giao.</ab-note>
<ab-note>Trả về bình thường là nút Thu ngay chạy tiếp tới dòng tạo đơn giao.</ab-note>
</ab-toggle>

<details>
<summary>Vì sao TypeScript không báo lỗi ở chỗ gọi?</summary>

Chỗ gọi viết `await collect(...)` rồi đi tiếp, không đọc kết quả. Với nó, `"paid"` hay `undefined` đều như nhau, nên đổi kiểu trả về không làm dòng nào sai kiểu. Thoả thuận "không ném lỗi nghĩa là đã thu" chưa bao giờ nằm trong kiểu, nó nằm trong cách chỗ gọi dùng hàm. Muốn đổi sang trả kết quả, phải đổi cả chỗ gọi để chỉ tạo đơn giao khi kết quả là `"paid"`.

</details>

## 5. Khi nào không dùng

**Chỗ gọi thật sự cần chọn.** Dấu hiệu: hợp đồng cho khách chọn địa chỉ kế toán riêng để nhận biên lai. Cách đơn giản hơn, chọn một trong hai: billing tự đọc email nhận biên lai khách đã lưu thay cho email chủ gói; hoặc `collect` nhận thêm tham số có tên `receiptTo`. Lý do: billing luôn lấy email chủ gói sẽ gửi nhầm người.

**Màn chỉ xem, không thu.** Dấu hiệu: màn xem giá vẫn gọi hàm thu với cờ "xem thử", nên test màn này phải dựng cả thẻ và cổng thanh toán giả. Cách đơn giản hơn: cho màn đó gọi hàm tính giá riêng. Lý do: màn chỉ để xem không cần mang theo quyền thu tiền.

**Hàm nhỏ, một chỗ dùng.** Dấu hiệu: hàm đổi định dạng ngày chỉ một báo cáo dùng và không đòi thứ tự gọi nào. Cách đơn giản hơn: để hàm cạnh báo cáo. Lý do: học cách cấu hình một module định dạng tốn công hơn đọc thẳng phép đổi ngày.

## 6. Tự kiểm

**1. Vì sao gộp bảy tham số thành một đối tượng chưa chắc làm module sâu hơn?**

<details>
<summary>Đáp án</summary>

Tên trường giúp tránh đảo vị trí, nhưng chỗ gọi vẫn tự chọn thẻ, đơn vị, email và hai cờ. Thử đổi cách chọn thẻ rồi đếm số chỗ gọi phải sửa: vẫn là mọi chỗ gọi.

</details>

**2. Vì sao thu hẹp interface thành một hàm luôn trả về bình thường lại nguy hiểm?**

<details>
<summary>Đáp án</summary>

Chỗ gọi dựa vào lỗi để không tạo đơn giao. Bỏ tín hiệu đó mà không có tín hiệu thay thế thì lần thu bị từ chối đi tiếp y như lần thu thành công.

</details>

**3. Vì sao mỗi hàm ghi tự chốt transaction của mình vẫn có thể để lại kỳ đã trả mà chưa có đơn giao?**

<details>
<summary>Đáp án</summary>

Lần ghi kỳ đã trả được chốt trước khi tạo đơn giao. Tạo đơn giao lỗi thì chỉ huỷ được phần của nó, không kéo lùi được phần đã chốt. Hàm điều phối phải mở một transaction bao cả ba lần ghi.

</details>

**Ôn lại — Bài 9. Nếu cổng thanh toán đổi số cent sang chuỗi đô la, ai đổi cách gửi và ai quyết định thu bao nhiêu?**

<details>
<summary>Đáp án</summary>

Adapter, tức lớp bọc dịch cách gọi của tiệm sang cách gọi của cổng, đổi cách biểu diễn số tiền. Billing vẫn quyết định thu bao nhiêu theo luật của tiệm. Chỉ đổi định dạng thì job buổi sáng và nút Thu ngay không phải sửa.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — thiết kế interface khi chỗ gọi nằm ở chương trình khác, bên kia mạng, và có thể chưa nâng phiên bản.
- [[be-05-testing]] — giữ cả hành vi thành công lẫn thất bại qua một lần đổi interface.
- [[be-02-database-engineering]] — xác định những lần ghi nào phải nằm chung một transaction.

→ **Bài 11 — Bốn cách viết nghiệp vụ** — bên ngoài chỉ cần gọi "thu một kỳ", vậy bên trong nên tổ chức các luật thế nào?
