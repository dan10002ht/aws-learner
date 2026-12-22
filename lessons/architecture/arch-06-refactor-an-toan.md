# Bài 6 — Refactor mà không vỡ

## 1. Bắt đầu từ ví dụ

### 1.1 Hàm thu tiền của tiệm cà phê

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. Mỗi sáng, app gọi một hàm thu tiền qua HTTP. Hàm tìm các kỳ đã đến hạn và làm lần lượt bốn việc cho từng kỳ:

1. Tính số tiền, đổi sang cent (một phần trăm đơn vị tiền), rồi gửi cho **cổng thanh toán** (gọi tắt là cổng), tức dịch vụ bên ngoài trừ tiền thẻ của khách.
2. Nếu cổng báo thu được, ghi kỳ là đã trả tiền vào database.
3. Tạo một đơn giao hàng cho kỳ đó.
4. Gửi khách một thư báo "Đã thu tiền kỳ N".

Nếu cổng từ chối thẻ, hàm ghi kỳ là thu lỗi, chuyển gói sang trạng thái quá hạn và cộng một vào bộ đếm lỗi của gói. Tiệm có luật: **thu lỗi lần thứ 3 thì huỷ gói**. App còn giữ hai luật khác: khách không được bỏ quá 2 kỳ liền nhau, và gói đang tạm dừng thì không bị thu tiền. Cả bốn việc và nhánh lỗi nằm chung trong một hàm dài 28 dòng, nên nhóm muốn tách nó thành các hàm nhỏ.

### 1.2 Bản "dọn code" làm lệch một cent

Gói rẻ nhất giá 18,90. Hai dòng trong hàm thu tiền đổi giá đó sang cent như sau.

```ts
const amount = price * quantity * (1 - discountPercent / 100);
const result = await chargeCard(cardToken, Math.floor(amount * 100));
```

1. Một dev tách hai dòng này ra hàm tính tiền riêng. Thấy `Math.floor` (làm tròn xuống) có vẻ sai, dev tiện tay đổi thành `Math.round` (làm tròn gần nhất).
2. Bộ test cũ chỉ kiểm kỳ chuyển sang đã trả tiền. Bản mới vẫn làm được việc đó, nên test qua hết.
3. Bản phát hành mang tên "dọn code thu tiền" lên chạy.
4. Sáng thứ Hai, kế toán gửi hai dòng đối soát của cùng một gói 18,90: tuần trước cổng ghi 1.889 cent, tuần này ghi 1.890 cent.

Đổi làm tròn xuống thành làm tròn gần nhất chỉ làm số cent tăng hoặc giữ nguyên, nên nhóm dev chưa biết là gói nào bị thu thêm và thêm bao nhiêu, cũng không biết bản phát hành còn đổi gì khác. Một bản tên là dọn code đã mang theo một thay đổi về tiền mà không ai duyệt.

### 1.3 Refactor là gì

**Refactor là sửa cấu trúc bên trong của code mà mọi thứ bên ngoài nhìn thấy vẫn y như cũ.** Thứ bên ngoài nhìn thấy gọi là **hành vi quan sát được**: số tiền gửi cho cổng, dòng ghi trong database, thư khách nhận, mã trả về cho người gọi.

Hình dung tiệm sắp xếp lại quầy pha: dời máy xay sang trái, đổi chỗ để ly. Nếu làm đúng, khách vẫn nhận ly cà phê cùng vị, cùng giá, cùng lúc.

Refactor an toàn đi theo vòng lặp sau:

1. Trước khi sửa, có một bộ test chụp lại hành vi hiện tại.
2. Làm một thay đổi nhỏ chỉ có một mục đích, ví dụ tách phần truy vấn ra hàm riêng.
3. Chạy lại đúng bộ test đó trên cùng dữ liệu. Qua thì commit rồi sang bước sau, hỏng thì bỏ thay đổi vừa làm.

### 1.4 Refactor khác sửa hành vi thế nào

| Refactor | Sửa hành vi |
|---|---|
| Bên ngoài không thấy gì khác | Ít nhất một bên thấy khác: số tiền, thư, dòng dữ liệu |
| Test cũ phải qua mà không sửa kết quả mong đợi | Phải sửa hoặc thêm kết quả mong đợi |
| Người duyệt chỉ cần xem code có gọn hơn không | Người duyệt phải đồng ý với kết quả mới |

Đổi `Math.floor` thành `Math.round` là sửa hành vi, dù kết quả mới có thể đúng hơn, vì cổng nhận số tiền khác. Thay đổi đó phải đi riêng và có kế toán xác nhận.

### 1.5 Câu hỏi của bài này

Làm sao biết một bước dọn code không đổi hành vi, khi bộ test cũ đã để lọt lỗi một cent? Và gặp hành vi trông như lỗi giữa lúc dọn code thì làm gì?

## 2. Ý chính

**Trước bước refactor đầu tiên, phải có test ghi lại đúng hành vi hiện tại, kể cả chỗ trông như lỗi; sau đó mỗi bước chỉ đổi cấu trúc và phải qua lại đúng bộ test đó.**

### 2.1 Nhìn ở đủ bốn nơi

Một lần thu tiền để lại dấu vết ở bốn nơi, mỗi nơi có người đọc riêng: người vận hành đọc mã HTTP, kho đọc đơn giao trong database, khách đọc thư, kế toán đối chiếu số cent ở cổng. Hình dưới là bốn dấu vết khi thu thành công một kỳ của gói 18,90.

<svg viewBox="0 0 480 216" role="img" aria-labelledby="arch06a-t arch06a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch06a-t">Bốn nơi nhìn thấy một lần thu tiền</title><desc id="arch06a-d">Hàm thu tiền để lại kết quả ở HTTP, database, cổng thanh toán và hộp thư.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<path d="M120 56L186 90M360 56L294 90M120 165L186 126M360 165L294 126" fill="none" stroke="currentColor"/>
<rect x="162.5" y="89" width="155" height="38" rx="8" fill="#8b5cf6" fill-opacity=".15" stroke="currentColor"/><text x="240" y="113">Hàm thu tiền</text>
<rect x="10" y="6" width="210" height="50" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="115" y="36">HTTP · 200</text><rect x="260" y="6" width="210" height="50" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="365" y="27">Database · đã trả tiền</text><text x="365" y="47">1 đơn giao</text>
<rect x="10" y="165" width="210" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="115" y="189">Cổng · 1889 cent</text><rect x="260" y="165" width="210" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="365" y="189">Hộp thư · 1 thư</text>
</g>
</svg>

Bộ test cũ chỉ nhìn trạng thái kỳ trong database, nên bản dùng `Math.round` qua được. Test dùng để refactor phải đọc cả bốn nơi. Nó cũng phải gọi đúng điểm vào `chargeDue`, hàm mà app gọi mỗi sáng, chứ không gọi các hàm con chỉ bản mới có, để cùng một test chạy được trên cả hai bản.

> **Nguồn.** Martin Fowler, [Definition of Refactoring](https://martinfowler.com/bliki/DefinitionOfRefactoring.html): refactor là thay đổi cấu trúc bên trong để code dễ hiểu và dễ sửa hơn, mà không đổi hành vi quan sát được. [Refactoring.com](https://refactoring.com/) mô tả cách ghép nhiều phép biến đổi nhỏ, mỗi phép giữ hệ thống chạy được.

### 2.2 Characterization test: ghi lại cái đang có, chưa phán đúng sai

**Characterization test** là test ghi lại hệ thống *đang* làm gì trên một đầu vào cụ thể, để báo ngay khi điều đó thay đổi. Nó không khẳng định kết quả đó đúng nghiệp vụ.

Cách viết: đoán một con số, ví dụ 1.890, chạy test trên bản cũ và để nó hỏng. Thông báo lỗi cho biết giá trị thật là 1.889. Trước khi ghi 1.889 làm mốc, phải giải thích được vì sao ra số đó (mục 3) và chắc đang đọc đúng khoản thu của gói mình vừa tạo.

Trong test, `createSubscription` tạo một gói mẫu có kỳ 1 đến hạn ngày 07/01/2030. `gateway` là cổng giả ghi lại mọi khoản thu theo mã thẻ, `mailbox` là hộp thư giả giữ các thư đã gửi.

```ts
test("gói 18,90 thu một kỳ: cổng nhận 1889 cent, khách nhận 1 thư", async () => {
  const sub = createSubscription({ price: 18.9, quantity: 1, card: "card_mot_ky" });
  mailbox.clear(); // bỏ thư xác nhận lúc tạo gói, chỉ đo hàm thu tiền
  await chargeDue("2030-01-07"); // ngày kỳ 1 đến hạn
  assert.deepEqual(gateway.chargesFor("card_mot_ky"), [1889]); // hành vi hiện có
  assert.deepEqual(mailbox.subjects(sub.email), ["Đã thu tiền kỳ 1"]);
});
```

Test này giữ cả chỗ trông như lỗi: 1.889 có thể sai nghiệp vụ, nhưng việc của test là báo khi nó đổi. Câu hỏi "nên thu bao nhiêu" được ghi riêng cho kế toán. Nếu cần sửa ngay, dừng dọn code, sửa thành một thay đổi riêng có duyệt, rồi ghi mốc mới.

> **Nguồn.** Michael Feathers, [Characterization Testing](https://michaelfeathers.silvrback.com/characterization-testing): dùng một phép so thất bại để khám phá kết quả thật, rồi đặt tên test theo điều vừa biết.

### 2.3 Bước nhỏ là bước không đổi thời điểm đọc hay thứ tự làm

Một bước trông nhỏ vẫn có thể đổi hành vi nếu nó đổi *lúc nào* dữ liệu được đọc. Hàm thu tiền đọc danh sách kỳ đến hạn một lần ở đầu, nhưng đọc lại bộ đếm lỗi từ database trước mỗi kỳ bị từ chối. Một dev muốn gọn hơn:

```ts
// Bản đầu: đọc lại bộ đếm từ database mỗi lần thẻ bị từ chối
const failures = readFailedCount(row.subscriptionId) + 1;
// Bản "gọn": dùng số đã có trong danh sách đọc lúc đầu hàm
const failures = row.failedCount + 1;
```

Hai dòng trông tương đương, nhưng khi một gói có nhiều kỳ đến hạn trong cùng một lần chạy, bản gọn cộng vào cùng một số cũ, nên luật "thu lỗi lần thứ 3 thì huỷ gói" không bao giờ chạy (mục 3 đếm cụ thể). Vì thế trước khi giữ một bước, đọc diff và trả lời ba câu:

| Câu hỏi | Giữ bước này | Tách ra hoặc thêm test |
|---|---|---|
| Cùng đầu vào, bên nào nhận kết quả khác? | Không bên nào | Có bên nhận thêm thư, mất dòng, đổi số tiền |
| Test có chạy được trên cả hai bản? | Cùng test, cùng dữ liệu, đã qua trên bản đầu | Phải sửa kết quả mong đợi hoặc gọi hàm chỉ bản mới có |
| Có đổi lúc đọc dữ liệu hay thứ tự gọi ra ngoài? | Không | Có: thêm test cho ca nhiều kỳ cùng lúc hoặc lỗi giữa chừng |

Commit riêng bộ characterization test trên bản đầu, sau đó mỗi bước một commit.

## 3. Con số và một phép tính thử

**Vì sao 1.889.** Máy tính lưu số thập phân dưới dạng nhị phân xấp xỉ (số thực dấu phẩy động, floating point), nên trong JavaScript `18.9 * 100` cho 1889,9999999999998. `Math.floor` cắt xuống 1.889, `Math.round` cho 1.890.

**Bộ đếm lỗi ở mục 2.3.** Một gói có 3 kỳ cùng đến hạn, thẻ bị từ chối cả ba trong một lần chạy, bộ đếm lỗi ban đầu là 0.

| Kỳ bị từ chối | Bản đầu (đọc lại) | Bản gọn (số cũ) |
|---:|---:|---:|
| thứ nhất | 0 + 1 = 1 | 0 + 1 = 1 |
| thứ hai | 1 + 1 = 2 | 0 + 1 = 1 |
| thứ ba | 2 + 1 = 3, huỷ gói | 0 + 1 = 1, gói vẫn chỉ quá hạn |

> **Chưa đo.** Đây là phép đếm trên một gói mẫu. Chưa đo số gói thật bị lệch cent hay từng có ba kỳ cùng đến hạn.

## 4. Mô hình hoá từng bước

Mọi bước chạy cùng 8 test: 5 test cũ (tạo gói sinh sáu kỳ, chặn bỏ quá 2 kỳ liền nhau, thu thành công, thu lỗi lần thứ 3 thì huỷ gói, gói tạm dừng thì không thu) và 3 characterization test mới. Test mẫu ở mục 2.2 là bản rút gọn của test thứ nhất.

- Thu hai kỳ rồi chạy lại cùng ngày: cổng có đúng hai khoản 1.889 cent, hai đơn giao, hai thư theo thứ tự kỳ 1 rồi kỳ 2.
- Cùng kỳ 1 bị từ chối ở ba lần chạy liền nhau: gói bị huỷ, nhưng kỳ 2 đến 6 vẫn chờ thu. Trông như lỗi vì gói đã huỷ mà các kỳ còn lại không bị huỷ theo, nhưng test giữ lại.
- Lệnh ghi kỳ vào database bị làm hỏng ngay sau khi cổng đã thu: cổng có đúng một khoản 1.889 cent, hộp thư rỗng. Test này giữ thứ tự "thu trước, ghi sau".

Cột "Dòng còn lại" đếm số dòng của hàm thu tiền.

| Bước | Phần vừa tách ra | Dòng còn lại | Test qua |
|---:|---|---:|---:|
| 0 | Chưa tách, chỉ thêm 3 characterization test | 28 | 8/8 |
| 1 | Truy vấn kỳ đến hạn | 23 | 8/8 |
| 2 | Đổi giá sang cent, vẫn dùng `Math.floor` | 23 | 8/8 |
| 3 | Các lần ghi khi thu được tiền | 21 | 8/8 |
| 4 | Các lần ghi khi bị từ chối, vẫn đọc lại bộ đếm lỗi | 16 | 8/8 |

Bước 2 không bớt dòng nào, nhưng phép đổi sang cent giờ nằm ở một hàm riêng, chỗ duy nhất phải sửa khi kế toán chốt cách làm tròn.

**Đổi một chi tiết.** Ở bước 5, dev muốn đọc phần ghi dữ liệu liền mạch nên không gửi thư ngay. Mỗi kỳ thu xong, dev đẩy thư vào một danh sách bằng `push`, cuối hàm lấy ra gửi bằng `pop`. `pop` lấy phần tử *cuối* danh sách, nên thư kỳ 2 đi trước thư kỳ 1. 5 test cũ vẫn qua, vì không test nào đọc hộp thư. Characterization test đầu tiên hỏng: thư đầu tiên là "Đã thu tiền kỳ 2" thay vì kỳ 1. Số cent, số đơn và số thư đều giữ nguyên, chỉ thứ tự đổi.

<ab-toggle data-labels="Gửi ngay|Gom rồi gửi">
<svg viewBox="0 0 480 212" role="img" aria-labelledby="arch06b-t arch06b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch06b-t">Thứ tự thư khi gửi ngay</title><desc id="arch06b-d">Thư kỳ 1 đi trước thư kỳ 2, đúng thứ tự thu.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<text x="115" y="21">Thứ tự thu</text><text x="365" y="21">Thứ tự gửi thư</text>
<path d="M200 65L280 65M200 157L280 157" fill="none" stroke="currentColor" stroke-width="2"/>
<rect x="30" y="46" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="115" y="70">Kỳ 1 · 1889 cent</text><rect x="280" y="46" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="365" y="70">Thư kỳ 1</text>
<rect x="30" y="138" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="115" y="162">Kỳ 2 · 1889 cent</text><rect x="280" y="138" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="365" y="162">Thư kỳ 2</text>
</g>
</svg>
<svg viewBox="0 0 480 212" role="img" aria-labelledby="arch06c-t arch06c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch06c-t">Thứ tự thư khi gom rồi gửi</title><desc id="arch06c-d">Hai thư đổi chỗ, còn hai khoản thu giữ nguyên.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<text x="115" y="21">Thứ tự thu</text><text x="365" y="21">Thứ tự gửi thư</text>
<path d="M200 65L280 157M200 157L280 65" fill="none" stroke="currentColor" stroke-width="2"/>
<rect x="30" y="46" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="115" y="70">Kỳ 1 · 1889 cent</text><rect x="280" y="138" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="365" y="162">Thư kỳ 1</text>
<rect x="30" y="138" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="115" y="162">Kỳ 2 · 1889 cent</text><rect x="280" y="46" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="365" y="70">Thư kỳ 2</text>
</g>
</svg>
<ab-note>Mỗi kỳ thu xong có thư ngay, trước khi hàm xét kỳ sau.</ab-note>
<ab-note>Lấy thư từ cuối danh sách: hai đường nối cắt nhau, vẫn đủ hai thư.</ab-note>
</ab-toggle>

<details>
<summary>Đổi <code>pop</code> thành <code>shift</code> (lấy từ đầu danh sách) thì đã giữ nguyên hành vi chưa?</summary>

Chưa. Thử làm hỏng lệnh ghi kỳ 2: hàm dừng giữa chừng nên vòng gửi thư cuối hàm không chạy, kỳ 1 đã thu tiền mà khách không có thư. Ở bản đầu, thư kỳ 1 đã đi trước khi hàm sang kỳ 2. Test có sẵn làm hỏng ngay lệnh ghi kỳ 1 nên không phân biệt được hai bản; cần thêm test chỉ làm hỏng lệnh ghi kỳ 2.

</details>

## 5. Khi nào không dùng

**Đã có quyết định đổi hành vi.** Nếu kế toán chốt "từ kỳ tới thu 1.890 cent", viết test cho kết quả mới trong một commit riêng để người duyệt thấy đúng chênh lệch. Giữ characterization test cũ lúc này sẽ chặn chính yêu cầu thật.

**Kết quả đổi sau mỗi lần chạy.** Nếu mã đơn sinh ngẫu nhiên, so nguyên chuỗi kết quả sẽ báo hỏng cả khi code đứng yên. Hãy cấp mã cố định trong test, hoặc chỉ kiểm mã đơn gắn đúng kỳ.

**Muốn ghi mốc bằng giao dịch thật.** Đừng trừ tiền thật hay gửi thư thật để lấy mốc, vì có thể gây chính sự cố đang muốn tránh. Kiểm hàm thu tiền bằng cổng giả và hộp thư giả trong bộ nhớ.

## 6. Tự kiểm

**1. Vì sao ghi 1.889 vào characterization test dù tính tay ra 1.890?**

<details>
<summary>Đáp án</summary>

Test cần báo lúc kết quả rời khỏi hành vi hiện có. Số đúng nghiệp vụ là quyết định riêng của kế toán; khi có quyết định, kết quả mong đợi đổi trong commit sửa nghiệp vụ, không lẫn vào commit dọn code.

</details>

**2. Vì sao một test chạy hàm thu tiền ba lần, mỗi lần một kỳ bị từ chối, không bắt được bản "gọn" của bộ đếm lỗi?**

<details>
<summary>Đáp án</summary>

Mỗi lần chạy, hàm đọc lại danh sách kỳ từ database nên số lỗi trong danh sách đã mới: 1, 2, 3 ở cả hai bản. Bản gọn chỉ sai khi nhiều kỳ bị từ chối trong cùng một lần chạy và cùng dùng số cũ đọc lúc đầu.

</details>

**3. Vì sao mỗi bước một commit giúp điều tra, dù số test vẫn vậy?**

<details>
<summary>Đáp án</summary>

Nếu bước 3 qua mà bước 4 hỏng, chỗ hỏng nằm trong diff của bước 4. Nếu chỉ chạy test ở cuối, cả bốn thay đổi đều là nghi phạm và không bỏ riêng được thay đổi nào.

</details>

**Ôn lại — Bài 5. Tiền của gói được tính ở ba nơi, màn khách, màn admin và hàm thu tiền, mỗi nơi làm tròn một kiểu. Vì sao gom ba chỗ về một hàm chung là sửa hành vi chứ không phải refactor?**

<details>
<summary>Đáp án</summary>

Cùng một gói giảm 25%, màn khách hiện 14,17 còn màn admin hiện 14,18, vì hai nơi làm tròn khác nhau. Gom về một hàm thì ít nhất một màn sẽ đổi con số đang hiện, và người dùng màn đó thấy ngay. Đó là đổi hành vi, cần quyết định nghiệp vụ trước khi gom.

</details>

## 7. Đi sâu

- [[be-05-testing]] — chọn loại test và tổ chức bộ test cho cả ứng dụng.
- [[be-04-async-jobs]] — việc chạy nền bị chạy lại sau khi đã tác động ra ngoài.
- [[be-07-resilience-code]] — quyết định lỗi nào được thử lại và khi nào nên dừng.

→ **Bài 7 — SOLID và dependency injection** — hàm thu tiền đã tách xong, giờ thay cổng thanh toán giả mà không sửa phần nghiệp vụ.
