# Bài 23 — Value object và entity

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm cà phê và luật tính tiền

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Mỗi kỳ khách nhận một hoặc nhiều túi, giá một túi 18,90 USD, tức 1.890 cent. Gói có thể được giảm giá theo phần trăm.

Tiệm đặt một luật tính tiền:

> Tiền một kỳ = đơn giá × số túi × (1 − mức giảm). Chỉ làm tròn về cent nguyên một lần, trên tổng của cả kỳ; đúng nửa cent thì làm tròn lên.

Có ba nơi trong app cần con số này: **màn khách** (khách xem trên điện thoại), **màn admin** (nhân viên tiệm xem) và **việc thu tiền** (chương trình chạy mỗi ngày, gửi số cent cần thu sang cổng thanh toán).

### 1.2 Một kỳ, ba con số

Gói của Lan giảm 25%, mỗi kỳ một túi. Theo luật: 1.890 × 0,75 = 1.417,5 cent, đúng nửa cent nên làm tròn lên 1.418 cent. Nhưng app đang lưu tiền bằng `number` theo đơn vị đô, và mỗi nơi tự kết thúc phép tính theo cách riêng:

```ts
const amount = 18.9 * 1 * (1 - 25 / 100);   // 14.174999999999999

const forCustomer = amount.toFixed(2);              // "14.17"
const forAdmin = Math.round(amount * 100) / 100;    // 14.18
const forGateway = Math.floor(amount * 100);        // 1417 cent
```

1. Máy tính lưu số thập phân ở dạng nhị phân (số thực dấu phẩy động, floating point). 14,175 không lưu chính xác được, nên thành 14,17499… nằm ngay dưới điểm giữa. `toFixed(2)` vì vậy làm tròn xuống: màn khách hiện 14,17.
2. Màn admin nhân 100 trước. Phép nhân này tình cờ cho đúng 1.417,5, rồi `Math.round` làm tròn lên 1.418: màn admin hiện 14,18.
3. Việc thu tiền dùng `Math.floor`, luôn cắt xuống, nên gửi 1.417 cent. Cổng thu thiếu một cent so với luật.

Đây là hai lỗi riêng. Lỗi thứ nhất là sai số khi lưu số thập phân. Lỗi thứ hai là mỗi nơi tự chọn cách bỏ phần lẻ: kể cả có đúng 1.417,5, cắt xuống vẫn trái luật.

### 1.3 Value object là gì

**Value object là một đối tượng chỉ được nhận ra bằng giá trị của nó: hai cái cùng giá trị thì thay nhau được, và nó không đổi sau khi tạo (bất biến).** Nó mang theo các phép tính có nghĩa trên giá trị ấy.

Hình dung tờ 10 đô trong ví. Ai đổi cho bạn một tờ 10 đô khác, bạn không quan tâm, vì thứ bạn cần là mệnh giá. Muốn có 15 đô thì bạn nhận thêm tiền, chứ không sửa số in trên tờ giấy.

Với tiền, ta thay `number` bằng một lớp `Money` giữ số cent nguyên. Để code ngắn, ví dụ chỉ nhận mức giảm là số phần trăm nguyên:

```ts
class Money {
  readonly cents: number;
  constructor(cents: number) {
    if (!Number.isSafeInteger(cents) || cents < 0) throw new Error("bad amount");
    this.cents = cents;
    Object.freeze(this);
  }
  total(quantity: number, percentOff: number): Money {
    const scaled = this.cents * quantity * (100 - percentOff); // gấp 100 lần
    return new Money(Math.floor((scaled + 50) / 100));
  }
}
```

Tính tiền kỳ của Lan đi qua ba bước:

1. `new Money(1890)`: constructor chỉ nhận số cent nguyên, không âm, đủ nhỏ để JavaScript lưu chính xác (`isSafeInteger`). Truyền 18,9 vào sẽ bị từ chối ngay.
2. `total(1, 25)`: nhân toàn số nguyên, 1.890 × 1 × 75 = 141.750. Kết quả này gấp 100 lần số cent thật. Cộng 50 (tức nửa cent) rồi chia 100 và bỏ phần lẻ: 141.800 / 100 = 1.418. Cộng nửa trước khi cắt chính là "đúng nửa thì làm tròn lên".
3. `total` trả về một `Money` **mới**. Giá gốc vẫn là 1.890 cent.

Ba nơi giờ cùng gọi `total` và nhận 1.418 cent, chỉ đổi sang chuỗi "14,18" ở bước hiển thị.

Vì sao phải bất biến? Object giá 1.890 cent được dùng chung cho mọi gói. Nếu `total` sửa thẳng `this.cents` thành 1.418, lần tính tiếp theo cho khách khác sẽ giảm 25% trên giá đã giảm. `readonly` để TypeScript báo lỗi khi có code gán lại trường, còn `Object.freeze` chặn việc gán đó lúc chạy.

### 1.4 Entity là gì, khác value object thế nào

**Entity là đối tượng được nhận ra bằng một mã không đổi suốt đời nó, dù các thuộc tính khác thay đổi.**

Lan đặt hai gói giống hệt nhau để gửi cho hai người thân: cùng giá, cùng mức giảm, cùng ngày bắt đầu. Tiệm đặt mã S1 và S2. Tuần sau Lan xin tạm dừng S2. Nếu chỉ nhìn giá, số túi và mức giảm, app không biết dừng gói nào. Mã gói là thứ duy nhất phân biệt hai gói, và nó nối lịch sử của S2 từ lúc tạo, qua lúc đổi thẻ, đến lúc tạm dừng.

<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch23-id-t arch23-id-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch23-id-t">Hai gói, một mức giá</title><desc id="arch23-id-d">Gói S1 và S2 cùng nối tới mức giá 1.418 cent mỗi kỳ. Mỗi mã gói giữ một lịch sử riêng.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="10" y="14" width="180" height="62" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<rect x="10" y="111" width="180" height="62" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="100" y="39">Gói S1 · đang giao</text>
<text x="100" y="62">6 kỳ chờ giao</text>
<text x="100" y="136">Gói S2 · tạm dừng</text>
<text x="100" y="159">6 kỳ chờ giao</text>
<path d="M190 45 H225 L280 94 L225 142 H190" stroke="currentColor" fill="none"/>
<rect x="280" y="63" width="188" height="62" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="374" y="89">Cùng tiền mỗi kỳ</text>
<text x="374" y="111">1.418 cent</text>
</g>
</svg>

Hai gói là hai entity. Số tiền mỗi kỳ của chúng là một value object: 1.418 cent của S1 và 1.418 cent của S2 thay nhau được.

| Value object | Entity |
|---|---|
| Nhận ra bằng giá trị: 1.418 cent là 1.418 cent | Nhận ra bằng mã: S1 khác S2 dù mọi trường giống nhau |
| Không đổi; muốn giá trị khác thì tạo cái mới | Thuộc tính đổi theo thời gian, mã giữ nguyên |
| Ví dụ: số tiền, kỳ hạn giao, địa chỉ in trên nhãn | Ví dụ: gói, giao dịch thanh toán, mục "nhà" trong sổ địa chỉ |

### 1.5 Câu hỏi của bài này

Đặt phép tính tiền vào value object được gì so với một hàm dùng chung, và không che được gì? Hai value object được coi là bằng nhau khi nào? Cùng một thứ, như địa chỉ, khi nào là entity, khi nào là value object?

## 2. Ý chính

**Thứ được nhận ra bằng mã và có lịch sử là entity; thứ chỉ có nghĩa qua giá trị là value object, và nên giữ nó bất biến, kèm phép tính của nó, để mọi nơi tính ra cùng một kết quả.**

### 2.1 Làm tròn một lần, trên cả kỳ

Gói của Lan đổi sang hai túi mỗi kỳ. Luật nói chốt trên tổng cả kỳ: 1.890 × 2 × 75 = 283.500, cộng 50 rồi chia 100 và bỏ phần lẻ được 2.835 cent.

Một cách viết sai trông rất hợp lý: tính tiền một túi trước (1.418 cent), rồi nhân 2 được 2.836 cent. Bấm tab để thấy một cent thừa đến từ đâu.

<ab-toggle data-labels="Từng túi|Cả kỳ">
<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch23-round0-t arch23-round0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch23-round0-t">Làm tròn từng túi</title><desc id="arch23-round0-d">Mỗi túi 1.417,5 cent được làm tròn riêng lên 1.418, cộng lại 2.836 cent.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="25" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="120" y="34">Túi 1 · 1.417,5 cent</text>
<text x="120" y="88">1.418</text>
<rect x="265" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="360" y="34">Túi 2 · 1.417,5 cent</text>
<text x="360" y="88">1.418</text>
<path d="M120 48 V66 M360 48 V66 M120 98 V116 H360 V98 M240 116 V151" fill="none" stroke="currentColor"/>
<text x="240" y="86">làm tròn</text>
<rect x="140" y="151" width="200" height="45" rx="8" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/>
<text x="240" y="179">2.836 cent</text>
</g>
</svg>
<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch23-round1-t arch23-round1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch23-round1-t">Làm tròn cả kỳ</title><desc id="arch23-round1-d">Hai túi 1.417,5 cent được cộng thành 2.835 cent trước khi làm tròn.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="25" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="120" y="34">Túi 1 · 1.417,5 cent</text>
<text x="120" y="88">1.417,5</text>
<rect x="265" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="360" y="34">Túi 2 · 1.417,5 cent</text>
<text x="360" y="88">1.417,5</text>
<path d="M120 48 V66 M360 48 V66 M120 98 V116 H360 V98 M240 116 V151" fill="none" stroke="currentColor"/>
<text x="240" y="86">giữ nguyên</text>
<rect x="140" y="151" width="200" height="45" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="240" y="179">2.835 cent</text>
</g>
</svg>
<ab-note>Mỗi túi lẻ nửa cent và được làm tròn lên riêng, nên hai túi thừa tổng cộng một cent.</ab-note>
<ab-note>Hai nửa cent ghép thành một cent nguyên trước khi làm tròn, nên không thừa.</ab-note>
</ab-toggle>

`Money.total` nhận cả số túi nên giữ phần lẻ tới khi nhân xong rồi mới làm tròn một lần. Nói cho công bằng: một hàm dùng chung đủ tham số như `totalCents(price, qty, pct)` cũng che được lỗi làm tròn này; chỉ hàm nhận một số như `roundCents(x)` mới để nơi gọi tự chọn làm tròn trước hay sau khi nhân.

Lợi thật của `Money` nằm ở hai chỗ khác. Constructor chặn số đô lẻ như 18,9 ngay lúc tạo, nên không ai lỡ truyền sai đơn vị. Phép tính đi kèm kiểu, nên ai cầm một `Money` là thấy ngay `total`, khó tự viết một phép tính khác. Nhưng nó không ngăn nơi gọi ghép kết quả sai cách, như mục 4 cho thấy.

### 2.2 Hai value object bằng nhau khi nào

Việc thu tiền tính `sale = price.total(1, 25)`, rồi đọc lại 1.418 cent từ database và dựng `saved = new Money(1418)`. Phép `sale === saved` cho `false`, vì trong JavaScript `===` trên hai object chỉ hỏi chúng có phải cùng một object trong bộ nhớ không. Value object phải so bằng giá trị: `sale.cents === saved.cents` cho `true`.

So bằng giá trị chỉ đúng khi mọi thành phần cùng đơn vị. Tiệm chỉ dùng một loại tiền nên so số cent là đủ; nhận thêm euro thì mã loại tiền phải vào cả phép so lẫn dữ liệu lưu.

Kỳ hạn giao cũng cần đơn vị: từ ngày 1/3, cộng 28 ngày ra 29/3, cộng một tháng ra 1/4, nên trường `interval = 1` không đủ nghĩa. Value object kỳ hạn giữ cả số lượng lẫn đơn vị và có phép tìm ngày giao kế tiếp.

> **Nguồn.** Eric Evans, [DDD Reference, mục Entities và Value Objects](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf): entity được nhận ra bằng định danh xuyên vòng đời; value object nên giữ bất biến và đặt hành vi liên quan cạnh thuộc tính của nó.

### 2.3 Cùng một địa chỉ, hai vai

Trong sổ địa chỉ, Lan có một mục tên "nhà". Lan sửa số phòng từ 301 sang 302 và mong mọi gói đang giao về "nhà" đi theo địa chỉ mới. Mục "nhà" là entity: cần một mã cố định để các gói trỏ tới, kể cả khi Lan đổi tên mục.

Địa chỉ in trên nhãn đã gửi thì khác: đó là giá trị tại lúc gửi. Nếu nhãn tháng trước trỏ tới mục "nhà" và giờ đọc ra 302, tiệm mất bằng chứng hàng đã gửi đi đâu. Vì vậy nhãn chép lại địa chỉ dưới dạng value object.

Khi phân vân, hỏi ba câu:

| Câu hỏi | Nghiêng về entity | Nghiêng về value object |
|---|---|---|
| Hai bản giống hệt, người dùng có chọn riêng một bản để sửa không? | Có, phải chỉ ra mã | Thay bản nào cũng được |
| Khi nội dung đổi, điều gì phải giữ? | Lịch sử nối theo cùng mã | Bản cũ giữ nguyên ở nơi đã dùng |
| So gì để biết hai bản là một? | Mã, trong cùng phạm vi (mã gói S1 chỉ có nghĩa trong app của tiệm) | Mọi thành phần, cùng đơn vị |

## 3. Con số và một phép tính thử

Thử trên 600 cặp: 100 đơn giá từ 1.800 đến 1.899 cent, mỗi giá với sáu mức giảm 0%, 10%, 12,5%, 25%, 50%, 100%, mỗi cặp một túi. Bản `Money` đầy đủ đổi phần trăm sang phần nghìn để nhận cả 12,5%. Cột "không khớp" đếm cặp mà ba nơi cho số cent khác nhau, cột "sai luật" đếm cặp có ít nhất một nơi khác phép tính tay theo luật.

| 600 cặp, một túi | Ba nơi không khớp | Có nơi sai luật |
|---|---:|---:|
| `number`, ba cách làm tròn | 221 | 234 |
| `Money` | 0 | 0 |

Vì sao cột sai luật lớn hơn? Cặp nào không khớp thì chắc chắn có nơi sai, nên 221 cặp đó đều nằm trong 234. Còn lại 234 − 221 = 13 cặp mà ba nơi **cùng sai giống nhau**. Ví dụ đơn giá 1.806 cent, giảm 25%: 1.806 × 0,75 = 1.354,5, luật đòi 1.355 cent. Nhưng 13,545 cũng lưu thành số hơi nhỏ hơn, nên màn khách 13,54, màn admin 13,54, việc thu tiền 1.354 cent. Một test chỉ kiểm "ba nơi đồng ý" sẽ cho qua cả 13 cặp này.

> **Chưa đo.** Phép đếm trên hàm tính, một loại tiền, một túi mỗi cặp. Chưa đo trên dữ liệu thu tiền thật.

## 4. Mô hình hoá từng bước

Đi qua `Money.total` từng lượt. Cột "gấp 100" là tích nguyên trước khi chia.

| Lượt | Đơn giá, số túi, mức giảm | Gấp 100 | Cộng 50 | Chia 100, bỏ lẻ |
|---:|---|---:|---:|---:|
| 1 | 1.890, 1 túi, 25% | 141.750 | 141.800 | 1.418 |
| 2 | 1.890, 2 túi, 25% | 283.500 | 283.550 | 2.835 |
| 3 | 1.890, 1 túi, 0% | 189.000 | 189.050 | 1.890 |
| 4 | 1.806, 1 túi, 25% | 135.450 | 135.500 | 1.355 |

Lượt 1 và 4 là hai ca đúng nửa cent, được làm tròn lên. Ở lượt 2 và 3 số tiền đã chẵn cent, nên nửa cent cộng thêm bị bỏ khi chia.

**Đổi một chi tiết.** Việc thu tiền đổi cách gọi: tính `price.total(1, 25)` cho một túi rồi `new Money(oneBag.cents * 2)` cho hai túi. Lớp `Money` không hề sửa. Lượt 1 vẫn ra 1.418, nhưng lượt 2 ra 2.836 cent, thừa một cent. Bộ thử 600 cặp ở mục 3 vẫn báo 0 lỗi.

<details>
<summary>Vì sao bộ thử 600 cặp không bắt được lỗi này?</summary>

Mọi cặp trong bộ thử chỉ có một túi, và nhân 1.418 với 1 không làm lộ lần làm tròn sớm. Phải thêm test hai túi giảm 25% đòi đúng 2.835 cent.

</details>

## 5. Khi nào không dùng

**Chỉ đếm để hiển thị.** Số kỳ đang chờ giao chỉ dùng cho một nhãn trên màn admin. Một `number` tên rõ là đủ, vì không có đơn vị cần giữ hay phép tính cần buộc mọi nơi làm giống nhau.

**Chỉ có một phép đổi ở biên.** Báo cáo chỉ nên in số cent đã thu; một hàm định dạng có test cho 0, 1 và 100 cent là đủ. Nếu gọi lại `Money.total` thì báo cáo tính lại tiền kỳ cũ theo giá hiện tại và có thể in sai số đã thu.

**Thứ có đời sống riêng.** Phiếu giảm giá 25% được phát cho một khách, dùng một lần, có thể bị thu hồi. Hai phiếu cùng giảm 25% không thay nhau được khi một phiếu đã dùng, nên phiếu là entity, lưu theo mã phiếu.

## 6. Tự kiểm

**1. Bảng địa chỉ có cột mã tự tăng. Vì sao điều đó chưa chứng minh địa chỉ trên nhãn đã gửi là entity?**

<details>
<summary>Đáp án</summary>

Mã tự tăng có thể chỉ giúp database tìm dòng. Thay địa chỉ trên nhãn bằng bản cùng nội dung thì nhãn vẫn đúng, nên nghiệp vụ không cần mã cho nó.

</details>

**2. Đơn giá đã lưu bằng cent nguyên. Vì sao mua hai túi vẫn có thể bị thu thừa một cent?**

<details>
<summary>Đáp án</summary>

Giảm 25% sinh nửa cent trên mỗi túi. Làm tròn từng túi rồi cộng thì hai nửa cent thành hai lần làm tròn lên, thừa một cent. Phải giữ phần lẻ tới khi nhân đủ số túi của kỳ rồi mới làm tròn.

</details>

**3. Gói giảm 100% có tiền mỗi kỳ bằng 0. Vì sao không nên dùng số tiền 0 để đánh dấu kỳ chưa thu?**

<details>
<summary>Đáp án</summary>

0 cent là một số tiền hợp lệ của kỳ miễn phí. Nếu dùng cùng con số cho "chưa thu", báo cáo không phân biệt được hai trường hợp. Kỳ chưa thu cần một giá trị riêng, ví dụ `null`.

</details>

**Ôn lại — Bài 22. Cổng trả trạng thái "đã chuyển tiền" kèm 1.809 cent cho kỳ giá 1.890 cent. Vì sao tiệm không nên ghi đây là lần thu bị từ chối?**

<details>
<summary>Đáp án</summary>

Chênh 81 cent cho biết chưa thu đủ, nhưng không chứng minh thẻ bị từ chối. Lớp dịch ở rìa (anti-corruption layer) nên trả "chưa rõ" và chuyển cho người tra lại với cổng.

</details>

## 7. Đi sâu

- [[cs-01-data-representation]] — vì sao 14,175 lưu ở dạng nhị phân lại thành số hơi nhỏ hơn.
- [[sd-28-payment-system]] — phân biệt số tiền với định danh của một lần thanh toán trong hệ thống lớn.
- [[dst-19-migrations-online-schema]] — chuyển cột tiền kiểu số thực sang cent nguyên trên bảng đang có người ghi.

→ **Bài 24 — Aggregate giữ invariant** — một khoản tiền tự kiểm được chính nó, còn luật "không bỏ quá 2 kỳ liền nhau" cần ai nhìn cả lịch để quyết định?
