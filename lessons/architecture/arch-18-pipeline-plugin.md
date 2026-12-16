# Bài 18 — Pipeline và plugin

## 1. Tình huống

Bảng tính giá cà phê có năm dòng giảm trừ, cuối bảng còn 1.325 cent. Người phụ trách marketing kéo dòng phiếu giảm 300 cent lên trên dòng giảm 10% cho hội viên, tổng nhảy thành 1.355 cent. Cả hai công thức vẫn đúng khi thử riêng trên giá gốc 2.000 cent. Tuần tới marketing muốn tự thêm dòng thứ sáu cho ngày hội cà phê mà không phải nhờ người viết hàm tính giá sửa giúp. Bạn sẽ cho họ thay đổi những gì và giữ lại quyết định nào trong code?

## ⏸ Dừng lại — đoán trước

Điều khoản đã gửi khách ghi “hội viên được giảm 10% giá gốc, sau đó dùng phiếu”. Test nào bắt được lỗi kéo nhầm dòng?

- A. Kiểm tra riêng hội viên còn 1.800 cent và riêng phiếu còn 1.700 cent.
- B. Bật cả hai, kiểm tra dòng đầu còn 1.800 cent và dòng thứ hai còn 1.500 cent.
- C. Bật cả hai, kiểm tra tổng nhỏ hơn giá gốc và không âm.

## 2. Cơ chế

### 2.1 Số tiền nào đi vào dòng tiếp theo?

Chọn B. Câu “giảm 10%” còn thiếu một dữ kiện, đó là 10% của số nào. Nếu dùng phiếu trước, đến lượt hội viên chỉ còn 1.700 cent để tính phần giảm. Kết quả 1.530 cent vẫn qua phép kiểm C. Còn A có thể chạy xanh ngay cả khi chưa có ai viết đoạn nối hai phép tính.

Đổi thứ tự rồi xem thanh ngay trên bước hội viên để tìm số tiền dùng tính khoản giảm.

<ab-toggle data-labels="Hội viên trước|Phiếu trước">
<svg viewBox="0 0 456 185" role="img" aria-labelledby="arch18-order0-t arch18-order0-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch18-order0-t">Tính ưu đãi hội viên trước</title><desc id="arch18-order0-d">Độ dài mỗi thanh biểu diễn số cent còn lại sau bước tương ứng.</desc>
<defs><marker id="arch18-order0-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="53" y="39">Ban đầu</text><rect x="107" y="15" width="320" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="391" y="39">2000</text>
<text x="53" y="92">Hội viên</text><rect x="107" y="68" width="288" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="359" y="92">1800</text>
<text x="53" y="145">Phiếu</text><rect x="107" y="121" width="240" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="311" y="145">1500</text>
</svg>
<svg viewBox="0 0 456 185" role="img" aria-labelledby="arch18-order1-t arch18-order1-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch18-order1-t">Dùng phiếu trước</title><desc id="arch18-order1-d">Độ dài mỗi thanh biểu diễn số cent còn lại sau bước tương ứng.</desc>
<defs><marker id="arch18-order1-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="53" y="39">Ban đầu</text><rect x="107" y="15" width="320" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="391" y="39">2000</text>
<text x="53" y="92">Phiếu</text><rect x="107" y="68" width="272" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="343" y="92">1700</text>
<text x="53" y="145">Hội viên</text><rect x="107" y="121" width="244.8" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="315.8" y="145">1530</text>
</svg>
<ab-note>Hội viên được giảm trên toàn bộ giá gốc. Khoản 300 cent giữ nguyên khi chuyển xuống dòng thứ hai.</ab-note>
<ab-note>Phiếu làm căn cứ tính phần trăm nhỏ đi 300 cent. Vì thế phần giảm cho hội viên hụt 30 cent.</ab-note>
</ab-toggle>

Một pipeline là dãy bước xử lý mà kết quả của bước trước trở thành đầu vào của bước kế. Trong cách gọi pipes and filters, filter là bước thực hiện một việc, pipe là đường chuyển kết quả. Ở đây mỗi bước nhận một số nguyên cent và trả số nguyên cent còn lại. Biến `cents` trong một vòng lặp đã đủ để chuyển kết quả.

**Pipeline làm rõ thứ tự phối hợp các bước, còn kiến trúc microkernel giao cho một lõi ổn định việc gọi và kiểm tra các plugin theo hợp đồng tại điểm mở rộng.**

Năm hàm gọi nối tiếp theo thứ tự cố định đã tạo thành pipeline. Nếu ứng dụng chỉ cho cắm đúng một cách định dạng hoá đơn vào chỗ in, ta có một điểm mở rộng dù không có chuỗi giảm giá nào.

> **Nguồn.** Tài liệu [Pipes and Filters của Microsoft](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters) mô tả cách chia việc thành các bước và cho phép chạy chúng trong cùng tiến trình. Lab chọn một kiểu đầu vào và đầu ra chung cho mọi bước để có thể ghép lại. Những chuỗi có kiểu khác nhau ở từng đoạn chỉ cần đầu ra trước tương thích với đầu vào sau.

So hai dòng trong `truoc.ts`. Vị trí các câu `if` cố định thứ tự, dù mảng `enabled` do người gọi đưa vào được sắp thế nào.

```ts
  if (enabled.includes("member")) cents -= Math.floor(cents / 10);
  if (enabled.includes("coupon")) cents -= 300;
```

Cách này có một ưu điểm đáng giữ. Người đọc nhìn ngay ra hội viên đi trước. Khi chuyển sang danh sách cấu hình, ta đã chuyển quyền thay đổi một điều khoản bán hàng cho người sắp danh sách. Nếu họ chỉ được phép chọn phiếu, hãy cho chọn phiếu và giữ thứ tự ở mẫu chiến dịch đã duyệt. Đưa cả danh sách cho người dùng kéo thả sẽ thay đổi quyền của họ dù mọi hàm tính tiền giữ nguyên.

Hàm `member` giảm một phần mười của số nhận được. Nó thực hiện đúng lời hứa “giá gốc” nhờ đứng đầu. Nếu một khoản khác buộc phải đi trước, có thể phải truyền cả giá gốc lẫn số còn lại qua từng bước và chỉ cho đổi số còn lại.

### 2.2 Một nơi tìm công thức, một nơi quyết định thứ tự

Trong microkernel, lõi giữ những việc ứng dụng luôn cần làm. Plugin là phần bổ sung được gọi tại một vị trí lõi đã dành sẵn, gọi là điểm mở rộng. Với báo giá này, điểm đó cho phép đề xuất số tiền sau một khoản giảm. Lõi vẫn quyết định có nhận đề xuất, có được đi tiếp và ghi gì vào bảng giải thích.

> **Nguồn.** Mark Richards mô tả hai thành phần là hệ thống lõi và các module plugin trong phần Topology của [Microkernel Architecture](https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ch03.html). Cách dùng tên, kiểm số cent và giới hạn thời gian dưới đây là lựa chọn của lab.

Mở `campaign.ts`. Registry là bảng tra tên ra hàm thực hiện. Nó trả lời “nếu gặp `coupon` thì gọi hàm nào?”. Danh sách `order` trả lời “chiến dịch này áp dụng những gì, theo thứ tự nào?”. Đăng ký một hàm mới chỉ làm cho nó có thể được chọn. Nếu chưa thêm tên vào `order` thì giá không đổi.

```ts
export const registry = new Map<string, Discount>([
  ["member", (cents) => cents - Math.floor(cents / 10)],
  ["coupon", (cents) => cents - 300],
  ["pickup", (cents) => cents - 100],
  ["refill", (cents) => cents - 50],
  ["points", (cents) => cents - 25],
]);

export const order = ["member", "coupon", "pickup", "refill", "points"];
```

Kiểu `Discount` trong `core.ts` cho phép trả ngay hoặc trả một `Promise`, tức kết quả sẽ có sau. Hợp đồng nghiệp vụ chặt hơn chữ ký TypeScript. Đơn vị là cent. Giá mới phải là số nguyên biểu diễn chính xác được trong miền số nguyên an toàn của JavaScript, từ 0 tới số tiền trước bước ấy. Không đủ điều kiện giảm thì trả lại đầu vào. Bước giảm không tự trừ điểm thật, gửi thư hay thu thẻ vì người dùng có thể xem đi xem lại cùng một báo giá.

Nếu nhận cả mảng vết, plugin có thể sửa dòng trước rồi trả một tổng trông hợp lệ. Ở đây nó chỉ nhận một con số. Lõi giữ mảng và chỉ ghi dòng khi kết quả hợp lệ.

```ts
  const lines: Line[] = [];
  for (const { name, apply } of steps) {
    const before = cents;
    cents = await runStep(name, apply, before, budgetMs);
    lines.push({ name, before, after: cents });
  }
  return { cents, lines };
```

Trước vòng lặp, `quote` từ chối tên lặp trong `order` rồi tra toàn bộ tên. Nếu viết sai tên cuối, chưa bước nào chạy.

<svg viewBox="0 0 456 254" role="img" aria-labelledby="arch18-boundary-t arch18-boundary-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch18-boundary-t">Một lượt gọi plugin trong lõi tính giá</title><desc id="arch18-boundary-d">Chỉ kết quả qua kiểm tra mới nối vào vết tính. Kết quả sai dừng trước bước sau.</desc>
<defs><marker id="arch18-boundary-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="6" y="6" width="255" height="240" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="133" y="31">Lõi tính giá</text><rect x="30" y="48" width="205" height="36" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="132.5" y="72">Chọn theo tên</text><path d="M235 66H303" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><rect x="305" y="48" width="141" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="375.5" y="72">Plugin</text><text x="376" y="31">Bên ngoài lõi</text><path d="M375 84V136H237" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><text x="314" y="123">cent</text><rect x="30" y="118" width="205" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="132.5" y="142">Kiểm kết quả</text><path d="M133 154V193" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><rect x="30" y="195" width="205" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="132.5" y="219">Ghi thêm một dòng</text><path d="M235 147H280V213H303" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><rect x="305" y="195" width="141" height="36" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="375.5" y="219">Dừng báo giá</text><text x="337" y="175">sai</text><text x="173" y="180">đúng</text>
</svg>

Mũi tên đi ra chỉ cần mang số tiền hiện tại. Chiều về đi qua phép kiểm trước khi chạm vào bảng giải thích. Thử đưa phiếu 300 cent vào một giỏ còn đúng 100 cent.

#### ⏸ Dừng lại — đoán trước

Cửa hàng chưa duyệt cách xử lý phần phiếu thừa. Plugin trả −200 cent. Lõi nên làm gì để tránh tự đặt thêm điều khoản?

- A. Đổi kết quả thành 0 và coi như dùng hết phiếu.
- B. Bỏ qua phiếu, trả báo giá 100 cent như bình thường.
- C. Dừng báo giá, báo bước bị lỗi và không chuyển tổng sang phần thu tiền.

### 2.3 Trả kết quả sai, ném lỗi và không trả lời

Chọn C. A ngầm quyết định có thể dùng một phần phiếu. B thu nhiều hơn điều khách đang trông đợi. C buộc người phụ trách chương trình chọn chính sách rồi mới đưa nó vào công thức. Nếu họ duyệt cho giảm tối đa đến 0, chính plugin phiếu cần thực hiện chính sách đó. Lõi vẫn giữ điều kiện chung để chặn một plugin khác tính sai.

Đọc `runStep` trong `core.ts`. Điều kiện cuối cũng bắt số lẻ và `NaN`, giá trị đặc biệt biểu thị kết quả không phải số. Nếu chỉ so nhỏ hơn 0 hoặc lớn hơn đầu vào thì cả hai phép so với `NaN` đều sai, nên nó có thể trôi tới bước sau.

```ts
    const after = await Promise.race([apply(before), timeout]);
    if (performance.now() - started >= budgetMs) throw expired;
    if (!Number.isSafeInteger(after) || after < 0 || after > before) {
      throw new Error(name + ": số cent không hợp lệ");
    }
    return after;
```

Khi plugin ném lỗi hoặc trả một Promise bị từ chối, `catch` thêm tên bước và giữ lỗi gốc trong `cause`. Người gọi chỉ nhận lỗi. Dừng vòng lặp sẽ không hoàn lại điểm nếu bước trước đã tự trừ điểm thật.

Với một Promise cứ chờ mãi, `Promise.race` nhận lỗi khi đồng hồ báo quá hạn. Khối `finally` dọn đồng hồ khi thoát. Hết thời gian chờ không huỷ công việc bên ngoài.

Còn khi hàm đồng bộ cứ tính mãi thì sao? JavaScript phải gọi `apply(before)` để tạo mảng đối số trước khi gọi `Promise.race`. Nếu hàm giữ luồng chạy, bộ hẹn giờ cũng chưa có dịp xử lý. Phép so thời gian sau đó có thể loại một kết quả trả muộn nhưng không thể buộc hàm đang chạy phải dừng.

> **Nguồn.** Tài liệu [Node.js về việc chặn vòng lặp sự kiện](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop) giải thích vì sao một luồng bận với một việc không thể phục vụ các việc khác. Test quá hạn trong lab dùng lời hứa không hoàn tất, vẫn nhường luồng cho đồng hồ.

Vì thế hãy hỏi ai viết plugin trước khi chọn cách chạy. Với hàm do cùng nhóm đọc và kiểm thử, có thể gọi trực tiếp như lab. Nếu marketing chỉ thay mức giảm, cho họ chọn mẫu đã duyệt và điền con số có giới hạn. Nếu cần chạy code của bên ngoài, dùng môi trường cách ly có giới hạn tài nguyên và quyền truy cập, có thể dừng từ bên ngoài, chỉ trao đổi dữ liệu cần thiết.

## 3. Con số và một phép tính thử

Tính tay hai dòng đầu với giá 2.000 cent. Hội viên trước thì giảm 200, sau đó dùng phiếu 300, còn 1.500. Phiếu trước thì còn 1.700, hội viên giảm 170, còn 1.530. Ba khoản sau cùng trừ 100, 50 và 25 ở cả hai cách. Chênh lệch 30 cent đi nguyên tới cuối bảng.

| Kết quả tính bằng cent | Đúng thứ tự | Đảo hai dòng đầu |
|---|---:|---:|
| Sau hai bước | 1.500 | 1.530 |
| Sau năm bước | 1.325 | 1.355 |
| Thêm dòng ngày hội giảm 125 | 1.200 | 1.230 |

Với 2.009 cent, lấy phần nguyên của 200,9 để giảm thì còn 1.809. Nếu lấy phần nguyên của 2.009 × 0,9 thì còn 1.808. Vị trí làm tròn làm lệch một cent.

Với năm lựa chọn bật hoặc tắt độc lập, có 2⁵ = 32 tập lựa chọn. Lab giữ thứ tự chuẩn, thử mỗi tập ở hai giá trên, tổng cộng 64 phép so giữa chuỗi `if` và pipeline. Cả 64 đều có thể qua sau khi ai đó đảo thứ tự trong cấu hình vì bộ so tự dựng danh sách theo thứ tự chuẩn. Do đó phải gọi thêm chính danh sách sắp phát hành để đối chiếu với điều khoản.

> **Suy luận.** Nếu cho kéo thả cả năm bước đang bật, riêng tập đầy đủ có 5 × 4 × 3 × 2 × 1 = 120 thứ tự. Marketing chỉ cần thêm một dòng ở cuối thì giữ cố định năm dòng đầu sẽ loại được cả một nhóm lỗi mà không cần viết test cho mọi hoán vị.

## 4. Thực hành

Dùng Node.js từ 22.18, chạy ở gốc repo.

```bash
cd labs/architecture/arch-18-pipeline
npm run -s truoc
```

```text
Tổng (cent) 1325
```

Mở `truoc.ts` và chỉ ra chỗ quyết định phiếu đứng sau hội viên. Sau đó tìm chữ `coupon` trong `core.ts`. Lõi không có chữ này. Mở `campaign.ts` để tìm nơi giữ quyết định tương ứng, rồi chạy bản sau và bộ kiểm.

```bash
npm run -s sau
npm test -s
```

```text
member 2000 - 200 = 1800
coupon 1800 - 300 = 1500
pickup 1500 - 100 = 1400
refill 1400 - 50 = 1350
points 1350 - 25 = 1325
Tổng (cent) 1325
Khớp 64 phép so với bản trước.
member 1800
coupon 1700
Theo thứ tự đã chọn 1325
Đã chặn kết quả sai, lỗi và quá hạn trước bước tiếp.
```

Bản đầu in một tổng, bản sau in thêm năm dòng. Cộng các khoản giảm được 675, đúng bằng 2.000 trừ 1.325. Trong `verify.ts`, hàm `rejectBad` đặt thêm một bước phía sau bước hỏng để xem nó có bị gọi nhầm không.

Tạo bản sao để thêm dòng thứ sáu. So hai file để biết có cần sửa lõi khi thêm `festival` hay không.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
patch -p1 < sixth.patch
diff -u "$LAB/core.ts" core.ts && echo 'Lõi giữ nguyên'
diff -u "$LAB/campaign.ts" campaign.ts
```

```text
Lõi giữ nguyên
```

Lệnh `diff` thứ hai trả mã 1 vì có khác biệt. Đây là các dòng thay đổi trong kết quả.

```diff
+  ["festival", (cents) => cents - 125],
```

```diff
-export const order = ["member", "coupon", "pickup", "refill", "points"];
+export const order = ["member", "coupon", "pickup", "refill", "points", "festival"];
```

Chỉ `campaign.ts` đổi. Công thức mới vẫn cần người viết TypeScript. Để marketing tự làm, có thể cho họ chọn mẫu “trừ khoản cố định”, nhập 125 và xem trước. Lab chưa có giao diện này.

```bash
node sau.ts
node verify.ts --six
```

```text
member 2000 - 200 = 1800
coupon 1800 - 300 = 1500
pickup 1500 - 100 = 1400
refill 1400 - 50 = 1350
points 1350 - 25 = 1325
festival 1325 - 125 = 1200
Tổng (cent) 1200
```

**Thử làm sai thứ tự.** Ngay trong bản sao vừa thêm ngày hội, đổi chỗ `"member"` và `"coupon"` chỉ ở mảng `order`. Chạy lại hai lệnh trên. Khoanh dòng đầu tiên mà khoản giảm của cùng một plugin thay đổi. Vì sao kiểm riêng từng plugin vẫn qua?

<details>
<summary>Xem phần đầu của hai lần chạy</summary>

```text
coupon 2000 - 300 = 1700
member 1700 - 170 = 1530
```

```text
Khớp 64 phép so với bản trước.
member 1800
coupon 1700
Theo thứ tự đã chọn 1230
```

Phiếu vẫn trừ 300. Hội viên chỉ trừ 170 vì đầu vào đã đổi. Phép so tổng của chiến dịch thất bại với `1230 !== 1200`. Điều kiện giá không âm không thể nhận ra hai công thức hợp lệ bị ghép sai thứ tự.

</details>

**Thử bỏ kiểm tra của lõi.** Khôi phục chiến dịch năm bước rồi thử dùng riêng phiếu cho giỏ 100 cent.

```bash
cp "$LAB/campaign.ts" campaign.ts
node negative.ts
```

```text
coupon: không thể tính giá
```

Trong `core.ts` của bản sao, xoá đúng đoạn `after < 0 ||` trong `runStep`. Chạy `node negative.ts` và `npm test -s`. Trước khi đọc tiếp, tìm điều kiện nào còn đúng với −200 để giải thích vì sao giá đó lọt qua.

<details>
<summary>Đối chiếu kết quả và lỗi test</summary>

```text
Tổng (cent) -200
```

−200 là số nguyên an toàn và nhỏ hơn 100. Test dừng với `Missing expected rejection.` khi plugin thử nghiệm trả −1. Kiểm ngay sau từng bước giúp chỉ đúng nơi phát sinh giá âm.

</details>

Chép lại lõi từ bản gốc. Kiểm tra phiếu bị chặn và bộ kiểm chạy tới dòng cuối rồi quay về.

```bash
cp "$LAB/core.ts" core.ts
node negative.ts
npm test -s
cd "$LAB"
```

## 5. Khi nào không dùng

Đọc yêu cầu thay đổi gần nhất rồi đối chiếu với bốn câu hỏi sau.

| Câu hỏi | Giữ cách đơn giản | Nên cân nhắc tách |
|---|---|---|
| Có bao nhiêu cách tính cùng chạy? | Chọn đúng một cách | Nhiều bước dùng kết quả của nhau |
| Thứ tự thay đổi ở đâu? | Cố định trong một hàm ngắn | Khác theo chiến dịch, cần giải thích từng dòng |
| Ai thêm cách tính? | Cùng người sửa hàm | Nhóm khác cần điểm mở rộng đã cam kết |
| Người cấu hình cần viết công thức? | Chỉ nhập mức giảm vào mẫu | Có thuật toán mới cần kiểm và cô lập |

Nếu chỉ có hai ưu đãi cố định và chúng luôn được sửa cùng nhau, giữ hai câu `if` có tên rõ và một test cho cả hai. Đọc một hàm là thấy thứ tự, trong khi dùng registry phải lần từ tên đến cấu hình và hàm thực hiện.

Nếu mỗi khách chỉ dùng một trong ba cách tính phí giao hàng, chọn một strategy như Bài 8. Chạy cả ba rồi buộc từng bước tự đoán mình có được áp dụng hay không khiến hai bước có thể cùng tính phí cho một đơn.

Nếu chỉ cần đo thời gian trước và sau lời gọi tính giá, dùng decorator như Bài 9. Nó bọc hàm cũ và giữ cách gọi của người dùng. Biến việc đo thành một dòng khuyến mãi làm người cấu hình có thể bỏ mất phép đo khi tắt chiến dịch.

Ngay cả khi cần plugin, vẫn phải duy trì hợp đồng cho những chiến dịch cũ. Nếu tháng sau đổi cách làm tròn, lấy cấu hình hôm nay chạy với công thức mới có thể không giải thích được hoá đơn cũ. Hãy giữ vết đã chốt cùng phiên bản công thức và thứ tự khi báo giá.

## 6. Tự kiểm

**1. Vì sao đổi thứ tự đăng ký trong `Map` có thể không làm đổi tổng?**

<details>
<summary>Đáp án</summary>

Với các tên khác nhau, lõi tra theo từng tên trong `order`. Nó không duyệt các cặp theo thứ tự thêm vào bảng. Muốn kiểm chiến dịch, phải chạy đúng mảng đã chọn.

</details>

**2. Vì sao chặn số âm chưa đủ để bảo vệ khách có phiếu giảm giá?**

<details>
<summary>Đáp án</summary>

Cả 1.200 và 1.230 đều hợp lệ về miền giá trị. Chỉ phép kiểm dựa trên điều khoản bán hàng mới biết hội viên phải được giảm trên giá gốc. Cần kiểm cả bước phối hợp.

</details>

**3. Vì sao đặt hạn 100 ms vẫn có thể khiến người dùng khác phải chờ lâu hơn?**

<details>
<summary>Đáp án</summary>

Đó là hạn cho từng bước. Nhiều bước có thể cộng dồn thời gian. Một hàm đồng bộ giữ luồng còn khiến đồng hồ chưa được xử lý. Cần phân biệt hạn của cả báo giá với khả năng dừng công việc đang chạy.

</details>

**Ôn lại — Bài 17. Màn danh sách hiển thị giá ưu đãi sáng nay. Khi khách xác nhận mua, vì sao không dùng luôn số trên màn hình để thu?**

<details>
<summary>Đáp án</summary>

Mô hình đọc có thể thiếu điều kiện áp dụng hoặc đã cũ. Đường ghi phải kiểm lại dữ liệu có thẩm quyền, kể cả cam kết giữ giá nếu đã có báo giá còn hiệu lực. Màn hình chỉ gửi thông tin nhận diện cần thiết.

</details>

## 7. Đi sâu

- [[prog-09-modules-testing]] — Đọc khi muốn chia công thức thành module và thử từng hàm riêng.
- [[be-05-testing]] — Đọc khi test từng bước đều qua mà báo giá của cả chiến dịch vẫn sai.
- [[ds-22-reliability-patterns]] — Đọc khi một bước cần gọi hệ thống khác và phải giới hạn thời gian chờ.

→ **Bài 19 — Subdomain và ngôn ngữ chung** — Cùng nói “giá”, marketing có thể đang nói giá chào bán còn kế toán nói số đã thu. Ta chia công việc và thống nhất cách gọi với từng nhóm thế nào?
