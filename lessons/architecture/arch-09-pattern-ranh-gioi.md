# Bài 9 — Pattern bọc ranh giới

## 1. Tình huống

Nhà cung cấp thanh toán báo còn 30 ngày trước khi tắt phiên bản API đang dùng. Trường `cents` nhận số nguyên sẽ đổi thành `amount` nhận chuỗi theo đơn vị đô la, nên khoản 1.890 cent phải gửi thành `"18.90"`. Cửa hàng cà phê thu tiền qua cổng này ở hai chỗ, lúc gia hạn và lúc khách thanh toán khoản còn thiếu. Người đang viết tính năng thu trước cho nhiều kỳ cũng vừa chép lời gọi cũ vào nhánh của mình. Bạn sẽ sửa ở đâu để người ấy có thể viết tiếp mà không phải theo dõi ngày chuyển phiên bản?

## ⏸ Dừng lại — đoán trước

Giả sử bạn chỉ được yêu cầu cả ba người thống nhất một điều trước khi làm tiếp. Bạn chọn điều nào?

- A. Mọi nơi gọi cùng một hàm đổi cent sang chuỗi, sau đó tự tạo yêu cầu gửi đi.
- B. Mọi nơi truyền mã thẻ và số cent, nhận kết quả theo nghĩa của cửa hàng, để một nơi duy nhất nói chuyện với cổng.
- C. Mọi nơi gọi một hàm chung nhận nguyên đối tượng yêu cầu của nhà cung cấp và trả nguyên phản hồi.

## 2. Cơ chế

### 2.1 Nhìn từ chỗ gọi vào lớp bọc

Chọn B. Với A, người viết tính năng mới vẫn phải biết tên trường là `amount` và ngày nào bắt đầu dùng nó. Với C, tìm tên hàm của nhà cung cấp có thể chỉ ra đúng một dòng trong cả repo. Thế nhưng tìm tên trường `cents` trong những đối tượng gửi tới hàm chung sẽ thấy cả ba người vẫn phải đổi code cùng ngày.

**Chọn lớp bọc theo điều người gọi cần được giữ ổn định khi phía bên kia thay đổi, rồi kiểm bằng cách đổi thử đúng điều ấy.**

Interface là thoả thuận mà người gọi dựa vào để dùng một phần mềm. Đặt hai lời gọi cạnh nhau để thấy ai đang quyết định hình dạng của thoả thuận. Đây là phần thân của `renew` trong `truoc/renew.ts`. Nhìn vào đối tượng được tạo ngay trước khi gọi `debit`.

```ts
  const reply = await gate.debit({ token, cents });
  return reply.ok ? "paid" : "past_due";
```

Cả tên phương thức, hai tên trường và cách đọc `ok` đều lấy từ cổng A. Bản `sau/renew.ts` giữ quyền quyết định trạng thái gói khi thu thất bại. Nó giao việc đọc phản hồi cho hàm `charge`.

```ts
  const result = await charge(token, cents);
  return result === "paid" ? "paid" : "past_due";
```

Đây là toàn bộ kiểu của hàm mà hai nghiệp vụ cùng nhận trong `sau/charge.ts`. Lab chỉ thu USD, nhận số cent nguyên dương trong phạm vi số nguyên an toàn của JavaScript. `token` là mã đại diện cho thẻ. Khi biết chắc kết quả, hàm trả lời đã thu hay thẻ bị từ chối. Nếu chưa biết, lời gọi có thể ném lỗi.

```ts
export type Charge = (token: string, cents: number) => Promise<"paid" | "declined">;
```

Adapter đổi cách gọi một thành phần có sẵn cho khớp với interface người dùng nó đang cần. Cổng A nhận một đối tượng rồi trả về `ok` kèm mã lỗi khi từ chối. Cổng B lại nhận hai đối số, trong đó số tiền là chuỗi, và ném lỗi khi từ chối thẻ. Đọc thân hàm mà `adaptB` trả về để thấy phép dịch đi cả hai chiều.

```ts
    try {
      await gate.collect(token, decimal(cents));
      return "paid";
    } catch (error) {
      if (error instanceof Refused) return "declined";
      throw error;
    }
```

Chiều đi đổi số tiền. Chiều về biến đúng loại lỗi `Refused` thành `declined`. Nếu bỏ điều kiện trong `catch` và trả `declined` cho mọi lỗi, chuỗi sai định dạng do lập trình viên gửi cũng biến thành lỗi của thẻ khách. Khách có thay thẻ bao nhiêu lần thì số tiền ấy vẫn sai định dạng.

Đổi bài toán một chút. Giả sử để xem biên lai, nhân viên phải tìm mã giao dịch theo kỳ, lấy chi tiết giao dịch rồi xin đường dẫn tải còn hạn. Cả ba hàm đều dùng được nguyên trạng. Một facade thu gọn cách dùng cả nhóm chức năng ấy thành một thao tác lấy biên lai theo kỳ. Nó giấu thứ tự và dữ liệu trung gian. Nếu cổng mới cấp sẵn đường dẫn ngay ở bước hai, người viết màn tra cứu vẫn yêu cầu cùng một thứ.

> **Nguồn.** Trong [Gateway](https://martinfowler.com/articles/gateway-pattern.html), Martin Fowler phân biệt việc làm gọn một API phức tạp với việc làm cho một interface khớp interface khác. Ông dùng tên Gateway khi bên gọi tự định nghĩa cách nó nhìn dịch vụ ngoài. Ở đây đã có đích cụ thể là `Charge`, nên ta gọi hai phép chuyển sang kiểu ấy là adapter.

Còn nếu đã có đúng `Charge` thì sao? Một proxy đứng thay đối tượng thật để kiểm soát việc truy cập. Ví dụ, bản chạy diễn tập có thể chặn đường tới cổng thật và báo lỗi trước khi gửi. Một decorator nhận một `Charge` rồi trả ra một `Charge` có thêm việc, chẳng hạn đo thời gian, ghi log hoặc thử lại. Người viết `renew` không cần biết mình nhận hàm gốc hay hàm đã bọc.

Khi đọc bảng, so interface mà lớp bọc đưa ra với thứ nó bọc bên trong. Cột hành vi xét những gì quan sát được ngoài cách viết lời gọi, kể cả số lần gửi đi.

| Mẫu | Interface bên ngoài có đổi không? | Hành vi có đổi không? | Lý do đặt lớp bọc |
|---|---|---|---|
| Adapter | Có, khớp kiểu đích | Giữ nghĩa thao tác, đổi biểu diễn | Hai cách gọi không khớp |
| Facade | Thường có, ít bước hơn | Có thể phối hợp nhiều thao tác sẵn có | Người gọi phải biết quá nhiều bước |
| Proxy | Giữ cách gọi | Có thể chặn hoặc hoãn truy cập | Quyết định có chuyển lời gọi vào trong hay không |
| Decorator | Giữ cách gọi | Thêm việc trước, sau hoặc quanh lời gọi | Gắn thêm hành vi cho một số nơi dùng |

Hai hàng cuối có thể giống hệt nhau khi đọc chữ ký. Hãy thử bỏ lớp bọc và hỏi điều gì mất đi. Nếu bản diễn tập bỗng có thể thu tiền thật, bạn vừa bỏ một điểm kiểm soát truy cập. Nếu vẫn thu như trước nhưng mất số đo thời gian, bạn vừa bỏ phần đo. Một hàm có thể làm cả hai, khi ấy cần kiểm cả hai lý do tồn tại của nó.

### 2.2 Ai biết phải dùng cổng nào?

Nếu `renew` tự chọn A hay B, lần thêm cổng tiếp theo bạn vẫn phải mở file gia hạn. Factory là hàm chịu trách nhiệm quyết định tạo ra bản cụ thể nào. Đặt nó ở composition root của Bài 7, nơi ghép các thành phần lúc khởi động. Trong `sau/chay.ts`, lab tạo sẵn đối tượng cổng để cuối lượt còn xem được sổ thu. Factory tạo hàm ứng với đối tượng đó.

```ts
function makeCharge(gate: A | B) {
  return gate instanceof A ? adaptA(gate) : adaptB(gate);
}
```

Đi theo hai đường từ bên trái hình. Màu cam đánh dấu nơi phải biết trường tiền của A. Thử chuyển qua lại và đếm những nơi ấy trước khi nhìn số đo ở mục 3.

<ab-toggle data-labels="Gọi thẳng|Qua adapter">
<svg viewBox="0 0 480 172" role="img" aria-labelledby="arch09-0-t arch09-0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch09-0-t">Hai luồng thu tiền</title>
<desc id="arch09-0-d">Màu cam đánh dấu nơi phải biết tên trường cents.</desc>
<defs><marker id="arch09-0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="8" y="10" width="127" height="63" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="71" y="35">renew</text><text x="71" y="56">debit • cents</text><path d="M135 41 L366 74" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-0-m)"/>
<rect x="8" y="98" width="127" height="63" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="71" y="123">resumeDebt</text><text x="71" y="144">debit • cents</text><path d="M135 129 L366 96" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-0-m)"/>
<rect x="368" y="55" width="104" height="60" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="420" y="91">Cổng A</text>
</g>
</svg>
<svg viewBox="0 0 480 172" role="img" aria-labelledby="arch09-1-t arch09-1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch09-1-t">Hai luồng thu tiền</title>
<desc id="arch09-1-d">Màu cam đánh dấu nơi phải biết tên trường cents.</desc>
<defs><marker id="arch09-1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<rect x="8" y="10" width="127" height="63" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="71" y="35">renew</text><text x="71" y="56">Charge</text><path d="M135 41 L203 74" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-1-m)"/>
<rect x="8" y="98" width="127" height="63" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="71" y="123">resumeDebt</text><text x="71" y="144">Charge</text><path d="M135 129 L203 96" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-1-m)"/>
<rect x="204" y="53" width="122" height="64" rx="6" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="265" y="79">adaptA</text><text x="265" y="100">debit • cents</text><path d="M326 85H366" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-1-m)"/>
<rect x="368" y="55" width="104" height="60" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="420" y="91">Cổng A</text>
</g>
</svg>
<ab-note>Hai đường đi tách rời đến tận cổng. Đổi tên trường phải lần theo cả hai.</ab-note>
<ab-note>Hai đường gặp nhau trước khi tạo yêu cầu gửi ra ngoài. Chỉ vùng màu cam biết tên trường của A.</ab-note>
</ab-toggle>

Có thể chọn cổng theo cấu hình lúc khởi động nếu cả cửa hàng dùng cùng một cổng. Nếu hợp đồng từng khách quy định cổng thu, chọn cố định một lần cho cả tiến trình sẽ sai. Khi ấy hãy ghép sẵn hai hàm lúc khởi động, rồi để luật chọn hợp đồng quyết định dùng hàm nào cho kỳ đang xét. Phân biệt quyết định kinh doanh “khoản này thu theo hợp đồng nào” với công việc tạo ra đối tượng biết gọi API của hợp đồng ấy.

#### ⏸ Dừng lại — đoán trước

Bạn muốn biết khách đã chờ bao lâu, kể cả khi hệ thống gửi thêm một lần. Hàm đo ghi một dòng khi hàm bên trong kết thúc, dù thành công hay lỗi. Đặt nó ở đâu?

- A. Đặt bên trong hàm thử lại, sát cổng.
- B. Bọc ngoài toàn bộ hàm thử lại.
- C. Cả hai cách đều ghi đúng một dòng cho mỗi lần khách bấm.

Chọn B. Lần đầu chờ 800 ms, nghỉ 200 ms rồi lần sau mất 100 ms thì lớp ngoài đo khoảng 1.100 ms nếu bỏ qua chi phí khác. Lớp trong ghi hai dòng 800 và 100 ms, cộng lại còn thiếu 200 ms. Cả hai số đều có ích nếu ghi rõ đang đo một yêu cầu của khách hay một lượt gọi cổng. Đây là phép tính giả định, lab sẽ mô phỏng hết hạn chờ mà không phải ngủ theo đồng hồ.

### 2.3 Những gì lọt qua lớp bọc

Mở `sau/resumeDebt.ts` và tự hỏi cần thông tin gì để giữ khoản nợ ở trạng thái chưa thanh toán. Chỉ cần biết thẻ bị từ chối. Nếu file này so mã `D05` thì đổi mã ở A sẽ buộc sửa nghiệp vụ. Đó là coupling ở Bài 3, dù trong file không có dòng import nào từ A.

Đơn vị cũng lọt qua được. Nếu chọn B thì bên gọi phải chia 100, còn chọn A thì giữ nguyên, nghĩa là người gọi vẫn phải biết mình đang nối với ai. Kiểu dữ liệu cũng vậy. Một hàm nhận kiểu yêu cầu do bộ thư viện của A xuất ra khiến mọi nơi tạo yêu cầu phải theo phiên bản thư viện đó. Đổi tên kiểu khi import chỉ làm mất dấu tên cũ trong kết quả tìm kiếm.

Thử lần tiếp đường lỗi trong lab. `adaptA` gom mọi phản hồi `ok: false` thành `declined` vì A giả chỉ có một mã từ chối. Nếu ngày mai A trả thêm mã “đang xử lý”, phép gom ấy sai. Mặt khác, `Timeout` hiện được khai báo ngay trong `gates.ts`, và decorator còn import nó. Hai file nghiệp vụ đã thoát khỏi mã lỗi A, nhưng phần thử lại vẫn phụ thuộc vào loại lỗi của bộ giả. Khi hai cổng báo hết hạn theo hai kiểu, cần dịch chúng về một lỗi chung nếu muốn dùng chung decorator.

> **Suy luận.** Chỉ giấu được khác biệt khi hai phía diễn đạt được cùng một kết quả. Nếu cửa hàng phải cho khách tra cứu khoản đang xử lý, chính `Charge` cần thêm kết quả và người gọi phải quyết định cách hiển thị. ACL ở Bài 22 dịch cả mô hình nghiệp vụ, adapter ở đây chỉ dịch lời gọi.

Khi xem một thay đổi ở codebase khác, chọn một yêu cầu cụ thể rồi trả lời từ trên xuống. Mỗi hàng có thể dẫn tới một quyết định riêng.

| Câu hỏi khi đọc nơi gọi | Nếu có | Nếu không |
|---|---|---|
| Đã có cách gọi muốn giữ nhưng bên cung cấp dùng kiểu khác? | Viết adapter và thử cả chiều lỗi | Giữ lời gọi có sẵn nếu đã khớp |
| Nhiều nơi cùng xếp một chuỗi bước để lấy một kết quả? | Thử facade cho kết quả ấy | Để người gọi chọn bước cần thiết |
| Cần ngăn một số lời gọi tới đích? | Đặt proxy ở đường bắt buộc đi qua | Không thêm điểm kiểm soát |
| Cần thêm việc cho vài nơi mà vẫn thay thế được hàm cũ? | Thử decorator, kiểm cả thứ tự bọc | Gọi trực tiếp hoặc sửa thoả thuận nếu nghĩa đã đổi |

## 3. Con số và một phép tính thử

Giữ nguyên hai yêu cầu gia hạn và trả nợ. Trong thư mục lab, tìm `gate.debit(` ở `truoc` và `sau`. Đếm file tạo đối tượng gửi cho A, loại file định nghĩa cổng giả vì nó đại diện cho phần nhà cung cấp tự sửa. Lần chuyển phiên bản ở mục 4 giữ nguyên kết quả phản hồi.

| Khi A đổi tên trường và đơn vị | Gọi thẳng | Qua adapter |
|---|---|---|
| File nghiệp vụ cần sửa | 2, `renew.ts` và `resumeDebt.ts` | 0 |
| File tích hợp cần sửa phía ứng dụng | 0 | 1, `charge.ts` |
| Tổng file phía ứng dụng | 2 | 1 |

Giảm hai file nghiệp vụ, nhưng tổng chỉ giảm một file. Chi phí đưa hai nơi gọi sang dùng `Charge` lần đầu chưa tính vào bảng. Nếu người viết tính năng thu trước dùng đúng `Charge`, thêm một nơi gọi vẫn chỉ phải đổi một phép dịch khi A thay tên trường. Nếu họ tự tạo yêu cầu của A thì phép tính không còn đúng.

Để kiểm đơn vị, thử 425 cent. Chia lấy phần nguyên được 4, dư 25, nên chuỗi là `"4.25"`. Với 5 cent, phần dư chỉ có một chữ số. Ghép thẳng sẽ ra `"0.5"`, tức 50 cent nếu bên nhận hiểu đó là nửa đô la. B giả từ chối luôn chuỗi thiếu chữ số. Trong `decimal`, `padStart` thêm số 0 bên trái để tạo `"0.05"`.

```ts
  return Math.floor(cents / 100) + "." + String(cents % 100).padStart(2, "0");
```

## 4. Thực hành

Dùng Node.js từ 22.18, không cần cài package. Từ gốc repo, chạy hai nghiệp vụ với A.

```bash
cd labs/architecture/arch-09-boc-ranh-gioi
npm run -s truoc
grep -n 'gate.debit(' truoc/*.ts sau/*.ts
```

Hai dòng của chương trình cho biết trạng thái kỳ, trạng thái khoản nợ rồi đến sổ thu của A.

```text
paid settled
[1890,425]
```

Đọc ba dòng `grep` tìm được. Theo lời gọi từ `sau/chay.ts` vào `adaptB`, đoán xem thẻ `bad` có thêm dòng thứ ba vào sổ không. Sau đó chạy bản mới.

```bash
npm run -s sau
npm test
```

```text
paid settled
past_due [1890,425]
paid settled
past_due ["18.90","4.25"]
unknown
charges [1890]
```

Thẻ bị từ chối ở cả hai cổng và mỗi sổ vẫn chỉ có hai khoản. Hai dòng cuối thuộc một cổng A mới với `slow` bật. Mở `gates.ts`, tìm vị trí `push` so với `throw new Timeout()`. Lab mô phỏng đúng lúc bên gọi hết hạn chờ sau khi cổng đã ghi tiền. Chỉ người chạy lab nhìn được cả hai phía nên biết tiền đã đi. Người gọi chỉ dám in `unknown`.

**Thử chuyển phiên bản.** Dùng bản sao tạm cho cả hai thí nghiệm. Kiểm tra `pwd` kết thúc bằng `/copy` rồi mới sửa.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Trong `gates.ts`, đổi trường `cents: number` của đầu vào `debit` thành `amount: string`. Ở dòng ghi sổ thay `input.cents` bằng `Number(input.amount.replace(".", ""))` để sổ vẫn ghi cent. Phép này chỉ dành cho chuỗi mẫu luôn có hai số sau dấu chấm. Chạy lại từng bản. Cả hai dừng ở `Cannot read properties of undefined (reading 'replace')` vì vẫn gửi tên cũ.

Ở hai file trong `truoc` mà `grep` tìm được, thay đối tượng gửi đi bằng `{ token, amount: (cents / 100).toFixed(2) }`. Ở `sau` chỉ thay tại `adaptA` bằng `{ token, amount: decimal(cents) }`. Chạy lại hai bản, so sổ với kết quả trên rồi dùng `diff` để đếm cả những file mình dễ quên.

```bash
npm run -s truoc
npm run -s sau
diff -qr "$LAB" .
```

Có bốn file khác nhau gồm cổng giả và ba file trong bảng. Giữ bản sao này để đối chiếu. Quay lại bản gốc và tạo bản sao mới để tách lỗi thử lại khỏi thay đổi đơn vị.

```bash
cd "$LAB"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

**Cố ý làm hỏng.** Trong `sau/chay.ts` của bản sao mới, đổi vế phải của `const collect` từ `makeCharge(slow)` thành `retry(makeCharge(slow))`. Hàm `retry` chỉ gọi thêm một lần nếu gặp `Timeout`. Chạy `npm run -s sau` rồi `npm test`. Bốn dòng đầu giữ nguyên, hai dòng cuối đổi thành

```text
paid
charges [1890,1890]
```

**Tự tìm.** Test thứ ba báo lỗi. Tìm dòng khiến lần gọi thứ hai thành công dù lần đầu hết hạn. Sau đó thử chỉ ra nơi nào trong yêu cầu giúp A biết hai khoản này cùng một kỳ.

<details>
<summary>Đối chiếu với sổ của A</summary>

Ngay trước khi ném lỗi, A đặt `this.slow = false`. Lần sau A lại ghi tiền rồi trả thành công. Hai lần chỉ mang mã thẻ và số tiền. Khách có thể mua hai món cùng giá, nên hai dữ kiện trùng nhau không đủ để gộp. Tổng bị thu là 1.890 × 2 = 3.780 cent.

<step-flow>
<svg viewBox="0 0 480 298" role="img" aria-labelledby="arch09-s-t arch09-s-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch09-s-t">Một kết quả, hai khoản thu</title>
<desc id="arch09-s-d">Thời gian đi xuống. Hai mũi tên gửi tới A tạo hai dòng riêng trong sổ.</desc>
<defs><marker id="arch09-s-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" text-anchor="middle" fill="currentColor">
<text x="68" y="22">retry</text><text x="300" y="22">Cổng A</text><text x="411" y="22">Sổ thu (cent)</text><path d="M68 32V284M300 32V284" fill="none" stroke="currentColor" stroke-width="1.5"/><g data-step="1"><text x="184" y="54">thu kỳ 1</text><path d="M68 65H300" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/><rect x="358" y="48" width="106" height="34" rx="6" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="411" y="71">1.890</text><path d="M300 65H356" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
<g data-step="2"><text x="184" y="117">hết hạn chờ</text><path d="M300 128H68" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
<g data-step="3"><text x="184" y="180">thử lại kỳ 1</text><path d="M68 191H300" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/><rect x="358" y="174" width="106" height="34" rx="6" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="411" y="197">1.890</text><path d="M300 191H356" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
<g data-step="4"><text x="184" y="243">paid</text><path d="M300 254H68" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch09-s-m)"/></g>
</g>
</svg>
<step-note data-step="1">Cổng đã ghi khoản thu trước khi gửi kết quả.</step-note>
<step-note data-step="2">Bên gọi hết thời gian chờ. Dòng trong sổ vẫn còn.</step-note>
<step-note data-step="3">Yêu cầu tiếp theo không mang khoá để cổng nhận ra đây là cùng một lần thu.</step-note>
<step-note data-step="4">Kết quả của lần thứ hai kết thúc lời gọi bên ngoài. Người gọi chỉ thấy một lần thành công.</step-note>
</step-flow>

</details>

> **Nguồn.** [AWS Builders’ Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) lưu ý hết hạn chờ vẫn có thể đi kèm tác dụng đã xảy ra. Với cổng hỗ trợ, dùng cùng khoá idempotency cho các lần gửi của một yêu cầu thu, xem [[ds-21-idempotency]]. Khi chưa có bảo đảm ấy, dừng và đối soát kết quả chưa rõ.

**Khôi phục.** Chép lại file ghép các hàm. Kiểm tra hai dòng cuối trở lại `unknown` và `charges [1890]`, cả ba test qua rồi trở về thư mục gốc của lab.

```bash
cp "$LAB/sau/chay.ts" sau/chay.ts
npm run -s sau
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

Nếu một công cụ nhập liệu dùng một lần chỉ gọi đúng một hàm và đã nhận đúng kiểu cần ghi, hãy gọi thẳng. Thử thay trường đầu vào trên bản sao mà chỉ phải sửa một dòng ngay bên cạnh chỗ đọc thì thêm factory lẫn adapter chỉ khiến người đọc phải lần sang file khác để hiểu dòng ấy.

Nếu màn tra cứu chỉ cần mã giao dịch còn màn tải biên lai cần cả đường dẫn, đừng bắt cả hai qua một facade luôn xin đường dẫn. Kiểm bằng cách đếm lượt gọi lúc chỉ mở danh sách. Giữ hàm tìm mã riêng và chỉ ghép thêm bước lấy đường dẫn ở nơi tải thì một lỗi cấp đường dẫn cũng không làm mất danh sách.

Nếu không biết lần ghi đầu đã thành công chưa và không có cách nhận diện cùng một yêu cầu, bỏ decorator thử lại khỏi đường ghi. Trả kết quả chưa rõ cho người chịu trách nhiệm đối soát. Việc phải kiểm tra một khoản chậm còn xác định được phạm vi, còn trả `paid` sau lần gửi thứ hai đã che mất khoản thu thừa.

Ngay cả khi hai adapter đáng giữ, mỗi lần cổng bổ sung một loại lỗi phải chạy lại các ca từ chối, thành công và chưa rõ trên từng bản. Dữ liệu cũ còn khó hơn. Một hàng đợi đã lưu đối tượng có trường `cents` sẽ không tự biến thành `amount` khi thay hàm tạo yêu cầu. Kiểm tra một bản ghi đang chờ, đọc theo phiên bản đã lưu rồi mới chuyển đổi. Nếu hàng đợi chỉ lưu số cent theo nghĩa của cửa hàng, có thể dùng adapter mới ngay lúc gửi.

## 6. Tự kiểm

**1. Vì sao tìm thấy đúng một nơi gọi thư viện A vẫn chưa chứng minh đổi API chỉ sửa một file?**

<details>
<summary>Đáp án</summary>

Các nơi tạo đối tượng đầu vào và đọc mã lỗi đầu ra có thể nằm ngoài file ấy. Đổi tên trường và đổi một mã lỗi trên bản sao rồi chạy cả đường từ chối để lộ phần phụ thuộc còn lại.

</details>

**2. Vì sao đo bên trong hàm thử lại có thể cho hai số đúng mà vẫn thiếu thời gian khách chờ?**

<details>
<summary>Đáp án</summary>

Đồng hồ trong cùng dừng sau mỗi lần gọi cổng. Khoảng nghỉ giữa hai lần nằm ngoài cả hai phép đo. Đặt thêm đồng hồ quanh thao tác của khách nếu cần đo tổng.

</details>

**3. Vì sao trả cùng kiểu `Charge` vẫn có thể làm thay đổi số tiền khách mất?**

<details>
<summary>Đáp án</summary>

Kiểu kết quả chỉ mô tả một lần trả về. Decorator có thể gửi hai yêu cầu trước khi trả về một lần. Cần kiểm cả sổ phía cổng.

</details>

**Ôn lại — Bài 3. Hai file không import nhau nhưng luôn sửa cùng khi A đổi mã từ chối. Chúng phụ thuộc vào điều gì?**

<details>
<summary>Đáp án</summary>

Cả hai phụ thuộc vào cùng quy ước mã lỗi của A. Tìm nơi so mã và dịch một lần ở biên rồi thử đổi mã lần nữa để kiểm phạm vi thay đổi.

</details>

## 7. Đi sâu

- [[ds-21-idempotency]] — Đọc khi cần gửi lại yêu cầu thu mà vẫn giữ một kết quả.
- [[sd-28-payment-system]] — Đọc khi sổ của cửa hàng và sổ cổng cho hai câu trả lời khác nhau.
- [[be-11-reverse-proxy-ratelimit]] — Đọc khi muốn đặt điểm kiểm soát trước cả dịch vụ HTTP.

→ **Bài 10 — Thiết kế interface của module** — Khi đã giấu tên trường của cổng, làm sao biết người gọi còn phải nhớ quá nhiều điều để thu đúng một kỳ?
