# Bài 8 — Pattern cho hành vi thay đổi

## 1. Bắt đầu từ ví dụ

### 1.1 Bốn trạng thái của một gói

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Đến hạn mỗi kỳ, một hàm thu tiền gửi số tiền cho **cổng thanh toán** (gọi tắt là cổng), tức dịch vụ bên ngoài trừ tiền thẻ của khách. Mỗi gói luôn ở một trong bốn trạng thái, code lưu bằng tên tiếng Anh:

- `active`: đang chạy, giao và thu bình thường.
- `paused`: khách tạm dừng, không giao, không thu.
- `past_due`: đang nợ, lần thu gần nhất bị thẻ từ chối.
- `cancelled`: đã huỷ.

Tiệm có các luật sau. Chỉ gói `active` mới được tạm dừng. Thu lỗi thì gói thành `past_due` và bộ đếm lỗi tăng một; **thu lỗi lần thứ 3 thì huỷ gói**. Thu được thì gói về `active` và bộ đếm về 0. Khách huỷ được gói ở mọi trạng thái trừ `cancelled`.

### 1.2 Yêu cầu mới: mở lại gói đang tạm dừng

Đội sản phẩm muốn thêm nút "mở lại" cho gói `paused`. Ba người tự ghi ra giấy chỗ phải sửa: người làm màn khách ghi nút và API mới, người lo hàm thu tiền ghi việc xếp lại lịch thu khi gói chạy tiếp. Người thứ ba, bên hỗ trợ khách, nhớ ra một ca lạ, và đọc lại code tạm dừng thì thấy nó chỉ chặn đúng một trạng thái:

```ts
if (sub.status === "cancelled") return { status: 409, body: { error: "cancelled" } };
```

1. Một gói đang `past_due`, đã thu lỗi 1 lần.
2. Khách bấm tạm dừng. Code chỉ chặn `cancelled`, nên gói thành `paused`.
3. Nếu nút mở lại chỉ ghi `active`, màn hỗ trợ khách sẽ thấy gói `active` và tưởng gói không nợ gì.

Tìm chữ `paused` trong code không lộ ra ca này, vì lỗi nằm ở chỗ *thiếu* một điều kiện. Nhóm cần một cách liệt kê đủ mọi ca.

### 1.3 Pattern và máy trạng thái là gì

**Pattern** là tên cho một cách tổ chức code đã được dùng lại nhiều lần cho cùng một loại vấn đề.

**Máy trạng thái là cách viết luật dưới dạng: đối tượng đang ở trạng thái nào, gặp sự kiện nào, thì được chuyển sang đâu hay bị chặn.** **Sự kiện** là thứ có thể xảy ra với gói: tạm dừng, mở lại, thu lỗi, thu được, huỷ (trong code: `pause`, `resume`, `fail`, `pay`, `cancel`).

Hình dung một tấm bảng dán ở quầy: mỗi hàng là một trạng thái, mỗi cột là một sự kiện, mỗi ô ghi kết quả. Nhân viên không cần nhớ luật, chỉ dò hàng, dò cột, đọc ô. Trong code, mỗi yêu cầu đi qua ba bước:

1. Đọc trạng thái hiện tại của gói.
2. Tra ô ở hàng trạng thái đó, cột sự kiện đó.
3. Ô ghi "chặn" thì từ chối, giữ nguyên gói, không gửi thư. Ô ghi trạng thái mới thì lưu trạng thái đó.

<svg viewBox="0 0 480 258" role="img" aria-labelledby="arch08-a-t arch08-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch08-a-t">Các đường chuyển trạng thái chính</title><desc id="arch08-a-d">Tạm dừng và mở lại là hai chiều riêng. Chỉ thu được mới đưa gói past_due về active. Thu lỗi lần thứ 3 đưa gói sang cancelled. Hình bỏ sự kiện huỷ của khách.</desc>
<defs><marker id="arch08-a-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="23" y="27" width="136" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="91" y="53">paused</text><rect x="321" y="27" width="136" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="389" y="53">active</text><rect x="321" y="189" width="136" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="389" y="215">past_due</text><rect x="23" y="189" width="136" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="91" y="215">cancelled</text><path d="M320 36H161" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="240" y="25">tạm dừng</text><path d="M160 60H319" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="240" y="82">mở lại</text><path d="M361 70V187" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><path d="M394 188V71" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="305" y="133">thu lỗi</text><text x="436" y="133">thu được</text><path d="M320 210H161" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch08-a-a)"/><text x="240" y="198">thu lỗi lần 3</text>
</g>
</svg>

Hình vẽ các đường chính, bỏ đường huỷ và các vòng quay về chính trạng thái đó. Bảng dưới ghi đủ 20 ô, kể cả ô bị chặn; ô "xét bộ đếm" ra `past_due`, hoặc `cancelled` nếu là lần lỗi thứ 3. Với bảng này, ca ở mục 1.2 dừng ngay bước 2, vì ô (`past_due`, tạm dừng) là chặn.

| Trạng thái hiện tại | Tạm dừng | Mở lại | Thu lỗi | Thu được | Huỷ |
|---|---|---|---|---|---|
| `active` | `paused` | chặn | xét bộ đếm | `active` | `cancelled` |
| `paused` | chặn | `active` | chặn | chặn | `cancelled` |
| `past_due` | chặn | chặn | xét bộ đếm | `active` | `cancelled` |
| `cancelled` | chặn | chặn | chặn | chặn | chặn |

### 1.4 Máy trạng thái khác Strategy thế nào

**Strategy** là pattern đặt nhiều cách tính thay được cho nhau sau cùng một lời gọi, để bên ngoài chọn.

| Máy trạng thái | Strategy |
|---|---|
| Quyền làm một việc phụ thuộc vào lịch sử của gói | Cách tính thay được cho nhau, còn quyền làm việc không đổi |
| Ví dụ: gói `past_due` không được tạm dừng | Ví dụ: thu lỗi thì bao lâu sau thử lại |

### 1.5 Câu hỏi của bài này

Viết luật thành bảng thì bắt được những ca nào mà đọc code rải rác bỏ sót? Bảng đúng rồi, code còn sai được ở đâu? Bài cũng giới thiệu hai pattern nữa: **Observer**, cho các bên tự đăng ký nhận thông báo khi có kết quả, và **Command**, gói một yêu cầu thành giá trị lưu lại để làm sau. Khi nào dùng cái nào?

## 2. Ý chính

**Chọn pattern theo phần hay thay đổi: quyền làm một việc tuỳ lịch sử thì dùng máy trạng thái, cách tính thay cho nhau thì dùng Strategy, danh sách bên muốn biết kết quả thì dùng Observer, còn thời điểm làm thì dùng Command.**

### 2.1 Trạng thái thật gồm cả tên lẫn bộ đếm

Ô "xét bộ đếm" cho thấy tên trạng thái chưa đủ để quyết định. Hai gói cùng `past_due`, một gói đã lỗi 1 lần, gói kia 2 lần: lỗi thêm một lần chỉ huỷ gói thứ hai. Hàm chuyển trạng thái vì vậy nhận cả gói, không chỉ nhận tên. Trong code, ô "chặn" ghi là `"reject"`, ô "xét bộ đếm" ghi là `"failure"`:

```ts
function transition(sub: Sub, event: Event): Sub | null {
  const cell = table[sub.status][event];
  if (cell === "reject") return null;                 // chặn: không đổi, không thư
  if (cell === "failure") {
    const failures = sub.failures + 1;
    return { ...sub, status: failures >= 3 ? "cancelled" : "past_due", failures };
  }
  return { ...sub, status: cell, failures: event === "pay" ? 0 : sub.failures };
}
```

Trả `null` nghĩa là bị chặn, khác với trả về một gói mang đúng tên cũ. Thu được ở `active` vẫn ra `active`, nhưng đó là một lượt chuyển hợp lệ, nên vẫn phải gửi thư "Đã thu tiền".

Ngược lại, huỷ lại gói `cancelled` ra `null`: không lưu, không gửi thư. Chỉ so tên trước và sau thì cả hai ca đều trông như "không đổi".

Cách viết khác là **State pattern**: mỗi trạng thái là một class tự xử lý sự kiện, hợp khi mỗi trạng thái có nhiều hành vi riêng.

> **Nguồn.** [W3C SCXML, mục 3.13](https://www.w3.org/TR/scxml/#transition-enabled): một chuyển đổi được xét theo trạng thái nguồn, sự kiện và điều kiện đi kèm.

### 2.2 Bảng đúng mà vẫn tra sai hàng

Bảng chỉ đúng khi tra bằng trạng thái *hiện tại*. Hàm thu tiền hiện đọc mọi kỳ đến hạn cùng trạng thái gói bằng **một** truy vấn ở đầu. Riêng bộ đếm lỗi thì nó đọc lại từ database trước mỗi kỳ bị từ chối (chi tiết này là chủ đề của Bài 6). Một gói có 4 kỳ cùng đến hạn và thẻ luôn bị từ chối:

1. Truy vấn trả 4 dòng, cả 4 đều mang trạng thái `active` đọc lúc đầu.
2. Kỳ 1 và 2 thu lỗi, bộ đếm lên 1 rồi 2. Kỳ 3 thu lỗi lần thứ 3, database ghi gói `cancelled` và gửi thư huỷ.
3. Kỳ 4 vẫn tra hàng `active` vì dòng của nó đọc từ đầu. Hàm gọi cổng thu tiền lần nữa, bộ đếm lên 4, và gửi thư huỷ thứ hai.

Kịch bản này dựa đúng vào giả định đó. Nếu bộ đếm cũng chỉ đọc một lần, nó ra 1, 1, 1, 1 và gói không bao giờ bị huỷ, là một lỗi khác. Bấm từng bước để so với cách đọc lại cả hai trước mỗi kỳ.

<step-flow>
<svg viewBox="0 0 480 235" role="img" aria-labelledby="arch08-b-t arch08-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch08-b-t">Bốn kỳ đến hạn, khác nhau ở kỳ 4</title><desc id="arch08-b-d">Hàng trên đọc trạng thái gói một lần ở đầu, bộ đếm lỗi vẫn đọc lại. Hàng dưới đọc lại cả hai trước mỗi kỳ.</desc>
<defs><marker id="arch08-b-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<text x="58" y="28">Kỳ</text><text x="155" y="28">1</text><text x="245" y="28">2</text><text x="335" y="28">3</text><text x="425" y="28">4</text><text x="58" y="87">Đọc 1 lần</text><text x="58" y="174">Đọc lại</text><g data-step="1"><rect x="115" y="61" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="155" y="87">lỗi 1</text><rect x="115" y="148" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="155" y="174">lỗi 1</text></g>
<g data-step="2"><rect x="205" y="61" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="245" y="87">lỗi 2</text><rect x="205" y="148" width="80" height="42" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="245" y="174">lỗi 2</text></g>
<g data-step="3"><rect x="295" y="61" width="80" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="335" y="87">lỗi 3</text><rect x="295" y="148" width="80" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="335" y="174">lỗi 3</text><text x="335" y="123">thư huỷ</text><text x="335" y="211">thư huỷ</text></g>
<g data-step="4"><rect x="385" y="61" width="80" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="425" y="87">lỗi 4</text><rect x="385" y="148" width="80" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="425" y="174">chặn</text><text x="425" y="123">thư huỷ</text></g><path d="M380 37V222" stroke="currentColor" stroke-dasharray="4 5"/>
</g>
</svg>
<step-note data-step="1">Cả hai hàng tra active, thẻ bị từ chối, bộ đếm lỗi từ 0 lên 1.</step-note>
<step-note data-step="2">Hàng trên vẫn tra active, hàng dưới tra past_due. Cả hai ô đều cho thu, bộ đếm lên 2.</step-note>
<step-note data-step="3">Lỗi lần thứ 3: cả hai hàng huỷ gói, gửi thư huỷ.</step-note>
<step-note data-step="4">Đọc 1 lần: kỳ 4 vẫn mang active, lại gọi cổng và gửi thư huỷ. Đọc lại: bảng chặn.</step-note>
</step-flow>

Phép kiểm phải đứng *trước* lời gọi cổng. Lúc đó chưa biết thu lỗi hay thu được, nên hàm chỉ bỏ qua kỳ khi ở hàng hiện tại cả ô "thu lỗi" lẫn ô "thu được" đều là chặn, tức hàng `paused` và `cancelled`. Nếu kiểm sau khi gọi cổng, có thể chặn được thư thừa nhưng tiền khách đã bị trừ lần nữa.

### 2.3 Strategy, Observer và Command

**Strategy.** Giữ nguyên luật huỷ sau 3 lần lỗi, nhưng tiệm muốn hai lịch thử lại: một nhóm khách thử lại sau mỗi 24 giờ, nhóm khác thử sau 12 giờ rồi gấp đôi khoảng chờ. Thêm trạng thái "nợ chờ 12 giờ" vào bảng sẽ buộc xét lại quyền tạm dừng và huỷ dù chúng không đổi. Strategy tách riêng phần tính giờ:

```ts
type Delay = (failures: number) => number;           // số lần đã lỗi → số giờ chờ
export const daily: Delay = () => 24;
export const doubling: Delay = (failures) => 12 * 2 ** (failures - 1);
// now: thời điểm thử vừa rồi, tính bằng giờ
const nextTry = (now: number, failures: number, delay: Delay) => now + delay(failures);
```

Truyền `delay` vào là dependency injection (Bài 7: đưa thứ hàm cần vào qua tham số). Strategy nói *vì sao* truyền: thay cách tính khoảng chờ, còn giới hạn 3 lần vẫn nằm trong bảng.

**Observer.** Khi phần hay đổi là danh sách nơi muốn biết kết quả, các nơi đó tự đăng ký nhận thông báo, còn bên phát không cần biết có những ai. Ví dụ, khách mở lại gói thành công thì màn đếm gói đang chạy và màn lịch giao cùng được báo. Thêm màn thứ ba chỉ cần đăng ký, không sửa code mở lại. Cái giá là phải huỷ đăng ký khi đóng màn, nếu không mở màn hai lần sẽ nhận mỗi thông báo hai lần.

**Command.** Khi phần hay đổi là *lúc* thực hiện, ta gói yêu cầu thành một giá trị lưu lại được. Ví dụ, khách hẹn mở lại gói vào thứ Hai tới: app lưu lệnh "mở lại gói 42 ngày 12/01". Đến ngày đó, nơi xử lý phải tra bảng với trạng thái lúc ấy, vì khách có thể đã huỷ gói trong lúc chờ.

> **Nguồn.** [iSAQB CPSA-F, LG 03-08 và 03-09](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) đặt pattern trong bối cảnh yêu cầu cụ thể và nêu Observer, Strategy.

## 3. Con số và một phép tính thử

**Đếm ô.** Bốn trạng thái nhân năm sự kiện được 4 × 5 = 20 ô. Thử từng ô trên code hiện tại, mỗi ô với một gói mới:

| Phép kiểm | Code hiện tại | Bảng mới |
|---|---:|---:|
| Chưa có thao tác mở lại | 4 ô | 0 ô |
| Cho tạm dừng gói đang `paused` hoặc `past_due` | 2 ô | 0 ô |
| Cho huỷ lại gói đã `cancelled` | 1 ô | 0 ô |
| Khớp quyết định trong bảng | 13 ô | 20 ô |

Có 4 + 2 + 1 = 7 ô cần làm rõ trước khi viết nút mở lại. Trong 4 ô của cột mở lại, chỉ 1 ô (hàng `paused`) chuyển sang `active`.

**Giờ thử lại.** Lần thu lỗi đầu ở giờ 0. Lịch 24 giờ hẹn hai lần thử sau ở giờ 24 và 48; lịch gấp đôi hẹn ở giờ 12 và 12 + 24 = 36. Sau lần lỗi thứ 3, cả hai cùng dừng.

> **Chưa đo.** Đây là phép đếm trên bảng và một gói mẫu. Chưa đo có bao nhiêu gói thật bị tạm dừng lúc còn nợ.

## 4. Mô hình hoá từng bước

Đi lại ca ở mục 1.2 trên code cũ (cộng nút mở lại viết đơn giản) và trên bảng mới.

| Bước | Việc xảy ra | Code cũ | Bảng mới |
|---:|---|---|---|
| 1 | Gói `past_due` (bộ đếm 1), khách bấm tạm dừng | chỉ chặn `cancelled`, gói thành `paused` | ô (`past_due`, tạm dừng) là chặn, gói giữ `past_due` |
| 2 | Khách bấm mở lại | ghi thẳng `active` | ô (`past_due`, mở lại) là chặn |
| 3 | Màn hỗ trợ khách xem gói | thấy `active`, tưởng không nợ | thấy `past_due`, biết còn kỳ chưa thu |

**Đổi một chi tiết.** Tiệm thêm trạng thái thứ năm `expired` (hết hạn sau kỳ 6), và người viết quên ô (`expired`, mở lại). Kết quả tuỳ cách viết bảng:

- Bảng khai báo kiểu `Record<State, Record<Event, Cell>>`: TypeScript báo lỗi thiếu khoá `resume` ở hàng `expired`, chưa chạy đã biết.
- Hàm dùng `switch` có nhánh `default: return null`: code biên dịch bình thường, gói `expired` bị chặn mở lại mà không ai từng quyết định điều đó.

<details>
<summary>Vì sao nhánh <code>default</code> làm mất cảnh báo?</summary>

`Record` buộc mỗi trạng thái có một hàng và mỗi hàng đủ năm ô, nên thiếu ô là lỗi kiểu. Còn `default: return null` chặn mọi trường hợp chưa liệt kê, nên hàm vẫn đúng kiểu dù chưa ai xét gói hết hạn. Bỏ `default` và kiểm vét cạn bằng kiểu `never` cũng báo được thiếu nhánh.

</details>

## 5. Khi nào không dùng

**Chỉ một điều kiện ở một chỗ.** Nút tải biên lai chỉ cần biết kỳ đã trả tiền chưa: kiểm ngay trong hàm tải, vì việc đọc này không đổi trạng thái.

**Hai thông tin độc lập.** Ngôn ngữ của thư không ảnh hưởng quyền mở lại gói, nên giữ ở trường riêng. Ghép 3 ngôn ngữ vào 4 trạng thái sẽ biến 20 ô thành 60 ô.

**Lịch chỉ khác một con số.** Nếu mọi nhóm chờ đều đặn và chỉ khác số giờ, truyền số giờ vào là đủ; viết mỗi nhóm một Strategy sẽ lặp công thức.

## 6. Tự kiểm

**1. Vì sao tìm chữ `paused` trong code không lộ ra ca tạm dừng gói đang nợ?**

<details>
<summary>Đáp án</summary>

Điều kiện chặn chỉ gọi tên `cancelled`. Lỗi là một điều kiện *thiếu*, nên không có dòng nào để tìm. Chỉ khi lập bảng và hỏi ô (`past_due`, tạm dừng) thì ca này mới hiện ra.

</details>

**2. Vì sao kiểm đủ 20 ô vẫn chưa bắt được thư huỷ thứ hai?**

<details>
<summary>Đáp án</summary>

Mỗi ô được thử với một gói mới và một kỳ. Lỗi ở mục 2.2 cần nhiều kỳ của cùng gói trong một lần chạy: kỳ 4 tra đúng bảng nhưng bằng trạng thái cũ, tức sai hàng.

</details>

**3. Vì sao không để hàm tính giờ chờ tự quyết định huỷ gói?**

<details>
<summary>Đáp án</summary>

Khi đó đổi lịch sẽ đổi luôn luật huỷ. Giữ ngưỡng 3 lần trong bảng thì cả hai lịch cùng dừng sau đúng số lần lỗi, Strategy chỉ thay giờ hẹn.

</details>

**Ôn lại — Bài 7. Cổng thanh toán mới ném lỗi khi thẻ bị từ chối, thay vì trả `{ ok: false }`. Vì sao bảng không bao giờ nhận được sự kiện thu lỗi?**

<details>
<summary>Đáp án</summary>

`await` chuyển lỗi ném ra lên bên gọi, nên hàm thu tiền thoát trước khi có kết quả `ok: false` để tra cột thu lỗi. Một contract test (bộ test chung chạy trên mọi cổng) sẽ phát hiện cổng này.

</details>

## 7. Đi sâu

- [[be-05-testing]] — tách test từng ô khỏi test chuỗi nhiều kỳ liên tiếp.
- [[arch-26-domain-event-service]] — Observer ở mức nghiệp vụ.
- [[sd-28-payment-system]] — kết quả thu đến trễ.

→ **Bài 9 — Pattern bọc ranh giới** — nhà cung cấp đổi cách nhận số tiền: đặt phép chuyển đổi ở đâu để hàm thu tiền không phải sửa?
