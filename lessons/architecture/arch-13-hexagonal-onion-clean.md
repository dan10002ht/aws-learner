# Bài 13 — Hexagonal, Onion, Clean

## 1. Bắt đầu từ ví dụ

### 1.1 App và luật cần giữ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**: khách trả tiền bằng thẻ mỗi kỳ, tiệm giao cà phê theo lịch. Khi thu tiền một kỳ bị lỗi (thẻ hết hạn, không đủ tiền), tiệm áp luật:

> Lần thu lỗi thứ 1 và thứ 2: gói chuyển sang quá hạn thanh toán (`past_due`). Lần thu lỗi thứ 3: gói bị huỷ (`cancelled`).

Số lần thu lỗi đã xảy ra được lưu trong database **SQLite**, loại database nằm gọn trong một file. Ta dùng hai gói làm ví dụ: gói **a** đã lỗi 1 lần, gói **b** đã lỗi 2 lần.

### 1.2 Muốn thử luật mà phải mở database

Hàm quyết định trạng thái sau một lần thu lỗi được viết như sau:

```ts
// app/failure.ts
import { failures } from "../db/sqlite.ts";

export function afterFailure(id: string) {
  return failures(id) + 1 >= 3 ? "cancelled" : "past_due";
}
```

`failures(id)` mở SQLite, đọc số lần lỗi đã ghi. Cộng 1 cho lần vừa lỗi, đủ 3 thì huỷ.

Một đồng nghiệp muốn viết test cho đúng phép so với 3, chạy trên máy không cài SQLite:

1. Test import `afterFailure` từ `app/failure.ts`.
2. File đó import ngay `db/sqlite.ts`, nên module SQLite bị nạp trước khi test kịp chạy dòng nào.
3. Máy không có SQLite, test dừng với lỗi nạp module. Cả hai ca a và b đều không chạy được, dù phép so chỉ là một dòng cộng và so.

### 1.3 Đảo chiều phụ thuộc là gì

**Đảo chiều phụ thuộc là để phía nghiệp vụ tự khai báo thứ nó cần, rồi cho phía công nghệ viết phần đáp ứng khai báo đó.** Khi ấy file nghiệp vụ không còn import file database; ngược lại, file database import khai báo của nghiệp vụ.

Hình dung ổ cắm điện: ngôi nhà quy định hình dạng ổ, mỗi thiết bị làm phích cắm khớp với ổ, và thay quạt bằng đèn không phải đục tường. Trong code, ổ cắm gọi là **port**, phích cắm gọi là **adapter**.

1. **Port** là kiểu do phía nghiệp vụ định nghĩa, nói "tôi cần hỏi số lần lỗi của một gói":

   ```ts
   // app/port.ts
   export type Failures = (id: string) => number;
   ```

2. Hàm nghiệp vụ nhận port qua tham số, chỉ import kiểu nằm cạnh nó:

   ```ts
   // app/failure.ts
   import type { Failures } from "./port.ts";
   export function afterFailure(id: string, failures: Failures) {
     return failures(id) + 1 >= 3 ? "cancelled" : "past_due";
   }
   ```

3. **Adapter SQLite** (file `adapters/sqlite.ts`) là hàm nhận mã gói, chạy câu SQL, trả về một số. File này import kiểu `Failures` để TypeScript kiểm nó đúng khuôn.
4. **File khởi động** `main.ts` là nơi duy nhất biết cả hai bên. Nó import adapter, đặt tên `sqliteFailures`, rồi gọi `afterFailure("b", sqliteFailures)`. Test thì truyền một hàm giả, ví dụ `() => 2`, và không cần SQLite.

Port còn hứa cả ý nghĩa: con số là **số lần lỗi đã ghi trước lần vừa nhận**. TypeScript không kiểm được lời hứa này (mục 3 cho thấy cái giá).

### 1.4 Luồng điều khiển khác phụ thuộc mã nguồn thế nào

Đảo chiều phụ thuộc không đổi thứ tự chạy. Lúc chạy, nghiệp vụ vẫn gọi ra database. Cái đổi là ai phải biết tên ai.

| Luồng điều khiển | Phụ thuộc mã nguồn |
|---|---|
| Lúc chạy, hàm nào gọi hàm nào | Lúc đọc code, file nào phải biết tên do file nào định nghĩa |
| Xem bằng trình gỡ lỗi (debugger) | Xem bằng dòng `import` |

Dùng lệnh step into của trình gỡ lỗi tại lời gọi `failures(id)` trong `afterFailure`, ta vào file SQLite ở cả code mục 1.2 lẫn mục 1.3, nên cách này không cho biết mũi tên phụ thuộc.

<ab-toggle data-labels="Mã nguồn|Lúc chạy">
<svg viewBox="0 0 500 198" role="img" aria-labelledby="arch13-0-t arch13-0-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch13-0-t">Phụ thuộc mã nguồn</title><desc id="arch13-0-d">afterFailure và adapter SQLite cùng import port Failures nằm trong phía nghiệp vụ.</desc>
<defs><marker id="arch13-0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="148" y="23" fill="currentColor">Phía nghiệp vụ</text><text x="407" y="23" fill="currentColor">Phía công nghệ</text><path d="M310 5V192" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 5"/><rect x="12" y="48" width="144" height="43" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="84" y="74.5" fill="currentColor">afterFailure</text><rect x="328" y="48" width="158" height="43" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="407" y="74.5" fill="currentColor">Adapter SQLite</text><rect x="103" y="139" width="164" height="42" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="185" y="165" fill="currentColor">Port Failures</text><path d="M84 91V116H146V138" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-0-m)"/><path d="M407 91V160H268" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-0-m)"/><text x="359" y="149" fill="currentColor">import type</text>
</g>
</svg>
<svg viewBox="0 0 500 198" role="img" aria-labelledby="arch13-1-t arch13-1-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch13-1-t">Luồng điều khiển</title><desc id="arch13-1-d">Lúc chạy, afterFailure gọi adapter SQLite với gói b và nhận về 2. Port không tham gia.</desc>
<defs><marker id="arch13-1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="148" y="23" fill="currentColor">Phía nghiệp vụ</text><text x="407" y="23" fill="currentColor">Phía công nghệ</text><path d="M310 5V192" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 5"/><rect x="12" y="48" width="144" height="43" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="84" y="74.5" fill="currentColor">afterFailure</text><rect x="328" y="48" width="158" height="43" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="407" y="74.5" fill="currentColor">Adapter SQLite</text><rect x="103" y="139" width="164" height="42" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="185" y="165" fill="currentColor">Port Failures</text><path d="M156 69H327" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-1-m)"/><text x="232" y="57" fill="currentColor">gọi với b</text><text x="406" y="128" fill="currentColor">trả về 2</text><path d="M405 92V105H84V92" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-1-m)"/>
</g>
</svg>
<ab-note>Chỉ mũi tên import của adapter SQLite cắt đường đứt nét, và nó đi vào phía nghiệp vụ.</ab-note>
<ab-note>Lúc chạy, lời gọi vẫn đi ra adapter SQLite. Port không có mặt.</ab-note>
</ab-toggle>

### 1.5 Câu hỏi của bài này

Hexagonal, Onion và Clean đều hay được dùng để gọi cách viết ở mục 1.3. Chúng giống và khác nhau ở đâu? Chọn một kiểu có phải theo cả hai kiểu kia? Thêm port tốn bao nhiêu?

## 2. Ý chính

**Hexagonal, Onion và Clean chung một luật: phụ thuộc mã nguồn qua ranh giới giữa hai phía chỉ trỏ vào phía nghiệp vụ, dù lúc chạy nghiệp vụ vẫn gọi ra database. Chúng khác nhau ở câu hỏi mỗi tác giả đặt ra để chia phần bên trong và bên ngoài.**

### 2.1 Chỗ giống: một luật phụ thuộc

Cả ba vẽ một ranh giới quanh phía nghiệp vụ. Ngoài ranh giới là phía công nghệ: SQLite, màn hình, cổng thẻ (dịch vụ trừ tiền thẻ của khách). Phía nghiệp vụ không import gì của phía công nghệ, còn phía công nghệ dùng khai báo do phía nghiệp vụ đặt ra. Kết quả giống nhau ở cả ba: thử được luật "lần 3 thì huỷ" mà không cần SQLite, và thay SQLite mà không sửa file nghiệp vụ.

Luật này khác tầng đóng ở Bài 12. Code ở mục 1.2 không nhảy cóc tầng nào, vì nghiệp vụ import dữ liệu đúng một bậc, nhưng vẫn dính vào SQLite. Tầng đóng hỏi "được bỏ qua tầng nào?", còn đảo chiều hỏi "ai đặt tên cho khai báo mà phía kia phải dùng?".

### 2.2 Chỗ khác: mỗi tác giả hỏi một câu

**Hexagonal (Alistair Cockburn, 2005)** chỉ chia hai phần: phía nghiệp vụ nằm trong lục giác, phía công nghệ nằm ngoài. Câu hỏi của ông là "ai khởi xướng cuộc trao đổi?". **Phía vào** là bên gọi ứng dụng, như màn hình hay test yêu cầu tính trạng thái. **Phía ra** là bên ứng dụng gọi tới, như SQLite. Trong lục giác, ông không chia thêm.

> **Nguồn.** Cockburn viết "A port identifies a purposeful conversation" và phân hai phía theo bên khởi xướng. [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)

**Onion (Jeffrey Palermo, 2008)** chia bên trong thành nhiều vòng đồng tâm. Câu hỏi của ông là "cái gì nằm ở tâm để mọi thứ khác dựa vào?". Tâm là **domain model**, tức các đối tượng giữ trạng thái và luật của nghiệp vụ, ví dụ gói biết số lần lỗi và luật lần 3 thì huỷ. Vòng quanh tâm là phần điều phối: tìm số lần lỗi rồi nhờ domain model quyết định. Vòng ngoài cùng là phía công nghệ: giao diện, database và test. Mọi vòng phụ thuộc vào trong.

> **Nguồn.** Palermo cho phép số vòng quanh tâm thay đổi, và nhắm tới ứng dụng nghiệp vụ sống lâu hoặc có hành vi phức tạp. [The Onion Architecture, phần 1](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/)

**Clean (Robert C. Martin, 2012)** tự nhận là tổng hợp các kiểu trước, gồm cả hai kiểu trên, và gọi luật chung là **dependency rule**. Câu hỏi của ông là "luật nào dùng chung, việc nào riêng một ứng dụng, và dữ liệu gì được qua ranh giới?".

Ông chia phía nghiệp vụ thành hai vòng. **Entity** ở tâm, giữ luật dùng chung cho nhiều ứng dụng của cùng một tổ chức: nếu cả màn quản lý lẫn chương trình thu tiền mỗi sáng đều phải huỷ ở lần lỗi thứ 3, luật đó là entity. **Use case** bao quanh entity, là một việc riêng của một ứng dụng: chương trình mỗi sáng đọc gói nào, lúc nào, báo kết quả cho ai.

Về dữ liệu qua ranh giới, ông đòi dữ liệu đơn giản. Adapter SQLite nên trả một số, không trả nguyên dòng kết quả của thư viện database. Nếu trả nguyên dòng, file nghiệp vụ phải biết tên cột `failed_count` và vỡ khi cột đổi tên.

> **Nguồn.** Trong [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), Martin tách chiều điều khiển khỏi chiều phụ thuộc, và lấy cấu trúc dòng do database trả về làm ví dụ thứ không nên truyền qua ranh giới.

Hình và bảng dưới gom chỗ giống và khác. Ở Clean, **framework** là khung web như Express, **driver** là thư viện nói chuyện trực tiếp với database.

<svg viewBox="0 0 500 285" role="img" aria-labelledby="arch13-c-t arch13-c-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch13-c-t">Hai cách vẽ cùng một quyết định</title><desc id="arch13-c-d">Bên trái là Hexagonal với một port phía vào từ màn hình hoặc test và một port phía ra tới SQLite. Bên phải là Onion và Clean: luật của gói ở tâm, phần điều phối (use case) bao quanh, màn hình, SQLite và test ở vòng ngoài.</desc>
<defs><marker id="arch13-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="118" y="18" fill="currentColor" font-weight="bold">Hexagonal</text><text x="371" y="18" fill="currentColor" font-weight="bold">Onion, Clean</text>
<g transform="translate(0,28)">
<path d="M12 126L64 53H173L225 126L173 199H64Z" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="118" y="24" fill="currentColor">Màn hình / test</text><path d="M118 30V75" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/><text x="118" y="101" fill="currentColor">Tính trạng thái</text><text x="118" y="129" fill="currentColor">sau thu lỗi</text><text x="118" y="163" fill="currentColor">Hỏi số lần lỗi</text><path d="M118 171V224" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/><text x="118" y="245" fill="currentColor">SQLite</text><rect x="250" y="10" width="243" height="237" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="371" y="33" fill="currentColor">Màn hình, SQLite, test</text><rect x="267" y="54" width="209" height="175" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="371" y="80" fill="currentColor">Điều phối (use case)</text><rect x="285" y="102" width="173" height="87" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="371" y="137" fill="currentColor">Luật của gói</text><text x="371" y="163" fill="currentColor">Lần 3 thì huỷ</text><path d="M371 40V53" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/><path d="M371 87V101" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/>
</g>
</g>
</svg>

| | Hexagonal | Onion | Clean |
|---|---|---|---|
| Câu hỏi chính | Ai khởi xướng cuộc trao đổi? | Cái gì ở tâm? | Luật nào dùng chung, dữ liệu gì qua ranh giới? |
| Phía nghiệp vụ chia thế nào | Không chia | Domain model ở tâm, điều phối quanh tâm | Entity ở tâm, use case quanh entity |
| Phía công nghệ gọi là | Adapter phía vào, phía ra | Vòng ngoài cùng: giao diện, database, test | Hai vòng: adapter, rồi framework và driver |
| Chiều phụ thuộc | Vào trong | Vào trong | Vào trong |

Vì luật phụ thuộc giống hệt, code ở mục 1.3 đạt cả ba ở ranh giới SQLite. Palermo và Martin sẽ hỏi thêm: phép so với 3 nên nằm trong domain model hay entity, không trong hàm điều phối. Bước chia thêm này không bắt buộc khi chỉ cần tách khỏi SQLite.

## 3. Con số và một phép tính thử

Đếm hai bản của cùng hàm. Một **bước nhảy** là một lần phải mở sang file khác để lần từ phép so với 3 tới câu SQL. Ở bản sau, `failure.ts` chỉ nhắc kiểu `Failures`, nên phải mở `port.ts` để biết tham số là gì, `main.ts` để biết hàm nào được truyền vào, rồi adapter SQLite: 3 bước nhảy. Số file và số dòng đếm trên bản đầy đủ, gồm cả adapter SQLite và `main.ts` mà bài không in.

| Đại lượng | Trước | Sau |
|---|---:|---:|
| File TypeScript | 3 | 4 |
| Dòng code, kể cả dòng trắng | 19 | 22 |
| Bước nhảy để lần tới câu SQL | 1 | 3 |
| Import từ nghiệp vụ ra file SQLite | 1 | 0 |
| Ca test chạy được khi máy không có SQLite | 0/2 | 2/2 |

Cái giá là 1 file, 22 − 19 = 3 dòng (khai báo port, adapter nhận kiểu, `main.ts` chọn adapter) và 2 bước nhảy.

Giờ thử phép tính với lời hứa của port. Gói a: adapter trả 1, 1 + 1 = 2, quá hạn. Gói b: 2 + 1 = 3, huỷ. Nếu ai đó viết adapter trả số đã gồm cả lần vừa lỗi, gói a nhận 2, tính 2 + 1 = 3 và bị huỷ ở lần lỗi thứ hai. Kiểu vẫn đúng, không import nào sai, không công cụ nào báo.

> **Chưa đo.** Chưa đo hai bước nhảy thêm làm một người mất thêm bao lâu để tìm câu SQL.

## 4. Mô hình hoá từng bước

Đi qua lần tính trạng thái của gói b ở bản sau, chạy thật và chạy test.

| Lượt | Chạy thật | Chạy test |
|---:|---|---|
| 1 | `main.ts` import `afterFailure` và adapter SQLite | Test import `afterFailure`, không import SQLite |
| 2 | Gọi `afterFailure("b", sqliteFailures)` | Gọi `afterFailure("b", () => 2)` |
| 3 | Adapter chạy câu SQL, trả 2 | Hàm giả trả 2 |
| 4 | 2 + 1 = 3, trả `"cancelled"` | 2 + 1 = 3, trả `"cancelled"` |

**Đổi một chi tiết.** Một người chuyển file `port.ts` sang thư mục `adapters/`, sửa lại đường dẫn import trong `failure.ts`. Test vẫn truyền hàm giả, vẫn qua. Chạy thật vẫn đúng. Nhưng giờ `failure.ts` lại import một file của phía công nghệ: ai đổi tên kiểu trong thư mục adapter sẽ làm hỏng file nghiệp vụ. Mũi tên mã nguồn đã quay ra ngoài mà không test nào đỏ.

<details>
<summary>Vì sao test không bắt được lần chuyển file này?</summary>

Test chỉ gọi hàm và so kết quả, mà kiểu bị TypeScript xoá trước khi chạy. Muốn giữ chiều phụ thuộc, phải kiểm chính các dòng import, ví dụ một script chạy cùng bộ test, từ chối mọi import từ `app/` sang `adapters/`.

</details>

## 5. Khi nào không dùng

**Người gọi đã có sẵn số liệu.** Nếu nơi gọi đã đọc số lần lỗi, hãy đổi hàm cho nhận thẳng con số. Hàm chỉ còn cộng và so, test chỉ cần truyền số. Truyền cả hàm đọc bắt người xem code đoán nó được gọi mấy lần và lỗi ở đâu.

**Việc cần kiểm chính là công nghệ.** Lệnh kiểm tra SQLite có mở được file database không thì phải mở file thật. Thay bằng hàm giả luôn thành công là bỏ qua đúng rủi ro cần bắt.

**Báo cáo chỉ chép cột sang file CSV.** Truy vấn lấy cột nào thì file có đúng cột đó, nên để truy vấn cạnh đoạn xuất. Khi thêm một cột, hiện phải sửa hai chỗ: câu truy vấn và đoạn xuất. Thêm port thì kiểu của port cũng liệt kê các cột, nên phải sửa ba chỗ mà không được gì thêm.

## 6. Tự kiểm

**1. Trình gỡ lỗi đi từ `afterFailure` vào file SQLite. Vì sao chiều phụ thuộc vẫn có thể đúng?**

<details>
<summary>Đáp án</summary>

Trình gỡ lỗi cho thấy luồng điều khiển, tức hàm được truyền vào lúc khởi động. Chiều phụ thuộc nằm ở dòng import: ở bản sau, cả `afterFailure` lẫn adapter SQLite đều import port `Failures` của phía nghiệp vụ.

</details>

**2. Vì sao bỏ hết SQL khỏi file nghiệp vụ vẫn có thể để database lọt qua ranh giới? Và adapter nên làm gì khi không tìm thấy gói?**

<details>
<summary>Đáp án</summary>

Nếu adapter trả nguyên dòng kết quả của thư viện, file nghiệp vụ phải đọc tên cột như `failed_count`, và đổi tên cột buộc nó sửa theo. Khi không tìm thấy gói, adapter nên báo lỗi: trả 0 sẽ biến một mã gói gõ sai thành gói vừa lỗi lần đầu.

</details>

**3. Một lục giác có hai adapter phía vào là màn hình và test. Vì sao đó chưa phải hai nghiệp vụ?**

<details>
<summary>Đáp án</summary>

Cả hai cùng yêu cầu tính trạng thái cho một mã gói và nhận cùng kết quả, chỉ khác bên khởi xướng, nên dùng chung một port phía vào.

</details>

**Ôn lại — Bài 7. Truyền hàm đọc qua tham số (dependency injection, tức nơi gọi đưa bản triển khai vào thay vì hàm tự import) nhưng kiểu `Failures` vẫn khai báo trong file SQLite. Đã đảo được chiều phụ thuộc chưa?**

<details>
<summary>Đáp án</summary>

Mới được một nửa. Người gọi đã chọn được adapter, nhưng file nghiệp vụ vẫn import kiểu từ file SQLite. Muốn đảo hẳn, port phải nằm ở phía nghiệp vụ.

</details>

## 7. Đi sâu

- [[be-05-testing]] — chia ca thử giữa phần luật chạy riêng và phần nối với database.
- [[msg-16-cqrs]] — khi câu hỏi của màn báo cáo đã khác xa dữ liệu cần cho lần ghi.
- [[sd-28-payment-system]] — chuyện gì xảy ra nếu cổng thẻ đã thu nhưng app chưa nhận được kết quả, trước khi đếm đó là một lần lỗi.

→ **Bài 14 — Dựng hexagonal bằng TypeScript** — dựng đủ port và adapter cho cả chương trình thu tiền, để chạy được buổi demo không mạng mà không sửa code nghiệp vụ.
