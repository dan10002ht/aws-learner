# Bài 18 — Pipeline và plugin

## 1. Bắt đầu từ ví dụ

### 1.1 Báo giá và năm khoản giảm

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**: khách mua một gói, tiệm giao cà phê nhiều lần, mỗi lần gọi là một **kỳ**. Trước khi khách mua, app hiện **báo giá** một kỳ: giá gốc, từng khoản giảm, và số tiền còn lại. Mọi số tiền tính bằng cent, là số nguyên, để không lệch vì số thập phân.

Giá gốc một kỳ là 2.000 cent. Tiệm có năm khoản giảm:

| Khoản giảm | Tên trong code | Giảm |
|---|---|---|
| Hội viên | `member` | 10%, làm tròn xuống tới cent |
| Phiếu | `coupon` | 300 cent |
| Tự lấy hàng | `pickup` | 100 cent |
| Mang hộp cũ | `refill` | 50 cent |
| Điểm thưởng | `points` | 25 cent |

Điều khoản tiệm đã gửi khách ghi rõ: **hội viên được giảm 10% trên giá gốc, sau đó mới trừ phiếu.** Theo đúng thứ tự, báo giá còn 1.325 cent.

### 1.2 Kéo một dòng lên trên, tổng đổi 30 cent

Hiện thứ tự các khoản giảm nằm cứng trong một chuỗi câu `if`, mỗi khoản một câu. Tuần tới marketing muốn chạy một **chiến dịch** mới, tức một bộ khoản giảm kèm thứ tự áp, có thêm khoản thứ sáu "ngày hội" giảm 125 cent, mà không phải nhờ dev sửa code. Nhóm thử làm một trang cấu hình cho marketing tự sắp danh sách khoản giảm của chiến dịch. Chuyện xảy ra như sau:

1. Marketing kéo dòng phiếu lên trên dòng hội viên.
2. Phiếu trừ trước: 2.000 − 300 = 1.700 cent.
3. Hội viên giảm 10% của 1.700, tức 170 cent, còn 1.530 cent.
4. Ba khoản sau trừ tổng cộng 175 cent, báo giá còn 1.355 thay vì 1.325.

Không test nào đỏ, vì test hiện có chỉ thử từng khoản trên giá gốc 2.000, và từng công thức vẫn đúng.

### 1.3 Pipeline và plugin là gì

**Pipeline là một dãy bước xử lý, trong đó kết quả của bước trước là đầu vào của bước sau.** Hình dung tờ hoá đơn chuyền qua năm người: mỗi người đọc số người trước để lại, trừ khoản của mình, ghi số mới rồi chuyền tiếp. Tên gọi kinh điển là **pipes and filters**: mỗi bước gọi là filter, đường chuyển kết quả gọi là pipe.

**Plugin là phần code bổ sung được cắm vào một chỗ mà phần lõi đã dành sẵn, gọi là điểm mở rộng, và phải theo một hợp đồng do lõi đặt ra.** Lõi là phần code ổn định, luôn chạy. Hợp đồng quy ước đầu vào, đầu ra và những gì plugin không được làm. Hình dung ổ cắm điện: nhà quy định điện áp và kiểu chân cắm, thiết bị nào đúng chuẩn cũng cắm được, nhưng cầu dao của nhà vẫn ngắt khi có chập.

Kiến trúc gồm một lõi và nhiều plugin như vậy có tên riêng là **microkernel**.

Với báo giá, lõi làm bốn việc theo thứ tự:

1. Đọc danh sách khoản giảm của chiến dịch, theo đúng thứ tự áp.
2. Với mỗi tên, tra bảng đăng ký (registry), bảng tra từ tên khoản giảm ra hàm tính.
3. Gọi hàm đó, chuyền số cent còn lại sang hàm kế tiếp.
4. Kiểm kết quả từng bước rồi ghi một dòng vào **bảng giải thích**, tức phần báo giá liệt kê từng khoản giảm cho khách xem (mục 1.1).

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

Registry trả lời câu "gặp tên `coupon` thì gọi hàm nào". Danh sách `order` trả lời câu "chiến dịch này áp khoản nào, theo thứ tự nào". Chưa thêm tên vào `order` thì hàm mới đăng ký không được gọi.

### 1.4 Pipeline khác plugin thế nào

| Pipeline | Plugin |
|---|---|
| Trả lời: các bước nối nhau theo thứ tự nào, số nào đi vào bước sau | Trả lời: ai được thêm bước, và lõi kiểm gì trước khi nhận kết quả |
| Năm câu `if` cố định đã là một pipeline | Một chỗ cho cắm đúng một khoản giảm theo mùa, chạy một mình không nối bước nào, đã là một điểm mở rộng |

Báo giá của tiệm cần cả hai: pipeline vì các khoản giảm dùng kết quả của nhau, plugin vì marketing muốn thêm khoản mới mà không sửa lõi.

### 1.5 Câu hỏi của bài này

Ai được quyền quyết định thứ tự các khoản giảm? Lõi phải kiểm gì ở mỗi kết quả plugin trả về? Và khi nào chuỗi câu `if` vẫn là lựa chọn tốt hơn?

## 2. Ý chính

**Pipeline làm rõ thứ tự các bước dùng kết quả của nhau, còn plugin cho người khác thêm bước, trong khi lõi vẫn giữ quyền quyết định thứ tự và kiểm từng kết quả.** Thứ tự là một phần của điều khoản bán hàng, không phải chi tiết cấu hình.

### 2.1 Số nào đi vào bước kế tiếp

Câu "giảm 10%" còn thiếu một dữ kiện: 10% của số nào. Hàm hội viên giảm 10% của số nó nhận được, nên chỉ giữ đúng điều khoản "trên giá gốc" khi đứng đầu. Chuyển tab để xem thanh của dòng hội viên đổi thế nào khi phiếu đi trước.

<ab-toggle data-labels="Hội viên trước|Phiếu trước">
<svg viewBox="0 0 456 185" role="img" aria-labelledby="arch18-order0-t arch18-order0-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch18-order0-t">Tính khoản giảm hội viên trước</title><desc id="arch18-order0-d">Độ dài mỗi thanh biểu diễn số cent còn lại sau bước tương ứng.</desc>
<defs><marker id="arch18-order0-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="53" y="39">Giá gốc</text><rect x="107" y="15" width="320" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="391" y="39">2.000</text>
<text x="53" y="92">Hội viên</text><rect x="107" y="68" width="288" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="359" y="92">1.800</text>
<text x="53" y="145">Phiếu</text><rect x="107" y="121" width="240" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="311" y="145">1.500</text>
</svg>
<svg viewBox="0 0 456 185" role="img" aria-labelledby="arch18-order1-t arch18-order1-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch18-order1-t">Dùng phiếu trước</title><desc id="arch18-order1-d">Độ dài mỗi thanh biểu diễn số cent còn lại sau bước tương ứng.</desc>
<defs><marker id="arch18-order1-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="53" y="39">Giá gốc</text><rect x="107" y="15" width="320" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="391" y="39">2.000</text>
<text x="53" y="92">Phiếu</text><rect x="107" y="68" width="272" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="343" y="92">1.700</text>
<text x="53" y="145">Hội viên</text><rect x="107" y="121" width="244.8" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="315.8" y="145">1.530</text>
</svg>
<ab-note>Hội viên giảm 200 cent, đúng 10% giá gốc. Phiếu trừ tiếp 300 cent, còn 1.500.</ab-note>
<ab-note>Phiếu trừ 300 trước, hội viên chỉ còn 1.700 để tính 10%, nên chỉ giảm 170 cent, còn 1.530.</ab-note>
</ab-toggle>

Vì vậy, cho người khác sắp lại danh sách chính là cho họ quyền đổi điều khoản bán hàng. Nếu marketing chỉ cần thêm khoản mới vào cuối, hãy giữ cố định năm khoản đầu theo thứ tự đã duyệt trong mọi chiến dịch, và chỉ cho thêm phía sau. Nếu một khoản thật sự phải đứng trước hội viên, lõi có thể chuyền cả giá gốc lẫn số còn lại qua từng bước: bước hội viên tính 10% trên giá gốc rồi trừ vào số còn lại, nên đứng ở đâu cũng giảm đúng 200 cent.

> **Nguồn.** Tài liệu [Pipes and Filters của Microsoft](https://learn.microsoft.com/en-us/azure/architecture/patterns/pipes-and-filters) mô tả cách chia việc thành các bước và cho phép chạy chúng trong cùng tiến trình. Bài này cho mọi bước cùng nhận và trả số cent, nên về kiểu dữ liệu thì bước nào nối với bước nào cũng khớp; còn thứ tự đúng do điều khoản bán hàng quyết định.

### 2.2 Lõi giữ gì, plugin giữ gì

Hợp đồng của một khoản giảm chặt hơn chữ ký TypeScript `(cents) => number`:

1. Kết quả là số cent nguyên, từ 0 tới số tiền trước bước đó.
2. Không đủ điều kiện giảm thì trả lại nguyên đầu vào.
3. Không làm việc gì ra bên ngoài như trừ điểm thật hay gửi thư, vì khách có thể mở đi mở lại cùng một báo giá.

Plugin chỉ nhận một con số, không nhận bảng giải thích, nên không sửa được dòng của bước trước. Lõi giữ bảng và chỉ ghi thêm dòng khi kết quả qua phép kiểm.

<svg viewBox="0 0 456 254" role="img" aria-labelledby="arch18-boundary-t arch18-boundary-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch18-boundary-t">Một bước gọi plugin trong lõi tính giá</title><desc id="arch18-boundary-d">Chỉ kết quả qua phép kiểm mới được ghi vào bảng giải thích. Kết quả sai dừng trước bước sau.</desc>
<defs><marker id="arch18-boundary-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="6" y="6" width="255" height="240" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="133" y="31">Lõi</text><rect x="30" y="48" width="205" height="36" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="132.5" y="72">Tra registry</text><path d="M235 66H303" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><rect x="305" y="48" width="141" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="375.5" y="72">Plugin</text><text x="376" y="31">Bên ngoài lõi</text><path d="M375 84V136H237" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><text x="314" y="123">số cent</text><rect x="30" y="118" width="205" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="132.5" y="142">Kiểm kết quả</text><path d="M133 154V193" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><rect x="30" y="195" width="205" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="132.5" y="219">Ghi dòng giải thích</text><path d="M235 147H280V213H303" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch18-boundary-tip)"/><rect x="305" y="195" width="141" height="36" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="375.5" y="219">Dừng báo giá</text><text x="337" y="175">sai</text><text x="173" y="180">đúng</text>
</svg>

> **Nguồn.** Mark Richards mô tả hai thành phần là hệ thống lõi và các module plugin trong [Microkernel Architecture](https://www.oreilly.com/library/view/software-architecture-patterns/9781491971437/ch03.html).

### 2.3 Plugin trả số sai, báo lỗi hoặc không trả lời

Lõi kiểm từng kết quả trước khi chuyền sang bước sau. Mỗi bước có hạn 100 ms.

```ts
// budgetMs = 100; timeout: Promise báo lỗi sau budgetMs
// started: thời điểm bắt đầu gọi bước này
const after = await Promise.race([apply(before), timeout]);
if (performance.now() - started >= budgetMs) throw expired;
if (!Number.isSafeInteger(after) || after < 0 || after > before) {
  throw new Error(name + ": số cent không hợp lệ");
}
return after;
```

- **Số sai.** Điều kiện đầu chặn cả số có phần thập phân lẫn `NaN`, giá trị "không phải số" của JavaScript. Nếu chỉ kiểm `after < 0 || after > before`, cả hai phép so với `NaN` đều cho `false`, nên `NaN` lọt sang bước sau.
- **Báo lỗi.** Lõi bắt lỗi, gắn tên bước, dừng báo giá. Bước đã chạy trước đó không được hoàn tác, và đó là lý do hợp đồng ở mục 2.2 cấm plugin trừ điểm thật.
- **Không trả lời.** `Promise.race` chọn kết quả về trước giữa hàm và đồng hồ 100 ms, nên một Promise không bao giờ xong sẽ bị cắt. Nhưng Node chạy JavaScript trên một luồng: một hàm đồng bộ lặp vô tận giữ luôn luồng đó, đồng hồ không có dịp báo, và lõi không buộc được hàm dừng.

> **Nguồn.** Tài liệu [Node.js về việc chặn vòng lặp sự kiện](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop) giải thích vì sao một luồng đang bận một việc không phục vụ được việc khác.

Vì thế hãy hỏi ai viết plugin trước khi chọn cách chạy. Hàm do chính nhóm viết và test thì gọi trực tiếp như trên. Code của bên ngoài thì phải chạy cách ly, dừng được từ bên ngoài.

## 3. Con số và một phép tính thử

Tính tay với giá gốc 2.000 cent (các bước đã có ở mục 1.2). Ba khoản sau trừ số cố định 100, 50, 25 ở cả hai cách, nên chênh 30 cent của hai bước đầu đi nguyên tới cuối.

| Số cent còn lại | Đúng thứ tự | Đảo hai dòng đầu |
|---|---:|---:|
| Sau hai bước | 1.500 | 1.530 |
| Sau năm bước | 1.325 | 1.355 |
| Thêm ngày hội giảm 125 | 1.200 | 1.230 |

Đếm số tình huống phải thử. Năm khoản, mỗi khoản bật hoặc tắt, cho 2⁵ = 32 tập lựa chọn. Giả sử bộ test thử đủ 32 tập, nhưng tự xếp các khoản theo thứ tự chuẩn trước khi tính. Khi marketing đảo thứ tự trong cấu hình, test vẫn xanh, vì nó không đọc cấu hình. Muốn bắt lỗi ở mục 1.2, test phải chạy đúng danh sách sắp phát hành và so kết quả với điều khoản.

Nếu cho kéo thả tự do cả năm khoản, riêng tập đầy đủ đã có 5 × 4 × 3 × 2 × 1 = 120 thứ tự. Giữ cố định năm khoản đầu và chỉ cho thêm vào cuối thì còn 1 thứ tự, và lỗi đảo thứ tự trong năm khoản đã duyệt không còn xảy ra được.

> **Chưa đo.** Đây là phép tính tay trên mô hình. Chưa đo thời gian báo giá hay số báo giá sai trong thực tế.

## 4. Mô hình hoá từng bước

Chiến dịch có sáu khoản theo đúng thứ tự, giá gốc 2.000 cent. Lõi chạy từng bước, kiểm rồi ghi một dòng vào bảng giải thích:

| Bước | Khoản giảm | Trước | Sau | Lõi kiểm |
|---:|---|---:|---:|---|
| 1 | Hội viên | 2.000 | 1.800 | ✓ ghi dòng |
| 2 | Phiếu | 1.800 | 1.500 | ✓ ghi dòng |
| 3 | Tự lấy hàng | 1.500 | 1.400 | ✓ ghi dòng |
| 4 | Mang hộp cũ | 1.400 | 1.350 | ✓ ghi dòng |
| 5 | Điểm thưởng | 1.350 | 1.325 | ✓ ghi dòng |
| 6 | Ngày hội | 1.325 | 1.200 | ✓ ghi dòng |

Cộng sáu khoản giảm: 200 + 300 + 100 + 50 + 25 + 125 = 800, đúng bằng 2.000 − 1.200. Ngày hội dùng mẫu "trừ khoản cố định" có sẵn trong registry: marketing chỉ điền 125 và thêm tên khoản vào cuối `order` của chiến dịch qua trang cấu hình. Không ai sửa code, lõi giữ nguyên.

**Đổi một chi tiết.** Giá chỉ còn 100 cent khi tới bước phiếu. Hàm phiếu trả 100 − 300 = −200. Lõi kiểm: −200 nhỏ hơn 0, ✗. Lõi dừng báo giá, báo "phiếu: số cent không hợp lệ", không chuyển tổng nào đi tiếp. Nếu ai đó xoá điều kiện `after < 0`, −200 vẫn là số nguyên và vẫn nhỏ hơn 100, nên lọt qua và báo giá ra −200 cent.

<details>
<summary>Vì sao lõi không tự đổi −200 thành 0 cho tiện?</summary>

Đổi thành 0 nghĩa là tiệm ngầm cho dùng một phần phiếu và bỏ phần thừa, một điều khoản chưa ai duyệt. Nếu tiệm duyệt "giảm tối đa tới 0", chính plugin phiếu thực hiện chính sách đó, còn lõi vẫn giữ phép kiểm chung để chặn plugin khác tính sai.

</details>

## 5. Khi nào không dùng

**Chỉ có hai khoản giảm cố định, luôn sửa cùng nhau.** Giữ hai câu `if` có tên rõ và một test cho cả hai. Đọc một hàm là thấy thứ tự, không phải lần từ tên sang registry.

**Mỗi đơn chỉ dùng một trong ba cách tính phí giao.** Dùng strategy như Bài 8: chọn đúng một hàm theo điều kiện rồi gọi nó. Chạy cả ba theo pipeline, mỗi bước tự đoán mình có được áp không, dễ khiến hai bước cùng tính phí.

**Chỉ cần đo thời gian của hàm tính giá.** Dùng decorator như Bài 9: một hàm bọc ngoài hàm cũ, giữ nguyên cách gọi. Đặt phép đo thành một bước trong danh sách thì tắt chiến dịch là tắt luôn phép đo.

## 6. Tự kiểm

**1. Vì sao đổi thứ tự các dòng đăng ký trong `registry` không làm đổi báo giá?**

<details>
<summary>Đáp án</summary>

Lõi đi theo danh sách `order` và tra registry theo từng tên. Nó không duyệt registry theo thứ tự đăng ký. Muốn kiểm một chiến dịch, phải chạy đúng danh sách `order` của chiến dịch đó.

</details>

**2. Vì sao chặn số âm chưa đủ bảo vệ khách là hội viên có phiếu?**

<details>
<summary>Đáp án</summary>

Cả 1.200 và 1.230 đều là số cent hợp lệ. Chỉ test so với điều khoản bán hàng, chạy cả chuỗi bước, mới biết hội viên phải được giảm trên giá gốc.

</details>

**3. Mỗi bước có hạn 100 ms. Vì sao một báo giá vẫn có thể khiến người dùng khác chờ lâu hơn thế?**

<details>
<summary>Đáp án</summary>

Hạn tính cho từng bước, nên sáu bước có thể cộng dồn tới gần 600 ms. Một hàm đồng bộ chạy mãi còn giữ luồng của Node, đồng hồ không có dịp báo, và mọi request khác phải chờ theo.

</details>

**Ôn lại — Bài 17. Màn danh sách gói của nhân viên là màn chỉ đọc, hiện giá mỗi kỳ tính từ sáng nay, và nhân viên đọc giá đó cho khách qua điện thoại. Khi khách xác nhận mua, vì sao đường ghi không lấy luôn số trên màn hình để thu tiền?**

<details>
<summary>Đáp án</summary>

Số trên màn chỉ đọc có thể đã cũ, hoặc thiếu điều kiện áp dụng như hội viên hết hạn. Đường ghi, tức phần code nhận lệnh và kiểm luật trước khi ghi, phải tính lại trên dữ liệu hiện tại. Màn hình chỉ gửi mã gói và lựa chọn của khách.

</details>

## 7. Đi sâu

- [[prog-09-modules-testing]] — chia công thức thành module và test từng hàm riêng.
- [[be-05-testing]] — khi test từng bước đều xanh mà báo giá của cả chiến dịch vẫn sai.
- [[ds-22-reliability-patterns]] — khi một bước phải gọi hệ thống khác và cần giới hạn thời gian chờ.

→ **Bài 19 — Subdomain và ngôn ngữ chung** — cùng nói "giá", marketing có thể đang nói giá chào bán còn kế toán nói số đã thu; chia việc và thống nhất cách gọi thế nào?
