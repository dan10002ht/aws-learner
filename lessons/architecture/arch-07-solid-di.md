# Bài 7 — SOLID và dependency injection

## 1. Tình huống

Bạn đặt tên cho một test rồi mắc ở ngay dòng chuẩn bị dữ liệu. Bạn muốn thử lúc cửa hàng gửi yêu cầu thu tiền cà phê mà chờ mãi vẫn không nghe cổng thanh toán trả lời. Trong cổng giả của bộ test, đưa thẻ `card_declined` vào thì có câu trả lời rất rõ là ngân hàng từ chối, còn mọi thẻ khác đều thu được. Hàm chạy mỗi sáng tự lấy cổng ấy bằng một dòng `import`, nên dù viết được một cổng giả biết báo hết giờ chờ, bạn cũng chưa có cách đưa nó vào qua lời gọi hàm. Bạn sẽ sửa đâu để test tự chọn được cách cổng trả lời mà người trực ca sáng vẫn chạy đúng cổng cũ?

## ⏸ Dừng lại — đoán trước

- A. Cho job nhận thêm cờ `testing`, rồi kiểm tra cờ trước mỗi lần thu.
- B. Đưa hàm thu tiền và hàm gửi thư vào danh sách tham số của job.
- C. Dùng thẻ bị từ chối, vì cả hai tình huống đều chưa có biên lai.
- D. Đổi cổng mặc định cho cả tiến trình trước test rồi đổi lại sau.

## 2. Cơ chế

### 2.1 Chọn thứ cần thay bằng cách đọc nơi dùng

Chọn B. Thử đặt mình ở lần thu lỗi thứ ba. Khi ngân hàng từ chối, cửa hàng có căn cứ để cộng một vào số lần thất bại và huỷ gói. Khi hết giờ chờ, có thể tiền đã bị trừ và chỉ riêng câu trả lời bị mất. Dùng C thì test sẽ khen job huỷ đúng lúc, dù điều bạn cần kiểm lại là job có tránh ghi oan một lần từ chối hay không.

Cách A buộc người đọc luật thu tiền phải xét thêm một chế độ chỉ dùng khi kiểm thử. Với D, nếu hai test chạy xen kẽ cùng dùng một biến giữ cổng mặc định, test đang chờ phản hồi có thể thấy cổng của test kia ở lượt thu kế tiếp. Truyền một hàm vào từng lượt chạy cho phép hai test chọn riêng, miễn là chính hai hàm đó cũng không dùng chung dữ liệu có thể sửa.

**Khi cần thay một dịch vụ để kiểm thử hoặc vận hành, hãy để nghiệp vụ mô tả đúng hành vi nó cần và để nơi khởi chạy chọn rồi truyền vào bản đáp ứng hành vi ấy.**

SOLID là tên ghép của năm nguyên lý thiết kế. Ta bắt đầu với ba câu hỏi về cùng một dòng trong `labs/architecture/s1-clean/src/jobs/charge.ts`. Đọc dòng gọi và nhánh ngay dưới để tìm thông tin thực sự đi qua chỗ nối này.

```ts
    const result = await chargeCard(cycle.card_token, cents);
    if (result.ok) {
      // …
```

Ai quyết định hình dạng của lời gọi? Cổng trong `s1-clean/src/gateway.ts` có thể trả thêm `error`, còn job chỉ đọc `ok`. Bản sau của lab đặt hai kiểu hàm ngay trong `after.ts`, file chứa công việc cần làm. Hãy đối chiếu từng tham số với dữ liệu đã có trước lúc gọi cổng.

```ts
export type Gateway = (token: string, cents: number) => Promise<{ ok: boolean }>;
export type Mailer = (to: string, subject: string) => Promise<void>;
```

Đó là cách áp dụng nguyên lý đảo ngược phụ thuộc (Dependency Inversion Principle, DIP). Luật quyết định khi nào huỷ dựa vào một cam kết do phía thu tiền đặt ra. Chi tiết liên lạc với từng nhà cung cấp phải đáp ứng cam kết ấy. Trong `services.ts`, dòng `import type` đi từ nơi hiện thực cổng về nơi đặt yêu cầu. Khi chương trình chạy, job vẫn gọi cổng. Chiều gọi hàm và chiều phải biết tên kiểu trong mã nguồn có thể ngược nhau.

Job phải biết bao nhiêu thao tác? Giả sử cùng thư viện thanh toán còn cho hoàn tiền và xuất báo cáo cuối tháng. Nếu tham số của job mang kiểu của cả thư viện, người viết cổng giả phải cung cấp cả hai thao tác vô can, hoặc ép kiểu để qua được trình biên dịch. Nguyên lý phân tách giao diện (Interface Segregation Principle, ISP) yêu cầu nhìn từ từng bên dùng. Ở đây chỉ cần một hàm. Màn hoàn tiền có thể đòi một hàm khác dù cả hai được lấy từ cùng một thư viện.

Cuối cùng, ai có lý do yêu cầu sửa đoạn này? Đội vận hành cửa hàng đổi ngưỡng huỷ từ ba lên bốn thì tìm `failed_count` trong job. Nhà cung cấp đổi mã báo thẻ bị từ chối thì tìm hàm dịch mã thành `ok`. Đó là cách dùng nguyên lý một trách nhiệm (Single Responsibility Principle, SRP) để tách theo lý do thay đổi. Việc tăng bộ đếm và so ngưỡng có hai động từ nhưng cùng phục vụ một quyết định. Tách riêng mỗi động từ thành một file sẽ khiến người duyệt luật phải mở thêm file.

> **Nguồn.** Robert C. Martin diễn đạt SRP theo những thứ thay đổi vì cùng lý do trong [The Single Responsibility Principle](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html). [iSAQB CPSA-F](https://public.isaqb.org/curriculum-foundation/curriculum-foundation-en.html) yêu cầu kiến trúc sư biết cả lợi ích lẫn giới hạn của năm nguyên lý SOLID.

### 2.2 Chọn cổng ở đâu?

Dependency injection (DI) là cách cấp cho một phần code những thứ nó cần từ bên ngoài. Trong lab, ta làm việc đó bằng tham số. Mở `after.ts` và đọc chữ ký của hàm để xem ai có quyền chọn cổng và ai nhận kết quả.

```ts
export async function chargeDueCycles(cycles: Cycle[], chargeCard: Gateway, sendMail: Mailer) {
  // …
```

Đặt tên `Gateway` nhưng giữ nguyên lệnh nhập cổng cụ thể trong job thì test vẫn mắc ở dòng đầu. Ngược lại, có thể truyền vào cả thư viện mang đầy lựa chọn riêng của nhà cung cấp. Lúc ấy đã có DI nhưng khi nhà cung cấp đổi cách biểu diễn lỗi, job vẫn phải sửa. Hai phép kiểm hữu ích là “test có truyền bản khác vào được không?” và “khi cổng đổi từ vựng, từ mới xuất hiện ở file nào?”.

Trong hình, chuyển qua lại hai bản và lần theo mũi tên ghi “chọn”. Mũi tên chỉ file phải gọi tên bản cụ thể. Hình lược đi các lệnh nhập dữ liệu mẫu và thu thập kết quả.

<ab-toggle data-labels="Import thẳng|Truyền hàm">
<svg viewBox="0 0 480 188" role="img" aria-labelledby="arch07-a-t arch07-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch07-a-t">Job tự chọn cổng</title><desc id="arch07-a-d">Mũi tên là phụ thuộc vào tên trong mã nguồn.</desc>
<defs><marker id="arch07-a-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="179" y="11" width="122" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="240" y="37">main.ts</text><rect x="18" y="121" width="158" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="97" y="147">before.ts</text><rect x="303" y="121" width="158" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="382" y="147">alpha và mail</text><path d="M199 53L98 119" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-a-a)"/><path d="M176 142H301" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-a-a)"/><text x="239" y="131">chọn</text><text x="130" y="80">gọi</text>
</g>
</svg>
<svg viewBox="0 0 480 188" role="img" aria-labelledby="arch07-b-t arch07-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch07-b-t">Nơi chọn cổng chuyển ra ngoài</title><desc id="arch07-b-d">Mũi tên là phụ thuộc vào tên trong mã nguồn.</desc>
<defs><marker id="arch07-b-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="179" y="11" width="122" height="42" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="240" y="37">main.ts</text><rect x="18" y="121" width="158" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="97" y="147">after.ts</text><rect x="303" y="121" width="158" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="382" y="147">alpha và mail</text><path d="M199 53L98 119" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-b-a)"/><path d="M281 53L382 119" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-b-a)"/><text x="347" y="80">chọn</text><text x="130" y="80">gọi</text>
</g>
</svg>
<ab-note>Muốn chọn beta cho job, bạn phải đổi tên được import ngay trong file chứa luật thu.</ab-note>
<ab-note>Hai mũi tên cùng đi từ nơi khởi chạy. Khi chạy, job vẫn gọi cổng qua tham số.</ab-note>
</ab-toggle>

Nơi ghép các phần thành chương trình chạy được gọi là composition root. Với bản sau, đó là `main.ts`, nơi duy nhất chọn cặp hàm cho lần chạy ứng dụng. Bộ test cũng là một chương trình khởi chạy riêng. `network.ts` tự ghép một cổng báo hết giờ chờ với hàm ghi thư vào mảng của test. Job chỉ nhận hai giá trị, nên không cần cài framework hay một container chuyên tra tên và tạo đối tượng.

> **Nguồn.** Martin Fowler mô tả một thành phần riêng ghép các bản cụ thể vào nơi cần chúng và nhấn mạnh việc tách cấu hình khỏi nơi sử dụng trong [Inversion of Control Containers and the Dependency Injection pattern](https://martinfowler.com/articles/injection.html). Cách truyền hai hàm là lựa chọn của lab.

Đọc lại một thay đổi gần đây của dự án bạn. Dùng các câu hỏi dưới đây cho từng phụ thuộc trước khi mở thêm một tham số.

| Câu hỏi | Nghiêng về gọi trực tiếp | Nghiêng về truyền từ ngoài |
|---|---|---|
| Tạo được trường hợp xấu nhất bằng dữ liệu đầu vào không? | Truyền số âm là chạm nhánh lỗi | Phải chờ mạng đứt hoặc sửa biến chung |
| Ai quyết định bản cần chạy? | Mọi nơi dùng cùng một phép tính cố định | Lệnh chạy và test cần hai cách trả lời khác nhau |
| Đổi thư viện gần nhất làm lan thay đổi tới đâu? | Chỉ sửa bên trong một hàm cục bộ | Nhiều nơi quyết định nghiệp vụ cùng phải học mã lỗi mới |

Đem cách đọc này sang một chương trình xuất báo cáo. Nếu việc sắp xếp theo ngày có thể kiểm bằng ba dòng dữ liệu đảo thứ tự, cứ gọi hàm sắp xếp. Nếu test phải làm đầy đĩa để kiểm hành vi khi ghi thất bại, hãy thử truyền hàm ghi vào. Bài 13 và 14 sẽ áp dụng ý này cho cả ứng dụng.

#### ⏸ Dừng lại — đoán trước

Cổng mới vẫn nhận đúng hai tham số. Khi thẻ bị từ chối nó ném lỗi, còn khi thu được nó trả `{ ok: true }`. Trong ba khách liên tiếp, chỉ thẻ thứ hai bị từ chối. Chuyện gì xảy ra với vòng lặp có `await` và không bắt lỗi bên trong?

- A. TypeScript từ chối gán hàm đó cho `Gateway`.
- B. Job đi vào nhánh `else`, ghi lỗi rồi thu khách thứ ba.
- C. Job thoát trước khi ghi lỗi cho khách thứ hai và bỏ luôn khách thứ ba.

### 2.3 Thay được tên hàm đã đủ chưa?

Chọn C. Lời hứa `Promise<{ ok: boolean }>` mô tả giá trị khi hoàn thành thành công. Nếu hàm bất đồng bộ ném lỗi, lời hứa bị từ chối và `await` chuyển lỗi lên bên gọi. Không có giá trị nào được gán cho `result` để đem so. Lần theo hai nhánh dưới đây để tìm đúng điểm mà kết quả của khách thứ hai ảnh hưởng tới khách thứ ba.

<svg viewBox="0 0 480 210" role="img" aria-labelledby="arch07-c-t arch07-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch07-c-t">Hai đường ra khỏi await</title><desc id="arch07-c-d">Kết quả từ chối đi tiếp tới khách thứ ba. Ngoại lệ thoát vòng lặp.</desc>
<defs><marker id="arch07-c-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" fill="currentColor" text-anchor="middle">
<rect x="144" y="7" width="192" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="240" y="33">await chargeCard</text><path d="M198 49L110 93" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-c-a)"/><path d="M282 49L370 93" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-c-a)"/><text x="114" y="67">ok: false</text><text x="367" y="67">throw</text><rect x="12" y="95" width="196" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="110" y="121">Ghi lỗi, gửi thư</text><rect x="272" y="95" width="196" height="42" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="370" y="121">Thoát khỏi job</text><path d="M110 137V159" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch07-c-a)"/><rect x="12" y="161" width="196" height="42" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="110" y="187">Khách kế tiếp</text>
</g>
</svg>

Nguyên lý thay thế Liskov (Liskov Substitution Principle, LSP) đòi bản thay thế giữ những cam kết về hành vi mà bên dùng có quyền dựa vào. Ở đây, với thẻ bị từ chối rõ ràng, job được quyền nhận `ok: false`. Hãy chạy cùng một phép thử với mọi cổng, kể cả cổng đầu tiên. Phép thử chung cho một cam kết như vậy gọi là contract test. Nó bắt được một bản ném lỗi sai lúc, dù phép kiểm kiểu vẫn qua.

Nguyên lý mở rộng mà hạn chế sửa phần đã ổn định (Open/Closed Principle, OCP) luôn cần nói rõ đang mở rộng theo hướng nào. Với yêu cầu chọn thêm cổng cùng cam kết, ta có thể viết hàm mới, đăng ký nó trong test và chọn nó lúc khởi chạy. Dùng `diff` kiểm xem `after.ts` có giữ nguyên không. Nếu cổng mới có kết quả thứ ba là “đang chờ khách xác nhận”, phải bàn lại cách job xử lý. Ép kết quả ấy vào `false` chỉ để giữ nguyên file sẽ làm tăng nhầm số lần từ chối.

## 3. Con số và một phép tính thử

Giả sử hai cổng đã viết xong. Đo đúng phần việc còn lại là chuyển từ `alpha` sang `beta` cho một lần chạy. `before.ts` và `after.ts` chứa cùng vòng lặp, còn `main.ts` có sẵn lựa chọn chạy từng bản. Mỗi bên chỉ đổi một dòng. Bảng đếm file có thay đổi theo vai trò của file, không tính công viết cổng mới hay công tách tham số ban đầu.

| Khi đổi cổng đã có | Import thẳng | Nhận qua tham số |
|---|---|---|
| File chứa luật thu tiền phải sửa | 1 | 0 |
| File khởi chạy phải sửa | 0 | 1 |
| Tổng file phải sửa | 1 | 1 |

Nếu quy trình duyệt yêu cầu đọc lại luật huỷ mỗi khi file chứa luật đổi, bốn lần đổi cổng theo cách trên sẽ chạm file ấy 4 × 1 = 4 lần ở bản trước và 4 × 0 = 0 lần ở bản sau. Hai bên đều có bốn lần sửa cấu hình trong code. Nếu đội duyệt mọi thay đổi như nhau thì đếm file chưa cho thấy tiết kiệm được phút nào.

> **Suy luận.** Bốn lần là giả thiết để tính thử. Phép đo trong lab chỉ đổi một lần ở mỗi bản. Nó cho biết nơi phải sửa và không đo thời gian duyệt.

Có một phép tính khác sát với khách hàng hơn. Mỗi người trong mẫu có đúng một kỳ đến hạn. Khi thẻ thứ hai bị từ chối đúng quy ước, số thư là 1 báo thành công + 1 báo lỗi + 1 báo thành công = 3. Nếu chỉ có một thư, cần phân biệt mất thư ở bước gửi với chưa từng gọi cổng cho khách cuối. Vì vậy lab ghi cả số lần gọi cổng lẫn số thư.

## 4. Thực hành

Dùng Node.js từ 22.18 và một shell có `diff`, `grep`, `sed`. Từ gốc repo, sao chép lab vào thư mục tạm để mọi chỉnh sửa tiếp theo chỉ tác động đến bản sao. Giữ cửa sổ này đến khi khôi phục.

```bash
cd labs/architecture/arch-07-di
LAB=$PWD
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
node main.ts before
```

```text
alpha/1200 alpha/1200 alpha/1200
active past_due active mail: 3
```

Mở `before.ts` trong thư mục `copy`. Lab chép phần lặp, xét kết quả và chọn thư từ `s1-clean/src/jobs/charge.ts`, thay SQL bằng dữ liệu trong bộ nhớ, đưa sẵn 1.200 cent cho mỗi kỳ và bỏ phần giao hàng. Hàm `map` trong `sample.ts` tạo ba gói khác nhau. Đọc dòng import đầu tiên để biết vì sao thay thẻ chỉ đổi kết quả mà không đổi được cổng.

Sang `after.ts`, so hai tên đứng sau `await` với hai tên nhận qua tham số. Chạy lần lượt job và các test.

```bash
node main.ts
npm test --silent
```

```text
alpha/1200 alpha/1200 alpha/1200
active past_due active mail: 3
alpha PASS
beta PASS
timeout: lỗi tới bên gọi, 0 lần từ chối, 0 thư
```

Mở `network.ts` để xem test dang dở ở đầu bài. Cổng dưới đây ném lỗi ngay, mô phỏng thời điểm bộ đếm giờ của thư viện đã hết. Test không đo độ dài thời gian chờ.

```ts
const timeout: Gateway = async () => { throw new Error("timeout"); };
const sent: string[] = [];
await assert.rejects(chargeDueCycles(cycles, timeout, async (_, subject) => {
  sent.push(subject);
}), /timeout/);
assert.equal(cycles[0].failed_count, 0);
assert.equal(sent.length, 0);
```

Việc lỗi thoát tới bên gọi là hành vi hiện có mà test ghi nhận. Trong hệ thống thật còn phải tra kết quả lần thu chưa rõ trước khi quyết định thu lại. Test không chứng minh có thể chạy lại an toàn.

**Đổi cổng.** Kiểm tra `pwd` vẫn kết thúc bằng `/copy`. Hai lệnh đầu thay riêng lựa chọn cổng của từng bản. Vòng lặp đếm dòng thêm trong diff của mỗi file, bỏ dòng tiêu đề bắt đầu bằng `+++`. Ở đây mỗi thay thế có đúng một dòng mới.

```bash
sed 's/alpha as chargeCard/beta as chargeCard/' "$LAB/before.ts" > before.ts
sed 's/after(cycles, alpha/after(cycles, beta/' "$LAB/main.ts" > main.ts
for f in before.ts after.ts main.ts; do
  echo "$f"
  diff -U0 "$LAB/$f" "$f" | grep -c '^+[^+]'
done
node main.ts before
node main.ts
```

```text
before.ts
1
after.ts
0
main.ts
1
beta/1200 beta/1200 beta/1200
active past_due active mail: 3
beta/1200 beta/1200 beta/1200
active past_due active mail: 3
```

**Cố ý làm hỏng.** Chỉ thay cách trả lời khi thẻ bị từ chối trong phần từ khai báo `beta` trở đi. Dòng kiểm kiểu dùng `npx` để chạy TypeScript 5.5.3, có thể cần mạng lần đầu. Node chạy file TypeScript bằng cách bỏ kiểu nên chạy được file chưa cho biết kiểm kiểu có qua hay không.

```bash
sed '/^export const beta/,$s/return { ok: false }/throw new Error("declined")/' "$LAB/services.ts" > services.ts
npx --yes -p typescript@5.5.3 tsc --strict --noEmit --allowImportingTsExtensions --target es2022 --module nodenext --skipLibCheck after.ts services.ts
echo "tsc=$?"
node main.ts
echo "job=$?"
node contract.ts
echo "contract=$?"
```

```text
tsc=0
Dừng: declined
beta/1200 beta/1200
active active active mail: 1
job=1
alpha PASS
beta FAIL: declined
contract=1
```

**Tự tìm.** Ba gói cùng hiện `active`. Dựa vào đâu biết có mấy khách đã trả tiền? Tìm nơi ghi `calls` trong `services.ts` và nơi bắt lỗi trong `main.ts` trước khi mở đáp án.

<details>
<summary>Đối chiếu thứ tự các lệnh</summary>

Cổng ghi một lần gọi trước khi nhìn thẻ. Dòng đầu thu thành công và gửi một thư. Dòng thứ hai ghi nhận lời gọi rồi ném lỗi. Khối bắt lỗi nằm ngoài cả job, nên dòng thứ ba chưa được đụng tới. Cả hai dòng sau giữ nguyên giá trị ban đầu. Chỉ biết có một lần thành công nhờ đọc cách cổng giả xử lý đúng ba thẻ này. Đếm `active` hoặc đếm `calls` đều sai.

Trong `contract.ts`, cùng hàm `contract` đưa lần lượt thẻ tốt và thẻ bị từ chối vào từng cổng. Chính lần `await` với thẻ thứ hai ném lỗi, nên test thất bại trước cả phép so `result.ok`.

</details>

**Khôi phục.** Giữ lựa chọn `beta` để chứng minh chính cách trả lỗi làm hỏng job. Chép lại file dịch vụ rồi kiểm tra có ba lượt thu, ba thư, hai dòng `PASS` và test hết giờ chờ vẫn qua.

```bash
cp "$LAB/services.ts" .
node main.ts
npm test --silent
cd "$LAB"
```

## 5. Khi nào không dùng

**Có một bản và test dùng được chính bản đó.** Nếu hàm tính tiền chỉ nhận giá và số lượng, thử bằng dữ liệu làm lộ sai số làm tròn. Giữ một hàm gọi thẳng vì thay bằng bản giả sẽ che mất phép tính đang muốn kiểm. Không cần tạo thêm interface chỉ để có một tên đi kèm mỗi hàm.

**Chỉ khác dữ liệu.** Nếu hai cửa hàng cùng dùng một cách tính và khác mỗi ngưỡng huỷ, truyền một số có kiểm tra phạm vi. Tạo hai hàm thu gần giống nhau sẽ buộc sửa cả hai khi đổi cách cộng số lần lỗi.

**Hai bên hứa hai việc khác nhau.** Một dịch vụ nhận yêu cầu để xét sau, bên kia xác nhận tiền đã về ngay. Nếu chưa thống nhất được lúc nào có quyền gửi thư đã thu tiền, hãy để hai lời gọi riêng với tên thể hiện điều chúng xác nhận. Ép cả hai qua một biến đúng sai khiến test chung chỉ kiểm được hình dạng dữ liệu.

Ngay khi nên tách, vẫn phải trả công nối các tham số, duy trì bộ test chung và kiểm từng bản với môi trường thử của nhà cung cấp. Hai thẻ mẫu chưa kiểm được sai đơn vị tiền, lỗi trễ hay chuyện một yêu cầu bị gửi hai lần. Còn dữ liệu cũ cũng có thể buộc giữ cổng trước. Nếu mã thẻ do cổng đầu phát hành chỉ có nghĩa ở đó, đổi một dòng nối hàm sẽ làm hỏng lần thu kế tiếp của khách cũ. Cần biết gói nào thuộc cổng nào và kiểm riêng một gói cũ trước khi bỏ bản đầu.

## 6. Tự kiểm

**1. Vì sao đưa cả thư viện thanh toán vào tham số vẫn có thể khiến job phải sửa khi đổi cổng?**

<details>
<summary>Đáp án</summary>

Nếu job đọc mã lỗi riêng của thư viện thì cách hiểu mã vẫn nằm trong luật thu. Hãy tìm nơi đầu tiên chuyển mã ấy thành kết quả mà cửa hàng hiểu. Khi chuyển ngay trong hàm của từng cổng, job chỉ còn dựa vào cam kết chung.

</details>

**2. Vì sao không bắt mọi ngoại lệ rồi trả `ok: false` để vòng lặp luôn chạy hết?**

<details>
<summary>Đáp án</summary>

Vì hết giờ chờ vẫn có thể đi kèm một giao dịch thành công. Đổi nó thành thẻ bị từ chối sẽ tăng bộ đếm và có thể huỷ gói. Test `network.ts` đòi thấy lỗi và bộ đếm vẫn bằng không.

</details>

**3. Vì sao số file phải sửa bằng nhau mà bản sau vẫn giải quyết được việc đầu bài?**

<details>
<summary>Đáp án</summary>

Một lần đổi mặc định chuyển từ file nghiệp vụ sang file khởi chạy. Riêng test được tự khởi chạy với cổng khác, nên không phải sửa mặc định của chương trình hay gắn cờ thử nghiệm vào luật thu.

</details>

**Ôn lại — Bài 4. Khi bỏ cổng cũ, bản vẽ hiện tại đã có tên cổng mới. Vì sao còn giữ bản ghi quyết định chọn cổng cũ?**

<details>
<summary>Đáp án</summary>

Bản vẽ cho biết hệ thống đang gọi ai. Bản ghi giữ lại bối cảnh và hệ quả của lựa chọn trước, chẳng hạn điều kiện dùng mã thẻ cũ. Đánh dấu quyết định đã được thay thế và nối sang quyết định mới để người chuyển dữ liệu lần lại được lý do.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần chọn phần nào dùng bản giả và phần nào phải chạy cùng dịch vụ thật.
- [[ds-21-idempotency]] — Đọc khi cổng mất phản hồi và bạn phải quyết định có gửi lại yêu cầu thu hay không.
- [[sd-28-payment-system]] — Đọc khi cần lần theo bằng chứng thanh toán ở nhiều thành phần sau một lần thu chưa rõ kết quả.

→ **Bài 8 — Pattern cho hành vi thay đổi** — Khi khách muốn mở lại gói đang tạm dừng, làm sao tìm đủ những quyết định phải xét lại?
