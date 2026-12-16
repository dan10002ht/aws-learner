# Bài 10 — Thiết kế interface của module

## 1. Tình huống

Hàm thu tiền có bảy tham số, hai tham số cuối đều là boolean. Suốt hai tháng, một chỗ gọi truyền nhầm thứ tự hai giá trị ấy. Nhân viên muốn thu thật và gửi biên lai, chương trình lại chạy ở chế độ xem thử, không gửi gì. Mỗi lần chạy đều kết thúc bình thường và trình kiểm tra kiểu cũng không phàn nàn. Nếu hôm nay chỉ đảo hai giá trị lại, điều gì sẽ ngăn người tiếp theo mắc đúng lỗi này?

## ⏸ Dừng lại — đoán trước

Cả tác vụ buổi sáng lẫn nút thu tiền của nhân viên đều phải thu thật và gửi biên lai khi thành công. Bạn sẽ đưa cho hai nơi ấy cách gọi nào?

- A. Vẫn bảy tham số, thêm chú thích cạnh hai giá trị boolean ở mỗi nơi gọi.
- B. Một đối tượng có đủ bảy trường, kể cả hai cờ có tên rõ nghĩa.
- C. Một thao tác thu theo mã gói và số kỳ, tự tìm dữ liệu và gửi biên lai khi thu được.

## 2. Cơ chế

### 2.1 Ai buộc phải biết điều này?

Chọn C. Cách B giúp đọc tên hai cờ, nhưng vẫn bắt từng người gọi nhớ loại bỏ một lựa chọn sai mà chính hàm vừa mời họ dùng. Cả hai nơi đều phải gửi biên lai khi thu được.

Mở `truoc/callers.ts` và thử kể những việc phải làm trước khi gọi `bill`.

```ts
  const c = load(id, number);
  const { cents } = chargeWithFlooredCents(c.price, c);
  return bill(c.id, c.number, c.card_token, cents, c.customer_email, true, false);
```

Phải đọc kỳ trước khi tính, chọn số cent rồi lấy thẻ và email cùng một khách. Cờ gửi biên lai đứng trước cờ xem thử. Đảo cờ hay lấy email từ gói khác đều vẫn khớp chữ ký.

Module là phần chương trình nhận trách nhiệm về một nhóm quyết định có liên quan. Interface của nó gồm mọi điều bên ngoài buộc phải biết để sử dụng đúng. Chữ ký cho ta thấy tên hàm và kiểu dữ liệu. Thứ tự gọi, đơn vị tiền, tác dụng của một lần gọi và cách nhận ra thất bại cũng thuộc interface, kể cả khi người viết chưa ghi chúng ở đâu.

**Thiết kế interface của module bằng cách giấu những quyết định người gọi không cần đưa ra và giữ rõ mọi kết quả có thể làm họ đổi hành động.**

Information hiding là chia trách nhiệm sao cho một quyết định thay đổi trong module mà nơi dùng không phải đổi theo. Chỉ đặt phép tính trong hàm riêng vẫn để lộ quyết định nếu người gọi phải chọn giữa làm tròn xuống và làm tròn gần nhất.

> **Nguồn.** David Parnas, trong [On the Criteria To Be Used in Decomposing Systems into Modules, 1972](https://www.cs.lafayette.edu/~gexia/cs301/resources/parnas.html), so sánh hai cách chia cùng một chương trình lập chỉ mục. Ở phần kết ông đề nghị bắt đầu từ các quyết định khó hoặc dễ thay đổi, giao mỗi quyết định cho một module giấu đi. Việc chia theo thứ tự các bước chạy có thể làm nhiều bước cùng biết một cách lưu dữ liệu.

Trong ví dụ của Parnas, mỗi dòng văn bản sinh ra nhiều dòng bằng cách lần lượt đưa từ đầu xuống cuối. Nếu phần sắp chữ chỉ yêu cầu ký tự ở một vị trí trên dòng đã xoay, phần tạo dòng có thể lưu cả dòng hoặc tính khi cần mà không ảnh hưởng phần sắp chữ.

Cũng vậy, cả nhân viên và tác vụ buổi sáng đều thu theo một quy tắc. Ta giao việc chọn số cent cho billing, phần phụ trách thu tiền.

### 2.2 Đo độ sâu từ phía người dùng module

John Ousterhout dùng hình ảnh độ sâu để so lượng chức năng một module cung cấp với độ phức tạp của interface. Module sâu làm được nhiều việc hữu ích qua một thoả thuận người dùng dễ nắm. Module nông để lộ gần hết công việc qua những gì người dùng phải chuẩn bị. Một hàm chỉ có một tham số vẫn có thể nông nếu đó là đối tượng mà người gọi phải điền đủ bảy trường theo đúng quy tắc cũ.

Trong `sau/callers.ts`, toàn bộ phần thân của `job` còn lại dòng sau. `admin` cũng làm như vậy.

```ts
  return collect({ id, number });
```

Billing tự đọc kỳ, lấy thẻ và email từ cùng bản ghi. Đọc đoạn cuối `sau/billing.ts` để tìm nơi chọn số tiền.

```ts
  const c = load(key.id, key.number);
  const { cents } = chargeWithFlooredCents(c.price, c);
  const result = await chargeCard(c.card_token, cents);
  if (!result.ok) throw new Error("declined");
  receipts.push(c.id + "/" + c.number + " " + c.customer_email);
  return "paid";
```

Chỉ `collect` cần chọn `cents`. Hai nơi gọi vẫn phải biết khi nào được đi tiếp sang giao hàng. Thử bỏ dòng ném lỗi trong đầu rồi lần tới dòng ghi biên lai.

> **Nguồn.** Trong [bản trích công khai của A Philosophy of Software Design, chương 6, trang 40 và 44](https://web.stanford.edu/~ouster/cgi-bin/aposd2ndEdExtract.pdf), Ousterhout chọn interface đủ dùng cho nhiều tình huống hiện có. Ông lấy ví dụ ba thao tác xoá của trình soạn thảo dùng chung một phép xoá khoảng văn bản, đồng thời cảnh báo việc giảm số hàm bằng cách thêm nhiều đối số. Phép đếm bên dưới là cách thử tại lab.

Lab chỉ thu hẹp đường thu thật. Nếu cần giữ nút xem thử, hãy cho nó một thao tác tính giá riêng để khỏi dựa vào một cờ ngăn thu tiền.

#### ⏸ Dừng lại — đoán trước

Một người sửa kiểu đầu vào thành `Key` chỉ có `id` và `number`. Họ tạo trước một biến có đủ hai trường ấy và thêm `preview: true`, rồi truyền biến vào `collect`. Nếu bên trong chỉ đọc hai trường đã khai báo thì chuyện gì có thể xảy ra?

- A. Trường thừa tự làm hàm chuyển sang xem thử.
- B. Người gọi nghĩ mình xem thử, nhưng hàm vẫn thu thật.
- C. Chương trình chắc chắn dừng trước khi vào hàm vì biến có thêm trường.

Chọn B. Một biến có đủ thuộc tính bắt buộc vẫn có thể mang thêm trường, dù viết trực tiếp đối tượng ở chỗ gọi có thể bị TypeScript báo lỗi. Lệnh Node trong lab bỏ phần khai báo kiểu và không kiểm kiểu lúc chạy.

Vì nhầm lẫn ở đây có thể làm mất tiền, `collect` kiểm luôn dữ liệu nhận được trước khi đọc kỳ. Nó từ chối cả cách gọi nhiều đối số cũ lẫn cờ thừa trên đối tượng mới. Thử tìm dòng đầu tiên dưới đây mà biến có `preview` vi phạm.

```ts
  if (arguments.length !== 1 || !key || typeof key.id !== "string" ||
      !Number.isSafeInteger(key.number) || key.number < 1 ||
      Object.keys(key).some(k => k !== "id" && k !== "number")) {
    throw new TypeError("expected { id, number }");
  }
```

### 2.3 Lỗi, log và transaction thuộc về ai?

Mối quan tâm xuyên suốt là việc nhiều phần của hệ thống phải xử lý nhất quán. Nếu từng nơi gọi phải tự ghi log và mở transaction, thêm đường thu qua điện thoại sẽ thêm một nơi có thể quên cả hai.

Đặt việc dịch lỗi ở nơi hiểu lỗi. Billing biết `ok: false` là thẻ bị từ chối nên báo thất bại để bên gọi dừng giao. Nếu nhân viên cần phân biệt thẻ bị từ chối với cổng chưa trả lời, hãy trả hai kết quả riêng. Để họ dò chữ trong thông báo lỗi là đẩy quy ước ra ngoài.

Với log, ghép hàm ghi quanh thao tác thu như Bài 9. Ghi mã gói, kỳ, kết quả và thời gian một lần tại đó, tránh ghi mã thẻ. Nếu ba hàm cùng ghi một lỗi, người trực có thể đếm nhầm ba lần thu lỗi. Tách số đo từng lượt gọi cổng khi cần.

Với transaction, tức nhóm thay đổi phải cùng được lưu hoặc cùng bị huỷ, tìm các dòng ghi bắt buộc đi cùng nhau. Trong `s1-clean/src/jobs/charge.ts`, `recordPayment` sửa kỳ, cập nhật gói rồi tạo đơn giao. Nếu cửa hàng yêu cầu ba thay đổi đó cùng thành công, nơi điều phối lần lưu này phải mở và kết thúc transaction cho cả nhóm. Mỗi hàm con tự chốt một lần thì lỗi ở câu thứ ba không thể huỷ hai lần đã chốt.

Transaction của database không hoàn lại tiền ở cổng ngoài. Khi đã thu mà ghi đơn thất bại, người xử lý cần biết phải đối soát. Không được báo thẻ bị từ chối chỉ vì ghi đơn hỏng. Bài 15 sẽ đi vào phần lưu dữ liệu. Lab này dùng mảng trong bộ nhớ để bạn thấy riêng hậu quả của một tín hiệu lỗi bị mất.

> **Nguồn.** [iSAQB CPSA-F, LG 03-07 và 03-10](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) yêu cầu interface khó dùng sai và đủ chức năng cho bên dùng, đồng thời yêu cầu nhận diện và thiết kế cách xử lý các vấn đề xuyên suốt như lỗi và lưu trữ. Vị trí ghi log và phạm vi transaction vừa xét là lựa chọn cho tình huống cửa hàng.

Khi duyệt một interface ở dự án khác, lấy hai nơi gọi thật và một ca thất bại. Dùng bảng này để quyết định phần nào nên chuyển vào trong.

| Câu hỏi | Dấu hiệu nên giấu trong module | Dấu hiệu nên giữ ở interface |
|---|---|---|
| Hai nơi gọi có được phép chọn khác nhau? | Cả hai luôn phải chọn cùng cách làm tròn | Hai hợp đồng cho phép hai ngày thu khác nhau |
| Bỏ thông tin này có làm đổi hành động tiếp theo? | Mã thẻ bị từ chối đổi tên, vẫn dừng giao | Đã thu hay chưa quyết định có tạo đơn |
| Người gọi có thể ghép nhầm dữ liệu? | Email và thẻ phải cùng thuộc một gói | Người dùng thực sự cần chọn người nhận khác |
| Ai thấy đủ phạm vi công việc? | Một thao tác biết cả ba câu ghi cần đi cùng | Người gọi còn một lần ghi bắt buộc cùng thành công, cần đưa quyền điều phối ra đó |

## 3. Con số và một phép tính thử

Đếm trên cùng yêu cầu thu thật và gửi biên lai. Một điều phải biết là một quy ước mà nếu hiểu sai, người gọi có thể chọn sai dữ liệu, sai hành động hoặc sai cách xử lý kết quả. Để đếm lại được, cố định chín câu hỏi dưới đây trước khi so hai bản. Gộp các bước tìm giá và tính giảm giá vào cách chọn số tiền. Tách hai cờ vì có thể đổi riêng từng cờ.

| Ô | Điều cần biết để viết nơi gọi | `bill` | `collect` |
|---|---|---|---|
| 1 | Gói nào cần thu? | Mã gói | Mã gói |
| 2 | Thu kỳ nào trong gói? | Số kỳ | Số kỳ |
| 3 | Lấy thẻ nào? | `card_token` của kỳ đã đọc | Billing lấy |
| 4 | Chọn phép tính nào sau khi đọc giá? | Hàm làm tròn xuống | Billing chọn |
| 5 | Gửi kết quả theo đơn vị nào? | `cents`, không lấy `amount` | Billing chọn |
| 6 | Lấy địa chỉ nhận từ đâu? | `customer_email` | Billing lấy |
| 7 | Cờ gửi biên lai ở đâu? | Đối số 6 là `true` | Luôn gửi khi thu được |
| 8 | Làm sao tránh xem thử? | Đối số 7 là `false` | Chỉ có thu thật |
| 9 | Khi nào được tiếp tục giao? | Thu thật thành công, dừng khi lỗi | Thành công, dừng khi lỗi |

Đọc hai hàng màu theo cùng số ô trong bảng. Ô xanh dương vẫn thuộc về nơi gọi. Ô xanh lá đã chuyển vào billing.

<svg viewBox="0 0 480 232" role="img" aria-labelledby="arch10-a-t arch10-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch10-a-t">Điều nơi gọi phải biết</title>
<desc id="arch10-a-d">Mỗi ô là một quy ước. Hai hàng cùng chín cột, hàng dưới chuyển sáu ô vào billing.</desc>
<defs><marker id="arch10-a-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="111" y="25">Nơi gọi phải biết</text>
<rect x="24" y="11" width="16" height="16" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/>
<text x="350" y="25">Billing tự quyết</text>
<rect x="266" y="11" width="16" height="16" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/>
<text x="40" y="82">bill</text><rect x="83" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="101" y="82">1</text><rect x="126" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="144" y="82">2</text><rect x="169" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="187" y="82">3</text><rect x="212" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="230" y="82">4</text><rect x="255" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="273" y="82">5</text><rect x="298" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="316" y="82">6</text><rect x="341" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="359" y="82">7</text><rect x="384" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="402" y="82">8</text><rect x="427" y="54" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="445" y="82">9</text>
<text x="40" y="167">collect</text><rect x="83" y="139" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="101" y="167">1</text><rect x="126" y="139" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="144" y="167">2</text><rect x="169" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="187" y="167">3</text><rect x="212" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="230" y="167">4</text><rect x="255" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="273" y="167">5</text><rect x="298" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="316" y="167">6</text><rect x="341" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="359" y="167">7</text><rect x="384" y="139" width="37" height="45" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="402" y="167">8</text><rect x="427" y="139" width="37" height="45" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="445" y="167">9</text>
<path d="M169 192v8H421v-8" fill="none" stroke="currentColor" stroke-width="1.5"/>
<text x="295" y="221">6 quy ước chuyển vào trong</text>
</g>
</svg>

Mỗi nơi gọi còn 9 − 6 = 3 điều. Sáu quy ước ở giữa từng được áp dụng 2 × 6 = 12 lần ở hai nơi. Nay billing áp dụng một bộ sáu cho cả hai.

> **Suy luận.** Đổi cách gộp câu hỏi sẽ đổi số 9. Để kiểm thêm bằng một phép đo độc lập, giữ sẵn hai kết quả làm tròn và đổi kết quả được dùng khi thu. Đếm nơi phải sửa, kể cả khi hai nơi nằm chung file.

| Chọn số cent gần nhất thay cho làm tròn xuống | Trước | Sau |
|---|---|---|
| Nơi gọi nghiệp vụ phải đổi trong `callers.ts` | 2, `job` và `admin` | 0 |
| Nơi chọn số tiền phải đổi trong `billing.ts` | 0 | 1 |

Nếu mọi bên dùng hàm tính giá đều đồng ý đổi cùng lúc, sửa ngay hàm tính cũng chỉ cần một chỗ ở bản trước. Phép thử ở đây buộc giữ cách cũ để còn đối chiếu khoản đã thu. Nó đo nơi chọn giữa hai kết quả cùng tồn tại.

## 4. Thực hành

Dùng Node.js từ 22.18. Lab chép cổng giả từ `labs/architecture/s1-clean/src/gateway.ts`, giữ phần tính khi thu của `pricing.ts` và rút nhánh xử lý một kỳ từ `jobs/charge.ts`. Hai người gọi, bảy tham số và chế độ xem thử là phần thêm cho thí nghiệm. Xem `README.md` để biết phần nào đã bỏ.

```bash
cd labs/architecture/arch-10-interface
npm run -s truoc
```

```text
job paid
admin paid
swapped preview
cents [1889,1889] receipts 2
```

Đối chiếu lời gọi cuối ở `truoc/chay.ts` với hai lời gọi đúng trong `truoc/callers.ts`. Lần đảo cờ đi vào `if (preview)` rồi trở về trước khi chạm cổng. Hai khoản trong sổ là của hai lần đầu. Giá 18,90 nhân 100 trên máy cho `1889.9999999999998`, nên làm tròn xuống còn 1.889. Như Bài 6, giữ nguyên kết quả này khi đổi cấu trúc để phát hiện nếu vô tình đổi luôn cách tính.

Mở `sau/chay.ts`. Đọc biến `extra` và tìm câu lệnh nằm ngay sau `await admin("s3", 1)`. Trong `data.ts`, riêng gói `s3` dùng thẻ bị từ chối. Dự đoán danh sách giao trước khi chạy.

```bash
npm run -s sau
npm test
```

```text
job paid
admin paid
blocked expected { id, number }
s3 declined
cents [1889,1889] receipts 2
deliveries []
```

Lần truyền cờ thừa bị chặn ngay lúc gọi. Hai khoản đúng giữ nguyên và riêng ca thử giao của `s3` không tạo đơn. Mảng `deliveries` chỉ theo dõi ca này, không ghi hai lần đầu.

**Đổi quyết định bên trong.** Tạo bản sao, kiểm tra đường dẫn kết thúc bằng `/copy` rồi mới sửa.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Trong đối tượng trả về ở `pricing.ts`, giữ cả hai trường cũ và thêm `nearest: Math.round(amount * CENTS_PER_UNIT)`. Bây giờ hai bản đều có lựa chọn mới. Chỉ trong `truoc/callers.ts` và `sau/billing.ts`, thay `{ cents }` bằng `{ nearest: cents }` ở mỗi dòng lấy kết quả. Để nguyên ca đảo cờ trong chương trình minh hoạ.

```bash
npm run -s truoc
npm run -s sau
diff -u "$LAB/truoc/callers.ts" truoc/callers.ts
diff -u "$LAB/sau/billing.ts" sau/billing.ts
```

Cả hai in `cents [1890,1890] receipts 2`. Đếm dòng thêm trong hai bản diff, bỏ dòng tên file. Hai dòng ở bản trước cùng thuộc một file, một dòng ở bản sau nằm trong billing. Test đầu còn ghim 1.889 nên hãy trả lại cả ba file trước khi thử lỗi khác.

```bash
cp "$LAB/pricing.ts" pricing.ts
cp "$LAB/truoc/callers.ts" truoc/callers.ts
cp "$LAB/sau/billing.ts" sau/billing.ts
npm test
```

**Cố ý giấu quá tay.** Trong `sau/billing.ts` ở bản sao, thay `throw new Error("declined");` bằng `return;`. Chạy `npm run -s sau` rồi `npm test`. Dòng báo từ chối biến mất và hai dòng cuối là

```text
cents [1889,1889] receipts 2
deliveries ["s3/1"]
```

**Tự tìm.** Không có khoản thứ ba, cũng không có biên lai thứ ba. Vì sao lại có đơn giao? Lần từ câu `return` vừa sửa tới nơi thêm mã kỳ vào mảng. Có ai kiểm giá trị trả về trên đường ấy không?

<details>
<summary>Đối chiếu hai đường đi</summary>

`return;` kết thúc hàm bất đồng bộ bình thường với giá trị `undefined`. `admin` chuyển kết quả ấy về nơi chờ. `await` không nhận lỗi nên chạy dòng tiếp theo. Test thứ ba chờ lời gọi bị từ chối và báo `Missing expected rejection.`

<ab-toggle data-labels="Báo lỗi|Nuốt lỗi">
<svg viewBox="0 0 480 224" role="img" aria-labelledby="arch10-b0-t arch10-b0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch10-b0-t">Đường đi của lần thu bị từ chối</title>
<desc id="arch10-b0-d">Cùng một thẻ lỗi. Nhánh được thực hiện có màu đậm, nhánh còn lại mờ.</desc>
<defs><marker id="arch10-b0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="150" y="5" width="180" height="38" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="240" y="30">Thẻ bị từ chối</text><path d="M240 43V76" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b0-m)"/><rect x="155" y="77" width="170" height="40" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="240" y="103">await admin</text><g opacity="1"><path d="M205 117V136H115V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b0-m)"/><text x="115" y="126">ném lỗi</text><rect x="14" y="172" width="202" height="43" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="115" y="199">Dừng giao hàng</text></g><g opacity="0.32"><path d="M275 117V136H365V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b0-m)"/><text x="365" y="126">trả về</text><rect x="264" y="172" width="202" height="43" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="365" y="199">Giao kỳ s3/1</text></g>
</g>
</svg>
<svg viewBox="0 0 480 224" role="img" aria-labelledby="arch10-b1-t arch10-b1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch10-b1-t">Đường đi của lần thu bị từ chối</title>
<desc id="arch10-b1-d">Cùng một thẻ lỗi. Nhánh được thực hiện có màu đậm, nhánh còn lại mờ.</desc>
<defs><marker id="arch10-b1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="150" y="5" width="180" height="38" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="240" y="30">Thẻ bị từ chối</text><path d="M240 43V76" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b1-m)"/><rect x="155" y="77" width="170" height="40" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="240" y="103">await admin</text><g opacity="0.32"><path d="M205 117V136H115V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b1-m)"/><text x="115" y="126">ném lỗi</text><rect x="14" y="172" width="202" height="43" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="115" y="199">Dừng giao hàng</text></g><g opacity="1"><path d="M275 117V136H365V171" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch10-b1-m)"/><text x="365" y="126">trả về</text><rect x="264" y="172" width="202" height="43" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="365" y="199">Giao kỳ s3/1</text></g>
</g>
</svg>
<ab-note>Lỗi chuyển điều khiển sang nhánh xử lý thất bại. Dòng tạo đơn bị bỏ qua.</ab-note>
<ab-note>Chỉ cần trả về bình thường là bên gọi chạy tiếp, dù sổ cổng không có khoản thu mới.</ab-note>
</ab-toggle>

Có thể thiết kế theo cách trả kết quả tường minh rồi chỉ cho giao khi kết quả là `paid`. Khi ấy phải thay cả nơi gọi. Sửa một phía từ ném lỗi sang trả bình thường đã âm thầm thay đổi thoả thuận.

</details>

**Khôi phục.** Chạy lại trong bản sao và kiểm tra có `s3 declined`, danh sách giao rỗng, ba test qua và `diff` không in gì.

```bash
cp "$LAB/sau/billing.ts" sau/billing.ts
npm run -s sau
npm test
diff -qr "$LAB" .
cd "$LAB"
```

## 5. Khi nào không dùng

Khi hợp đồng cho phép chọn địa chỉ kế toán riêng để nhận biên lai, hãy đọc lựa chọn đã lưu hoặc cho nhập người nhận có tên rõ ràng. Tự lấy email chủ gói sẽ gửi nhầm.

Nếu test màn xem giá phải dựng cả thẻ và cổng giả, cho màn ấy gọi phép tính giá riêng. Màn chỉ để xem không cần mang theo quyền thu tiền.

Nếu hàm đổi định dạng ngày chỉ dùng ở một báo cáo và không đòi hỏi thứ tự gọi riêng, giữ hàm cạnh báo cáo. Học cách cấu hình một module định dạng có thể tốn công hơn đọc phép đổi ngày.

Ngay cả khi nên thu hẹp, việc tra cứu bên trong có giá. Một tác vụ đã tải sẵn hàng nghìn kỳ có thể phải đọc lại từng kỳ qua `collect`. Đếm truy vấn trước khi áp dụng cho cả lô. Lab dùng dữ liệu trong bộ nhớ nên chưa đo chi phí ấy. Với dữ liệu cũ, một yêu cầu xem thử lưu từ hôm qua vẫn mang hai cờ. Phải phân loại trước khi chuyển sang cách gọi mới. Vứt cờ rồi lấy mỗi mã gói và số kỳ có thể biến yêu cầu xem thử thành thu thật.

## 6. Tự kiểm

**1. Vì sao gộp bảy tham số thành một đối tượng chưa chắc làm module sâu hơn?**

<details>
<summary>Đáp án</summary>

Tên trường giúp tránh đảo vị trí, nhưng người gọi vẫn chọn thẻ, đơn vị, email và hai cờ. Thử đổi quy tắc chọn thẻ để xem bao nhiêu nơi còn phải sửa.

</details>

**2. Vì sao thu hẹp interface thành một hàm trả về bình thường trong mọi trường hợp lại nguy hiểm?**

<details>
<summary>Đáp án</summary>

Người gọi dựa vào thất bại để dừng giao hàng. Nếu không có tín hiệu thay thế, đường thu lỗi sẽ chạy tiếp như đường thành công dù sổ cổng không đổi.

</details>

**3. Vì sao mỗi hàm ghi dữ liệu tự kết thúc transaction vẫn có thể để lại kỳ đã thu mà chưa có đơn?**

<details>
<summary>Đáp án</summary>

Lần ghi kỳ đã được chốt trước khi tạo đơn. Huỷ lần ghi đơn không tác động ngược đến lần chốt trước. Cần đặt cả nhóm thay đổi cục bộ trong phạm vi mà nơi điều phối kiểm soát.

</details>

**Ôn lại — Bài 9. Nếu cổng đổi số cent sang chuỗi đô la thì ai đổi cách gửi và ai quyết định thu bao nhiêu?**

<details>
<summary>Đáp án</summary>

Adapter đổi cách biểu diễn khoản đã chọn. Billing chọn số tiền theo luật của cửa hàng. Khi chỉ thay định dạng, hai nơi yêu cầu thu theo kỳ không cần sửa.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — Đọc khi người dùng interface ở phía bên kia mạng và có thể chưa nâng phiên bản.
- [[be-05-testing]] — Đọc khi muốn giữ cả hành vi thành công và thất bại qua lần đổi interface.
- [[be-02-database-engineering]] — Đọc khi cần kiểm tra những lần ghi nào phải cùng thành công.

Bài 13 và 14 sẽ đặt port và adapter trong kiến trúc hexagonal. Bài 28 xét API công khai giữa các module của modular monolith.

→ **Bài 11 — Bốn cách viết nghiệp vụ** — Sau khi thống nhất bên ngoài chỉ cần yêu cầu thu một kỳ, ta nên tổ chức những luật ở bên trong hàm ấy thế nào?
