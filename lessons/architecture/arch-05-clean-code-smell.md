# Bài 5 — Clean Code và code smell

## 1. Bắt đầu từ ví dụ

### 1.1 App và luật cần giữ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê theo từng **kỳ** và thu tiền mỗi kỳ. Mỗi khách có thể có một **mức giảm** riêng, tính bằng phần trăm. Số tiền một kỳ là:

> giá một túi × số túi × (1 − mức giảm / 100)

Ba nơi trong app cần số tiền này. **Màn khách** hiện nó cho khách. **Màn admin** hiện nó cho nhân viên. **Phần thu tiền** gửi nó cho **cổng thanh toán**, dịch vụ bên ngoài trừ tiền thẻ và chỉ nhận số nguyên tính bằng cent. Tiệm giữ một luật:

> Số tiền khách thấy, số tiền nhân viên thấy và số tiền tiệm thu của cùng một kỳ phải bằng nhau.

Tuần tới tiệm muốn thêm giảm giá theo số túi: mua từ 3 túi trở lên được giảm thêm.

### 1.2 Hai lời chê trong cùng một lượt review

Trong một lượt review, hai người cùng viết "code này bẩn". Người thứ nhất bôi đen cả hàm thu tiền `chargeDueCycles`, dài 28 dòng: đọc các kỳ đến hạn, tính tiền, gọi cổng thanh toán, ghi kết quả, gửi mail. Người thứ hai chỉ vào phép tính tiền, được viết lại ở ba nơi:

```ts
// màn khách
total: (price * quantity * (1 - discount / 100)).toFixed(2)
// màn admin
total: Math.round(price * quantity * (1 - discount / 100) * 100) / 100
// phần thu tiền
const amount = price * quantity * (1 - discount / 100);
await chargeCard(cardToken, Math.floor(amount * 100));
```

Thử một gói giá 18,90, mua 1 túi, mức giảm 25%:

1. Trên giấy, 18,90 × 0,75 = 14,175. Nhưng JavaScript lưu số thập phân gần đúng (kiểu **dấu phẩy động**), nên ra 14,174999999999999.
2. Màn khách làm tròn tới hai chữ số bằng `toFixed(2)` và hiện 14,17.
3. Màn admin nhân với 100, được đúng 1.417,5, làm tròn lên 1.418 rồi chia lại, hiện 14,18.
4. Phần thu tiền nhân với 100 rồi bỏ phần lẻ, gửi 1.417 cent cho cổng thanh toán.

Khách thấy 14,17, nhân viên thấy 14,18, tiệm thu 14,17. Luật đã bị phá ngay hôm nay. (Bài 3 ra 1.418 vì tính trên số nguyên cent rồi làm tròn một lần. Ở đây mỗi nơi tính trên số thập phân và làm tròn theo cách riêng.) Nếu chỉ kịp xử lý một lời chê trước đợt giảm theo số túi, nên chọn lời chê nào?

### 1.3 Code smell là gì

**Clean code** ở bài này nghĩa là code mà người sửa tìm ra chỗ cần đổi và hiểu ý định mà không phải lần qua nhiều nơi.

**Code smell là một dấu hiệu nhìn thấy được trên code, gợi ý rằng bên dưới có thể có vấn đề đáng điều tra.** Bản thân dấu hiệu chưa phải lỗi. Giống mùi khét trong bếp: chưa chắc có gì cháy, nhưng đáng đi xem.

Muốn biến một lời chê thành thứ kiểm được, tách nó thành ba bước:

1. **Dấu hiệu**, chỉ được trên màn hình: "phép tính số tiền viết ở ba nơi".
2. **Dự đoán**, viết theo mẫu "khi đổi …, phải nhớ …, nếu quên thì …": "khi đổi luật giảm, phải nhớ sửa ba nơi; nếu quên phần thu tiền thì tiệm thu khác số đã hiện".
3. **Bằng chứng**: lịch sử sửa, test, số tiền đã thu thật.

> **Nguồn.** [Martin Fowler, Code Smell](https://martinfowler.com/bliki/CodeSmell.html) phân biệt nhận ra dấu hiệu với tìm nguyên nhân, và lấy hàm dài làm ví dụ cho thứ có thể hoàn toàn ổn sau khi xem xét.

### 1.4 Trùng code khác trùng kiến thức thế nào

Lời chê thứ hai nói về trùng lặp, mà trùng lặp có hai loại.

| Trùng code | Trùng kiến thức |
|---|---|
| Hai đoạn trông giống nhau | Cùng một quyết định phải được cập nhật ở nhiều nơi để còn đúng |
| `PERCENT_SCALE = 100` (để chia phần trăm) và `CENTS_PER_UNIT = 100` (số cent trong một đơn vị tiền) | Giả định: luật giảm theo số túi được viết bằng bảng tra ở nơi này, bằng chuỗi `if` ở nơi kia |
| Đổi một bên không buộc đổi bên kia | Quên một bên là kết quả lệch |

Phép thử là hỏi một yêu cầu đổi cụ thể. Nếu tiệm đổi cách ghi mức giảm sang phần nghìn, `PERCENT_SCALE` thành 1.000 nhưng một đơn vị tiền vẫn là 100 cent. Hai hằng số bằng nhau hôm nay vẫn đáng có hai tên. Còn bảng tra và chuỗi `if` trông khác hẳn nhau, nhưng đổi mức giảm cho túi thứ ba thì phải sửa cả hai.

### 1.5 Câu hỏi của bài này

Trong nhiều code smell, sửa cái nào trước? Khi gom phép tính về một chỗ, gom tới đâu thì dừng? Và chẻ hàm nhỏ tới mức nào thì lại thành khó đọc?

## 2. Ý chính

**Sửa code smell trước ở nơi luật sắp đổi. Trong các nơi đó, ưu tiên nơi sửa sót gây hậu quả lớn nhất. Sửa xong, kiểm xem số chỗ người sửa phải nhớ có thật sự giảm không.**

### 2.1 Gọi tên dấu hiệu rồi xếp hạng

Nhiều dấu hiệu đã có tên chung. Gọi đúng tên giúp người khác tra được cách xử lý, nhưng vẫn phải chỉ ra chỗ cụ thể.

| Tên | Dấu hiệu | Chỗ gặp trong app |
|---|---|---|
| Shotgun Surgery | Đổi một luật phải sửa rải rác nhiều nơi | Phép tính số tiền ở màn khách, màn admin, phần thu tiền |
| Long Function | Một hàm gánh nhiều việc | `chargeDueCycles` đọc, tính, thu, ghi và gửi mail |
| Primitive Obsession | Giá trị có đơn vị nhưng chỉ mang kiểu số trần | Số tiền và số cent đều là `number`, đưa nhầm thì TypeScript không báo |
| Mysterious Name | Đọc tên vẫn phải đi tìm nghĩa | Ở mục 1.2, `total` của màn khách là chuỗi, `total` của màn admin là số: cùng tên mà khác kiểu |

> **Nguồn.** Các tên lấy từ chương 3 sách *Refactoring* bản 2 của Martin Fowler, phần viết cùng Kent Beck. Cột "Chỗ gặp" là đối chiếu của bài này.

Để xếp hạng, hỏi hai câu cho từng dấu hiệu:

| Câu hỏi | Nghiêng về sửa ngay | Nghiêng về để sau |
|---|---|---|
| Luật ở đây có sắp đổi không? | Đã có yêu cầu đổi | Chưa từng đổi, chưa có yêu cầu |
| Quên một chỗ thì ai chịu? | Khách bị thu sai tiền trước khi ai phát hiện | Test chặn trước khi phát hành |

Với đợt giảm theo số túi, phép tính ba nơi xếp đầu: luật sắp đổi, và quên phần thu tiền là thu sai tiền. Hàm thu tiền dài xếp sau, vì đợt này không đổi thứ tự thu tiền hay nội dung mail. Nếu yêu cầu tuần tới là sửa mail báo huỷ, thứ tự ưu tiên sẽ đảo lại.

### 2.2 Gom quyết định, giữ riêng cách trình bày

Ba nơi giống nhau ở phần giữa: số tiền sau giảm, chưa làm tròn. Ba nơi khác nhau ở phần cuối: màn khách cần chuỗi hai chữ số, màn admin cần số, cổng thanh toán cần số nguyên cent.

<svg viewBox="0 0 480 222" role="img" aria-labelledby="arch05a-t arch05a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch05a-t">Một phép tính, ba đầu ra</title><desc id="arch05a-d">Số tiền sau giảm chưa làm tròn được dùng ở màn khách, màn admin và phần thu tiền. Mỗi nơi làm tròn một kiểu.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<path d="M240 45V72H80V80M240 72V80M240 72H400V80M400 146V180" fill="none" stroke="currentColor"/>
<rect x="60" y="8" width="360" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="240" y="32">Số tiền sau giảm: 14,174999…</text>
<text x="80" y="98">Màn khách</text><rect x="9.5" y="109" width="141" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="80" y="133">14,17</text>
<text x="240" y="98">Màn admin</text><rect x="169.5" y="109" width="141" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="240" y="133">14,18</text>
<text x="400" y="98">Phần thu tiền</text><rect x="329.5" y="109" width="141" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="400" y="133">bỏ phần lẻ</text>
<rect x="329.5" y="180" width="141" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="400" y="204">1.417 cent</text>
<text x="210" y="204">Cổng thanh toán nhận</text>
</g>
</svg>

Phần giữa là trùng kiến thức: đợt giảm theo số túi phải đổi nó ở cả ba nơi. Vì vậy ta đưa nó vào một hàm `discountedAmount` trong `pricing.ts`. Phần cuối là quyết định riêng của từng nơi: đổi cách hiện số trên màn khách không được làm cổng thanh toán nhận thêm một cent. Phần đó ở lại chỗ cũ.

Phần thu tiền cũng nên đặt tên rõ cho hai số nó dùng: một hàm `toFlooredCents` trả về cả `amount` (số tiền sau giảm, chưa làm tròn, để ghi lại) và `cents` (đã bỏ phần lẻ, để gửi cổng thanh toán). Đọc tên là biết hướng làm tròn. So với một tên chung như `calculate`, người sửa không phải mở thân hàm mới biết.

### 2.3 Chẻ nhỏ quá lại khó đọc

Hai tác giả bất đồng ở chỗ này. Martin Fowler sẵn sàng tách cả một dòng thành hàm riêng nếu tên hàm nói rõ ý định mà cách viết che mất. John Ousterhout cho rằng chẻ quá nhỏ bắt người đọc hiểu thêm cách các hàm phối hợp, nên thường không giúp gì.

> **Nguồn.** [Fowler, Function Length](https://martinfowler.com/bliki/FunctionLength.html). [John Ousterhout, trích đoạn công khai §9.8](https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf#page=14).

Thử với phép đổi số tiền sang cent. Hai cách dưới cho cùng kết quả: 1.889 cho 18,90 và 1.417 cho 14,174999…

```ts
// Cách 1: một hàm
const cents = (amount: number) => Math.floor(amount * 100);

// Cách 2: chẻ nhỏ
const multiply = (x: number, k: number) => x * k;
const truncate = (x: number) => Math.floor(x);
const scale = (x: number) => truncate(multiply(x, 100));
const convert = (amount: number) => scale(amount);
```

Câu hỏi khi đọc là "nhân với bao nhiêu, làm tròn theo hướng nào". Với cách 1, mở `cents` là thấy cả hai. Với cách 2, từ `convert` phải đi qua `scale` rồi mở thêm `multiply` và `truncate`.

<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch05b-t arch05b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch05b-t">Đọc phép đổi sang cent qua các hàm</title><desc id="arch05b-d">Hàm cents chứa cả phép nhân và cách làm tròn. Từ convert phải đi qua scale rồi mở hai hàm con.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<path d="M151 48L83 105M323 48V79M323 117L238 149M323 117L409 149" fill="none" stroke="currentColor"/>
<rect x="89" y="10" width="124" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="151" y="34">cents</text><rect x="261" y="10" width="124" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="323" y="34">convert</text>
<text x="82" y="127">× 100, bỏ phần lẻ</text>
<rect x="263" y="79" width="120" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="323" y="103">scale</text><rect x="165.5" y="148" width="145" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="238" y="172">multiply</text><rect x="342.5" y="148" width="133" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="409" y="172">truncate</text>
</g>
</svg>

Ba lần nhảy sang hàm khác không giấu được chi tiết nào người đọc được phép bỏ qua, nên cách 2 chỉ làm việc đọc lâu hơn. Phép thử cho mỗi lần tách: người đọc có bỏ qua được thân hàm con một cách an toàn không?

## 3. Con số và một phép tính thử

**Bản dọn** của code gom phép tính số tiền sau giảm vào `discountedAmount`, tách hàm thu tiền thành các hàm nhỏ có tên, và không đổi cách làm tròn. Giả sử yêu cầu mới chỉ thay cách tính số tiền trước khi làm tròn. Đếm trên hai bản:

| Việc đếm | Bản đầu | Bản dọn |
|---|---:|---:|
| Nơi định nghĩa phép tính số tiền sau giảm | 3 | 1 |
| Nơi dùng cần kiểm lại (màn khách, màn admin, phần thu tiền) | 3 | 3 |
| Dòng của riêng `chargeDueCycles` | 28 | 16 |
| Dòng của cả file chứa phần thu tiền | 33 | 53 |

Ta bớt 3 − 1 = 2 nơi phải nhớ sửa công thức. Hàm thu tiền ngắn đi 28 − 16 = 12 dòng, nhưng cả file dài thêm 53 − 33 = 20 dòng, vì mỗi đoạn tách ra có thêm tên và khai báo.

Vì vậy chỉ tiêu "giảm số dòng" sẽ chấm bản dọn là tệ hơn, còn chỉ tiêu "hàm càng ngắn càng tốt" thì đạt được bằng cách chẻ như cách 2 ở mục 2.3. Cả hai đều bỏ qua điều cần kiểm: ba nơi còn nhận đúng thứ mình cần không.

> **Chưa đo.** Chưa có số phút đọc code hay số sự cố tránh được.

## 4. Mô hình hoá từng bước

Đi qua ba bản của code với cùng một gói: 18,90, 1 túi, giảm 25%. Bản thứ ba gom thêm cả cách làm tròn theo kiểu của màn admin, như một người review đề nghị.

| Nơi | Bản đầu | Bản dọn | Gom cả cách làm tròn |
|---|---:|---:|---:|
| Màn khách | 14,17 | 14,17 | 14,18 |
| Màn admin | 14,18 | 14,18 | 14,18 |
| Phần thu tiền | 1.417 cent | 1.417 cent | 1.418 cent |

Bản dọn cho kết quả y hệt bản đầu, nên so trước và sau là biết việc dọn không đổi hành vi. Bản thứ ba làm ba số khớp nhau, nhưng đổi số khách thấy và số tiền tiệm thu.

**Đổi một chi tiết.** Lấy gói 18,90 không giảm giá. Với 1 túi, JavaScript tính 18,9 × 100 = 1.889,9999…, nên bản đầu bỏ phần lẻ và thu 1.889 cent, còn bản gom cả cách làm tròn thu 1.890 cent. Thử tiếp số túi: 2 túi (3.779 so với 3.780) và 4 túi (7.559 so với 7.560) cũng lệch 1 cent, nhưng 3 túi và 5 túi thì phép nhân ra đúng 5.670 và 9.450, không lệch. Lỗi dấu phẩy động không theo quy luật dễ đoán như vậy, nên chỉ so từng số trước và sau mới bắt được chỗ bản sửa mang tên dọn code đã đổi số tiền thu.

<details>
<summary>1.890 mới là số đúng. Vì sao không sửa luôn trong bản dọn?</summary>

Vì đó là thay đổi số tiền thu, không phải dọn code. Bản dọn phải giữ nguyên kết quả để so được trước và sau; trộn hai việc thì khi số tiền đổi sẽ không biết do đâu. Đổi cách làm tròn cần tiệm duyệt riêng, và các kỳ đã thu theo cách cũ cần được đối soát. Bài 6 tách hai loại thay đổi này.

</details>

## 5. Khi nào không dùng

**Hai luật chỉ tình cờ giống nhau.** Giả sử tiệm đổi luật: màn khách được hiện giá làm tròn tới 0,05 USD cho dễ đọc, còn phần thu tiền vẫn thu đúng từng cent. Khi đó cách làm tròn của hai nơi chỉ tình cờ giống nhau trước đây. Hãy giữ hai hàm làm tròn đặt tên theo nơi dùng, vì một hàm chung kèm cờ chọn từng nơi buộc mỗi lần sửa phải đọc cả nhánh không liên quan.

**Hàm con chỉ nhắc lại cú pháp.** Nếu `multiply` chỉ được `scale` gọi, và người đọc mở nó chỉ để biết đó là một phép nhân trần, hãy viết thẳng phép nhân trong `scale` và đặt tên cho hệ số 100. Người đọc thấy ngay đơn vị và chiều chuyển đổi.

**Chưa biết lỗi xảy ra trước hay sau khi thu tiền.** Thẻ bị từ chối và lệnh ghi database bị lỗi sau khi cổng thanh toán đã trừ tiền là hai chuyện khác nhau. Gom hai nhánh vào một khối bắt lỗi chung rồi thử lại tự động có thể trừ tiền khách lần nữa. Giữ riêng hai nhánh cho tới khi tái hiện được từng trường hợp.

## 6. Tự kiểm

**1. Vì sao không dùng số dòng của hàm thu tiền để xếp nó lên trước phép tính số tiền?**

<details>
<summary>Đáp án</summary>

Số dòng chỉ cho biết đoạn phải đọc dài bao nhiêu. Yêu cầu giảm theo số túi cho biết ba nơi phải theo cùng một quyết định, và quên một nơi thì thu sai tiền.

</details>

**2. Sau khi gom, chỉ còn một hàm `discountedAmount`. Vì sao vẫn giữ ba cách làm tròn khác nhau?**

<details>
<summary>Đáp án</summary>

Mỗi nơi còn quyết định riêng kiểu dữ liệu, đơn vị và cách làm tròn. Dùng chung cách làm tròn của màn admin sẽ đổi số khách thấy và số tiền thu, tức là đổi hành vi chứ không còn là dọn code.

</details>

**3. `cents` và `convert` cho cùng kết quả trên cả hai ví dụ. Vì sao vẫn nên bỏ `convert`?**

<details>
<summary>Đáp án</summary>

Để trả lời "nhân bao nhiêu, làm tròn hướng nào", người đọc phải mở thêm ba hàm. Hai ví dụ cùng kết quả chỉ chứng minh hai cách tính giống nhau, không nói gì về công đọc.

</details>

**Ôn lại — Bài 3. Coupling là mức độ đổi phần này buộc phải đổi phần kia. Vì sao hai file ít khi cùng sửa vẫn có thể có coupling chặt?**

<details>
<summary>Đáp án</summary>

Hai nơi có thể cùng dựa vào một quy ước chưa từng đổi, ví dụ số tiền tính bằng cent. Lịch sử ít thay đổi không loại được phụ thuộc đó. Thử đổi đơn vị ở bên gửi và xem bên nhận có còn hiểu đúng không.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — đổi trường số tiền từ chuỗi sang số khi vẫn còn app cũ đang gọi.
- [[be-05-testing]] — chọn phạm vi test cho một công thức và từng nơi dùng nó.
- [[be-04-async-jobs]] — khi phần thu tiền chạy lại sau lỗi có thể làm cùng một việc hai lần.

→ **Bài 6 — Refactor mà không vỡ** — tách phần thu tiền thành từng đoạn mà vẫn chứng minh được khách nhận đúng như trước.
