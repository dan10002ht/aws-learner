# Bài 11 — Bốn cách viết nghiệp vụ

## 1. Bắt đầu từ ví dụ

### 1.1 Hai màn và một job

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Tuần này nhóm làm hai màn nội bộ cho nhân viên.

**Màn sửa địa chỉ** chỉ có một luật: địa chỉ mới, sau khi bỏ khoảng trắng hai đầu, không được rỗng.

**Màn huỷ gói** có bảy luật. Bốn điều kiện chặn được xét theo thứ tự; gặp điều kiện chặn đầu tiên đúng thì dừng và trả mã tương ứng:

1. Gói đã huỷ từ trước: trả `already`.
2. Nhân viên không ghi lý do: trả `no_reason`.
3. Gói còn trong **thời hạn cam kết**, tức khoảng thời gian đầu khách đã hứa không huỷ; app lưu ngày hết cam kết trong `committedUntil`: trả `committed`.
4. Đang có một lần thu tiền chạy dở: trả `charging`.

Qua cả bốn thì trả `ok` và áp ba quy định: (5) gói chuyển sang "đã huỷ"; (6) mọi kỳ "chờ giao" chuyển sang "đã huỷ"; (7) các kỳ khác giữ nguyên, nên kỳ thu lỗi vẫn ghi là lỗi.

Ngoài màn huỷ, còn một **job ban đêm**, tức chương trình tự chạy mỗi đêm, huỷ gói của những khách đã chuyển ra khỏi vùng giao.

### 1.2 Thêm một luật, job đi đường tắt

Kho xin thêm luật 8: gói có đơn đang đi giao thì không được huỷ, trả `shipping`. Nếu gói vừa đang thu tiền vừa đang giao, vẫn trả `charging` trước.

1. Nhóm thêm luật 8 vào hàm huỷ của màn huỷ gói. Màn chạy đúng.
2. Job ban đêm không gọi hàm huỷ. Nó tự đọc dòng gói, gán trạng thái "đã huỷ" rồi lưu.
3. Đêm đó job huỷ một gói đang có đơn đi giao. Gói thành "đã huỷ", nhưng hai kỳ cuối vẫn "chờ giao".

Kết quả sai hai luật: luật 8 (đang giao vẫn bị huỷ) và luật 6 (kỳ chờ giao không bị huỷ). Luật huỷ có viết đúng, nhưng nằm ở chỗ mà một **đường ghi** khác, tức một đoạn code khác cũng ghi trạng thái gói, đi vòng qua được.

### 1.3 Transaction script và domain model là gì

**Logic nghiệp vụ** là phần code quyết định theo luật của tiệm: có cho huỷ không, kỳ nào bị huỷ. Nó khác code đọc ghi database và code vẽ màn hình. **Cách viết nghiệp vụ** là cách tổ chức phần code đó: luật nằm ở đâu, và đâu là dữ liệu gốc. Bài này so bốn cách hay gặp, bắt đầu từ hai cách chính.

**Transaction script** là một hàm cho mỗi việc người dùng yêu cầu, chứa trọn các bước từ đầu đến cuối. Giống tờ hướng dẫn cho một việc: đọc từ trên xuống là biết làm gì. Chữ "transaction" ở đây là "một việc cần làm xong", không phải transaction của database. Đây là hàm huỷ viết theo cách này, trước khi có luật 8:

```ts
export function cancel(id: string, reason: string) {
  const plan = read(id);                          // đọc dòng gói và các kỳ
  if (plan.status === "cancelled") return "already";
  if (!reason.trim()) return "no_reason";
  if (plan.committedUntil > today()) return "committed";
  if (plan.charging) return "charging";
  plan.status = "cancelled";
  for (const c of plan.cycles) if (c.status === "scheduled") c.status = "cancelled";
  save(plan);
  return "ok";
}
```

**Domain model** là cách biểu diễn khái niệm của tiệm bằng đối tượng mang cả dữ liệu lẫn hành vi. Ở đây có **đối tượng gói** (lớp `Subscription`) tự biết mình có được huỷ không và huỷ những kỳ nào. Đối tượng gói không biết gì về database. Một hàm điều phối lo phần đọc và ghi:

```ts
export function cancel(id: string, reason: string) {
  const sub = new Subscription(read(id));
  const result = sub.cancel(reason);              // luật 1–7 nằm trong lớp
  if (result === "ok") save(sub.snapshot());
  return result;
}
```

Đi từng bước với domain model:

1. Hàm điều phối đọc dòng gói và các kỳ từ database.
2. Nó dựng đối tượng gói từ dữ liệu đó, rồi hỏi đối tượng gói "huỷ với lý do này được không".
3. Đối tượng gói xét luật 1–4. Nếu qua, nó tự đổi trạng thái của mình và các kỳ theo luật 5–7.
4. Hàm điều phối lấy bản sao dữ liệu đã đổi (`snapshot`) và lưu.

Vì đối tượng gói không chạm database, có thể thử luật huỷ trên một gói dựng sẵn trong bộ nhớ. Trong hình, dấu thoi cam là nơi xét luật huỷ.

<ab-toggle data-labels="Transaction script|Domain model">
<svg viewBox="0 0 460 195" role="img" aria-labelledby="arch11-0-t arch11-0-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch11-0-t">Luật huỷ nằm trong transaction script</title><desc id="arch11-0-d">Dấu thoi đánh dấu nơi xét luật huỷ. Nó nằm ngay trong hàm, giữa read và save.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><rect x="12" y="14" width="436" height="67" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="40">Hàm huỷ</text><text x="163" y="65">read()</text><text x="296" y="65">save()</text><rect x="263" y="126" width="176" height="54" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="351" y="158">Database</text><path d="M350 81V126 M344 119L350 126L356 119 M344 88L350 81L356 88" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M230 48l12 12 -12 12 -12 -12Z" fill="#f59e0b" stroke="currentColor"/></g>
</svg>
<svg viewBox="0 0 460 195" role="img" aria-labelledby="arch11-1-t arch11-1-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch11-1-t">Luật huỷ nằm trong đối tượng gói</title><desc id="arch11-1-d">Dấu thoi nằm trong đối tượng gói. Chỉ hàm điều phối nối với database.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><rect x="12" y="14" width="436" height="67" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="40">Hàm điều phối</text><text x="163" y="65">read()</text><text x="296" y="65">save()</text><rect x="263" y="126" width="176" height="54" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="351" y="158">Database</text><path d="M350 81V126 M344 119L350 126L356 119 M344 88L350 81L356 88" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="18" y="126" width="190" height="54" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="130" y="158">Đối tượng gói</text><path d="M113 81V126 M107 119L113 126L119 119" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M42 141l12 12 -12 12 -12 -12Z" fill="#f59e0b" stroke="currentColor"/></g>
</svg>
<ab-note>Hàm huỷ xét luật ngay giữa lần đọc và lần ghi.</ab-note>
<ab-note>Hàm điều phối hỏi đối tượng gói trước khi lưu. Đối tượng gói không gọi database.</ab-note>
</ab-toggle>

### 1.4 Domain model khác active record thế nào

**Active record** là đối tượng đại diện cho đúng một dòng trong bảng, tự đọc và tự lưu chính nó, có thể kèm vài luật. Ví dụ đối tượng địa chỉ tự kiểm "không rỗng" rồi gọi `save()` của chính nó. Hai cách này hay bị nhầm vì đều là "lớp có hàm nghiệp vụ".

| Active record | Domain model |
|---|---|
| Một đối tượng ứng với một dòng của một bảng | Đối tượng theo khái niệm của tiệm, có thể gom nhiều bảng (gói và sáu kỳ) |
| Tự biết đọc và lưu chính nó | Không biết database, hàm điều phối lo đọc ghi |
| Hợp khi luật xoay quanh đúng một dòng | Hợp khi nhiều thao tác cùng giữ một bộ luật trên nhiều dòng |

> **Nguồn.** Trong [catalog Patterns of Enterprise Application Architecture](https://martinfowler.com/eaaCatalog/), Martin Fowler xếp Transaction Script và Domain Model vào nhóm tổ chức logic nghiệp vụ, còn Active Record thuộc nhóm truy cập dữ liệu.

### 1.5 Câu hỏi của bài này

Nhóm muốn viết mọi màn theo cùng một khuôn. Nên chọn cách nào cho màn sửa địa chỉ, cách nào cho màn huỷ gói? Và cách nào chặn được đường tắt của job ban đêm?

## 2. Ý chính

**Chọn cách viết cho từng thao tác theo ba điều: những luật nào phải đổi cùng nhau, cần đọc gì để quyết định, và có phải dựng lại trạng thái ở quá khứ không.**

### 2.1 Ít luật, một đường gọi: transaction script là đủ

Màn sửa địa chỉ đọc gói, kiểm chuỗi, cập nhật một trường. Một hàm 5 dòng đọc từ trên xuống là hiểu, không cần lớp nào.

Nhưng hãy kiểm luật có thật sự ít không. Nếu nhãn giao hàng in bằng cách đọc lại địa chỉ hiện tại của gói, sửa địa chỉ hôm nay sẽ đổi luôn nơi giao của đơn đã đóng thùng. Khi đó đơn giao phải lưu bản sao địa chỉ lúc đóng thùng, còn màn sửa chỉ đổi địa chỉ cho các kỳ sau.

### 2.2 Nhiều đường cùng giữ một luật: đặt luật ở một chỗ

Màn huỷ chỉ có một ô nhập là lý do, nhưng cần đọc ngày hết cam kết, lần thu đang chạy và đơn đang giao; đếm ô nhập sẽ xếp nó ngang màn địa chỉ. Màn huỷ gói và job ban đêm cùng cần luật 1–8. Bằng chứng nên xem khi review là danh sách mọi đường ghi trạng thái gói, và đường nào đi qua chỗ giữ luật.

- Nếu cả hai đường ghi cùng gọi một transaction script, thêm luật 8 chỉ sửa một hàm.
- Nếu repo có lớp `Subscription` nhưng job không gọi tới nó mà tự duyệt các kỳ, thêm luật 8 vẫn phải tìm và sửa cả vòng lặp của job.

Domain model đáng dùng khi nhiều thao tác (huỷ, tạm dừng, dời kỳ, mở lại) cùng phải biết "kỳ nào còn sửa được". Khi đó đối tượng gói giữ quyết định ấy một lần. Nhưng domain model không tự chặn đường tắt: job ở mục 1.2 không dựng đối tượng gói nào, nên không đi qua luật.

### 2.3 Cần biết quá khứ: event-sourced domain model

Một khách hỏi: "Thứ Hai tuần trước, lúc tiệm chốt danh sách giao, gói của tôi có đang tạm dừng không?" Cột trạng thái chỉ trả lời cho hôm nay. Lưu thêm ngày tạm dừng gần nhất cũng không đủ nếu khách đã mở lại rồi tạm dừng lần nữa hôm qua.

**Event-sourced domain model** vẫn dùng đối tượng gói để quyết định, nhưng dữ liệu gốc là **chuỗi thay đổi đã được chấp nhận**: gói được tạo, tạm dừng, mở lại, tạm dừng. Muốn biết trạng thái ở một mốc, áp dụng lần lượt các thay đổi tới mốc đó. Chấp nhận việc mới thì ghi nối thêm vào chuỗi.

Bảng ghi mọi lần nhân viên bấm nút không thay được chuỗi này. Nó có cả lần bị từ chối, và thiếu các thay đổi do job làm. Cái giá là phải giữ cách đọc mọi bản ghi cũ sau khi cấu trúc dữ liệu đổi. [Bài viết Event Sourcing của Fowler](https://martinfowler.com/eaaDev/EventSourcing.html) mô tả riêng cách lưu này.

## 3. Con số và một phép tính thử

Đếm công thêm luật 8 trên bản cài đầy đủ của nhóm cho cả hai cách, tính cả dòng trống và khai báo kiểu, không tính phần đọc ghi dùng chung. Code ở mục 1.3 là bản rút gọn (11 dòng), nên con số 13 và 31 không đếm lại được từ bài.

<svg viewBox="0 0 460 160" role="img" aria-labelledby="arch11-2-t arch11-2-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch11-2-t">Số dòng trước và sau khi thêm luật 8</title><desc id="arch11-2-d">Transaction script 13 lên 14 dòng, domain model 31 lên 32 dòng. Màu cam là dòng thêm.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="12" y="18" text-anchor="start">Transaction script</text><rect x="12" y="26" width="117" height="30" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="70.5" y="46">13</text><rect x="129" y="26" width="9" height="30" fill="#f59e0b"/><text x="160" y="46">14</text><text x="12" y="84" text-anchor="start">Domain model</text><rect x="12" y="92" width="279" height="30" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="151.5" y="112">31</text><rect x="291" y="92" width="9" height="30" fill="#f59e0b"/><text x="322" y="112">32</text><text x="230" y="150">Độ dài theo số dòng, màu cam là dòng thêm</text></g>
</svg>

Công sửa hoà nhau: mỗi bản sửa một chỗ, thêm một dòng. Nhưng domain model vẫn dài hơn 32 − 14 = 18 dòng, gồm phần dựng đối tượng gói, lấy bản sao và hàm điều phối. Với một thao tác duy nhất là huỷ, chưa có thao tác thứ hai nào dùng lại được phần dài thêm đó.

> **Chưa đo.** 18 dòng chênh không cho biết người mới đọc chậm hơn bao lâu.

## 4. Mô hình hoá từng bước

Bảng dưới là bảy ca thử hàm huỷ sau khi có luật 8. Cột "Đang thu" và "Đang giao" là ✓ khi gói đang ở trạng thái đó. Ở ca 2–7, gói có kỳ 1–3 đã thu, kỳ 4 thu lỗi, kỳ 5–6 chờ giao. Ở ca 1, gói đã huỷ từ trước nên theo luật 6 kỳ 5–6 đã là "đã huỷ".

| Ca | Gói | Lý do | Còn cam kết | Đang thu | Đang giao | Kết quả |
|---:|---|---|:-:|:-:|:-:|---|
| 1 | Đã huỷ | (trống) | ✗ | ✗ | ✗ | `already` |
| 2 | Hoạt động | (trống) | ✗ | ✗ | ✗ | `no_reason` |
| 3 | Hoạt động | "chuyển nhà" | ✓ | ✗ | ✗ | `committed` |
| 4 | Hoạt động | "chuyển nhà" | ✗ | ✓ | ✗ | `charging` |
| 5 | Hoạt động | "chuyển nhà" | ✗ | ✗ | ✓ | `shipping` |
| 6 | Hoạt động | "chuyển nhà" | ✗ | ✓ | ✓ | `charging`, vì luật 4 xét trước luật 8 |
| 7 | Hoạt động | "chuyển nhà" | ✗ | ✗ | ✗ | `ok`: gói và kỳ 5–6 đã huỷ, kỳ 4 vẫn ghi lỗi |

**Đổi một chi tiết.** Cho job ban đêm chạy ca 5 bằng đường tắt ở mục 1.2: đọc dòng gói, gán trạng thái "đã huỷ", lưu. Kết quả: gói "đã huỷ" dù đơn đang đi giao, kỳ 5–6 vẫn "chờ giao". Bảy ca thử ở trên vẫn qua hết, vì chúng gọi hàm huỷ chứ không gọi job. Transaction script hay domain model đều hỏng y như nhau.

<details>
<summary>Vì sao trường private của lớp `Subscription` không chặn được job?</summary>

Trường private chỉ chặn code bên ngoài sửa một đối tượng gói đã dựng. Job không dựng đối tượng gói nào: nó đọc dòng dữ liệu thô, đổi một trường, rồi đưa cả dòng cho hàm `save`. Muốn chặn, hàm lưu gói chỉ được nhận đối tượng gói chứ không nhận dòng thô, hoặc job phải gọi cùng hàm huỷ. Ca thử cũng phải gọi chính job rồi kiểm cả trạng thái gói lẫn các kỳ.

</details>

## 5. Khi nào không dùng

**Đừng dựng lớp cho mọi màn chỉ vì màn bên cạnh có lớp.** Dấu hiệu: các commit đã sửa màn địa chỉ chỉ thêm luật nhỏ kiểu "tối đa 200 ký tự", và không đơn nào đọc lại địa chỉ sau khi đóng thùng. Cách đơn giản hơn: giữ transaction script và một ca thử cho mỗi luật nhỏ đó. Lý do: một lớp chỉ nhận chuỗi rồi chuyển cho hàm lưu không giấu thêm quyết định nào.

**Đừng ép mọi luật vào active record.** Dấu hiệu: để xét luật 8, đối tượng active record của mỗi gói tự truy vấn đơn đang giao của chính nó, nên job xét 1.000 gói chạy 1.000 truy vấn. Cách đơn giản hơn: một truy vấn lấy trước danh sách gói đang giao rồi truyền vào hàm xét luật. Lý do: thấy ngay chi phí đọc, và thử luật được bằng dữ liệu cố định.

**Đừng chuyển sang event-sourced chỉ để in biên nhận huỷ.** Dấu hiệu: bộ phận hỗ trợ chỉ cần tra biên nhận huỷ, tức tờ xác nhận gửi khách ghi ngày huỷ, lý do và các kỳ bị huỷ. Cách đơn giản hơn: lúc huỷ, lưu một bản chốt, tức một dòng chép nguyên nội dung biên nhận và không sửa về sau. Lý do: dựng lại từ chuỗi thay đổi đòi giữ cách hiểu mọi phiên bản cũ, kể cả khi tiệm đã đổi tên trạng thái.

## 6. Tự kiểm

**1. Có thêm job ban đêm cũng huỷ gói. Vì sao chừng đó chưa đủ để kết luận phải chuyển sang domain model?**

<details>
<summary>Đáp án</summary>

Job có thể gọi lại đúng transaction script huỷ. Chỉ nên đổi cách viết khi job cần một quyết định khác, hoặc khi nhiều thao tác đang tự chép lại cách chọn kỳ của nhau.

</details>

**2. Vì sao bộ ca thử phải có một gói vừa đang thu vừa đang giao?**

<details>
<summary>Đáp án</summary>

Riêng từng điều kiện thì cả hai đều chặn huỷ, nên thứ tự xét không lộ ra. Chỉ khi cả hai cùng đúng mới thấy hàm trả `charging` hay `shipping`.

</details>

**3. Vì sao chỉ lưu trạng thái hiện tại và ngày cập nhật cuối không trả lời được "hôm qua gói có hoạt động không"?**

<details>
<summary>Đáp án</summary>

Gói X hoạt động suốt hôm qua, sáng nay tạm dừng. Gói Y tạm dừng từ tuần trước, chiều qua mở lại, sáng nay tạm dừng tiếp. Cả hai đều lưu "tạm dừng, cập nhật sáng nay", nhưng hôm qua X hoạt động cả ngày còn Y chỉ hoạt động từ chiều. Ngày cập nhật cuối chỉ giữ lần đổi gần nhất.

</details>

**Ôn lại — Bài 3. Hai file không import nhau, nhưng lần nào đổi luật huỷ cũng phải sửa cả hai. Nên tìm gì?**

<details>
<summary>Đáp án</summary>

Bài 3 gọi đây là coupling: hai phần phải sửa cùng nhau dù không gọi nhau. Tìm xem cùng một quyết định có đang được viết hai lần không, rồi so các ca biên của hai bản. Cũng có thể đó chỉ là hai việc tình cờ được sửa cùng đợt.

</details>

## 7. Đi sâu

- [[msg-15-event-sourcing]] — dựng lại trạng thái tại một mốc trong quá khứ từ chuỗi thay đổi.
- [[msg-16-cqrs]] — khi dữ liệu cần để hiển thị lịch khác hẳn dữ liệu cần để quyết định huỷ.
- [[sd-27-hotel-reservation]] — thử chọn nơi giữ luật cho một bài toán đặt phòng.

→ **Bài 12 — Layered và MVC** — đã chọn được nơi viết luật huỷ, làm sao biết mọi màn đều đi qua nơi ấy trước khi ghi?
