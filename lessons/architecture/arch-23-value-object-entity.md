# Bài 23 — Value object và entity

## 1. Tình huống

Đặt hai màn hình cạnh nhật ký của cổng thanh toán, bạn đọc được ba con số cho cùng một kỳ cà phê giảm 25%. Màn khách ghi `14.17`, màn admin ghi `14.18`, cổng nhận `1417` cent. Khách mua một túi giá 18,90 nên nếu đổi về cent thì khách và cổng đang đồng ý với nhau. Người phụ trách bảng giá lấy máy tính nhân ra 14,175 rồi hỏi sẽ thu bao nhiêu nếu khách đổi thành hai túi. Nên giao cho phần nào của chương trình quyền quyết định nửa cent ấy đi đâu?

## ⏸ Dừng lại — đoán trước

Cửa hàng chốt giá trên tổng của một kỳ, đúng nửa cent thì làm tròn lên. Bạn chọn cách sửa nào?

- A. Lấy chuỗi đã hiện cho khách làm đầu vào cho cả admin và cổng.
- B. Tính số cent phải thu cho một túi rồi nhân với số túi để ba nơi luôn khớp.
- C. Đưa đơn giá, số túi và mức giảm qua cùng một phép tính ra tiền của cả kỳ, sau đó mới đổi cách biểu diễn.

## 2. Cơ chế

### 2.1 Thử thay bằng một bản giống hệt

Chọn C. Với một túi, B cũng cho 1.418 cent. Đến hai túi, B cộng cả hai lần làm tròn lên. Còn A trao cho nơi chọn số chữ số sau dấu phẩy quyền thay đổi số tiền sẽ thu. Muốn biết nên đặt phép tính ở đâu, thử tách hai thứ đang xuất hiện trên cùng một dòng của màn admin, gói đang bán cho khách và giá của một kỳ.

**Entity được nhận ra bằng định danh xuyên suốt vòng đời, còn hai value object có cùng giá trị nghiệp vụ thì thay thế được cho nhau và nên được giữ bất biến.**

Gói đặt định kỳ là một entity, tức thực thể mà cửa hàng cần theo dõi từ lúc tạo đến lúc huỷ. Khách đổi thẻ rồi tạm dừng gói S2. Ngày mai họ muốn mở lại chính S2, cả các kỳ đã thanh toán vẫn phải tra được. So từng trường với bản chụp hôm qua sẽ thấy khác. Dựa vào mã gói trong hệ thống quản lý gói, ta vẫn nối được hai thời điểm trong cùng một lịch sử.

Thử chiều ngược lại. Một khách đặt hai gói giống nhau để gửi cho hai người thân. Nếu chỉ nhìn đơn giá, số túi, mức giảm và ngày bắt đầu, bạn không biết gói nào cần tạm dừng. Ngay cả khi hai địa chỉ giao cũng giống nhau, khách vẫn có quyền dừng một trong hai. Trong hình, lần theo hai mã bên trái để xem thông tin nào sẽ mất nếu ta gộp các gói có giá bằng nhau.

<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch23-id-t arch23-id-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch23-id-t">Hai gói, một mức giá</title><desc id="arch23-id-d">Hai đường nối cùng đến mức 1.418 cent. Mỗi mã gói giữ một lịch sử riêng.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="10" y="14" width="180" height="62" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<rect x="10" y="111" width="180" height="62" rx="8" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.15"/>
<text x="100" y="39">Gói S1 · đang giao</text>
<text x="100" y="62">6 kỳ còn chờ</text>
<text x="100" y="136">Gói S2 · tạm dừng</text>
<text x="100" y="159">5 kỳ còn chờ</text>
<path d="M190 45 H225 L280 94 L225 142 H190" stroke="currentColor" fill="none"/>
<rect x="280" y="63" width="188" height="62" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="374" y="89">Cùng giá mỗi kỳ</text>
<text x="374" y="111">1.418 cent</text>

</g>
</svg>

Với khoản tiền của kỳ, bạn có thể lấy 1.418 cent tính từ bảng giá hoặc dựng lại 1.418 cent từ dòng đã lưu. Trong cửa hàng chỉ dùng một loại tiền này, hai giá trị trả lời như nhau cho câu hỏi “phải thu bao nhiêu?”. Đó là một value object, một đối tượng mô tả giá trị cùng các phép tính có nghĩa trên giá trị ấy. Nếu cần biết lần thu nào phải hoàn lại, hãy tìm mã giao dịch. Hai lần thu cùng số tiền vẫn là hai giao dịch.

> **Nguồn.** Eric Evans yêu cầu mô hình chỉ ra thế nào là cùng một thứ. Ở mục Value Objects, ông khuyên đặt hành vi liên quan cạnh thuộc tính và giữ giá trị bất biến. [DDD Reference, mục Entities và Value Objects](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf)

Cùng một khái niệm có thể đổi vai khi đi qua ranh giới ở Bài 21. Trong sổ địa chỉ, khách chọn “nhà”, sửa số phòng từ 301 sang 302 và mong các gói đang dùng mục “nhà” sẽ theo địa chỉ mới. Mục này cần một mã ổn định ngay cả khi khách đổi cả tên gợi nhớ. Ở nơi lưu bằng chứng giao hàng, địa chỉ trên nhãn đã in là một giá trị tại thời điểm gửi. Đọc lại nhãn tháng trước mà thấy 302 thì đã mất bằng chứng về nơi thực sự gửi hàng.

Vì vậy hãy thử viết hai test trước khi nhìn khoá chính. Một test đổi thuộc tính rồi tìm lại đúng đối tượng cũ. Test kia tạo hai bản riêng có cùng nội dung rồi thay bản này bằng bản kia. Khi test thứ nhất diễn tả yêu cầu của người dùng, bạn cần tìm định danh và phạm vi của nó. Khi chỉ test thứ hai có ý nghĩa, thêm một mã ngẫu nhiên có thể khiến hai giá trị đáng lẽ bằng nhau lại bị coi là khác.

### 2.2 Một phép tính trả về một giá trị mới

Đọc `s2-hexagonal/src/app/pricing.ts` từ hàm dùng chung xuống ba hàm gọi nó. Bài 14 đã tách cổng thanh toán ra ngoài. Ngay trong phần nghiệp vụ vẫn còn ba cách kết thúc phép tính.

```ts
function discountedAmount(price: number, order: Order) {
  return price * order.quantity * (1 - order.discount_percent / PERCENT_SCALE);
}
```

Hàm cho khách gọi `toFixed(2)` qua hằng số định dạng. Với 18,90 nhân 0,75, in giá trị trung gian đến 18 chữ số có nghĩa sẽ thấy `14.1749999999999989`. Nó nằm ngay dưới điểm giữa. Hàm cho admin nhân tiếp với 100, bước nhân này cho số biểu diễn được là `1417.5`, rồi `Math.round` lấy 1418. Hàm cho cổng dùng `Math.floor` nên lấy 1417. Sai số biểu diễn và quyết định cắt phần lẻ là hai nguyên nhân riêng. Kể cả có chính xác 1.417,5 cent thì cắt xuống vẫn trái thoả thuận.

Mở `s3-domain/src/domain/money.ts`. Ngay lúc tạo tiền, người gọi phải đưa vào số cent nguyên không âm nằm trong miền số nguyên an toàn của JavaScript. Miền ấy cho phép phân biệt hai số nguyên liên tiếp. Một khoản tiền âm sẽ cần mô hình khác nếu cửa hàng muốn biểu diễn hoàn tiền bằng số âm.

```ts
  constructor(cents: number) {
    if (!Number.isSafeInteger(cents) || cents < 0) throw new RuleViolation("bad amount");
    this.cents = cents;
    Object.freeze(this);
  }
```

Trường `readonly` giúp TypeScript bắt phép gán khi kiểm kiểu. `Object.freeze` chặn đổi trường lúc chạy. Nó chỉ khoá lớp ngoài, vừa đủ vì trường duy nhất ở đây là một số. Nếu `total` sửa luôn giá gốc, lần tính tiếp theo cho khách khác có thể giảm thêm 25% trên giá đã giảm. Trả về một `Money` mới giữ cho cả hai lần báo giá cùng xuất phát từ 1.890 cent.

Trong `total`, số túi phải nguyên dương và an toàn, phần trăm phải hữu hạn trong đoạn từ 0 đến 100. Tiếp đó hàm đọc cách JavaScript viết số phần trăm dưới dạng chuỗi để lập phân số. Chẳng hạn 12,5% chiếm 125 phần trong 1.000, nên còn 875 phần. Đọc ba dòng cuối để xem phép chia xảy ra sau những phép nhân nào.

```ts
    const remaining = denominator - BigInt(digits.replace(".", ""));
    const numerator = BigInt(this.cents) * BigInt(quantity) * remaining;
    return new Money(Number((numerator + denominator / 2n) / denominator));
```

`BigInt` giữ số nguyên trong phép nhân trung gian, kể cả khi tử số lớn hơn miền an toàn của `number`. Chia hai số nguyên không âm theo cách này bỏ phần dư. Cộng nửa mẫu trước khi chia khiến phần dư từ nửa mẫu trở lên đẩy thương sang số nguyên kế tiếp. Khi đổi thương về `number`, constructor lại kiểm miền của kết quả. Cách cộng này dựa vào điều kiện không âm mà constructor đã kiểm.

#### ⏸ Dừng lại — đoán trước

Bạn đọc lại 1.418 cent từ SQLite và dựng một `Money` mới. Biến `sale` vẫn trỏ đến kết quả vừa tính, `saved` trỏ đến bản vừa dựng. Trong s3, kiểm tra nào xác nhận hai số tiền bằng nhau?

- A. `sale === saved` vì cả hai đều đã bị khoá.
- B. `sale.cents === saved.cents` vì cửa hàng chỉ dùng một loại tiền.
- C. So mã gói của hai kỳ vì mỗi gói có một giá.

Chọn B. Phép so trực tiếp hai object trong JavaScript kiểm xem chúng có trỏ đến cùng đối tượng trong bộ nhớ. Đóng băng hai đối tượng không làm chúng nhập thành một. S3 chưa có phương thức `equals`. Nếu cửa hàng nhận thêm loại tiền khác, cần đưa mã tiền vào phép so, vào dữ liệu lưu và cả quy ước đơn vị nhỏ nhất. Hai con số 1418 khi ấy chưa đủ thông tin.

### 2.3 Kỳ hạn cũng cần đơn vị

Giả sử cửa hàng cho chọn giao mỗi 28 ngày hoặc mỗi tháng. Bắt đầu ngày 1 tháng 3, cộng 28 ngày ra 29 tháng 3, còn cộng một tháng ra 1 tháng 4. Một trường `interval` với con số 1 chỉ có nghĩa khi người viết và người đọc ngầm dùng cùng đơn vị. Một value object kỳ hạn có thể giữ cặp số lượng và đơn vị, từ chối số lượng bằng 0 và cung cấp phép tìm ngày kế tiếp.

Khi ấy hãy hỏi thêm ngày 31 tháng 1 đi tới đâu trong tháng 2, và sau đó tháng 3 có về ngày 31 không. Nếu cần bám ngày đăng ký, phép tính phải nhận cả ngày gốc và số thứ tự kỳ. Chỉ chuyền ngày 28 tháng 2 sang lần tính kế tiếp đã đánh mất dữ kiện để phân biệt người đăng ký ngày 28 với người đăng ký ngày 31. Hai kỳ hạn cùng một tháng vẫn bằng nhau, còn ngày gốc thuộc về lịch cụ thể.

> **Suy luận.** Đây là yêu cầu giả định để thử cách chọn kiểu. S3 chỉ có `interval_days` và sinh ngày giao bằng bước cố định theo ngày. Với yêu cầu hiện tại, thêm nhánh tháng vào code sẽ buộc nhóm tự đoán luật cuối tháng.

Khi đọc một codebase khác, chọn một lệnh thật và thử ba câu hỏi sau. Nếu hai cột đều có dấu hiệu đúng, hãy xem có phải bạn đang gộp vật được theo dõi với một thuộc tính của nó, như giao dịch và số tiền.

| Câu hỏi khi đọc lệnh | Nghiêng về entity | Nghiêng về value object |
|---|---|---|
| Hai bản giống hết nội dung, người dùng có chọn riêng một bản để sửa không? | Có, phải chỉ ra mã cần sửa | Thay bản nào cũng được |
| Khi nội dung đổi, điều gì phải giữ? | Lịch sử nối theo cùng mã | Bản cũ giữ nguyên ở nơi đã dùng |
| Khi đọc từ hai nguồn, so gì để nhận ra cùng thứ? | Định danh trong cùng phạm vi | Các thành phần có nghĩa sau khi thống nhất đơn vị |

## 3. Con số và một phép tính thử

Với một túi, lấy phần nguyên của (1.890 × 75 + 50) / 100 được 1.418 cent. Với hai túi, phần nguyên của (1.890 × 2 × 75 + 50) / 100 là 2.835 cent. Đổi tab để nhìn vị trí hai phần nửa cent biến mất.

<ab-toggle data-labels="Từng túi|Cả kỳ">
<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch23-round0-t arch23-round0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch23-round0-t">Làm tròn từng túi</title><desc id="arch23-round0-d">Hai nửa cent được cộng chung hoặc được làm tròn riêng.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="25" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="120" y="34">1.417,5 cent</text>
<text x="120" y="88">1.418</text>
<rect x="265" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="360" y="34">1.417,5 cent</text>
<text x="360" y="88">1.418</text>
<path d="M120 48 V66 M360 48 V66 M120 98 V116 H360 V98 M240 116 V151" fill="none" stroke="currentColor"/>
<text x="240" y="86">làm tròn</text>
<rect x="140" y="151" width="200" height="45" rx="8" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/>
<text x="240" y="179">2.836 cent</text>

</g>
</svg>
<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch23-round1-t arch23-round1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch23-round1-t">Làm tròn cả kỳ</title><desc id="arch23-round1-d">Hai nửa cent được cộng chung hoặc được làm tròn riêng.</desc>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="25" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="120" y="34">1.417,5 cent</text>
<text x="120" y="88">1.417,5</text>
<rect x="265" y="8" width="190" height="40" rx="8" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="360" y="34">1.417,5 cent</text>
<text x="360" y="88">1.417,5</text>
<path d="M120 48 V66 M360 48 V66 M120 98 V116 H360 V98 M240 116 V151" fill="none" stroke="currentColor"/>
<text x="240" y="86">giữ nguyên</text>
<rect x="140" y="151" width="200" height="45" rx="8" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="240" y="179">2.835 cent</text>

</g>
</svg>
<ab-note>Mỗi túi tăng nửa cent. Hai lần tăng cộng thành một cent.</ab-note>
<ab-note>Hai phần lẻ ghép thành một cent nguyên trước khi làm tròn.</ab-note>
</ab-toggle>

Nếu khách mua hai lần riêng, mỗi lần một túi, hai lần thu 1.418 cent lại đúng theo chính sách này. Điểm quyết định là cửa hàng chốt tổng cho mỗi kỳ. Hãy hỏi người duyệt giá sẽ làm tròn theo túi, theo dòng hay theo hoá đơn trước khi đưa phép tính vào kiểu dùng chung.

Lab lấy 100 đơn giá liên tiếp từ 1.800 đến 1.899 cent, mỗi giá thử sáu mức giảm 0%, 10%, 12,5%, 25%, 50% và 100%. Mỗi cặp dùng một túi. Cột đầu đếm cặp có ít nhất hai nơi khác nhau sau khi đổi về cent. Cột sau đối chiếu từng nơi với phép tính độc lập theo phần nghìn, chỉ cần một nơi sai thì tính một cặp.

| Cùng 600 cặp giá và mức giảm | Ba nơi không khớp | Có nơi sai theo luật |
|---|---:|---:|
| s2 | 221 | 234 |
| s3 | 0 | 0 |

Thử kiểm hiệu 234 − 221 = 13. Mọi cặp lệch nhau chắc chắn có ít nhất một nơi sai. Vậy còn 13 cặp cùng sai ở cả ba nơi. Chẳng hạn 1.806 × 75 / 100 = 1.354,5 cent. S2 cho khách 13,54, admin 13,54 và cổng 1.354 cent. Một test chỉ đòi ba nơi đồng ý sẽ duyệt nhầm cả 13 cặp này.

## 4. Thực hành

Dùng Node.js từ 22.18, giữ các thư mục s2 và s3 cạnh lab. Từ gốc repo, chạy bản trước.

```bash
cd labs/architecture/arch-23-money
npm run truoc
```

```text
1890 cent, giảm 25%, 1 túi { customer: '14.17', admin: 14.18, gateway: 1417 }
1890 cent, giảm 25%, 2 túi { customer: '28.35', admin: 28.35, gateway: 2835 }
{ pairs: 600, mismatch: 221, wrong: 234 }
```

Mở `compare.ts`. Hàm `s2` đổi cent sang đơn vị lớn trước khi gọi ba hàm thật. Trong `measure`, chuỗi khách luôn có hai chữ số lẻ nên bỏ dấu chấm để đọc cent. Với số của admin, nhân 100 rồi làm tròn để bỏ sai số khi đọc một giá đã chốt đến cent. Cổng đã nhận cent. Đọc tiếp cách tính `expected` rồi thử tự thay mức giảm 12,5 vào biểu thức.

```ts
      const expected = Math.floor((price * (1000 - rate * 10) + 500) / 1000);
```

Sáu mức giảm đều biểu diễn được bằng phần nghìn nguyên, các tích trong mẫu nhỏ nên phép kiểm này không cần dùng lại `Money.total`. Hàm `s3` trong lab gọi `Money` thật rồi dựng lại ba dạng đầu ra. Trong app, ba nơi ở `src/app/subscriptions.ts`, `admin.ts` và `charge.ts` tự gọi cùng phương thức. Lab đo phép tính, không mở máy chủ HTTP.

```bash
npm run sau
npm test
```

```text
1890 cent, giảm 25%, 1 túi { customer: '14.18', admin: 14.18, gateway: 1418 }
1890 cent, giảm 25%, 2 túi { customer: '28.35', admin: 28.35, gateway: 2835 }
{ pairs: 600, mismatch: 0, wrong: 0 }
```

Cả bốn test qua. Giờ cố ý làm hỏng cách gọi mà vẫn giữ nguyên lớp tiền. Sao chép cả hai thư mục nguồn để các đường dẫn import tương đối còn đúng.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy"
cp -R ../s2-hexagonal ../s3-domain "$WORK"
cd "$WORK/copy"
pwd
```

Kiểm tra đường dẫn kết thúc bằng `/copy` trong thư mục tạm. Trong hàm `s3` của `compare.ts`, thay vế phải của dòng khai báo `total` bằng `new Money(new Money(priceCents).total(1, percent).cents * quantity)`. Đoán bộ đếm nào sẽ tăng rồi chạy lại.

```bash
npm run sau
npm test
```

```text
1890 cent, giảm 25%, 1 túi { customer: '14.18', admin: 14.18, gateway: 1418 }
1890 cent, giảm 25%, 2 túi { customer: '28.36', admin: 28.36, gateway: 2836 }
{ pairs: 600, mismatch: 0, wrong: 0 }
```

**Tự tìm.** Đọc tên test duy nhất bị đỏ. Vì sao cả phép kiểm độc lập cũng không làm bộ đếm tăng? Nếu tăng gấp đôi số đơn giá thì có bắt được lỗi vừa tạo không?

<details>
<summary>Đối chiếu sau khi tìm chỗ truyền số túi</summary>

Test `hai túi tính chung` đòi 2.835 cent. Vòng đo gọi `quote(price, 1, rate)`, nhân lại với 1 không làm lộ lần làm tròn sớm. Thêm giá vẫn chỉ thử một túi. Muốn mở rộng vòng đo, cho số túi chạy qua cả 1 và 2, nhớ nhân số túi vào tử số trước khi cộng 500 trong phép kiểm.

</details>

Khôi phục file trên bản sao, kiểm dòng hai túi trở về 2835 và bốn test qua rồi quay lại thư mục ban đầu.

```bash
cp "$LAB/compare.ts" .
npm run sau
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

**Chỉ đếm để hiển thị.** Nếu một truy vấn trả số kỳ đang chờ và nơi duy nhất dùng nó là nhãn trên màn admin, một `number` tên rõ là đủ. Không có hai đơn vị cần dịch hay phép tính cần buộc người gọi tuân theo.

**Chỉ có một phép đổi ở biên.** Nếu báo cáo chỉ nhận cent nguyên từ sổ đã chốt và xuất một cột văn bản, dùng một hàm định dạng có test cho 0, 1 và 100 cent. Dựng lại cả chính sách giảm giá ở đây còn tạo cơ hội tính lại tiền quá khứ theo bảng giá hôm nay.

**Đối tượng có đời sống riêng.** Nếu nhân viên cần tra một phiếu giảm giá đã phát cho ai, dùng lúc nào và đã bị thu hồi chưa, hãy lưu theo mã phiếu và kiểm trạng thái khi dùng. Hai phiếu cùng giảm 25% không thể đổi chỗ khi một phiếu đã hết lượt. Riêng mức giảm có thể vẫn là số được kiểm trong `total`.

Ngay cả khi chọn `Money`, nhóm phải trả chi phí đổi dữ liệu ở biên. S2 lưu `price` và `amount` kiểu `REAL`. S3 dùng `price_cents` và `amount_cents` kiểu `INTEGER`. JSON khách nhận chuỗi từ `display()`, admin nhận số sau khi chia 100, kỳ chưa thu vẫn cần giữ `null` để phân biệt với kỳ miễn phí. Truyền nhầm 18 đơn vị lớn vào constructor vẫn tạo được 18 cent hợp lệ. Test ở chỗ chuyển đổi phải kiểm cả đơn vị.

Dữ liệu cũ cần đối soát với số cổng thực thu. Nếu s2 ghi tổng chưa làm tròn nhưng cổng đã cắt xuống, dùng luật mới để đổi toàn bộ lịch sử có thể ghi thêm một cent chưa từng thu. S3 không kèm chương trình chuyển dữ liệu cũ. Tương tự, khi đọc JSON, `25.0000000000000001` đã thành `25` trên Node của lab. Sau khi parse chỉ còn lại 25, nên phép đổi sang phân số không thể khôi phục phần đã mất. Nếu hợp đồng đòi phân biệt hai đầu vào ấy, phải nhận chuỗi thập phân hoặc số nguyên có thang đo thoả thuận từ bên gửi.

## 6. Tự kiểm

**1. Vì sao mã tự tăng trong bảng địa chỉ chưa chứng minh địa chỉ trên nhãn là entity?**

<details>
<summary>Đáp án</summary>

Mã có thể chỉ giúp database tìm dòng. Nếu thay dòng bằng bản cùng nội dung mà nhãn đã gửi vẫn giữ đúng nơi giao và không ai cần theo dõi riêng dòng đó, nghiệp vụ chỉ cần giá trị.

</details>

**2. Vì sao dùng cent nguyên cho đơn giá mà vẫn thu thừa khi mua hai túi?**

<details>
<summary>Đáp án</summary>

Giảm 25% sinh nửa cent trên mỗi túi. Chốt từng túi cộng hai lần nửa cent vào tổng. Cần giữ phần lẻ tới lúc đã nhân đủ số túi của kỳ.

</details>

**3. Vì sao không thể dùng số tiền bằng 0 để đánh dấu mọi kỳ chưa thu?**

<details>
<summary>Đáp án</summary>

Giảm 100% tạo ra khoản tiền hợp lệ bằng 0. Nếu dùng cùng số cho trường hợp chưa có kết quả, báo cáo không thể phân biệt hai trường hợp chỉ bằng cột tiền.

</details>

**Ôn lại — Bài 19. Khi kho và hỗ trợ cùng nói “đơn tuần này” nhưng đếm khác nhau, cần hỏi gì trước khi đặt tên trường?**

<details>
<summary>Đáp án</summary>

Hỏi mỗi bên lấy một trường hợp cụ thể và chỉ thời điểm nó được tính vào danh sách. Lịch đã hẹn có thể chưa có đơn cần đóng. Dùng tên diễn tả từng tiêu chí rồi thử lại bằng một kỳ đã hẹn nhưng chưa thu.

</details>

## 7. Đi sâu

- [[cs-01-data-representation]] — Đọc khi muốn giải thích vì sao một số thập phân ngắn lại nằm dưới điểm giữa khi lưu ở dạng nhị phân.
- [[sd-28-payment-system]] — Đọc khi cần phân biệt số tiền với định danh của một lần thanh toán.
- [[dst-19-migrations-online-schema]] — Đọc trước khi chuyển cột tiền của bảng đang có lượt ghi sang cent nguyên.

→ **Bài 24 — Aggregate giữ invariant** — Một khoản tiền tự kiểm được miền của nó, còn luật không bỏ quá hai kỳ liền nhau cần ai nhìn cả lịch để quyết định?
