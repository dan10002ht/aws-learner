# Bài 5 — Clean Code và code smell

## 1. Tình huống

Trong cùng một lượt review, hai người cùng viết “code này bẩn”. Người thứ nhất bôi đen cả hàm thu tiền, bảo kéo từ câu truy vấn xuống cuối hàm mới biết khi nào khách nhận thư báo huỷ. Người thứ hai chỉ đánh dấu một phép nhân trong màn xem gói cà phê, rồi dẫn thêm hai đường link đến những phép nhân gần giống hệt. Tuần tới cửa hàng muốn giảm giá theo số túi, còn nội dung thư giữ nguyên. Nếu chỉ kịp xử lý một nhận xét trước khi thêm mức giảm mới, bạn chọn chỗ nào và lấy gì thuyết phục người kia?

## ⏸ Dừng lại — đoán trước

- A. Tách hàm dài nhất trước vì đó là nơi người đọc phải cuộn nhiều nhất.
- B. Lần theo cả ba phép nhân, ghi bên nào phải theo mức giảm mới và bên nào được phép cho ra kết quả khác.
- C. Lấy tổng tiền ở màn admin dùng cho cả ba nơi để từ nay chỉ phải sửa một dòng.
- D. Đếm số người đồng ý với từng nhận xét trong lượt review.

## 2. Cơ chế

Chọn B. Nếu sửa màn khách và quên job, khách thấy ưu đãi nhưng thẻ vẫn bị trừ theo giá cũ. Hàm dài khiến bạn mất công tìm phép tính giữa các câu SQL, song đợt này bạn có thể thay phép tính mà giữ nguyên trình tự gửi thư.

### 2.1 Biến lời chê thành một dự đoán có thể kiểm

Code smell là dấu hiệu nhìn thấy trên bề mặt code khiến ta nghi bên dưới có vấn đề đáng điều tra. “Ba chỗ có phép nhân giống nhau” là điều có thể chỉ trên màn hình. “Lần tới đổi ưu đãi sẽ bỏ sót một chỗ” là dự đoán. “Thẻ đã bị trừ sai” đòi hỏi thêm chứng cứ về giao dịch và số tiền đáng lẽ phải thu. Nếu trộn cả ba vào một câu, bạn dễ biến một việc tìm hiểu thành yêu cầu sửa gấp dù chưa biết luật giá.

> **Nguồn.** [Martin Fowler, Code Smell](https://martinfowler.com/bliki/CodeSmell.html) phân biệt việc nhận ra dấu hiệu với việc lần xuống nguyên nhân. Ông lấy hàm dài làm ví dụ cho thứ dễ nhận ra nhưng có thể hoàn toàn ổn sau khi xem xét.

Nhiều dấu hiệu đã có tên chung. Dùng đúng tên giúp người khác tra được cách xử lý, nhưng vẫn phải chỉ ra chỗ cụ thể. Bốn tên dưới đây đều gặp trong job của `s0-crud`.

| Tên | Dấu hiệu nhìn thấy | Chỗ gặp |
|---|---|---|
| Shotgun Surgery | Đổi một luật phải sửa rải rác nhiều file | Mức giảm nằm ở hai route và job |
| Long Function | Một hàm gánh nhiều việc, phải cuộn mới hết | `chargeDueCycles` đọc, tính, thu, ghi và gửi thư |
| Primitive Obsession | Giá trị có đơn vị nhưng chỉ mang kiểu thô | Số tiền gốc và số cent đều là `number` |
| Mysterious Name | Đọc tên vẫn phải đi tìm nghĩa | `r.status` là trạng thái gói, dễ tưởng của kỳ |

> **Nguồn.** Các tên lấy từ chương 3 sách *Refactoring*, bản 2, của Martin Fowler, phần viết cùng Kent Beck. Cột “Chỗ gặp” là đối chiếu của bài này.

Thử viết tiếp câu “Khi đổi …, phải nhớ …, nếu quên thì …”. Khi thêm thông tin vào thư, bạn phải quay lại `SELECT` để biết `r.number` là số kỳ hay số túi. Đổi thành `cycle.number` giúp loại một cách hiểu. Nhưng `cycle.status` vẫn là trạng thái gói từ `s.*`. Ai tưởng đó là trạng thái kỳ có thể lọc nhầm toàn bộ danh sách. Hãy nhờ người đọc chỉ ra cột nguồn để kiểm xem tên đã đủ rõ chưa.

**Ưu tiên xử lý code smell ở nơi quy tắc thường đổi hoặc sắp đổi và việc sửa sót gây hậu quả lớn, rồi kiểm xem cách tách mới có giảm số chỗ phải nhớ hay không.**

Bài 1 hỏi quyết định nào khiến lần đổi sau tốn công. Bài 3 cho cách tìm các file hay đổi cùng nhau. Đem hai câu hỏi ấy vào review, trước hết chọn một khoảng thời gian và đếm lần thay đổi yêu cầu. Một đợt sửa giá có sáu commit vẫn là một lần đổi giá. Mở các lần sửa riêng lẻ để tìm cả những đợt chỉ sửa màn khách rồi ít hôm sau mới sửa job. Nếu chỉ đếm commit chạm đủ ba file cùng lúc, bạn bỏ mất chính các lần sửa sót mình đang tìm.

Tiếp đến, lần từ một chỗ quên sửa tới hậu quả. Nhãn thư sai có thể chỉ làm một câu khó hiểu. Sai đơn vị ở cổng có thể buộc cả nhóm đối soát từng khoản. Dù đơn vị ít đổi, nếu sắp sửa phần quy đổi thì một test tại cổng có thể đáng làm trước việc tách hàm.

> **Suy luận.** Tần suất đổi và hậu quả khi sửa sót là hai tiêu chí dùng trong bài. Kế hoạch giảm theo số túi là giả định để xếp hạng. Kho bài có hai phiên bản code cho ta đếm chỗ sửa, không cho ta lịch sử bán hàng để suy ra xác suất sự cố.

Mở lịch sử thay đổi, các điểm gọi và test để trả lời ba câu sau. Nếu cả hai cột đều có bằng chứng, ghi rõ sự cố nào cần chặn trước.

| Câu hỏi | Nghiêng về sửa ngay | Nghiêng về giữ nguyên |
|---|---|---|
| Luật này thay đổi khi nào? | Vừa phải sửa bù hoặc đã có yêu cầu mới | Chỉ có lần tạo ban đầu, chưa có nhu cầu đổi |
| Quên một đường gọi thì ai chịu hậu quả? | Đã ghi dữ liệu sai hoặc đã thu tiền trước khi phát hiện | Test chặn trước khi phát hành, sửa lại tại một chỗ |
| Sau khi tách, người sửa được bỏ qua gì? | Có thể đổi luật chung mà không đọc từng nơi dùng | Vẫn phải mở mọi hàm để biết thứ tự và đơn vị |

### 2.2 Ba phép nhân chứa bao nhiêu quyết định?

Đọc từ cuối biểu thức lên. Màn khách cần chuỗi đủ hai chữ số sau dấu thập phân. Admin trả số trong JSON. Cổng nhận số nguyên theo cent, còn job lưu số tiền gốc. Đổi chuỗi thành số có thể làm mất số 0 cuối dù phép tính không lệch một xu.

`amount` và `cents` cùng có kiểu `number` nên TypeScript không biết bạn đưa nhầm cái nào. Ở `s1`, dòng gọi cổng dùng `cents`, dòng ghi nhận thanh toán dùng `amount`. Tên `chargeWithFlooredCents` nói rõ hướng làm tròn. Một tên như `calculate` buộc người sửa mở thân hàm mới biết đã làm tròn chưa.

<svg viewBox="0 0 480 222" role="img" aria-labelledby="arch05a-t arch05a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch05a-t">Một phép tính, ba đầu ra</title><desc id="arch05a-d">Từ số tiền chưa làm tròn, hai nhánh hiển thị tách khỏi nhánh thu tiền. SQLite giữ số ban đầu.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<path d="M240 45V72H80V80M240 72V80M240 72H400V80M400 146V180" fill="none" stroke="currentColor"/>
<rect x="100" y="8" width="280" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="240" y="32">Giá × số lượng × phần còn trả</text>
<text x="80" y="98">Khách</text><rect x="9.5" y="109" width="141" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="80" y="133">"14.17"</text>
<text x="240" y="98">Admin</text><rect x="169.5" y="109" width="141" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="240" y="133">14.18</text>
<text x="400" y="98">Job</text><rect x="329.5" y="109" width="141" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="400" y="133">amount gốc</text>
<rect x="329.5" y="180" width="141" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="400" y="204">1417 cent</text>
<text x="198" y="204">Cổng nhận số nguyên</text>
</g>
</svg>

Trùng code là khi hai đoạn có cùng hình thức. Trùng kiến thức là khi cùng một quyết định phải được cập nhật ở nhiều nơi để còn đúng. Có thể kiểm bằng hai yêu cầu ngược chiều. Nếu cửa hàng giảm thêm cho túi thứ ba ở mọi nơi, phần xác định số tiền sau giảm phải đổi ở cả ba đường. Nếu chỉ sửa cách ghi số lẻ trên màn khách, cổng không được nhận thêm một cent. Phần đầu có lý do để gom. Phần sau có lý do để tách.

Đảo thử ví dụ. Một bảng giá tra theo số túi và một chuỗi `if` theo số túi có thể cùng quy định túi thứ ba được giảm bao nhiêu. Tìm đoạn code giống nhau sẽ bỏ qua cặp này. Ngược lại, chia phần trăm cho 100 và đổi cent ra đơn vị tiền đều có phép chia cho 100. Nếu đổi cách ghi tỷ lệ sang phần nghìn, không ai muốn đổi luôn số cent trong một đơn vị tiền. Hai hằng `PERCENT_SCALE` và `CENTS_PER_UNIT` bằng nhau hôm nay vẫn đáng có hai tên.

#### ⏸ Dừng lại — đoán trước

Sau khi gom phần giảm giá, người review đề nghị đưa cả việc gửi thư vào `recordFailure`. Như vậy job ngắn thêm vài dòng. Lần sau cần kiểm “đã ghi trạng thái xong mới gửi thư”, bạn phải mở ít hay nhiều định nghĩa hơn?

Ở bản giữ thư ngoài, bạn thấy ngay `recordFailure` trả về trạng thái rồi job chọn thư. Bạn mở thêm hàm ghi nếu cần xác nhận SQL. Nếu lời gọi thư biến mất vào trong hàm ghi, ngay cả để biết có gửi thư hay không bạn cũng phải vào đó. Trái lại, nếu mọi đường ghi thất bại đều bắt buộc gửi cùng một thông báo, giấu cả hai sau một tên nói đủ hai việc có thể ngăn người gọi quên gửi. Hãy chọn theo câu hỏi thường phải trả lời và đường nào được phép gọi riêng.

### 2.3 Đọc một mức trừu tượng và biết lúc nào nên dừng

Một mức trừu tượng là độ chi tiết bạn cần để trả lời một câu hỏi. Muốn biết “thu được tiền rồi thì sao”, bạn cần thấy bước ghi nhận và bước gửi thư. Muốn biết “đơn giao lấy số kỳ ở đâu”, bạn mới cần xem thứ tự đối số của câu `INSERT`. Đặt hai câu hỏi cạnh nhau giúp chọn chỗ xuống một mức. Trong `s1`, người đọc lần theo nhánh thành công như sau.

```ts
    const result = await chargeCard(cycle.card_token, cents);
    if (result.ok) {
      recordPayment(cycle, amount);
      await sendMail(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
    } else {
      // …
```

Tên `recordPayment` giấu cả việc tạo đơn giao. Nếu bạn đang điều tra vì sao kho nhận đơn, tên ấy chưa đủ. Có thể đổi tên để nói tới đơn giao hoặc giữ hai thao tác cạnh nhau ở nơi điều phối nếu nhóm thường thay riêng một trong hai. Câu hỏi khi review là người đọc có thể bỏ qua chi tiết nào một cách an toàn. Ngay bản sau của lab cũng có chỗ phải đánh đổi.

Với lỗi, hãy lần theo việc đã xảy ra trước khi quyết định gom nhánh. Thẻ bị từ chối trả về `ok: false`. Job ghi lần thất bại và chọn thư theo số lần đã thử. Nếu cổng đã nhận tiền rồi câu ghi kỳ ném lỗi, khách không hề bị từ chối thẻ. Bọc cả vòng xử lý trong một `catch` rồi gọi `recordFailure` sẽ ghi sai lý do và có thể gửi thư đòi khách đổi thẻ. Trong lab, lỗi ghi thoát ra ngoài và HTTP trả 500. Chạy lại có thể thu trùng. Tách hàm không tự giải quyết được sự cố ấy.

> **Nguồn.** [Fowler, Function Length](https://martinfowler.com/bliki/FunctionLength.html) sẵn sàng tách cả một dòng nếu tên hàm nói rõ ý định mà cách làm che khuất. Vượt khoảng sáu dòng đã khiến ông xem xét. [John Ousterhout, phần trích công khai §9.8](https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf#page=14) cho rằng khi đã xuống vài chục dòng, rút ngắn thêm thường ít giúp người đọc. Ông tính cả công hiểu cách các hàm phối hợp. Họ khác nhau ở mức độ nghi ngờ một hàm còn dài, dù cả hai đều quan tâm người đọc hiểu được gì.

Thử áp hai góc nhìn vào một phép đổi cent. Ở bên trái, mở `cents` là thấy cả phép nhân và cách làm tròn. Bên phải, `convert` chuyển tiếp sang `scale`. Tới đó bạn vẫn phải xem hai định nghĩa con để biết hệ số và hướng làm tròn. Các cạnh trong hình là đường cần lần khi đọc, không tính đường quay về.

<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch05b-t arch05b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch05b-t">Đọc phép đổi cent qua các định nghĩa</title><desc id="arch05b-d">Hàm cents chứa cả hai phép tính. Từ convert phải đi qua scale rồi mở hai hàm con.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<path d="M151 48L83 105M323 48V79M323 117L238 149M323 117L409 149" fill="none" stroke="currentColor"/>
<rect x="89" y="10" width="124" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="151" y="34">cents</text><rect x="261" y="10" width="124" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="323" y="34">convert</text>
<text x="82" y="127">× 100, floor</text>
<rect x="263" y="79" width="120" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="323" y="103">scale</text><rect x="165.5" y="148" width="145" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="238" y="172">multiply</text><rect x="342.5" y="148" width="133" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="409" y="172">truncate</text>
</g>
</svg>

## 3. Con số và một phép tính thử

Lấy gói tuần giá 18,90, mua một túi, giảm 25%. Tính tay được 18,90 × 1 × 0,75 = 14,175. Trên máy chạy lab, số đưa vào `toFixed` là `14.174999999999999`. Nhân số đó với 100 trong JavaScript lại được 1.417,5 do kết quả phép nhân cũng phải được biểu diễn bằng số dấu phẩy động. Vì vậy màn khách in 14,17, admin làm tròn 1.417,5 lên 1.418 rồi chia cho 100, còn job lấy phần nguyên 1.417. Đổi thứ tự làm tròn là đổi kết quả.

Giờ giả sử yêu cầu mới chỉ thay cách tính số tiền trước làm tròn, vẫn lấy đủ dữ liệu từ giá, số túi và tỷ lệ giảm. Đếm số thân hàm phải sửa trong code chạy thật, tách riêng những nơi phải kiểm kết quả.

| Việc đếm | `s0-crud` | `s1-clean` |
|---|---:|---:|
| Nơi định nghĩa phép tính sau giảm | 3 | 1 |
| Đường dùng cần kiểm lại (khách, admin, job) | 3 | 3 |
| Dòng của riêng `chargeDueCycles` | 28 | 16 |
| Dòng của toàn file `jobs/charge.ts` | 33 | 53 |

Ta bớt 3 − 1 = 2 nơi phải nhớ thay công thức. Riêng hàm điều phối ngắn đi 12 dòng dù file dài thêm 20 dòng. Nếu giao chỉ tiêu giảm số dòng theo file, nhóm sẽ bị phạt vì đã đặt tên cho từng đoạn ghi. Nếu giao chỉ tiêu rút ngắn hàm, nhóm có thể đạt bằng cách tách cả phép nhân với 100. Cả hai chỉ tiêu đều bỏ qua việc ba bên còn nhận đúng thứ mình cần hay không.

> **Chưa đo.** Chưa có số phút đọc code hay số sự cố tránh được. Nếu mức giảm mới cần tra lịch sử mua hàng, bảng trên cũng chưa tính công đưa dữ liệu mới tới từng nơi gọi.

## 4. Thực hành

### 4.1 Xếp hạng trên bản đầu

Dùng Node từ 22.18, chạy từ gốc repo. Giữ nguyên thư mục làm việc `labs/architecture/` cho các lệnh tiếp theo. Lệnh đầu chạy năm test với SQLite trong bộ nhớ.

```sh
cd labs/architecture
DB_FILE=:memory: node --test s0-crud/test/app.test.ts
cat s0-crud/src/jobs/charge.ts
grep -nE 'discount_percent|total' s0-crud/src/routes/*.ts
```

Dừng trước khi mở `s1-clean`. Trong job, khoanh dòng cuối trước khi tiền rời khỏi quyền kiểm soát của app và dòng đầu có thể thất bại sau đó. Ở hai route, gạch dưới phần giống job rồi ghi kiểu kết quả ở lề. Viết ba nhận xét theo mẫu “khi đổi …, quên … thì …” và xếp hạng cho đợt giảm theo số túi. Sau đó thử đổi kế hoạch thành “sửa thư báo huỷ” xem thứ tự còn giữ được không.

<details>
<summary>Đối chiếu một cách xếp hạng sau khi đã tự làm</summary>

Tôi xếp công thức rải ba nơi lên đầu vì quên job sẽ thu khác giá báo. Kế đến là hai đơn vị tiền dễ lẫn tại cổng. Cuối cùng là đoạn chọn thư lẫn trong SQL vì đợt này chưa đổi thư. Nếu chỉ sửa thư báo huỷ, tôi đọc nhánh đếm thất bại trước để biết thư nào được gửi ở lần thứ ba.

</details>

### 4.2 Đếm và đọc bản sau

```sh
for v in s0-crud s1-clean; do
  wc -l "$v/src/jobs/charge.ts"
  sed -n '/^export async function chargeDueCycles/,/^}/p' "$v/src/jobs/charge.ts" | wc -l
done
cat s1-clean/src/pricing.ts s1-clean/src/jobs/charge.ts
DB_FILE=:memory: node --test s1-clean/test/*.ts
```

Đếm cả khai báo và dấu đóng hàm. Trong `s0`, nhìn đối số thứ hai để thấy bước quy đổi ngay tại lời gọi cổng.

```ts
    const amount = r.price * r.quantity * (1 - r.discount_percent / 100);
    const result = await chargeCard(r.card_token, Math.floor(amount * 100));
```

Đối chiếu hai dòng tương ứng ở `s1` rồi mở `pricing.ts` tìm mọi nơi gọi `discountedAmount`. Hãy chỉ ra vì sao sửa mỗi thân hàm đó vẫn giữ được ba cách trả kết quả.

```ts
    const { amount, cents } = chargeWithFlooredCents(cycle.price, cycle);
    const result = await chargeCard(cycle.card_token, cents);
```

Kết quả có `# pass 13`. Năm test từ `app.test.ts`. `behavior.test.ts` chạy hai server, so phản hồi và dữ liệu sau từng yêu cầu qua bảy ca con và một test cha.

### 4.3 Thử gộp cả cách làm tròn

`merge.ts` sao chép hai phiên bản vào thư mục tạm rồi thay riêng `pricing.ts` của bản sau. Nó giữ kiểu trả về của hai màn hình nhưng tính sẵn một tổng theo cách của admin cho cả ba nơi. Hãy đoán màn nào khác trước khi đọc lỗi.

```sh
dir=$(node arch-05-smell/merge.ts)
diff -u s1-clean/src/pricing.ts "$dir/s1-clean/src/pricing.ts"
node --test "$dir/s1-clean/test/behavior.test.ts"
```

`diff` trả mã 1 khi có khác biệt. Trong log test, tìm ca con đầu tiên thất bại và so với phép tính ở mục 3. Đây là hai dòng trích từ lần chạy.

```text
      expected: '14.17'
      actual: '14.18'
```

Vì sao log cuối ghi `# fail 4`? Tìm từng dòng `not ok`. Ca 3 dừng ngay khi so chuỗi trên màn khách. Ca 5 và 7 còn phát hiện chênh lệch trên đường thu thành công. Test cha thất bại theo, tổng cộng chỉ có ba ca con hỏng. Mở phần so `charges` trong log để tìm 1889 và 1890. Nếu chỉ sửa chuỗi cho ca 3 qua, bạn vẫn chưa trả lại cách thu cũ.

Khôi phục đúng file trong bản sao rồi kiểm cả bảy ca và test cha. Lệnh cuối chạy hai cách viết phép đổi cent ở hình trên.

```sh
cp s1-clean/src/pricing.ts "$dir/s1-clean/src/"
node --test "$dir/s1-clean/test/behavior.test.ts"
node arch-05-smell/read.ts
```

Test báo `# pass 8`. Ba cột dưới đây lần lượt là số đầu vào, kết quả cách viết trực tiếp và kết quả cách chẻ nhỏ.

```text
18.9 1889 1889
14.174999999999999 1417 1417
```

Mở `arch-05-smell/read.ts`. Bắt đầu ngay trong từng hàm đầu vào, đếm mỗi lần phải đi tới một định nghĩa khác để xác nhận phép nhân và làm tròn. Từ `cents` là 0 lần, từ `convert` là 3 lần, gồm `scale`, `multiply` và `truncate`. Cả hai đổi file 0 lần. Một người dùng phím nhảy tới định nghĩa rất nhanh vẫn phải nhớ kết quả nào đưa vào hàm nào.

## 5. Khi nào không dùng

**Hai quy tắc chỉ tình cờ giống nhau.** Nếu bên xuất hoá đơn được phép thay cách làm tròn mà báo giá phải đứng yên, giữ hai hàm đặt tên theo người dùng. Một hàm chung kèm cờ chọn từng màn buộc cả hai bên đọc các nhánh không liên quan mỗi lần sửa.

**Hàm con chỉ nhắc lại cú pháp.** Nếu tìm hết nơi gọi mà `multiply` chỉ được dùng trong `scale`, và phải mở nó để biết nhân bao nhiêu, đưa phép nhân về nơi dùng rồi đặt tên cho hệ số. Người đọc thấy cả đơn vị lẫn chiều chuyển đổi ngay tại chỗ.

**Chưa biết lỗi xảy ra trước hay sau khi thu.** Khi log chỉ có HTTP 500, giữ riêng đường từ chối và đường lỗi ghi. Tái hiện bằng cổng giả và chặn câu ghi để biết đã có khoản thu hay chưa. Gom hai nhánh rồi thử lại tự động có thể trừ tiền lần nữa.

Ngay cả khi gom đúng, hàm giá dùng chung khiến một lỗi mới đi tới cả ba nơi. Cần giữ ví dụ ở từng đầu ra. Dữ liệu cũ cũng còn nguyên. Kỳ từng lưu 18,90 và giao dịch từng ghi 1.889 cent không tự khớp sau khi đổi tên hàm. Muốn đối soát, phải giữ bằng chứng giao dịch cũ, tránh lấy công thức mới tính ngược rồi coi đó là số đã thu.

## 6. Tự kiểm

<details>
<summary>Vì sao không dùng số dòng của job để xếp hạng trước công thức giá?</summary>

Số dòng cho biết đoạn phải đọc dài bao nhiêu. Yêu cầu giảm theo số túi cho biết chính xác ba đường phải theo cùng quyết định và hậu quả khi bỏ sót một đường. Nếu đổi yêu cầu, cần xếp lại.

</details>

<details>
<summary>Vì sao giữ ba hàm trả tổng dù chỉ còn một công thức giảm?</summary>

Từng bên còn quyết định kiểu dữ liệu, đơn vị và thời điểm làm tròn. Dùng tổng của admin đã đổi chuỗi của khách và số cent thực thu.

</details>

<details>
<summary>Vì sao hai cách viết đều trả 1889 mà một cách vẫn đáng bỏ?</summary>

Với câu hỏi kiểm hệ số và hướng làm tròn, ba lần nhảy thêm không giấu được chi tiết nào người đọc có thể bỏ qua. Phép thử đầu ra chỉ kiểm kết quả trên hai mẫu.

</details>

<details>
<summary>Ôn lại — Bài 3. Vì sao hai file ít khi cùng sửa vẫn có thể phụ thuộc chặt?</summary>

Hai nơi có thể cùng dựa vào một quy ước ngầm chưa đổi lần nào. Hãy thử đổi đơn vị ở bên gửi và xem bên nhận có còn diễn giải đúng không. Lịch sử ít thay đổi không loại được phụ thuộc ấy.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — Đọc khi muốn đổi trường tổng tiền từ chuỗi sang số mà còn khách dùng phiên bản cũ.
- [[be-05-testing]] — Đọc khi cần chọn phạm vi test cho một công thức và cho các đường gọi nó.
- [[be-04-async-jobs]] — Đọc khi job chạy lại sau lỗi ghi có thể làm cùng một việc hai lần.

→ **Bài 6 — Refactor mà không vỡ** — Ta sẽ di chuyển từng đoạn của job và tự kiểm xem có vô tình thay thứ khách nhận được không.
