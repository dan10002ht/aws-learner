# Bài 21 — Bounded context

## 1. Tình huống

Kiểu `Subscription` vừa chạm mốc ba mươi trường. Trong lúc review hàm in nhãn giao cà phê, một người khoanh cả danh sách và hỏi “Kho bắt buộc phải có những trường nào trong này?”. Người viết hàm gạch dưới địa chỉ và số túi, rồi chần chừ ở `status`. Kỳ 2 đã thu xong, nhưng đến khi kho in lại nhãn thì kỳ 3 thu lỗi và cả gói đang mang trạng thái `past_due`. Kho có được in nhãn kỳ 2 nữa không?

## ⏸ Dừng lại — đoán trước

Người phụ trách kho nói đơn đã được phép giao thì vẫn phải giao. Bạn chọn dữ liệu nào để kho nhận ra đúng việc cần làm?

- A. Mã gói và trạng thái mới nhất của gói, đọc ngay trước lúc in.
- B. Mã gói và số kỳ đã thu, ghép với thông tin giao của kho.
- C. Toàn bộ lịch thử thu tiền, để kho tự tính gói còn nợ bao nhiêu.

## 2. Cơ chế

### 2.1 Hai câu nói đều đúng về cùng một gói

Chọn B. “S7 đang nợ” trả lời câu hỏi về gói ở thời điểm này. “Đã thu tiền kỳ 2 của S7” trả lời câu hỏi về một kỳ cụ thể trong quá khứ. Đổi thứ tự in nhãn và thử thu kỳ 3 có thể đổi câu trả lời thứ nhất. Câu thứ hai vẫn đúng. Nếu dùng A, cùng một đơn mà ca sáng in được, ca chiều lại không.

Một mô hình là cách chọn ra những thông tin và quy tắc cần để giải một bài toán. Người thu tiền nhìn gói như một cam kết trả tiền định kỳ. Họ muốn biết số tiền phải thu, đã thất bại mấy lần và còn được thử tiếp không. Người giao hàng nhìn gói như chỉ dẫn đóng hàng lặp lại cho một nơi nhận. Họ cần biết lấy mấy túi, gửi đi đâu và đang thực hiện kỳ nào. Có thể chỉ vào cùng một khách trên cả hai màn hình mà không cần hai màn hình trả lời cùng một câu hỏi.

Bounded context là phạm vi trong đó một mô hình và bộ từ ngữ đi cùng nó giữ nghĩa nhất quán. **Hãy đặt ranh giới mô hình ở nơi cùng một từ bắt đầu dẫn đến những quyết định khác nhau, rồi nói rõ hai bên phải trao đổi điều gì để mỗi bên tự quyết đúng phần việc của mình.**

Thử đưa câu “gói này bị giữ lại” cho hai người. Bên Thu tiền có thể hiểu là tạm ngưng thử thẻ. Ở kho có thể là chưa tìm thấy địa chỉ mới nên giữ kiện hàng trên kệ. Thử thẻ thành công không làm địa chỉ xuất hiện. Khi ghi yêu cầu, hãy viết hẳn “ngừng thử thu” và “giữ kiện chờ xác nhận địa chỉ”. Nếu cả hai cùng gọi thao tác của mình là `hold` trong code riêng thì vẫn ổn, miễn lúc đi qua ranh giới không ai gửi mỗi chữ `hold` rồi trông chờ người kia hiểu.

Trong hình, thử che lần lượt hai khối màu. Che bên trái, kho vẫn đọc được việc phải làm từ mũi tên và dữ liệu bên phải. Che bên phải, bên thu vẫn tính được còn thiếu bao nhiêu tiền.

<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch21-a-t arch21-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch21-a-t">Hai cách nhìn gói S7</title>
<desc id="arch21-a-d">Mã gói và số kỳ nối hai mô hình. Địa chỉ ở lại kho, số lần lỗi ở lại Thu tiền.</desc>
<defs><marker id="arch21-a-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<rect x="6" y="12" width="161" height="163" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="313" y="12" width="161" height="163" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="86" y="40">Thu tiền</text>
<text x="393" y="40">Giao hàng</text>
<text x="86" y="72">S7</text>
<text x="393" y="72">S7</text>
<text x="86" y="108">1 lần lỗi</text>
<text x="86" y="141">1.890 cent</text>
<text x="393" y="108">12 Lê Lợi</text>
<text x="393" y="141">2 túi</text>
<path d="M167 85H312" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-a-m)"/>
<text x="240" y="52">Đã thu</text>
<text x="240" y="74">S7 · kỳ 2</text>
<text x="240" y="113">Paid</text>
</g>
</svg>

Subdomain là một phần vấn đề doanh nghiệp cần giải, như thu đúng tiền của khách qua từng kỳ. Như ở Bài 19, người làm nghiệp vụ vẫn mô tả được vấn đề đó khi cửa hàng dùng sổ giấy. Bounded context cho biết cách hiểu nào có hiệu lực ở đâu trong giải pháp. Khi chuyển từ sổ cũ sang phần mềm mới, cùng việc thu tiền có thể có hai mô hình cùng tồn tại. Sổ cũ chỉ biết tổng dư nợ từng khách, phần mềm mới biết kết quả từng kỳ. Chia tổng dư nợ cho giá một kỳ không cho biết chính xác khách còn nợ kỳ nào.

Module là cách gom code sau một giao diện. Service là đơn vị cung cấp chức năng qua một giao diện gọi, có thể chạy riêng. Một ứng dụng chạy trong một tiến trình vẫn có thể chứa cả hai cách hiểu về gói. Ngược lại, tách việc thử thẻ và việc gửi thư đòi tiền thành hai tiến trình chưa cho thấy chúng hiểu “đang nợ” khác nhau. Hãy mở điều kiện khiến thư được gửi và điều kiện cho phép thử lại để xem chúng có cùng dựa vào một định nghĩa hay không.

> **Nguồn.** Eric Evans mô tả phạm vi áp dụng của một mô hình ở trang 28 và yêu cầu chỉ rõ cả những chỗ mô hình tiếp xúc nhau ở trang 29 của [DDD Reference](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf). Việc dùng một mã gói và một số kỳ là lựa chọn của lab.

### 2.2 Tìm đường cắt trong những lần sửa gần đây

Lấy hai yêu cầu đã làm xong, mỗi yêu cầu có một người nghiệm thu cụ thể. Trên từng yêu cầu, khoanh câu mà người đó dùng để bác một bản làm sai. Chẳng hạn kế toán bảo “khách còn 90 cent được trừ, thu đủ 1.890 cent nữa là thu thừa”. Kho bảo “đúng địa chỉ mà thiếu khu chia hàng thì xe vẫn lấy nhầm túi”. Hai câu ấy cho ta hai test độc lập. Giờ mới mở các file đã sửa để xem vì sao test của kho phải tạo cả số tiền được trừ.

Tín hiệu thứ nhất là từ đổi nghĩa. Hỏi “đã xong chưa?” rồi thay danh từ cho chính xác. Một kỳ đã thu xong vẫn có thể chưa đóng hàng. Tín hiệu thứ hai là luật đổi độc lập. Đổi cách trừ tiền mà không ai ở kho có lý do đổi cách in nhãn là một bằng chứng. Nếu bỏ hẳn khoản phải thu vì khách được tặng một kỳ, cần hỏi lại kho có được giao không. Câu trả lời có thể buộc ta đổi cả lời nhắn giữa hai bên.

Tín hiệu tiếp theo là ai có quyền phân xử khi có ngoại lệ. Trưởng kho quyết định kiện thiếu mã khu có được lên xe. Kế toán quyết định khoản được trừ có thể dùng cho kỳ nào. Cuối cùng, xem thời điểm các quyết định thay đổi. Lịch xe có thể đổi mỗi tuần trong khi cách dùng khoản được trừ chỉ đổi lúc ra chính sách giá. Kiểm bằng lịch sử yêu cầu và lý do trong từng lần sửa. Đếm số commit cùng ngày dễ gộp nhầm hai việc chỉ vì nhóm phát hành vào thứ sáu.

| Câu hỏi khi đọc một lần sửa | Nghiêng về giữ chung | Nghiêng về tách mô hình |
|---|---|---|
| Cùng một từ có cùng phản ví dụ không? | Cả hai đều bác “đã thu” nếu mới gửi yêu cầu | Một bên nói xong, bên kia vẫn còn việc |
| Đổi luật ở đây có buộc đổi kết quả bên kia? | Cùng công thức quyết định cùng số tiền | Đổi khoản được trừ, nhãn vẫn y nguyên |
| Ai chốt ngoại lệ? | Cùng một người giải thích bằng cùng một luật | Mỗi người có quyền chốt một quyết định riêng |
| Lần nào cũng phải hẹn nhau sửa vì sao? | Quy định mới bắt cả hai đổi cùng lúc | Chỉ vì phải điền thêm trường vào test |

Ranh giới sở hữu cho biết ai duyệt, vận hành và chịu trách nhiệm khi code hỏng. Một nhóm nhỏ có thể nhận cả hai việc. Họ vẫn nên biết chỗ nào được quyết định rằng tiền đã thu đủ. Nếu tháng tới tách nhóm trực kho riêng, không có lý do gì để định nghĩa lại “đã thu”. Ở chiều ngược lại, hai nhóm cùng sửa một cách tính tiền cần thống nhất luật và cách kiểm tra dù người duyệt ở hai nơi khác nhau.

#### ⏸ Dừng lại — đoán trước

Bạn chuyển hai hàm sang hai thư mục. Cả hai vẫn nhận `Subscription` từ `model.ts`. Khi thêm trường bắt buộc `credit` cho khoản được trừ, chỗ nào cho thấy kho còn bị kéo theo?

- A. Test in nhãn phải khai báo số tiền được trừ mới dựng đủ đầu vào.
- B. Hai thư mục nằm trong cùng một repo.
- C. Hai bên vẫn gọi gói này là S7.

### 2.3 Cái gì được phép lặp?

Chọn A. Dùng chung mã S7 giúp tìm đúng chỉ dẫn giao. Dùng chung toàn bộ kiểu buộc người viết test ở kho chọn một giá trị cho `credit`. Đặt bằng 0 có vẻ vô hại cho đến khi có người hỏi liệu nhãn có phải đổi khi khoản được trừ lớn hơn 0. Việc đáng bỏ là câu hỏi về tiền ở nơi chỉ quyết định nội dung nhãn.

Đọc hình theo chiều mũi tên từ test xuống khai báo kiểu. Màu vàng đánh dấu các chỗ phải sửa khi thêm khoản được trừ. Ở nửa phải vẫn có hai nhóm test, nhưng chỉ một đường đi tới kiểu vừa đổi.

<svg viewBox="0 0 480 207" role="img" aria-labelledby="arch21-b-t arch21-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch21-b-t">Đường phụ thuộc của test</title>
<desc id="arch21-b-d">Mũi tên đi từ test đến kiểu nó phải dựng. Khi thêm credit, chỉ các test nối với kiểu đổi bị ảnh hưởng.</desc>
<defs><marker id="arch21-b-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<rect x="10" y="42" width="91" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="133" y="42" width="91" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="256" y="42" width="91" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="379" y="42" width="91" height="46" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="117" y="23">Kiểu chung</text>
<text x="363" y="23">Kiểu riêng</text>
<text x="55" y="70">Test thu</text>
<text x="178" y="70">Test giao</text>
<text x="301" y="70">Test thu</text>
<text x="424" y="70">Test giao</text>
<rect x="39" y="145" width="156" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="256" y="145" width="91" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<rect x="379" y="145" width="91" height="46" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<path d="M55 88L98 144" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M178 88L136 144" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M301 88V144" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M424 88V144" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<text x="117" y="174">model + credit</text>
<text x="301" y="174">thu + credit</text>
<text x="424" y="174">giao</text>
<path d="M240 6V200" stroke="currentColor" stroke-dasharray="4 5"/>
</g>
</svg>

Hai bên cố ý giữ hai bản của mã gói. Thu tiền gửi một thông điệp nhỏ, nghĩa là một mẩu dữ liệu có ý nghĩa đã thoả thuận giữa bên gửi và bên nhận. Ở đây tên `Paid` nói rằng đã thu đủ, còn `id` và `cycle` xác định gói và kỳ. Kho dịch “đã thu S7 kỳ 2” thành việc chuẩn bị nhãn cho kỳ ấy. Lab truyền thẳng một đối tượng trong bộ nhớ. Khi muốn tách Giao hàng thành chương trình riêng, chỉ phải thay đúng lời gọi truyền `Paid` bằng một lần gửi qua mạng hay hàng đợi; hai bên không phải đổi gì khác.

Giả sử khách đổi địa chỉ sau lúc thu. Nếu kho luôn dùng địa chỉ mới nhất, in lại có thể chuyển kiện thứ hai sang nhà mới. Nếu cửa hàng đã hứa giao theo địa chỉ lúc chốt đơn thì kho phải lưu bản địa chỉ của từng đơn ngay lúc chốt. Hỏi người chịu trách nhiệm lời hứa đó trước khi chọn. Lưu một bản sao mà không biết thời điểm nào nó còn đúng chỉ chuyển lỗi từ chỗ đọc dữ liệu sang chỗ đồng bộ.

> **Suy luận.** Trong ví dụ này, kho nhận mọi kỳ đã thu và chưa có trường hợp thu xong rồi thu hồi quyền giao. Nếu có kỳ tặng miễn phí, hãy thử diễn đạt điều kho cần là “được phép giao kỳ 2”. Phải có người chịu trách nhiệm quyết định quyền ấy kể cả khi số tiền bằng 0. Tự tạo một lần thu giả để giữ nguyên tên thông điệp sẽ làm sai lịch sử thu.

## 3. Con số và một phép tính thử

Lab thu nhỏ ba mươi trường trong tình huống xuống sáu trường để bạn đếm tay được. Mỗi lần thử bắt đầu lại từ bản gốc. Yêu cầu Thu tiền là dùng 90 cent khoản được trừ của khách cho kỳ giá 1.890 cent. Khách trả 1.800 cent thì vừa đủ. Yêu cầu Giao hàng là thêm khu B trước địa chỉ trên nhãn. Cả hai giữ nguyên ý nghĩa và nội dung của `Paid`.

Một trường được tính nếu bắt buộc có khi dựng đầu vào `Subscription`, kể cả khi hàm không đọc nó. Lab đối chiếu tên trường với các khoá trong dữ liệu test. Cặp số dưới đây luôn theo thứ tự Thu tiền rồi Giao hàng. Hai trường của thông điệp `Paid` giữ nguyên trong mọi lần thử và không tính vào cột trường. Cột file tính cả khai báo kiểu, luật và dữ liệu test có nội dung đổi. Mỗi bên có hai test. Khi kiểu đầu vào hoặc file riêng của bên nào đổi, chương trình chạy lại cả hai test của bên đó.

| Yêu cầu | Trường chung → tách | File chung → tách | Test bên kia chung → tách |
|---|---|---|---|
| Gốc | 6/6 → 4/3 | 0 → 0 | 0 → 0 |
| Trừ 90 cent | 7/7 → 5/3 | 4 → 3 | 2 → 0 |
| In khu B | 7/7 → 4/4 | 4 → 3 | 2 → 0 |

Tự tính hàng thứ hai. Ở bản chung, sáu trường cũ thêm một thành bảy. Hai bộ dữ liệu test phải điền tổng cộng 7 + 7 = 14 giá trị. Bản tách có 5 + 3 = 8 giá trị, trong đó mã gói xuất hiện hai lần. Sáu ô bớt đi đều là dữ liệu một bên điền cho đủ kiểu của bên kia. Hàm in nhãn trước và sau vẫn cần cùng số thông tin về địa chỉ.

Hai yêu cầu chạy riêng cho ra 4 + 4 = 8 lượt sửa file ở bản chung và 3 + 3 = 6 lượt ở bản tách. Nhưng nếu hai yêu cầu đi chung một lần phát hành thì phải lấy hợp hai danh sách bên dưới sẽ thấy bản chung đụng năm file, bản tách đụng sáu vì có hai file khai báo kiểu. Một nhóm luôn đổi cả hai luật cùng lúc có thể nhận thêm việc khi tách.

> **Chưa đo.** Số test chạy lại do quy tắc chọn test của lab quyết định. Nếu hệ thống luôn chạy cả bộ thì cả hai bản đều chạy hai test bên kia cho mỗi yêu cầu. Lab không đo thời gian chạy hay số lỗi lọt qua. Khi chính `Paid` đổi, phải kiểm cả nơi tạo và nơi nhận.

## 4. Thực hành

Từ gốc repo, dùng Node.js 22.18 trở lên. Chương trình tạo bản sao tạm riêng cho mỗi phép thử, thay nội dung trong đó rồi chạy test. Không cần cài thư viện.

```bash
cd labs/architecture/arch-21-bounded-context
node run.ts chung
```

```text
gốc | trường Thu/Giao 6/6 | file 0 | test bên kia 0
thu | trường Thu/Giao 7/7 | file 4 | test bên kia 2
giao-test.ts, model.ts, thu-rule.ts, thu-test.ts
giao | trường Thu/Giao 7/7 | file 4 | test bên kia 2
giao-rule.ts, giao-test.ts, model.ts, thu-test.ts
```

Mở `chung/giao-test.ts`, tìm ba giá trị liên quan đến tiền và đối chiếu với phần thân hàm trong `chung/giao-rule.ts`. Không giá trị nào trong ba giá trị đó xuất hiện ở đây.

```ts
export function label(s: Subscription, paid: Paid) {
  if (paid.id !== s.id) return null;
  return `${s.address} / ${s.bags} túi / kỳ ${paid.cycle}`;
}
```

Đọc tiếp `tach/giao.ts` và `tach/thu.ts`. Hai kiểu có cùng tên nhưng mỗi file luật import kiểu ở phía mình. Trong `tach/thu-rule.ts`, khi số tiền khớp và số lần lỗi còn dưới ngưỡng, hàm chỉ trả hai trường. Đây là phép thử thu nhỏ, dữ liệu đưa vào đã được chọn để thử thu.

```ts
export function collect(s: Subscription, cycle: number, received: number): Paid | null {
  if (s.failures >= 3 || received !== s.cents) return null;
  return { id: s.id, cycle };
}
```

Chạy bản tách rồi ghép hai hàm trong `check.ts`. Lần gọi cuối mô phỏng kho cầm kết quả kỳ 2 trong lúc trạng thái mới nhất đã phản ánh lần lỗi sau đó.

```bash
node run.ts tach
node check.ts
```

```text
gốc | trường Thu/Giao 4/3 | file 0 | test bên kia 0
thu | trường Thu/Giao 5/3 | file 3 | test bên kia 0
thu-rule.ts, thu-test.ts, thu.ts
giao | trường Thu/Giao 4/4 | file 3 | test bên kia 0
giao-rule.ts, giao-test.ts, giao.ts
kỳ 2 đã thu | gói hiện past_due | nhãn: 12 Lê Lợi / 2 túi / kỳ 2
```

**Cố ý làm hỏng.** Trong bản sao, cho nơi gọi hàm in nhãn đọc trạng thái mới nhất của gói. Giữ cửa sổ terminal này để khôi phục.

```bash
LAB=$PWD
T=$(mktemp -d)
cp -R . "$T"
cd "$T"
sed 's/const result = label/const result = current.status === "past_due" ? null : label/' "$LAB/check.ts" > check.ts
node check.ts
```

Dòng đầu in ra như sau, rồi chương trình dừng ở phép kiểm tra `Mất nhãn kỳ đã thu`.

```text
kỳ 2 đã thu | gói hiện past_due | nhãn: null
```

**Tự tìm.** Chạy lại `node run.ts tach` trong bản sao. Vì sao cả hai nhóm test vẫn qua? Tìm xem chỗ nào vừa có kết quả thu của một kỳ, vừa nhìn được trạng thái hiện tại của cả gói.

<details>
<summary>Đối chiếu đường gọi</summary>

Hai nhóm test gọi thẳng từng hàm. Điều kiện mới nằm trong `check.ts`, trước cả lời gọi `label`. Kho suy ra kỳ 2 không được giao từ một trường không nói lần lỗi thuộc kỳ nào. Giữ test ghép hai hàm với hai mốc thời gian khác nhau mới bắt được lỗi này.

</details>

**Khôi phục.** Chép lại file gốc, kiểm tra nhãn có đủ địa chỉ, số túi và kỳ 2 rồi quay lại thư mục ban đầu.

```bash
cp "$LAB/check.ts" .
node check.ts
cd "$LAB"
```

## 5. Khi nào không dùng

**Chỉ khác số cột hiển thị.** Nếu màn danh sách và màn chi tiết cùng hiểu “đã thu”, cùng lấy từ một lần ghi và chỉ khác số cột, cho câu truy vấn chọn đúng cột cần đọc. Tạo hai mô hình nghiệp vụ ở đây buộc nhóm giải thích hai lần cùng một phép tính dù chưa tìm ra trường hợp nào hai màn phải quyết định khác nhau.

**Chỉ khác cách gọi.** Nhân viên quầy gọi “mã hội viên”, kho gọi “mã khách”. Thử với một khách có hai gói, một khách đổi số điện thoại và một khách ngừng mua. Nếu cả hai luôn tìm cùng người bằng cùng mã và cùng cách cấp mã, ghi hai tên vào bảng thuật ngữ rồi chọn một tên trong code. Thêm bước đồng bộ dễ tạo ra khách có mã ở quầy mà kho chưa biết.

**Cắt nhỏ hơn quyết định.** Nếu tách số tiền phải thu, khoản được trừ và số tiền còn thiếu ra ba nơi, thử đổi thứ tự áp dụng giảm giá. Nếu cả ba phải đổi và cùng xác nhận một kết quả trên một biên lai, gom phép tính về một hàm với một bộ test. Mỗi lần sửa phải lần qua ba nơi để giải thích một con số là dấu hiệu nên ghép lại.

Ngay cả khi tách đúng, cần kiểm kê gói cũ trước khi bật đường mới. Một dòng `past_due` thiếu lịch từng kỳ không đủ để dựng danh sách đơn phải giao. Đối chiếu với biên lai và đơn cũ, đưa trường hợp thiếu bằng chứng cho người có quyền xác nhận. Sau khi chuyển, vẫn phải phát hiện mã gói chưa có chỉ dẫn giao và có người xử lý khi kho nhận thông tin chậm. Đó là công việc lâu dài đi kèm hai bản dữ liệu.

## 6. Tự kiểm

**1. Vì sao chuyển hai hàm sang hai service vẫn có thể khiến kho phải sửa test khi kế toán thêm khoản được trừ?**

<details>
<summary>Xem đáp án</summary>

Nếu cả hai dựng cùng một kiểu gói có trường bắt buộc mới thì nơi chạy hàm không thay đổi yêu cầu về đầu vào. Mở dữ liệu test của kho để kiểm xem nó còn phải chọn số tiền hay không.

</details>

**2. Vì sao chỉ gửi mã gói khi thu thành công vẫn thiếu dù mã ấy là duy nhất?**

<details>
<summary>Xem đáp án</summary>

Một gói có nhiều kỳ. Mã S7 cho biết dùng chỉ dẫn giao nào, còn số kỳ cho biết đang thực hiện lần giao nào. Đọc kỳ mới nhất có thể nhảy sang kỳ 3 khi kho in lại kỳ 2.

</details>

**3. Vì sao số lượt sửa file giảm mà số file khác nhau phải sửa có thể tăng?**

<details>
<summary>Xem đáp án</summary>

Hai thay đổi ở bản chung đều chạm cùng file kiểu và hai file test. Khi gộp danh sách, mỗi file chỉ tính một lần. Bản tách có hai file kiểu riêng nên hợp hai danh sách dài hơn.

</details>

**Ôn lại — Bài 19. Khi lập bảng thuật ngữ, vì sao cần thêm một phản ví dụ cho “kỳ đã thanh toán”?**

<details>
<summary>Xem đáp án</summary>

Một phản ví dụ là ca trông giống nhưng phải cho kết luận khác, như nhãn đã in mà túi còn trên bàn ở Bài 19. Với “kỳ đã thanh toán”, dùng ca cổng đã nhận yêu cầu nhưng chưa trả lời. Đưa ca này cho người viết code và người nghiệm thu sẽ lộ ra ngay nếu họ đang dùng hai nghĩa khác nhau.

</details>

## 7. Đi sâu

- [[msg-16-cqrs]] — Đọc khi hai màn cần hai cách đọc dữ liệu và bạn muốn kiểm tra có thật sự cần hai mô hình nghiệp vụ riêng.
- [[sd-27-hotel-reservation]] — Đọc khi muốn thử phân biệt phòng còn bán được với phòng đã sẵn sàng đón khách.
- [[msg-17-saga-outbox]] — Đọc khi cần chuyển thông tin đã thu sang tiến trình khác và lo thông tin bị mất sau lúc lưu.

→ **Bài 22 — Context map và anti-corruption layer** — Khi cổng thanh toán quyết định tên và nghĩa từng trạng thái, ai sẽ dịch chúng thành kết quả mà Thu tiền có thể dùng?
