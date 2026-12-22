# Bài 22 — Context map và anti-corruption layer

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm cà phê thu tiền qua một công ty khác

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**, giá 18,90 USD, tức 1.890 cent. Tiệm không tự trừ tiền thẻ mà gọi sang **cổng thanh toán** (gọi tắt là **cổng**), một công ty bên ngoài có API riêng.

Phần app lo việc thu tiền, gọi là phần **Thu tiền** (gồm cả bộ đếm lỗi và màn chăm sóc khách xem kết quả thu), giữ ba luật:

> 1. Kỳ chỉ được coi là đã thu khi cổng ghi nhận đúng bằng giá kỳ, 1.890 cent.
> 2. Mỗi lần thu bị từ chối thì **bộ đếm lỗi** của gói tăng 1. Thu được thì bộ đếm về 0.
> 3. Bộ đếm lỗi chạm 3 thì huỷ gói.

Mỗi lần thu, cổng trả về một mã giao dịch, một trạng thái và số tiền dạng chuỗi như `"18.90"`. Trạng thái do cổng đặt tên: `authorized` (ngân hàng đã giữ tiền, chưa chuyển), `processing` (đang xử lý), `declined` (thẻ bị từ chối), `captured` (tiền đã chuyển). Trong code, bộ dữ liệu này có kiểu `GatewayPayment`.

### 1.2 Cổng thêm một trạng thái, khách bị huỷ gói oan

Lan đang có 2 lần thu lỗi. Hàm đếm lỗi của Thu tiền đọc thẳng trạng thái cổng:

```ts
function countFailures(p: GatewayPayment, failures: number) {
  if (p.state === "captured") return p.amount === "18.90" ? 0 : failures;
  if (p.state === "authorized" || p.state === "processing") return failures;
  return failures + 1; // mọi trạng thái khác đều bị coi là lỗi
}
```

1. Cổng thêm trạng thái mới `posted` mà không báo trước. Lần thu kỳ 3 của Lan, mã giao dịch I7, trả về `posted` kèm `"18.90"`.
2. Hàm trên không biết `posted`, rơi xuống dòng cuối, bộ đếm của Lan lên 3. Tối đó gói bị huỷ theo luật 3.
3. Màn chăm sóc khách cũng đọc thẳng trạng thái cổng nên hiện nguyên chữ `posted`. Lan gọi đến hỏi, nhân viên không biết đã thu tiền hay chưa.
4. Hôm sau cổng xác nhận: `posted` nghĩa là tiền đã chuyển, giống `captured`. Lan bị huỷ oan, và nhóm dev phải sửa cả hàm đếm lỗi lẫn màn chăm sóc khách.

### 1.3 Context map là gì

Bài 21 gọi mỗi vùng mà ở đó một từ chỉ có một nghĩa là một **bounded context**. Ở đây có ba vùng liên quan: Cổng (thuộc công ty bên ngoài), Thu tiền và Giao hàng. Chữ "đã thu" ở Cổng nghĩa là tiền đã chuyển, còn ở Thu tiền nghĩa là đúng 1.890 cent cho đúng kỳ này.

**Context map là bản vẽ các bounded context và đường nối giữa chúng, trên mỗi đường ghi bên nào phải đổi theo bên nào và dữ liệu được dịch ở đâu.**

Hình dung một con sông. Nhà máy ở thượng nguồn đổ gì xuống, làng ở hạ nguồn phải hứng, còn làng không đổi được dòng nước. Trong context map, bên có quyền đổi gọi là **upstream** (bên trên), bên phải chịu theo gọi là **downstream** (bên dưới).

Vẽ bản đồ cho tiệm theo ba bước:

1. Nối hai vùng nếu vùng này cần dữ liệu của vùng kia: Thu tiền cần kết quả từ Cổng, Giao hàng cần biết kỳ nào đã thu.
2. Với mỗi đường, hỏi: lần đổi gần nhất, ai quyết định ngày áp dụng? Cổng thêm `posted` mà không chờ tiệm, nên Cổng là bên trên, Thu tiền là bên dưới, dù chính Thu tiền là bên gọi API. Vẽ theo chiều gọi HTTP sẽ ra bản đồ sai.
3. Ghi lên đường nối kiểu quan hệ (bảng ở mục 2.1) và chỗ dịch dữ liệu.

### 1.4 Anti-corruption layer là gì

**Anti-corruption layer (ACL) là một lớp code ở rìa của bên dưới, là nơi duy nhất đọc dữ liệu của bên trên và dịch nó sang khái niệm của bên dưới.** Tên gọi nói lên mục đích: chữ của cổng không được lọt vào làm hỏng mô hình của Thu tiền.

Hình dung tiệm thuê một người phiên dịch ở quầy. Chỉ người này nghe khách nước ngoài, rồi nói lại cho nhân viên bằng tiếng của tiệm. Gặp câu không hiểu, họ nói "chưa rõ, để tôi hỏi lại" chứ không đoán.

Trong code, ACL nhận dữ liệu cổng và trả về một **kết luận** của Thu tiền (kiểu `Outcome`), chỉ có bốn giá trị: `paid` (đã thu đủ), `failed` (bị từ chối), `pending` (đang chờ), `unknown` (chưa rõ). Hàm đếm lỗi và màn chăm sóc khách chỉ nhận kết luận, không bao giờ thấy chữ của cổng. Màn hiện bốn kết luận thành "Đã thu", "Bị từ chối", "Đang chờ", "Cần đối chiếu".

```ts
function translate(p: GatewayPayment, priceCents: number): Outcome {
  if (p.state === "declined") return "failed";
  if (p.state === "authorized" || p.state === "processing") return "pending";
  if (p.state === "captured" && toCents(p.amount) === priceCents) return "paid";
  notifyReconciler(`${p.ref}/${p.state}`); // báo người đối chiếu
  return "unknown";
}
```

Hàm `toCents` đổi chuỗi `"18.90"` thành số 1.890. Hàm đếm lỗi giờ chỉ xét kết luận: `paid` thì về 0, `failed` thì cộng 1, còn lại giữ nguyên. Gặp `posted`, ACL trả `unknown` và báo mã I7 cho **người đối chiếu**, người của tiệm tra giao dịch với cổng.

### 1.5 ACL khác adapter thế nào

Bài 9 có **adapter**: đoạn code đổi hình thức (kiểu dữ liệu, tên hàm, cách gọi) của bên ngoài cho khớp với bên trong, nhưng giữ nguyên nghĩa. Hai thứ dễ nhầm vì đều đứng ở rìa.

| Adapter | ACL |
|---|---|
| Đổi hình thức, giữ nguyên nghĩa | Đổi nghĩa sang khái niệm của mình |
| `"18.90"` thành 1.890 cent | `captured` + số tiền bằng giá kỳ thành `paid` |
| Một giá trị vào, một giá trị ra | Gộp nhiều trường mới ra được một kết luận |

Ví dụ: cổng trả `captured` kèm `"18.09"`. Adapter đổi đúng thành 1.809 cent là xong việc. Nhưng chênh 81 cent không nói thẻ bị từ chối, cũng không nói kỳ đã thu đủ. Chỉ ACL, nơi biết luật 1, trả lời được: `unknown`. Hàm `toCents` ở trên chính là một adapter nằm trong ACL.

### 1.6 Câu hỏi của bài này

Làm sao biết bên nào phải đổi theo bên nào? Dịch tới mức nào thì đủ, và vì sao cần riêng kết luận "chưa rõ"? Khi nào dùng thẳng chữ của bên ngoài lại đúng?

## 2. Ý chính

**Khi bên trên tự đặt tên và nghĩa mà bên dưới không kiểm soát được, hãy để đúng một chỗ ở rìa dịch dữ liệu của họ sang kết luận của mình, và giữ riêng kết luận "chưa rõ" cho thứ chưa dịch được.**

### 2.1 Vẽ bản đồ trước: các kiểu quan hệ

Eric Evans đặt tên cho các kiểu quan hệ giữa hai bounded context. Mỗi tên trả lời câu hỏi: khi mô hình cần đổi, ai quyết định và bên kia làm gì.

| Kiểu quan hệ | Nghĩa |
|---|---|
| Partnership | Hai bên cùng thành bại, cùng lập kế hoạch; một bên trễ thì cả hai dời mốc |
| Shared kernel | Dùng chung một phần nhỏ mô hình; sửa phần chung phải hỏi bên kia |
| Customer/supplier | Bên trên đưa yêu cầu của bên dưới vào kế hoạch của mình |
| Conformist | Bên dưới dùng nguyên mô hình bên trên, không dịch |
| Anti-corruption layer | Bên dưới dịch dữ liệu bên trên ở rìa |
| Open host service | Bên trên mở một API chung cho mọi bên |
| Published language | Các bên trao đổi bằng định dạng có tài liệu đầy đủ |
| Separate ways | Không tích hợp vì lợi ích quá nhỏ so với công sức |

Một đường nối có thể mang nhiều tên: cổng mở API chung có tài liệu (tức open host service kèm published language), còn Thu tiền vẫn đặt ACL. Thu tiền không thương lượng được lịch của cổng, nên đây không phải customer/supplier.

> **Nguồn.** Eric Evans, [DDD Reference, trang 28–37](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf): bên trên, bên dưới, context map và các kiểu quan hệ trên. Ông khuyên vẽ hiện trạng trước rồi mới tính chuyện thay đổi.

### 2.2 Chỉ một nơi đọc dữ liệu cổng

Hiện trạng ở mục 1.2: hai nơi trong Thu tiền đọc thẳng dữ liệu cổng. Bấm tab "Có ACL" để xem bản đã sửa. Khung nét đứt là phần Thu tiền kiểm soát.

<ab-toggle data-labels="Đọc thẳng|Có ACL">
<svg viewBox="0 0 480 230" role="img" aria-labelledby="arch22-a-t arch22-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch22-a-t">Đọc thẳng dữ liệu cổng</title>
<desc id="arch22-a-d">Bộ đếm lỗi và màn chăm sóc khách cùng nhận dữ liệu cổng.</desc>
<defs><marker id="arch22-a-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<rect x="160" y="5" width="160" height="43" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="32">Cổng · bên trên</text>
<rect x="10" y="80" width="460" height="142" fill="none" stroke="currentColor" stroke-dasharray="5 4" rx="12"/>
<text x="100" y="103">Thu tiền · bên dưới</text>
<rect x="24" y="161" width="190" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<rect x="266" y="161" width="190" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="119" y="188">Bộ đếm lỗi</text>
<text x="361" y="188">Màn chăm sóc khách</text>
<path d="M207 48L207 125H119V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-a-m)"/>
<path d="M273 48L273 125H361V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-a-m)"/>
<text x="168" y="147" font-size="13">dữ liệu cổng</text>
<text x="312" y="147" font-size="13">dữ liệu cổng</text>
</g>
</svg>
<svg viewBox="0 0 480 230" role="img" aria-labelledby="arch22-b-t arch22-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch22-b-t">Qua ACL</title>
<desc id="arch22-b-d">Chỉ ACL nhận dữ liệu cổng, hai nơi còn lại nhận kết luận của Thu tiền.</desc>
<defs><marker id="arch22-b-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<rect x="160" y="5" width="160" height="43" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="32">Cổng · bên trên</text>
<rect x="10" y="80" width="460" height="142" fill="none" stroke="currentColor" stroke-dasharray="5 4" rx="12"/>
<text x="100" y="103">Thu tiền · bên dưới</text>
<rect x="24" y="161" width="190" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<rect x="266" y="161" width="190" height="43" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="119" y="188">Bộ đếm lỗi</text>
<text x="361" y="188">Màn chăm sóc khách</text>
<path d="M240 48V94" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-b-m)"/>
<text x="248" y="70" font-size="13" text-anchor="start">dữ liệu cổng</text>
<rect x="191" y="95" width="98" height="36" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="240" y="118">ACL</text>
<path d="M191 114H119V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-b-m)"/>
<path d="M289 114H361V160" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-b-m)"/>
<text x="160" y="147" font-size="13">kết luận</text>
<text x="320" y="147" font-size="13">kết luận</text>
</g>
</svg>
<ab-note>Nếu chỉ sửa chữ hiện trên màn chăm sóc khách thì bộ đếm lỗi vẫn đọc thẳng dữ liệu cổng, nên lỗi huỷ oan vẫn còn.</ab-note>
<ab-note>Hai nơi nhận cùng một kết luận. Cổng vẫn có quyền thêm trạng thái, nhưng chỉ ACL phải biết.</ab-note>
</ab-toggle>

### 2.3 Dịch tới mức nào thì đủ

Hình dưới vẽ mọi đường từ dữ liệu cổng sang kết luận của Thu tiền. Cùng là `captured`, đổi số tiền đã ra hai kết luận khác nhau. Ngược lại, hai trạng thái `authorized` và `processing` cùng ra `pending`.

<svg viewBox="0 0 480 252" role="img" aria-labelledby="arch22-c-t arch22-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch22-c-t">ACL dịch dữ liệu cổng sang kết luận</title>
<desc id="arch22-c-d">Hai trạng thái đang chờ ra cùng kết luận. Cùng trạng thái captured ra paid hoặc unknown tuỳ số tiền. Trạng thái lạ ra unknown.</desc>
<defs><marker id="arch22-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<text x="100" y="22">Dữ liệu cổng</text>
<text x="385" y="22">Kết luận của Thu tiền</text>
<rect x="9" y="32" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="52">authorized</text>
<rect x="9" y="68" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="88">processing</text>
<rect x="9" y="104" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="124">declined</text>
<rect x="9" y="140" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="160">captured · 18.90</text>
<rect x="9" y="176" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="196">captured · 18.09</text>
<rect x="9" y="212" width="182" height="30" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="100" y="232">posted · chưa rõ</text>
<rect x="305" y="46" width="160" height="38" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="71">pending</text>
<rect x="305" y="97" width="160" height="38" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="122">failed</text>
<rect x="305" y="148" width="160" height="38" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="173">paid</text>
<rect x="305" y="199" width="160" height="38" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="385" y="224">unknown</text>
<path d="M191 47L304 65" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 83L304 65" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 119L304 116" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 155L304 167" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 191L304 218" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
<path d="M191 227L304 218" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch22-c-m)"/>
</g>
</svg>

`pending` và `unknown` đều giữ nguyên bộ đếm lỗi, nhưng không được gộp. Với `pending`, Thu tiền biết giao dịch đang chạy đúng quy trình cổng mô tả, chỉ cần chờ. Với `unknown`, Thu tiền không có căn cứ để áp luật nào, nên phải có người tra ngay. Gộp lại thì nhân viên không biết giao dịch nào cần xem. Một hàm `isSuccess` chỉ trả đúng hoặc sai còn tệ hơn: mọi thứ chưa rõ bị dồn vào "sai".

## 3. Con số và một phép tính thử

Giữ nguyên ca ở mục 1.2: Lan có 2 lần lỗi, giao dịch I7 trả `posted · 18.90`, hôm sau cổng xác nhận `posted` giống `captured`. Đếm trên hai cách viết.

| Quan sát | Đọc thẳng | Qua ACL |
|---|---|---|
| Số nơi đọc chữ của cổng | 2 | 1 |
| Bộ đếm lỗi trước → sau lần nhận I7 | 2 → 3 | 2 → 2 |
| File phải sửa khi cổng xác nhận nghĩa | 2 | 1 |

Tính tay lần nhận I7. Bản đọc thẳng chỉ loại `captured`, `authorized`, `processing` khỏi nhánh cộng lỗi. `posted` không thuộc ba tên đó nên 2 + 1 = 3, chạm ngưỡng huỷ. Bản qua ACL chỉ cộng khi kết luận là `failed`, mà `posted` ra `unknown`, nên 2 + 0 = 2.

Khi cổng xác nhận nghĩa, bản ACL sửa một dòng: thêm `posted` cạnh `captured`, và cả hai nơi cùng nhận `paid`.

> **Chưa đo.** Con số 2 file xuống 1 chỉ là đếm trên ví dụ này, nơi có hai chỗ dùng dữ liệu cổng. Chưa đo số khách bị huỷ oan, thời gian đối chiếu hay chi phí viết ACL.

## 4. Mô hình hoá từng bước

Đi lại ca của Lan, hai cách viết đặt cạnh nhau. Ô ghi bộ đếm lỗi và thứ nhân viên thấy.

| Bước | Việc xảy ra | Đọc thẳng | Qua ACL |
|---:|---|---|---|
| 1 | Lan có 2 lần lỗi | 2 | 2 |
| 2 | Cổng trả I7 `posted · 18.90` | 3, màn hiện "posted" | 2, màn hiện "Cần đối chiếu", báo I7/posted |
| 3 | Tối, việc huỷ gói chạy | Gói bị huỷ | Gói còn |
| 4 | Cổng xác nhận `posted` giống `captured`, nhóm dev sửa code | Sửa 2 file | Sửa 1 dòng trong ACL |
| 5 | Người đối chiếu xử lý lại I7 | Đã thu, nhưng phải tìm và mở lại gói đã huỷ | Đã thu, bộ đếm về 0 |

**Đổi một chi tiết.** Giữ ACL và dòng báo người đối chiếu, chỉ đổi dòng cuối từ `return "unknown"` thành `return "failed"`. Lần nhận I7, người đối chiếu vẫn được báo I7/posted. Nhưng bộ đếm lên 3, màn hiện "Bị từ chối", và gói bị huỷ như bản đọc thẳng.

<details>
<summary>Đã báo người đối chiếu rồi, vì sao khách vẫn bị huỷ gói?</summary>

Lời báo chỉ thêm một dòng vào danh sách cảnh báo, không đổi kết luận trả về. Hàm đếm lỗi và màn hình đều nhận `failed`, nên hành động như thể thẻ đã bị từ chối. Test vì vậy phải kiểm cả kết luận (trạng thái lạ ra `unknown`), không chỉ kiểm có cảnh báo.

</details>

## 5. Khi nào không dùng

**Công cụ tra cứu cho người đối chiếu.** Người đối chiếu cần đúng chữ của cổng để trao đổi với cổng, và công cụ không ra quyết định nào: chọn conformist, hiện nguyên chữ.

**Hai bên chỉ khác cách gọi.** Nếu hai bên định nghĩa "thu thành công" giống nhau và mỗi lỗi bên này ứng đúng một lỗi bên kia, adapter như Bài 9 là đủ. Thêm bảng dịch nghĩa lúc đó chỉ tạo thêm một chỗ phải cập nhật.

**Kết nối không phục vụ quyết định nào.** Giữa Giao hàng và Cổng, chọn separate ways: Giao hàng không nối thẳng với Cổng, chỉ nhận mã gói và số kỳ đã thu từ Thu tiền. Đừng kéo lịch sử giao dịch của cổng về Giao hàng "cho có sẵn".

## 6. Tự kiểm

**1. Thu tiền là bên gọi API của cổng. Vì sao trên context map Thu tiền lại là bên dưới?**

<details>
<summary>Đáp án</summary>

Bên trên là bên có quyền đổi mà bên kia phải theo. Cổng thêm `posted` mà không chờ, còn Thu tiền phải sửa code theo. Chiều ảnh hưởng ngược với chiều gọi HTTP.

</details>

**2. Cổng trả `captured` kèm `"18.09"` cho kỳ giá 1.890 cent. Đổi chuỗi sang 1.809 cent rồi, vì sao vẫn chưa kết luận được?**

<details>
<summary>Đáp án</summary>

Luật 1 đòi đúng 1.890 cent, nên chưa phải `paid`. Chênh 81 cent cũng không phải bằng chứng thẻ bị từ chối, nên không phải `failed`. Kết luận đúng là `unknown`, chuyển cho người đối chiếu.

</details>

**3. `pending` và `unknown` đều giữ nguyên bộ đếm lỗi. Vì sao không gộp làm một?**

<details>
<summary>Đáp án</summary>

`pending` chỉ cần chờ, `unknown` cần người tra ngay. Gộp lại thì không biết giao dịch nào cần xem.

</details>

**Ôn lại — Bài 21. Kỳ 2 của gói đã thu tiền, sau đó kỳ 3 thu lỗi nên gói chuyển sang đang nợ. Vì sao Giao hàng không nên dựa vào trạng thái gói để in lại nhãn kỳ 2?**

<details>
<summary>Đáp án</summary>

Trạng thái gói là chữ của Thu tiền và phản ánh lần thu mới nhất, tức kỳ 3. Giao hàng cần biết riêng kỳ 2 đã thu chưa. Mã gói cùng số kỳ đã thu cho đúng thông tin đó, dù gói đang nợ ở kỳ sau.

</details>

## 7. Đi sâu

- [[arch-09-pattern-ranh-gioi]] — adapter và các pattern ở ranh giới, để so với ACL ở mục 1.5.
- [[sd-28-payment-system]] — đặt kết quả một lần thu vào quy trình thanh toán và đối soát đầy đủ.
- [[ds-21-idempotency]] — khi tiệm gửi lại một yêu cầu thu vì lỗi mạng, làm sao chắc khách không bị trừ tiền hai lần.
- [[msg-17-saga-outbox]] — chuyển kết luận "đã thu" sang Giao hàng mà không mất sau lúc lưu.

→ **Bài 23 — Value object và entity** — hai kỳ cùng giá 1.890 cent so với nhau bằng số tiền, còn điều gì cho biết đó là hai kỳ khác nhau?
