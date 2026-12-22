# Bài 7 — SOLID và dependency injection

## 1. Bắt đầu từ ví dụ

### 1.1 Hàm thu tiền gọi cổng thanh toán

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Mỗi sáng, một hàm thu tiền duyệt các kỳ đến hạn và gửi số tiền cho **cổng thanh toán** (gọi tắt là cổng), tức dịch vụ bên ngoài trừ tiền thẻ của khách. Hàm xử lý kết quả theo hai luật:

- Cổng báo thu được: gửi khách thư "Đã thu tiền".
- Cổng báo **thẻ bị từ chối**: cộng một vào bộ đếm lỗi của gói, gửi thư "Thu tiền không thành công". **Thu lỗi lần thứ 3 thì huỷ gói.** Con số 3 gọi là ngưỡng huỷ.

Mỗi nhà cung cấp báo thẻ bị từ chối bằng **mã từ chối** riêng của họ, và file cổng dịch mã đó thành `{ ok: false }`. Hàm lấy cổng bằng một dòng `import { chargeCard } from "./gateway"` ở đầu file. Tiệm đang dùng cổng A và sắp thêm cổng B của một nhà cung cấp khác.

### 1.2 Test không đưa được cổng giả vào

Dev muốn kiểm một ca khó: cổng không trả lời, tức **hết giờ chờ**. Khi hết giờ chờ, có thể tiền đã bị trừ và chỉ câu trả lời bị mất, nên hàm không được cộng bộ đếm lỗi, vì cộng nhầm ba lần là huỷ oan gói. Vì vậy tiệm quy ước: thẻ bị từ chối thì cổng trả `{ ok: false }`, còn hết giờ chờ thì cổng ném lỗi.

1. Dev viết một cổng giả, tức hàm đóng vai cổng trong test, luôn ném lỗi hết giờ chờ.
2. Dev mở hàm thu tiền và thấy nó tự import cổng thật ở dòng đầu. Không có chỗ nào để đưa cổng giả vào.
3. Các cách vá đều có giá. Thêm cờ `testing` thì luật thu tiền có nhánh chỉ dùng khi test. Ghi đè cổng mà module `gateway` xuất ra, ngay trước mỗi test, thì mọi test trong cùng tiến trình dùng chung bản ghi đè đó, nên hai test chạy song song có thể dùng nhầm cổng của nhau. Dùng thẻ bị từ chối thay cho hết giờ chờ thì kiểm sai điều cần kiểm.

Cùng vấn đề này chặn cả việc đổi sang cổng B: muốn đổi cổng phải sửa chính file chứa luật thu tiền (gọi tắt là file luật).

### 1.3 Dependency injection là gì

**Dependency injection (DI) là đưa cho một đoạn code những thứ nó cần dùng từ bên ngoài, thay vì để nó tự đi lấy.** Thứ nó cần dùng gọi là **phụ thuộc** (dependency). Hàm thu tiền còn ghi bộ đếm và huỷ gói vào database, nhưng bài chỉ xét hai phụ thuộc ra ngoài là cổng và hàm gửi thư; database giữ nguyên cho gọn.

Hình dung thợ pha cà phê không tự chọn nhà cung cấp sữa: quản lý mua sữa đặt lên quầy, nên tiệm đổi nhà cung cấp thì thợ không phải học gì mới.

Chỗ trong chương trình ghép các phần lại để chạy được gọi là **composition root**; bài này gọi nó là **nơi khởi chạy**. Trong code, DI đi qua ba bước:

1. Hàm thu tiền tự khai báo kiểu của thứ nó cần: `Gateway` và `Mailer`.
2. Hàm nhận hai thứ đó qua tham số, không import cổng cụ thể.
3. Nơi khởi chạy chọn cổng A và truyền vào; test là một nơi khởi chạy khác, truyền cổng giả.

```ts
export type Gateway = (cardToken: string, cents: number) => Promise<{ ok: boolean }>;
export type Mailer = (to: string, subject: string) => Promise<void>;

export async function chargeDue(cycles: Cycle[], chargeCard: Gateway, sendMail: Mailer) {
  // vòng lặp và luật huỷ gói giữ nguyên
}
```

### 1.4 Dependency injection khác dependency inversion thế nào

Hai tên gần giống nhau nhưng trả lời hai câu hỏi khác nhau. **Dependency inversion** (nguyên lý đảo ngược phụ thuộc, một trong năm nguyên lý gọi chung là SOLID ở mục 2) nói về việc *ai đặt ra kiểu* của **chỗ nối**, tức chỗ hàm thu tiền gọi sang cổng.

| Dependency injection | Dependency inversion |
|---|---|
| Phụ thuộc được truyền vào từ đâu | Ai quyết định hình dạng của phụ thuộc |
| Trả lời: qua tham số, từ nơi khởi chạy | Trả lời: bên dùng (luật thu tiền) đặt kiểu `Gateway`, cổng phải đáp ứng |

Có thể có injection mà thiếu inversion: truyền nguyên thư viện của nhà cung cấp vào tham số mà hàm vẫn đọc mã từ chối của thư viện.

### 1.5 Câu hỏi của bài này

Năm nguyên lý SOLID giúp gì cho chỗ nối với cổng? Cổng B khớp kiểu `Gateway` thì đã thay được cổng A chưa? Khi nào thêm tham số chỉ làm code khó đọc hơn?

## 2. Ý chính

**Hàm chứa luật nghiệp vụ nên tự mô tả phần hành vi nhỏ nhất nó cần từ bên ngoài và nhận bản cụ thể qua tham số; bản nào được truyền vào cũng phải giữ đúng hành vi đó, không chỉ khớp kiểu.**

**SOLID** là tên ghép năm nguyên lý thiết kế do Robert C. Martin gom lại. Bảng dưới nêu câu hỏi mỗi nguyên lý trả lời, đặt vào ví dụ cổng.

| Chữ | Nguyên lý | Câu hỏi nó trả lời | Ở ví dụ này |
|---|---|---|---|
| S | Một trách nhiệm (SRP) | Đoạn code này đổi vì mấy lý do? | Ngưỡng huỷ do tiệm đổi; mã từ chối do nhà cung cấp đổi |
| O | Mở rộng, hạn chế sửa (OCP) | Thêm loại mới có phải sửa code cũ? | Thêm cổng B không sửa file luật |
| L | Thay thế Liskov (LSP) | Bản thay thế có giữ lời hứa của bản cũ? | Cổng B phải báo từ chối giống cổng A |
| I | Phân tách giao diện (ISP) | Bên dùng có bị bắt biết thứ không cần? | Hàm thu tiền chỉ cần một hàm thu |
| D | Đảo ngược phụ thuộc (DIP) | Ai đặt ra kiểu của chỗ nối? | Luật thu tiền đặt kiểu `Gateway` |

### 2.1 Ba nguyên lý quyết định hình dạng chỗ nối

**D.** Kiểu `Gateway` nằm cạnh luật thu tiền, và file cổng A import kiểu đó để đáp ứng. Lúc chạy, hàm thu tiền gọi cổng. Nhưng trong mã nguồn, cổng phải biết tên `Gateway` còn hàm thu tiền không biết tên cổng nào. Chiều gọi hàm và chiều phải biết tên ngược nhau, nên mới gọi là "đảo ngược".

**I.** Thư viện của nhà cung cấp có ba thao tác: thu tiền, hoàn tiền, xuất báo cáo tháng. Nếu tham số mang kiểu cả thư viện, cổng giả phải viết thêm hai thao tác vô can. Kiểu `Gateway` chỉ có một hàm nên cổng giả chỉ cần một dòng.

**S.** Có hai lý do khiến chỗ này phải sửa, nên có hai chỗ sửa. Tiệm đổi ngưỡng huỷ từ 3 lên 4 thì sửa luật trong hàm thu tiền. Nhà cung cấp đổi mã từ chối thì sửa phần dịch mã trong file cổng, còn hàm thu tiền vẫn chỉ đọc `ok`. Nhưng đừng tách theo từng động từ: tăng bộ đếm và so với ngưỡng cùng phục vụ một quyết định nên ở chung một chỗ.

Hình dưới so hai cách. Mũi tên nghĩa là "file này phải import tên từ file kia".

<ab-toggle data-labels="Import thẳng|Truyền qua tham số">
<svg viewBox="0 0 480 188" role="img" aria-labelledby="arch07-a-t arch07-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch07-a-t">Hàm thu tiền tự chọn cổng</title><desc id="arch07-a-d">Nơi khởi chạy gọi hàm thu tiền, hàm thu tiền import thẳng cổng A.</desc>
<defs><marker id="arch07-a-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="164" y="11" width="152" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="240" y="37">Nơi khởi chạy</text><rect x="18" y="121" width="158" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="97" y="147">Hàm thu tiền</text><rect x="303" y="121" width="158" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="382" y="147">Cổng A</text><path d="M199 53L98 119" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-a-a)"/><path d="M176 142H301" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-a-a)"/><text x="239" y="131">import</text><text x="130" y="80">import</text>
</g>
</svg>
<svg viewBox="0 0 480 188" role="img" aria-labelledby="arch07-b-t arch07-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch07-b-t">Nơi khởi chạy chọn cổng</title><desc id="arch07-b-d">Nơi khởi chạy gọi hàm thu tiền và chọn cổng A để truyền vào.</desc>
<defs><marker id="arch07-b-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="164" y="11" width="152" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="240" y="37">Nơi khởi chạy</text><rect x="18" y="121" width="158" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="97" y="147">Hàm thu tiền</text><rect x="303" y="121" width="158" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="382" y="147">Cổng A</text><path d="M199 53L98 119" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-b-a)"/><path d="M281 53L382 119" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-b-a)"/><text x="350" y="80">import</text><text x="130" y="80">import</text><path d="M301 142H178" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arch07-b-a)"/><text x="239" y="131">kiểu</text>
</g>
</svg>
<ab-note>Muốn đổi sang cổng B, phải sửa dòng import ngay trong file luật.</ab-note>
<ab-note>Chỉ nơi khởi chạy import cổng A. Mũi tên đứt: cổng A import kiểu Gateway.</ab-note>
</ab-toggle>

> **Nguồn.** Robert C. Martin, [The Single Responsibility Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html): gom những thứ đổi vì cùng lý do. Martin Fowler, [Inversion of Control Containers and the Dependency Injection pattern](https://martinfowler.com/articles/injection.html): tách việc chọn bản cụ thể ra khỏi nơi dùng nó.

### 2.2 Khớp kiểu chưa đủ: nguyên lý Liskov

Cổng B nhận đúng hai tham số và trả `{ ok: true }` khi thu được. Nhưng khi thẻ bị từ chối, cổng B **ném lỗi** thay vì trả `{ ok: false }`. TypeScript vẫn cho gán cổng B vào kiểu `Gateway`, vì `Promise<{ ok: boolean }>` chỉ mô tả giá trị khi mọi việc suôn sẻ, không nói gì về lỗi ném ra.

Khi hàm `async` ném lỗi, `await` chuyển lỗi lên bên gọi. Hàm thu tiền không bao giờ vào nhánh `ok: false` mà thoát luôn khỏi vòng lặp.

<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch07-c-t arch07-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch07-c-t">Hai đường ra khỏi await</title><desc id="arch07-c-d">Kết quả từ chối đi tiếp tới khách sau. Lỗi ném ra làm hàm thu tiền dừng.</desc>
<defs><marker id="arch07-c-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="144" y="7" width="192" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="240" y="33">await chargeCard</text><path d="M198 49L110 93" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-c-a)"/><path d="M282 49L370 93" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-c-a)"/><text x="114" y="67">ok: false</text><text x="367" y="67">ném lỗi</text><rect x="12" y="95" width="196" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="110" y="121">Cộng bộ đếm, gửi thư</text><rect x="272" y="95" width="196" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="370" y="121">Hàm thu tiền dừng</text><path d="M110 137V159" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-c-a)"/><rect x="12" y="161" width="196" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="110" y="187">Khách tiếp theo</text>
</g>
</svg>

**Nguyên lý thay thế Liskov** nói: bản thay thế phải giữ mọi lời hứa về hành vi mà bên dùng được quyền dựa vào, không chỉ khớp chữ ký (số tham số và kiểu trả về). Lời hứa ở đây là quy ước ở mục 1.2: từ chối thì trả `{ ok: false }`, hết giờ chờ thì ném lỗi. Cách kiểm là viết một **contract test**, tức một bộ test chung chạy lần lượt trên mọi cổng, kể cả cổng A. Contract test bắt được cổng B, dù TypeScript cho qua.

### 2.3 Mở rộng được, nhưng theo hướng nào

Nguyên lý mở rộng mà hạn chế sửa (OCP) chỉ đúng theo hướng đã dự tính. Thêm cổng C cùng lời hứa thì file luật không đổi dòng nào. Nhưng nếu cổng C có kết quả thứ ba "đang chờ khách xác nhận", phải sửa luật thu tiền; ép kết quả đó thành `ok: false` để file luật khỏi đổi sẽ cộng nhầm bộ đếm lỗi.

> **Nguồn.** [iSAQB CPSA-F](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) yêu cầu kiến trúc sư biết cả lợi ích lẫn giới hạn của năm nguyên lý SOLID.

## 3. Con số và một phép tính thử

**Đổi cổng A sang cổng B chạm file nào.** Giả sử cổng B đã viết xong và giữ đúng lời hứa. Chỉ đếm việc chuyển cổng cho một lần chạy.

| Khi đổi cổng | Import thẳng | Truyền qua tham số |
|---|---:|---:|
| File chứa luật thu tiền phải sửa | 1 | 0 |
| Nơi khởi chạy phải sửa | 0 | 1 |
| Tổng số file phải sửa | 1 | 1 |

Tổng bằng nhau; khác ở *file nào* bị chạm. Nếu mỗi lần file luật đổi phải duyệt lại luật huỷ gói, bốn lần đổi cổng chạm file luật 4 × 1 = 4 lần với import thẳng và 4 × 0 = 0 lần khi truyền qua tham số.

**Ba khách, thẻ thứ hai bị từ chối.** Mỗi khách có một kỳ đến hạn. Với cổng giữ lời hứa, hàm gọi cổng 3 lần và gửi 1 thư đã thu + 1 thư thu lỗi + 1 thư đã thu = 3 thư. Với cổng B, hàm gọi cổng 2 lần rồi dừng, chỉ có 1 thư, và khách thứ ba không được thu dù thẻ tốt. Vì vậy test nên đếm cả số lần gọi cổng lẫn số thư, vì chỉ đếm thư thì không phân biệt được "mất thư" với "chưa gọi cổng".

> **Chưa đo.** Đây là phép đếm trên mô hình. Chưa đo thời gian duyệt thật hay tần suất đổi cổng.

## 4. Mô hình hoá từng bước

Chạy hàm thu tiền với ba khách theo thứ tự, lần lượt với cổng A và cổng B. Bộ đếm lỗi của cả ba ban đầu là 0.

| Khách | Thẻ | Cổng A trả | Hàm làm với cổng A | Cổng B trả | Hàm làm với cổng B |
|---:|---|---|---|---|---|
| 1 | tốt | `ok: true` | gửi thư đã thu | `ok: true` | gửi thư đã thu |
| 2 | bị từ chối | `ok: false` | bộ đếm 0 → 1, gửi thư thu lỗi | ném lỗi | dừng, bộ đếm vẫn 0, không thư |
| 3 | tốt | `ok: true` | gửi thư đã thu | không được gọi | chưa thu tiền |

**Đổi một chi tiết.** Quay lại test ở mục 1.2: giờ hàm thu tiền nhận cổng qua tham số, nên test truyền được cổng giả ném lỗi hết giờ chờ ở khách 2. Kết quả: bộ đếm lỗi của khách 2 vẫn 0, không có thư thu lỗi. Phần này đúng mong muốn, vì chưa biết tiền đã bị trừ hay chưa. Nhưng hàm cũng dừng cả vòng lặp, nên khách 3 không được thu, đúng cái giá đã thấy với cổng B ở mục 3. Cách xử lý là bắt lỗi riêng cho từng kỳ, đánh dấu kỳ đó "chưa rõ kết quả", rồi đi tiếp sang khách sau.

<details>
<summary>Vì sao không bắt mọi lỗi trong vòng lặp rồi coi như <code>ok: false</code> để hàm luôn chạy hết?</summary>

Vì hết giờ chờ có thể đi kèm một lần trừ tiền đã thành công. Coi nó là thẻ bị từ chối sẽ cộng bộ đếm lỗi cho khách đã trả tiền; ba lần như vậy là huỷ oan gói. Kỳ "chưa rõ kết quả" phải hỏi lại cổng trước khi thu lại.

</details>

## 5. Khi nào không dùng

**Chỉ có một bản và test dùng được chính bản đó.** Hàm tính tiền chỉ nhận giá và số lượng; test truyền dữ liệu làm lộ lỗi làm tròn là đủ. Thay nó bằng bản giả sẽ che mất phép tính đang muốn kiểm.

**Chỉ khác dữ liệu.** Hai tiệm dùng cùng cách tính, chỉ khác ngưỡng huỷ (3 hay 4 lần). Truyền một con số có kiểm phạm vi là đủ. Viết hai hàm thu tiền gần giống nhau sẽ buộc sửa cả hai khi đổi cách cộng bộ đếm.

**Hai nhà cung cấp hứa hai việc khác nhau.** Một bên nhận yêu cầu rồi xét sau, bên kia xác nhận tiền đã về ngay. Hãy để hai hàm riêng với tên nói rõ điều chúng xác nhận; ép cả hai vào `{ ok: boolean }` khiến contract test chỉ còn kiểm hình dạng dữ liệu.

## 6. Tự kiểm

**1. Vì sao truyền nguyên thư viện thanh toán vào tham số vẫn có thể bắt sửa hàm thu tiền khi đổi cổng?**

<details>
<summary>Đáp án</summary>

Vì hàm thu tiền vẫn đọc mã lỗi riêng của thư viện, nên cách hiểu mã lỗi vẫn nằm trong file luật. Đó là có injection mà thiếu inversion. Hãy dịch mã lỗi thành `{ ok }` ngay trong hàm của từng cổng, để luật chỉ dựa vào kiểu `Gateway`.

</details>

**2. Vì sao TypeScript không chặn được cổng B?**

<details>
<summary>Đáp án</summary>

Kiểu `Promise<{ ok: boolean }>` chỉ mô tả giá trị trả về khi thành công. TypeScript không ghi lại hàm có thể ném lỗi gì, nên một hàm ném lỗi khi thẻ bị từ chối vẫn khớp kiểu. Phải dùng contract test để kiểm lời hứa về hành vi.

</details>

**3. Vì sao số file phải sửa khi đổi cổng bằng nhau mà cách truyền qua tham số vẫn giải được vấn đề ở mục 1.2?**

<details>
<summary>Đáp án</summary>

Vấn đề ở mục 1.2 là test không chọn được cổng. Khi truyền qua tham số, test tự là một nơi khởi chạy và truyền cổng giả vào, không cần cờ `testing` hay ghi đè cổng của module.

</details>

**Ôn lại — Bài 4. Khi bỏ cổng A, sơ đồ hệ thống đã ghi tên cổng B. Vì sao vẫn giữ bản ghi quyết định (ADR, trang ghi lý do chọn) từng chọn cổng A?**

<details>
<summary>Đáp án</summary>

Sơ đồ cho biết hệ thống đang gọi ai. Bản ghi quyết định giữ bối cảnh và hệ quả của lựa chọn cũ, ví dụ mã thẻ do cổng A cấp chỉ dùng được ở cổng A. Đánh dấu nó là đã được thay thế và nối sang quyết định mới.

</details>

## 7. Đi sâu

- [[be-05-testing]] — chọn phần nào dùng bản giả, phần nào phải chạy với dịch vụ thật.
- [[ds-21-idempotency]] — cổng mất phản hồi: gửi lại yêu cầu thu thế nào mà không trừ tiền hai lần.
- [[sd-28-payment-system]] — lần theo bằng chứng thanh toán qua nhiều thành phần sau một lần thu chưa rõ kết quả.

→ **Bài 8 — Pattern cho hành vi thay đổi** — khách muốn mở lại gói đang tạm dừng: làm sao tìm đủ những chỗ phải xét lại?
