# Bài 14 — Dựng hexagonal bằng TypeScript

## 1. Bắt đầu từ ví dụ

### 1.1 App và việc thu tiền mỗi sáng

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Mỗi gói có nhiều **kỳ**, mỗi kỳ là một lần giao cà phê có ngày đến hạn. Mỗi sáng, một lịch chạy tự động gửi request HTTP kèm ngày hôm nay tới server của app, và server gọi **hàm thu**. Hàm thu xử lý mọi kỳ đến hạn, theo thứ tự mã gói rồi số kỳ:

1. Gửi yêu cầu trừ tiền tới **cổng thẻ**, dịch vụ bên ngoài trừ tiền thẻ của khách.
2. Cổng thẻ đồng ý: ghi kỳ đã thu, tạo một đơn giao, gửi **thư** "Đã thu tiền kỳ N" cho khách.
3. Cổng thẻ từ chối: tính một lần thu lỗi; lần lỗi thứ 3 thì huỷ gói (Bài 13).
4. Mất mạng, không nhận được câu trả lời: **không** tính là lần lỗi, vì chưa biết tiền đã bị trừ hay chưa. Hàm thu dừng và báo lỗi.

Kỳ, gói và đơn giao nằm trong database SQLite (loại database gọn trong một file). Code hiện tại, gọi là **bản tự import**, để hàm thu tự import ba thứ nó dùng:

```ts
// jobs/charge.ts (bản tự import)
import { db } from "../db.ts";
import { chargeCard } from "../gateway.ts";
import { sendMail } from "../mailer.ts";

export async function chargeDueCycles(today: string) { /* đọc kỳ, thu, ghi, gửi thư */ }
```

### 1.2 Buổi demo không có mạng

Một giờ trước buổi demo thu tiền, ban tổ chức báo phòng không có mạng. Nhóm cũng chưa có tài khoản thử của cổng thẻ. Máy demo là laptop, không được chép database thật lên vì trong đó có email và mã thẻ của khách. Người xem muốn thấy một gói có kỳ 1 (đến hạn 07/01/2030) và kỳ 2 (đến hạn 14/01/2030), thu ngày 14/01, đơn và thư nào ra trước.

Vậy nhóm cần chạy đúng hàm thu từ terminal, với hai kỳ viết tay thay cho database, cổng thẻ giả thay cổng thật, thư giả thay thư thật. Với bản tự import, việc này khó vì:

1. Hàm thu chỉ nhận ngày. Ba thứ còn lại nó tự import, nên người gọi không đưa bản giả vào được.
2. Sửa `gateway.ts` thành bản giả thì server cũng import file đó, nên server cũng thu bằng bản giả.
3. Cách còn lại là thêm cờ `demo` và nhánh `if` vào chính code thu tiền.

### 1.3 Port, adapter và composition root là gì

**Port là kiểu do phía nghiệp vụ tự khai báo để nói nó cần gì từ bên ngoài. Adapter là phần code đáp ứng kiểu đó bằng một công nghệ cụ thể. Composition root là nơi duy nhất chọn adapter nào và nối chúng vào nghiệp vụ.** Đây là đảo chiều phụ thuộc của Bài 13: file công nghệ import port của nghiệp vụ, không có chiều ngược lại.

Hình dung máy pha cà phê: ở tiệm nối vào ống nước, ở hội chợ nối vào bình. Máy không đổi; người lắp đặt, tức composition root, chọn nối vào đâu. Dựng theo bốn bước:

1. **Chia cuộc trao đổi theo bên khởi xướng.** Phía vào là bên gọi ứng dụng, phía ra là bên ứng dụng gọi tới. Phía vào chỉ có một yêu cầu: "thu các kỳ đến hạn tính tới ngày X". Phía ra có ba: đọc và ghi kỳ, trừ tiền, gửi thư.
2. **Viết port theo đúng thứ hàm thu cần.** Trong bài, **kho** là cách gọi port `CycleStore`, nơi hàm thu đọc kỳ đến hạn và ghi kết quả.

   ```ts
   // app/ports.ts
   export type DueCycle = { id: string; number: number; status: string; price: number;
                            card_token: string; customer_email: string };  // một kỳ kèm thông tin gói
   export type CollectPayment = (token: string, cents: number) => Promise<{ ok: boolean }>;
   export type Notify = (email: string, subject: string) => Promise<void>;
   export type CycleStore = {
     dueCycles(today: string): DueCycle[];
     failureCount(id: string): number;
     recordPayment(cycle: DueCycle, amount: number): void;   // ghi đã thu và tạo đơn giao
     recordFailure(cycle: DueCycle, status: string, failures: number): void;
   };
   ```

3. **Hàm thu nhận port một lần lúc tạo.** `makeCharge(...)` nhớ ba thứ được truyền vào và trả về hàm thu; mỗi lần chạy chỉ cần đưa ngày. `price` tính tiền một kỳ, trả `amount` theo đơn vị tiền của gói (ví dụ đô la) và `cents`, cùng số tiền đổi ra xu.

   ```ts
   // app/charge.ts
   export function makeCharge(store: CycleStore, collect: CollectPayment, notify: Notify) {
     return async function chargeDueCycles(today: string) {
       for (const cycle of store.dueCycles(today)) {
         const { amount, cents } = price(cycle);
         const result = await collect(cycle.card_token, cents);   // mất mạng thì ném lỗi
         if (result.ok) {
           store.recordPayment(cycle, amount);
           await notify(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
         } else { /* tính một lần lỗi, lần 3 thì huỷ */ }
       }
     };
   }
   ```

4. **Mỗi chương trình có composition root riêng**, cùng gọi `makeCharge`, chỉ khác adapter. Kho có hai adapter: `sqliteStore` (kho SQLite) và `demoStore` (kho demo, giữ kỳ trong bộ nhớ).

   ```ts
   // main.ts
   const charge = makeCharge(sqliteStore, chargeCard, sendMail);
   // demo.ts
   const charge = makeCharge(demoStore(twoCycles), fakeCard, fakeMail);
   await charge("2030-01-14");
   ```

Cổng thẻ giả luôn đồng ý, thư giả ghi tiêu đề vào một danh sách, và không file nào trong `app/` phải sửa. Trong hình, mũi tên là lời gọi lúc chạy, không phải chiều import.

<ab-toggle data-labels="Server|Demo">
<svg viewBox="0 0 500 227" role="img" aria-labelledby="arch14-0-t arch14-0-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch14-0-t">Nối trong main.ts</title><desc id="arch14-0-d">Lịch chạy mỗi sáng gửi ngày qua HTTP vào hàm thu. Hàm thu được nối với kho SQLite, cổng thẻ thật và thư thật.</desc>
<defs><marker id="arch14-0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<rect x="10" y="86" width="109" height="48" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="64.5" y="115" fill="currentColor">HTTP</text><rect x="180" y="86" width="124" height="48" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="242" y="115" fill="currentColor">Hàm thu</text><path d="M119 110H179" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><text x="149" y="98" fill="currentColor">ngày</text><rect x="365" y="12" width="126" height="48" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="428" y="41" fill="currentColor">Kho SQLite</text><rect x="365" y="86" width="126" height="48" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="428" y="115" fill="currentColor">Cổng thẻ</text><rect x="365" y="160" width="126" height="48" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="428" y="189" fill="currentColor">Thư</text><path d="M242 86V36H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><path d="M304 110H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><path d="M242 134V184H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><text x="110" y="209" fill="currentColor">Nối trong main.ts</text>
</g>
</svg>
<svg viewBox="0 0 500 227" role="img" aria-labelledby="arch14-1-t arch14-1-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch14-1-t">Nối trong demo.ts</title><desc id="arch14-1-d">demo.ts truyền ngày vào cùng hàm thu, nối với kho demo, cổng thẻ giả và thư giả.</desc>
<defs><marker id="arch14-1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<rect x="10" y="86" width="109" height="48" rx="10" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.14"/><text x="64.5" y="115" fill="currentColor">demo.ts</text><rect x="180" y="86" width="124" height="48" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="242" y="115" fill="currentColor">Hàm thu</text><path d="M119 110H179" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><text x="149" y="98" fill="currentColor">ngày</text><rect x="365" y="12" width="126" height="48" rx="10" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.14"/><text x="428" y="41" fill="currentColor">Kho demo</text><rect x="365" y="86" width="126" height="48" rx="10" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.14"/><text x="428" y="115" fill="currentColor">Cổng thẻ giả</text><rect x="365" y="160" width="126" height="48" rx="10" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.14"/><text x="428" y="189" fill="currentColor">Thư giả</text><path d="M242 86V36H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><path d="M304 110H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><path d="M242 134V184H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><text x="110" y="209" fill="currentColor">Nối trong demo.ts</text>
</g>
</svg>
<ab-note>Lịch chạy mỗi sáng gửi ngày qua HTTP tới server.</ab-note>
<ab-note>Cùng hàm thu. Chỉ ba adapter và nơi nối thay đổi.</ab-note>
</ab-toggle>

### 1.4 Test qua port khác test qua HTTP thế nào

Hai cách thử này chạy qua những đoạn code khác nhau, nên bắt lỗi khác nhau.

| Test qua port | Test qua HTTP |
|---|---|
| Gọi thẳng hàm thu, truyền adapter giả như kho demo | Gửi request vào server thật, so kết quả với bản tự import |
| Chạy hàm thu và adapter giả | Chạy HTTP, hàm thu và kho SQLite |
| Bắt lỗi trong luồng của hàm thu, ví dụ ca mất mạng | Bắt lỗi trong câu SQL, ví dụ đơn giao ghi sai số kỳ |
| Không chạy câu SQL nào | Không chạy kho demo |

Ca mất mạng kiểm luật ở mục 1.1: cổng thẻ giả ném lỗi, test kiểm rằng không có lần lỗi nào được ghi.

### 1.5 Câu hỏi của bài này

Nên chia port theo gì? Kiểu TypeScript không nói được gì về adapter? Kho demo khác kho SQLite một chi tiết thì test nào bắt?

## 2. Ý chính

**Port viết theo thứ nghiệp vụ cần, adapter chỉ được chọn ở composition root, và mọi lời hứa mà kiểu TypeScript không nói ra phải có một test chạy trên mọi adapter.**

### 2.1 Chia port theo nguồn dữ liệu và người dùng của nó

Cổng thẻ không cần email, bên gửi thư không cần mã thẻ, nên hai port tách riêng. Bốn thao tác của `CycleStore` cùng đọc và ghi một nguồn dữ liệu là bảng kỳ, nên gộp chung một port. Tách chúng thành bốn tham số là một rủi ro: composition root có thể lỡ nối `dueCycles` vào kho demo và `recordPayment` vào kho SQLite, và kết quả ghi vào nơi không ai đọc lại.

Kiểu cũng có chỗ không nói được. `cents` và `amount` đều là `number`, truyền nhầm chỗ vẫn qua kiểm kiểu. Adapter cổng thẻ biến lỗi mạng thành `{ ok: false }` thì hàm thu tính một lần lỗi, trái luật ở mục 1.1; chỉ test ca mất mạng mới bắt được.

> **Nguồn.** [Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) mô tả nhiều adapter có thể dùng chung một port, gồm cả chương trình test ở phía vào và database trong bộ nhớ ở phía ra.

### 2.2 Lời hứa mà chữ ký không nói

Kho SQLite lấy kỳ đến hạn bằng câu SQL sau (`c` là bảng kỳ, `s` là bảng gói):

```sql
SELECT c.number, s.* FROM cycles c JOIN subscriptions s ON s.id = c.subscription_id
WHERE c.status IN ('scheduled', 'failed') AND c.due_date <= ?
ORDER BY s.id, c.number
```

Câu này hứa ba điều: kỳ đến hạn đúng hôm nay cũng được lấy (`<=`), kỳ đã thu lỗi được lấy lại để thu tiếp, và kết quả xếp theo mã gói rồi số kỳ. Nó không lọc gói đã huỷ; hàm thu tự bỏ qua kỳ của gói không còn hoạt động bằng một dòng `if` không in ở trên. Hàm thu duyệt theo đúng thứ tự trả về, nên thứ tự này cũng là thứ tự đơn giao và thư. Kiểu `DueCycle[]` không nói điều nào trong số đó.

Kho demo giữ kỳ trong một `Map`, và `Map` duyệt theo thứ tự thêm vào. Nếu kho demo không tự sắp xếp, thứ tự thư phụ thuộc dữ liệu mẫu được thêm thế nào.

### 2.3 Ba phép thử phủ ba đoạn code

Test qua port và test qua HTTP (mục 1.4) đều không chạy cả hai kho. Phép thử thứ ba lấp chỗ đó: **contract test**, tức một bộ kiểm chạy y hệt trên mọi adapter của cùng một port để chắc chúng giữ cùng lời hứa. Ở đây nó nạp cùng dữ liệu vào kho SQLite và kho demo, gọi `dueCycles` và so dãy số kỳ trả về.

Hình dưới đánh dấu phần nào chạy trong từng phép thử.

<svg viewBox="0 0 500 211" role="img" aria-labelledby="arch14-c-t arch14-c-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch14-c-t">Ba phép thử chạy qua đâu</title><desc id="arch14-c-d">Test qua port chạy hàm thu với kho demo. Test qua HTTP chạy HTTP, hàm thu và kho SQLite. Contract test chỉ đọc kỳ từ cả hai kho.</desc>
<defs><marker id="arch14-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="174" y="26" fill="currentColor">HTTP</text><text x="263" y="26" fill="currentColor">Hàm thu</text><text x="352" y="26" fill="currentColor">Kho SQLite</text><text x="441" y="26" fill="currentColor">Kho demo</text><text x="64" y="67" fill="currentColor">Qua port</text><text x="174" y="67" fill="currentColor">–</text><rect x="224" y="43" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="263" y="66.5" fill="currentColor">Chạy</text><text x="352" y="67" fill="currentColor">–</text><rect x="402" y="43" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="441" y="66.5" fill="currentColor">Chạy</text><text x="64" y="118" fill="currentColor">Qua HTTP</text><rect x="135" y="94" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="174" y="117.5" fill="currentColor">Chạy</text><rect x="224" y="94" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="263" y="117.5" fill="currentColor">Chạy</text><rect x="313" y="94" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="352" y="117.5" fill="currentColor">Chạy</text><text x="441" y="118" fill="currentColor">–</text><text x="64" y="169" fill="currentColor">Contract</text><text x="174" y="169" fill="currentColor">–</text><text x="263" y="169" fill="currentColor">–</text><rect x="313" y="145" width="78" height="37" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="352" y="168.5" fill="currentColor">Đọc</text><rect x="402" y="145" width="78" height="37" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="441" y="168.5" fill="currentColor">Đọc</text>
</g>
</svg>

Chỉ đưa vào contract test lời hứa nghiệp vụ cần. Thứ tự thư được người xem hỏi đích danh nên đáng giữ; nếu tiệm chấp nhận mọi thứ tự thì buộc mọi kho theo `ORDER BY` là thừa.

> **Nguồn.** [Martin Fowler, Contract Test](https://martinfowler.com/bliki/ContractTest.html) đề nghị kiểm bản thay thế với chính dịch vụ mà nó mô phỏng bằng một bộ kiểm riêng.

## 3. Con số và một phép tính thử

So bản tự import với bản hexagonal của cả app, đếm mọi file mã nguồn, kể cả dòng trống.

| Đại lượng | Bản tự import | Bản hexagonal |
|---|---:|---:|
| File | 9 | 12 |
| Dòng code | 298 | 404 |
| Dòng `import` | 19 | 26 |
| Import từ code nghiệp vụ tới database, thư, cổng thẻ | 6 | 0 |
| File phải mở để lần từ hàm thu tới câu tạo đơn giao, kể cả file xuất phát | 1 | 4 |

Chênh lệch là 404 − 298 = 106 dòng, tức 106 / 298 ≈ 35,6%. Sáu import gồm ba của hàm thu (mục 1.1) và ba của hai file xử lý request. Bốn file phải mở là `charge.ts`, `ports.ts`, `main.ts` (để biết kho nào được chọn) và kho SQLite, tức 3 bước nhảy theo cách đếm của Bài 13.

> **Chưa đo.** Các con số trên đếm trên code mẫu của khoá. Chưa đo thời gian một người lần từ hàm thu tới câu SQL ở hai bản.

## 4. Mô hình hoá từng bước

Chạy demo ngày 14/01, cả kỳ 1 và kỳ 2 đều đến hạn. Dữ liệu mẫu thêm kỳ 2 trước kỳ 1. So kho SQLite với kho demo **quên** sắp xếp.

| Lượt | Kho SQLite | Kho demo không sắp xếp |
|---:|---|---|
| 1 | `dueCycles` trả kỳ 1, 2 | `dueCycles` trả kỳ 2, 1 (theo thứ tự thêm) |
| 2 | Thu kỳ 1, tạo đơn kỳ 1, thư "Đã thu tiền kỳ 1" | Thu kỳ 2, tạo đơn kỳ 2, thư "Đã thu tiền kỳ 2" |
| 3 | Thu kỳ 2, tạo đơn kỳ 2, thư "Đã thu tiền kỳ 2" | Thu kỳ 1, tạo đơn kỳ 1, thư "Đã thu tiền kỳ 1" |

Tổng tiền và số đơn bằng nhau, chỉ thứ tự khác. Contract test so dãy số kỳ ở lượt 1 nên bắt được.

**Đổi một chi tiết.** Contract test chạy với ngày 07/01 thay vì 14/01. Hôm đó chỉ kỳ 1 đến hạn, danh sách có một phần tử, nên sắp hay không sắp đều ra cùng kết quả. Test xanh dù kho demo vẫn sai, nên ngày thử phải có ít nhất hai kỳ đến hạn.

<details>
<summary>Sửa bằng cách đảo lại dữ liệu mẫu cho kỳ 1 thêm trước có được không?</summary>

Test sẽ xanh nhưng kho demo vẫn không sắp xếp, nên lần sau thêm dữ liệu theo thứ tự khác là lỗi quay lại. Phải sửa kho demo cho sắp theo mã gói rồi số kỳ.

</details>

## 5. Khi nào không dùng

**Port cho một công thức tính toán.** `price` chỉ tính từ giá và số lượng, không gọi ra ngoài, và chỉ có một cách tính. Bọc nó sau một port bắt người sửa giá phải mở `main.ts` để tìm xem cách tính nào được chọn, trong khi chỉ có một. Cứ gọi thẳng hàm.

**Thêm port phía vào khi phía vào đã là một hàm.** Hàm thu đã nhận ngày, nên HTTP và test gọi thẳng nó với ngày nào cũng được. Bọc thêm một lớp cùng tham số không thêm được ca thử nào.

**Demo cần chính câu SQL.** SQLite chạy được không cần mạng, cả trong bộ nhớ với dữ liệu mẫu. Nếu demo cần thứ tự đọc của nhiều gói, dùng kho SQLite như vậy; mở rộng kho demo cho mọi bảng là thêm một chương trình phải bảo trì song song.

## 6. Tự kiểm

**1. Vì sao không cần sửa `main.ts` khi thêm kho demo, dù đó là nơi chọn kho?**

<details>
<summary>Đáp án</summary>

`main.ts` là composition root của server. Buổi demo là một chương trình khác, có composition root riêng là `demo.ts`, tự nối `makeCharge` với kho demo.

</details>

**2. Vì sao test qua HTTP thấy được đơn giao ghi sai số kỳ dù mọi response đều là 200?**

<details>
<summary>Đáp án</summary>

Bộ so còn đọc bảng đơn giao sau mỗi request và so với bản tự import, nên sai số kỳ lộ ra dù response giống hệt.

</details>

**3. Vì sao contract test phải thêm kỳ 2 trước kỳ 1?**

<details>
<summary>Đáp án</summary>

Nếu thêm theo thứ tự 1, 2, thứ tự thêm trùng với thứ tự đã hứa, nên kho không sắp xếp vẫn trả đúng. Chỉ khi thêm ngược và có hai kỳ cùng đến hạn, hai kho mới lộ khác biệt.

</details>

**Ôn lại — Bài 13. Lúc chạy, hàm thu gọi `store.recordPayment` của kho SQLite. Trong mã nguồn, mũi tên phụ thuộc qua ranh giới trỏ về phía nào?**

<details>
<summary>Đáp án</summary>

Vào phía nghiệp vụ. Lúc chạy, hàm thu gọi ra kho; nhưng trong mã nguồn, adapter SQLite import kiểu `CycleStore` của nghiệp vụ, còn hàm thu không import file SQLite nào.

</details>

## 7. Đi sâu

- [[be-05-testing]] — chia ca thử giữa hàm thu, adapter và đường HTTP.
- [[sd-28-payment-system]] — phân biệt cổng thẻ từ chối rõ ràng với mất phản hồi sau khi đã gửi yêu cầu trừ tiền.
- [[msg-12-schema-registry]] — khi dữ liệu qua ranh giới thành thông điệp và hai phía nâng phiên bản không cùng lúc.

→ **Bài 15 — Nghiệp vụ gặp database** — nếu lưu gói thành công rồi tạo lịch kỳ thất bại, ai bảo đảm không còn lại một gói thiếu kỳ?
