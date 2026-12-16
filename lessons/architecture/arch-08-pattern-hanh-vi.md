# Bài 8 — Pattern cho hành vi thay đổi

## 1. Tình huống

“Cho khách mở lại gói đang tạm dừng.” Trước khi chia việc, cả nhóm thử viết riêng ra giấy những chỗ phải kiểm để thêm yêu cầu này vào cửa hàng cà phê. Bạn phụ trách màn khách ghi nút mở lại và đường dẫn nhận yêu cầu. Người chạy job ghi thêm lịch thu các kỳ đã qua ngày giao, còn người hỗ trợ khách khoanh tròn trường hợp đang nợ mà vẫn tạm dừng được. Đặt ba tờ giấy cạnh nhau, làm sao biết còn thiếu trường hợp nào?

## ⏸ Dừng lại — đoán trước

Bạn muốn cả nhóm cùng kiểm được phạm vi thay đổi trước khi sửa code. Bắt đầu từ đâu?

- A. Tìm mọi nơi có chữ `paused` rồi lấy số kết quả làm số trường hợp cần thử.
- B. Thêm điều kiện cho nút mở lại, chạy thử với một gói đang tạm dừng.
- C. Viết mỗi trạng thái thành một hàng, mỗi việc có thể xảy ra thành một cột rồi hỏi từng ô phải cho phép điều gì.
- D. Tạo một class cho mỗi thao tác vừa xuất hiện trên ba tờ giấy.

## 2. Cơ chế

### 2.1 Câu hỏi nằm ở giao điểm của hàng và cột

Chọn C. Tìm chữ `paused` có thể thấy nơi ghi giá trị này nhưng bỏ qua một phép kiểm rất quan trọng. Trong `s1-clean/src/routes/subscriptions.ts`, đọc điều kiện duy nhất xét trạng thái gói trong `pauseSubscription`.

```ts
  if (sub.status === CANCELLED) return { status: 409, body: { error: "cancelled" } };
```

Gói `past_due` đang nợ vẫn qua được. Nếu tạm dừng rồi mở lại bằng cách ghi `active`, tên trạng thái mới sẽ che mất khoản nợ.

Pattern là tên cho một cách tổ chức code có thể dùng lại khi gặp cùng loại vấn đề. Ở đây, phần đứng yên là cách nhận một yêu cầu, tra quyết định rồi áp kết quả. Phần cả nhóm đang tranh luận là quyết định nào đúng với từng tình trạng của gói.

**Hãy chọn pattern theo phần thường thay đổi, dùng máy trạng thái khi cùng một việc được phép hay bị chặn tuỳ lịch sử của đối tượng, và dùng Strategy khi cần đổi cách tính cho cùng một quyết định.**

Máy trạng thái là mô hình giữ lại phần quá khứ cần cho quyết định kế tiếp dưới dạng trạng thái hiện tại. Một sự kiện là đầu vào khiến ta xét có chuyển trạng thái hay không. Trong lab, `pause`, `resume`, `cancel` là yêu cầu của khách, còn `fail` và `pay` là hai kết quả xác định của một lần thu. Hết giờ chờ ở bài 7 chưa cho biết kết quả nào nên không được tự động đưa vào cột `fail`.

So hai đường về `active` trong hình. Gói dừng cần yêu cầu mở lại, gói nợ cần bằng chứng thu được tiền. Hình lược các vòng lặp và yêu cầu huỷ của khách.

<svg viewBox="0 0 480 258" role="img" aria-labelledby="arch08-a-t arch08-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch08-a-t">Các đường đi từ gói đang hoạt động</title><desc id="arch08-a-d">Tạm dừng và mở lại là hai chiều khác nhau. Chỉ thu được mới đưa gói nợ về active. Lỗi thứ ba đi đến cancelled. Hình bỏ các thao tác tự huỷ và vòng lặp.</desc>
<defs><marker id="arch08-a-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="23" y="27" width="136" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="91" y="53">paused</text><rect x="321" y="27" width="136" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="389" y="53">active</text><rect x="321" y="189" width="136" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="389" y="215">past_due</text><rect x="23" y="189" width="136" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="91" y="215">cancelled</text><path d="M320 36H161" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="240" y="25">tạm dừng</text><path d="M160 60H319" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="240" y="82">mở lại</text><path d="M361 70V187" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><path d="M394 188V71" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="305" y="133">thu lỗi</text><text x="436" y="133">thu được</text><path d="M320 210H161" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="240" y="198">lỗi thứ ba</text>
</g>
</svg>

Bảng sau ghi cả những đường không vẽ. “Chặn” nghĩa là từ chối yêu cầu, giữ nguyên gói và không gửi thêm thư. Với hai cột thu, phải chặn trước khi gọi cổng. Lab chỉ xét các lần thu nối tiếp, không xử lý thông báo đến trễ sau khi tiền đã bị trừ.

| Trạng thái hiện tại | Tạm dừng | Mở lại | Thu lỗi | Thu được | Huỷ |
|---|---|---|---|---|---|
| `active` | `paused` | Chặn | Xét số lỗi | `active` | `cancelled` |
| `paused` | Chặn | `active` | Chặn | Chặn | `cancelled` |
| `past_due` | Chặn | Chặn | Xét số lỗi | `active` | `cancelled` |
| `cancelled` | Chặn | Chặn | Chặn | Chặn | Chặn |

“Xét số lỗi” là chỗ cần thêm một điều kiện. Một gói nợ đã lỗi một lần và một gói nợ đã lỗi hai lần có cùng dòng trong bảng. Lỗi thêm một lần chỉ huỷ gói thứ hai. Vì vậy trạng thái dùng để ra quyết định thực ra gồm cả tên và bộ đếm. Mở `table.ts` để thấy hai ô `failure` dùng chung một cách cộng, còn `pay` đặt lại bộ đếm ngay cả khi tên gói vẫn là `active`.

```ts
  const cell = table[sub.status][event];
  if (cell === "reject") return null;
  if (cell === "failure") {
    const failures = sub.failures + 1;
    return { status: failures >= 3 ? "cancelled" : "past_due", failures };
  }
  return { status: cell, failures: event === "pay" ? 0 : sub.failures };
```

Một kết quả `null` khác với trả lại đúng tên cũ. Thu thành công ở `active` vẫn là một lần thu hợp lệ, còn huỷ lại ở `cancelled` bị từ chối. Nếu chỉ so tên trước và sau, cả hai đều “không đổi”, người viết phần gửi thư sẽ không phân biệt được.

> **Nguồn.** [W3C SCXML, mục 3.13](https://www.w3.org/TR/scxml/#transition-enabled) xét trạng thái nguồn, sự kiện và điều kiện khi xác định một chuyển đổi có thể chạy. Bảng TypeScript dùng ý đó ở dạng phẳng. Quyết định chặn tạm dừng khi đang nợ là giả định của cửa hàng trong bài.

Máy trạng thái có thể viết bằng bảng hoặc bằng code. Với State pattern kiểu class của nhóm tác giả GoF, đối tượng giao việc cho đối tượng trạng thái hiện hành xử lý. Điều này hữu ích khi mỗi trạng thái có nhiều hành vi riêng. Muốn đọc dọc cột mở lại, ta sẽ phải mở bốn class.

### 2.2 Phải tra bảng vào lúc nào?

Trong `s1-clean/src/jobs/charge.ts`, `dueCycles` lấy các kỳ đến hạn cùng thông tin gói bằng một truy vấn. Đọc phần lấy hết kết quả rồi đối chiếu tên biến trong vòng lặp để biết lần xét thứ tư dùng trạng thái ở thời điểm nào.

```ts
  // …
  `).all(SCHEDULED, FAILED, today) as DueCycle[];
  // …
  for (const cycle of dueCycles(today)) {
    if (cycle.status !== ACTIVE && cycle.status !== PAST_DUE) continue;
    // …
```

Nếu bốn kỳ của cùng một gói đang đến hạn, truy vấn có thể tạo bốn đối tượng cùng mang chữ `active`. Hàm `recordFailure` đọc lại số lỗi từ database ở mỗi lượt nhưng chỉ ghi trạng thái mới xuống database. Việc ghi đó không đổi các đối tượng còn đang đợi trong mảng.

#### ⏸ Dừng lại — đoán trước

Thẻ luôn bị từ chối. Bạn chỉ thay câu `if` trong vòng lặp bằng phép tra bảng với đúng `cycle.status` cũ. Kỳ thứ ba đã khiến database ghi `cancelled`. Lượt thứ tư sẽ ra sao?

- A. Bị chặn vì hàng `cancelled` đã đầy đủ.
- B. Vẫn gọi cổng vì đem tên của hàng `active` đi tra.
- C. Không còn kỳ thứ tư trong mảng vì database đã thay đổi.

Chọn B. Bấm từng bước và nhìn hai phía đường đứt. Hàng trên đọc tên từ kết quả truy vấn đầu lô. Hàng dưới dùng lại kết quả chuyển gần nhất của cùng gói.

<step-flow>
<svg viewBox="0 0 480 235" role="img" aria-labelledby="arch08-b-t arch08-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch08-b-t">Cùng bốn kỳ đến hạn, khác quyết định ở kỳ cuối</title><desc id="arch08-b-d">Hàng trên giữ trạng thái đã lấy từ đầu. Hàng dưới xét lại trạng thái trước mỗi lần thu.</desc>
<defs><marker id="arch08-b-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="68" y="28">Kỳ</text><text x="155" y="28">1</text><text x="245" y="28">2</text><text x="335" y="28">3</text><text x="425" y="28">4</text><text x="61" y="87">s1 đầu lô</text><text x="61" y="174">Xét lại</text><g data-step="1"><rect x="115" y="61" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="155" y="87">lỗi 1</text><rect x="115" y="148" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="155" y="174">lỗi 1</text></g>
<g data-step="2"><rect x="205" y="61" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="245" y="87">lỗi 2</text><rect x="205" y="148" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="245" y="174">lỗi 2</text></g>
<g data-step="3"><rect x="295" y="61" width="80" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="335" y="87">lỗi 3</text><rect x="295" y="148" width="80" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="335" y="174">lỗi 3</text><text x="335" y="123">thư huỷ</text><text x="335" y="211">thư huỷ</text></g>
<g data-step="4"><rect x="385" y="61" width="80" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="425" y="87">lỗi 4</text><rect x="385" y="148" width="80" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="425" y="174">dừng</text><text x="425" y="123">thư huỷ</text></g><path d="M380 37V222" stroke="currentColor" stroke-dasharray="4 5"/>
</g>
</svg>
<step-note data-step="1">Cả hai bắt đầu với gói active. Thẻ bị từ chối nên số lần lỗi tăng từ 0 lên 1.</step-note>
<step-note data-step="2">Gói còn nợ vẫn được thử thu. Chỉ nhìn hai kỳ đầu chưa phân biệt được hai cách đọc trạng thái.</step-note>
<step-note data-step="3">Cả hai đã huỷ gói. Đường đứt đánh dấu thời điểm không còn được bắt đầu một lần thu mới.</step-note>
<step-note data-step="4">Dòng thứ tư của truy vấn cũ vẫn mang active. Bản sau dùng kết quả của lần chuyển vừa rồi nên dừng trước khi gọi cổng.</step-note>
</step-flow>

Trong `after.ts`, lab tách riêng bốn kỳ của một gói. Đọc thứ tự của phép kiểm, chỗ tăng số lượt gọi mô phỏng và phép gán lại `sub`. Nếu chuyển phép kiểm xuống sau khi gọi cổng, có thể ngăn ghi thêm thư nhưng vẫn thu tiền khách lần nữa.

```ts
for (let cycle = 1; cycle <= 4; cycle++) {
  if (!canCharge(sub.status)) break;
  calls++;
  const next = transition(sub, "fail");
  assert.ok(next);
  sub = next;
  if (sub.status === "cancelled") notices++;
}
```

`canCharge` chỉ cho qua khi hàng hiện tại chấp nhận cả hai kết quả của cổng. Vì mẫu có đúng một gói nên có thể `break`. Nếu duyệt cả cửa hàng, làm vậy sẽ bỏ sót các khách đứng sau. Cần giữ kết quả mới nhất theo mã gói và chỉ bỏ qua các kỳ còn lại của gói đã huỷ. Bảng cũng không tự cho biết tiến trình khác có vừa sửa gói hay không.

### 2.3 Đổi lịch thử lại mà không đổi đường đi của gói

Giữ nguyên luật huỷ sau ba lần lỗi. Một nhóm khách muốn thử mỗi ngày, nhóm khác muốn thử sau 12 giờ rồi tăng gấp đôi khoảng chờ. Thêm trạng thái “nợ chờ 12 giờ” sẽ buộc xét lại cả quyền huỷ và tạm dừng dù chúng không đổi.

Strategy là cách đặt các thuật toán thay thế được sau cùng một lời gọi. Đọc kiểu `Delay` trong `retry.ts` để thấy chỗ nào thay đổi giữa hai lịch. Mỗi hàm nhận số lần đã lỗi tính từ một và trả về số giờ cần chờ. Hàm đặt lịch cộng khoảng ấy vào giờ vừa thử.

```ts
type Delay = (failures: number) => number;
export const daily: Delay = () => 24;
export const doubling: Delay = failures => 12 * 2 ** (failures - 1);

export function nextHour(now: number, failures: number, delay: Delay) {
  return now + delay(failures);
}
```

Truyền `delay` là DI của bài 7. Strategy giải thích vì sao truyền hàm đó. Ta cần thay cách tính khoảng chờ mà giữ nguyên giới hạn số lần thử. Chỉ hẹn giờ khi gói còn được thử.

Khi phần hay đổi là danh sách nơi muốn biết kết quả, Observer cho các bên quan tâm đăng ký nhận thông báo. Ví dụ, mỗi lần khách mở lại gói thành công, màn đếm gói đang chạy và màn lịch có thể cùng cập nhật. Cần biết ai huỷ đăng ký khi đóng màn, nếu không mở màn hai lần có thể nhận thông báo hai lần. Domain event trong nghiệp vụ sẽ được xét ở bài 26.

Khi phần hay đổi là lúc thực hiện một yêu cầu, Command gói yêu cầu thành một giá trị có thể chuyển cho nơi xử lý sau. Chẳng hạn, lệnh mở lại mang mã gói và ngày khách chọn. Tới ngày chạy phải xét lại hàng hiện tại vì khách có thể đã huỷ trong thời gian chờ. Lưu sẵn kết quả `active` từ lúc nhận lệnh sẽ bỏ qua quyết định đó.

> **Nguồn.** [iSAQB CPSA-F, LG 03-08 và 03-09](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) đặt pattern trong bối cảnh yêu cầu cụ thể và liệt kê Observer, Strategy. Hai lịch thử là ví dụ tự đặt để so cách tính.

Đọc mỗi hàng như một phép thử khi xem yêu cầu mới. Giữ nguyên các dữ kiện khác và chỉ thay yếu tố trong câu hỏi.

| Câu hỏi | Dấu hiệu nên tách | Khi có thể giữ cách gọi thẳng |
|---|---|---|
| Cùng yêu cầu, lịch sử khác có đổi quyền thực hiện? | Nhiều nơi phải xét lại cùng các cặp trạng thái và sự kiện, thử lập bảng | Một điều kiện ở đúng một nơi |
| Giữ nguyên quyền thực hiện, cách tính có đổi? | Có nhiều thuật toán cùng đầu vào và đầu ra, thử Strategy | Chỉ khác một con số, truyền số đó |
| Ai cần biết kết quả có đổi độc lập? | Nhiều bên tự thêm hoặc rời đi, thử Observer | Một bên bắt buộc phải chạy xong trước khi trả lời |
| Có cần giữ yêu cầu để xử lý sau? | Cần lưu và xét lại khi đến hạn, thử Command | Nhận rồi làm ngay trong một lời gọi |

## 3. Con số và một phép tính thử

Bốn tên trạng thái nhân năm sự kiện cho 20 ô. Để đếm được trên code hiện tại, ta thử mỗi ô với một gói mới và một kỳ đến hạn. Gói `past_due` bắt đầu với một lần lỗi, ba hàng kia bắt đầu với số không. Đếm riêng ô thiếu thao tác và ô đã có kết quả nhưng khác quyết định ở mục 2.1. Với hai cột thu tiền, nếu kỳ vẫn chờ và job bỏ qua thì tính là chặn.

| Phép kiểm | `s1-clean` | Bảng mới |
|---|---|---|
| Chưa có thao tác mở lại | 4 ô | 0 ô |
| Cho tạm dừng khi đã dừng hoặc đang nợ | 2 ô | 0 ô |
| Cho huỷ lại gói đã huỷ | 1 ô | 0 ô |
| Khớp quyết định đã chọn | 13 ô | 20 ô |

Bốn ô thiếu cùng do chưa có đường nhận yêu cầu. Ba ô khác đều được code cũ cho qua và gửi thư. Vậy có 4 + 2 + 1 = 7 ô cần làm rõ. Trong bốn ô mở lại, chỉ một ô được chuyển về `active`.

> **Suy luận.** Không cộng kỳ thứ tư vào bảy ô. Khi chạy riêng từ `cancelled`, job cũ bỏ qua kỳ đúng như bảng. Sai sót chỉ lộ khi đi qua chuỗi bốn lần thu trong cùng lô. Đếm đủ ô vẫn cần thử cả đường đi.

Thử tính giờ hẹn nếu lần đầu lỗi ở giờ 0. Lịch đều cho 0 + 24 = 24 rồi 24 + 24 = 48. Lịch tăng gấp đôi cho 0 + 12 = 12 rồi 12 + 24 = 36. Đó là giờ tính từ mốc ban đầu. Sau lần lỗi thứ ba, cả hai cùng dừng.

## 4. Thực hành

Dùng Node.js từ 22.18. Từ gốc repo, chạy bản trước cạnh thư mục `s1-clean`. Lab đặt `DB_FILE` thành `:memory:` trước khi nạp code cũ nên các lần thử chỉ ghi vào SQLite trong bộ nhớ.

```bash
cd labs/architecture/arch-08-state-machine
node --disable-warning=ExperimentalWarning before.ts
```

```text
state pause resume fail pay cancel
active paused missing past_due active cancelled
paused paused missing reject reject cancelled
past_due paused missing past_due active cancelled
cancelled reject missing reject reject cancelled
Thiếu: 4 khác: 3
Kỳ thất bại: 4 thư huỷ: 2 lỗi: 4 cancelled
```

Trong `before.ts`, `observe` gọi hai hàm xử lý và job thật. Với `resume`, lab kiểm tra `server.ts` không có tên này rồi ghi `missing` cho cả cột, không gửi HTTP. Đọc cột `pause` của hai hàng `paused` và `past_due` để kiểm lại điều kiện ở mục 2.1.

Ở cuối file, `seed` tạo bốn kỳ đến hạn cùng một thẻ bị từ chối. Đếm kỳ `failed` trong database và thư huỷ trong `outbox`. Cổng cũ chỉ lưu vào `charges` khi thành công, nên đếm mảng ấy sẽ cho số không ở ca này.

Chạy bản sau. `after.ts` so kết quả với ma trận kỳ vọng viết riêng rồi mô phỏng cùng chuỗi bốn kỳ bằng bộ đếm lượt gọi và thư. Hai dòng cuối thử riêng hai cách hẹn giờ.

```bash
node after.ts
```

```text
Đúng 20 ô, mở lại: active
Lượt thu: 3 thư huỷ: 1 lỗi: 3 cancelled
daily 24 48
doubling 12 36
```

**Cố ý quên một ô.** Tạo bản sao tạm. Hàm shell dưới đây dùng `npx` tải TypeScript 5.5.3 nếu máy chưa có. Giữ nguyên cửa sổ terminal và kiểm tra đường dẫn có đuôi `/copy`.

```bash
LAB=$PWD
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
check_types() {
  npx --yes -p typescript@5.5.3 tsc --pretty false --strict --target es2022 --module nodenext --noEmit --allowImportingTsExtensions --skipLibCheck "$@"
}
check_types table.ts fallback.ts retry.ts
echo "ban đầu=$?"
```

Kết quả là `ban đầu=0`. Trong `types.ts`, thêm `"expired"` vào cuối mảng `states`. Trong `table.ts`, sao chép dòng bắt đầu bằng `cancelled:` xuống ngay dưới nó, đổi tên hàng mới thành `expired` rồi xoá riêng `resume: "reject",` trên hàng mới. Giữ nguyên `fallback.ts`. Hãy thử đọc ô bị thiếu và gọi hàm dùng `switch` trước khi kiểm kiểu.

```bash
node --input-type=module -e 'import {table} from "./table.ts"; import {resume} from "./fallback.ts"; console.log(table.expired.resume, resume("expired"))'
check_types fallback.ts
echo "switch=$?"
check_types table.ts
echo "table=$?"
```

```text
undefined null
switch=0
table.ts(10,3): error TS2741: Property 'resume' is missing in type '{ pause: "reject"; fail: "reject"; pay: "reject"; cancel: "reject"; }' but required in type 'Row'.
table=2
```

**Tự tìm.** Cả hai file đều nhập kiểu `State` từ cùng một nơi. Tìm dòng buộc mỗi hàng có đủ năm ô và dòng đã tự quyết định thay người viết khi gặp `expired`.

<details>
<summary>Đối chiếu hai cách khai báo</summary>

```ts
type Row = Record<Event, Cell>;
// …
export const table: Record<State, Row> = {
  // …
```

`Record` ngoài đòi đủ tên trạng thái. `Record` trong đòi mỗi tên sự kiện có một giá trị kiểu `Cell`. Trong `fallback.ts`, `default: return null` đã xử lý mọi tên lạ bằng cách từ chối. Hàm vẫn trả đúng kiểu dù người viết chưa từng xét gói hết hạn. Một `switch` có kiểm tra vét cạn bằng kiểu `never` cũng có thể báo thiếu nhánh. Điều làm mất cảnh báo ở đây là nhánh mặc định chấp nhận mọi trường hợp còn lại.

</details>

> **Nguồn.** [Node.js](https://nodejs.org/api/typescript.html) chỉ bỏ cú pháp kiểu khi chạy theo cách trên. Muốn kiểm đủ khoá như mô tả của [TypeScript về Record](https://www.typescriptlang.org/docs/handbook/utility-types.html#recordkeys-type) phải chạy trình kiểm kiểu.

**Khôi phục.** Điền lại `resume: "reject",` vào hàng mới. Sau `đủ ô=0`, chép lại hai file để về bốn hàng như ma trận test.

```bash
check_types table.ts
echo "đủ ô=$?"
cp "$LAB/types.ts" "$LAB/table.ts" .
check_types table.ts fallback.ts retry.ts
echo "khôi phục=$?"
node after.ts
cd "$LAB"
```

## 5. Khi nào không dùng

**Một điều kiện cục bộ.** Nếu chỉ có nút tải biên lai cần biết kỳ đã trả tiền chưa, kiểm trạng thái kỳ ngay trong hàm cho tải. Việc đọc này không đổi lịch sử nên tạo thêm cột chuyển trạng thái sẽ làm người đọc tưởng có thay đổi cần lưu.

**Hai chiều độc lập.** Nếu ngôn ngữ gửi thư không ảnh hưởng quyền mở gói, giữ nó ở một trường riêng. Ghép ba ngôn ngữ vào bốn trạng thái sẽ biến 20 ô thành 60 ô lặp cùng quyết định.

**Lịch chỉ đổi tham số.** Nếu mọi nhóm đều chờ đều đặn và chỉ khác số giờ, truyền số giờ vào phép cộng. Viết mỗi nhóm một Strategy sẽ lặp công thức và buộc sửa nhiều nơi khi đổi đơn vị.

Ngay cả khi bảng đáng dùng, thêm một cột vẫn phải xét từng hàng và kiểm tác dụng đi kèm. Trước khi bật mở lại, tìm gói cũ có `status = 'paused'` và `failed_count > 0`. Chúng có thể đến từ đường tạm dừng khi đang nợ. Phải cùng cửa hàng quyết định cách xử lý nợ và các kỳ đã quá hạn trước khi cho chuyển về `active`. Bảng mới không tự sửa dữ liệu cũ hay quyết định có giao bù cà phê.

## 6. Tự kiểm

**1. Vì sao chỉ tìm chữ `paused` có thể bỏ sót một quyết định về tạm dừng?**

<details>
<summary>Đáp án</summary>

Điều kiện chặn chỉ gọi tên `cancelled`. Muốn biết gói nợ có lọt qua hay không, phải thử hàng `past_due` ở cột tạm dừng.

</details>

**2. Vì sao kiểm đủ 20 ô vẫn chưa bắt được thư huỷ thứ hai?**

<details>
<summary>Đáp án</summary>

Mỗi ô bắt đầu từ dữ liệu mới. Trong lô bốn kỳ, lượt cuối lấy trạng thái từ trước lần huỷ, nên tra đúng bảng nhưng sai hàng.

</details>

**3. Vì sao không để hàm tính khoảng chờ tự quyết định huỷ gói?**

<details>
<summary>Đáp án</summary>

Đổi lịch sẽ có thể đổi luôn quyền thu. Giữ ngưỡng ở bước chuyển giúp cả hai lịch dừng sau cùng số lỗi và chỉ thay giờ hẹn.

</details>

**Ôn lại — Bài 7. Cổng mới ném lỗi khi thẻ bị từ chối. Điều gì xảy ra trước khi job kịp đưa `fail` vào bảng?**

<details>
<summary>Đáp án</summary>

`await` chuyển lỗi ra ngoài nên job chưa nhận được `ok: false`. Dùng cùng contract test cho hai cổng để phát hiện bản vi phạm cam kết thay thế.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần tách test từng ô khỏi test nhiều lần gọi liên tiếp.
- [[msg-14-event-driven]] — Đọc khi nơi nhận thông báo bắt đầu chạy ở tiến trình khác.
- [[sd-28-payment-system]] — Đọc khi phải đối chiếu kết quả thu đến trễ với trạng thái hiện tại.

→ **Bài 9 — Pattern bọc ranh giới** — Khi nhà cung cấp đổi cách nhận số tiền, đặt phép chuyển đổi ở đâu để giữ nguyên lời gọi của job?
