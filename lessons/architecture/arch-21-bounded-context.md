# Bài 21 — Bounded context

## 1. Bắt đầu từ ví dụ

### 1.1 Tiệm cà phê, phần Thu tiền và phần Giao hàng

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**. Khách mua một gói, tiệm giao cà phê 6 lần, mỗi lần gọi là một **kỳ**. App có hai phần việc lớn:

- **Thu tiền** (kế toán phụ trách): đến hạn thì thu tiền kỳ đó qua cổng thanh toán. Thu lỗi thì gói chuyển sang trạng thái đang nợ (`past_due`), lần sau thử thu lại. Đang bình thường thì gói ở trạng thái `active`.
- **Giao hàng:** với mỗi kỳ đã thu tiền, in nhãn ghi địa chỉ và số túi, đóng hàng rồi gửi đi.

Người phụ trách giao hàng đặt một luật:

> Kỳ nào đã thu tiền thì phải được giao, kể cả khi một kỳ sau đó thu lỗi.

### 1.2 Kỳ đã trả tiền mà không in lại được nhãn

Cả hai phần dùng chung một kiểu dữ liệu cho gói. Hàm in nhãn chỉ in khi gói đang `active`.

```ts
type Subscription = {
  id: string;                       // mã gói, ví dụ "S7"
  status: "active" | "past_due";    // Thu tiền dùng
  failures: number;                 // số lần thu lỗi, Thu tiền dùng
  cents: number;                    // giá mỗi kỳ, Thu tiền dùng
  address: string;                  // Giao hàng dùng
  bags: number;                     // số túi mỗi kỳ, Giao hàng dùng
};
```

1. Kỳ 2 của gói S7 thu tiền thành công. Giao hàng in nhãn kỳ 2.
2. Nhãn bị nhoè, người đóng hàng cần in lại.
3. Trong lúc đó, kỳ 3 thu lỗi. Gói S7 chuyển sang `past_due`.
4. In lại nhãn kỳ 2: hàm thấy gói không còn `active` nên từ chối. Kỳ 2 đã trả tiền nhưng không giao được, trái luật ở 1.1.

Một tuần sau có chuyện thứ hai. Kế toán thêm trường bắt buộc `credit`, tức **khoản được trừ**: số tiền khách được trừ vào kỳ tới. Mọi test của Giao hàng phải dựng một `Subscription` đầy đủ, nên phải điền thêm số tiền, dù việc in nhãn không dính gì tới tiền.

### 1.3 Bounded context là gì

Trước hết cần một từ. Muốn phần mềm giải một bài toán, ta chọn ra những khái niệm và luật cần thiết. Tập lựa chọn đó gọi là **mô hình** (model). Thu tiền nhìn gói như một cam kết trả tiền: giá, số lần lỗi, có được thử tiếp không. Giao hàng nhìn gói như một chỉ dẫn đóng hàng: gửi đâu, mấy túi, kỳ nào.

**Bounded context là một vùng trong phần mềm mà bên trong nó một mô hình và bộ từ đi kèm giữ đúng một nghĩa.** Ra khỏi vùng đó, cùng một chữ có thể mang nghĩa khác.

Hình dung tiệm có hai phòng, mỗi phòng một quyển sổ. Cả hai sổ đều ghi "S7", nhưng sổ kế toán có cột tiền và số lần lỗi, sổ giao hàng có cột địa chỉ và số túi. Hai phòng không đọc sổ của nhau. Khi kế toán thu xong một kỳ, họ gửi sang một tờ phiếu ghi đúng một điều đã thoả thuận.

Trong app, tờ phiếu đó là một **thông điệp**: một mẩu dữ liệu nhỏ có tên và nghĩa mà hai bên đã thống nhất. Cơ chế đi như sau:

1. Thu tiền giữ gói theo mô hình của mình: `id`, `status`, `failures`, `cents`.
2. Giao hàng giữ gói theo mô hình của mình: `id`, `address`, `bags`.
3. Thu xong kỳ 2, Thu tiền gửi thông điệp `Paid` gồm hai trường: mã gói S7 và số kỳ 2. Nghĩa đã thoả thuận: "kỳ này đã thu đủ tiền". `Paid` là một **sự kiện** theo nghĩa ở Bài 20, tức một việc đã xảy ra và không bị từ chối; thông điệp là cách sự kiện đó đi qua ranh giới.
4. Giao hàng nhận `Paid`, ghép với địa chỉ và số túi của mình, rồi in nhãn kỳ 2. Trạng thái nợ của gói không nằm trong mô hình Giao hàng, nên kỳ 3 thu lỗi không chặn được việc in lại kỳ 2.

<svg viewBox="0 0 480 190" role="img" aria-labelledby="arch21-a-t arch21-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch21-a-t">Hai mô hình của gói S7</title>
<desc id="arch21-a-d">Thu tiền giữ số lần lỗi và giá. Giao hàng giữ địa chỉ và số túi. Hai bên nối với nhau bằng thông điệp Paid gồm mã gói và số kỳ.</desc>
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
<text x="240" y="52">Paid</text>
<text x="240" y="74">S7 · kỳ 2</text>
</g>
</svg>

### 1.4 Bounded context khác subdomain thế nào

**Subdomain** là một phần bài toán của doanh nghiệp, như "thu đúng tiền từng kỳ" hay "giao đúng hàng". Hai khái niệm hay bị nhầm vì đều chia hệ thống thành vùng, và ở tiệm này chúng còn trùng tên. Nhưng chúng nằm ở hai phía khác nhau.

| | Subdomain | Bounded context |
|---|---|---|
| Thuộc về | Bài toán của doanh nghiệp, có sẵn | Lời giải, do nhóm thiết kế chọn |
| Phép thử | Vẫn còn khi tiệm làm bằng sổ giấy | Mất đi khi bỏ phần mềm |

Bảng đầy đủ hơn ở mục 1.4 của Bài 19.

Thường mỗi subdomain có một bounded context, nhưng không bắt buộc. Lúc tiệm chuyển từ phần mềm cũ sang mới, subdomain thu tiền có hai bounded context song song: bản cũ chỉ ghi tổng dư nợ mỗi khách, bản mới ghi từng kỳ.

### 1.5 Câu hỏi của bài này

Đặt ranh giới giữa hai mô hình ở đâu thì đúng? Cái gì được phép lặp lại ở hai bên, như mã gói, và cái gì chỉ được đi qua ranh giới dưới dạng thông điệp đã thoả thuận?

## 2. Ý chính

**Đặt ranh giới mô hình ở chỗ cùng một chữ bắt đầu dẫn tới những quyết định khác nhau, rồi chỉ trao qua ranh giới một thông điệp nhỏ có nghĩa đã thoả thuận, để mỗi bên tự quyết đúng phần việc của mình.**

### 2.1 Một chữ, hai nghĩa

Đưa câu "gói này bị giữ lại" cho hai người. Kế toán hiểu là tạm ngưng thử thu tiền. Người phụ trách giao hàng hiểu là giữ kiện hàng trên kệ vì chưa xác nhận được địa chỉ mới. Hai nghĩa này không thay nhau được.

Bên trong mỗi bounded context, mỗi bên cứ gọi thao tác của mình là `hold`. Chỗ cần cẩn thận là ranh giới: không bên nào được gửi mỗi chữ `hold` rồi mong bên kia hiểu đúng. Thông điệp qua ranh giới phải có tên nói rõ nghĩa, ví dụ Thu tiền gửi `RetryPaused` (đã tạm ngưng thử thu), Giao hàng gửi `ParcelHeld` (đang giữ kiện chờ địa chỉ).

### 2.2 Tìm chỗ đặt ranh giới

Lấy vài yêu cầu sửa đã làm gần đây, mỗi yêu cầu có một người nghiệm thu, tức người bên nghiệp vụ kiểm và chấp nhận kết quả. Với từng yêu cầu, hỏi bốn câu:

| Câu hỏi | Nghiêng về giữ chung | Nghiêng về tách mô hình |
|---|---|---|
| Cùng một chữ có cùng nghĩa ở hai bên không? | "Đã thu" ở hai bên đều là cổng thanh toán xác nhận | Thu tiền coi là xong khi cổng xác nhận; lúc đó Giao hàng vẫn phải in nhãn và gửi |
| Đổi luật bên này có buộc đổi kết quả bên kia không? | Cùng công thức quyết định cùng số tiền | Thêm khoản được trừ, nhãn vẫn y nguyên |
| Ai chốt khi có ngoại lệ? | Cùng một người, cùng một luật | Kế toán chốt tiền, người phụ trách giao hàng chốt kiện hàng |
| Hai bên đổi luật theo nhịp nào? | Cùng đổi khi có quy định mới | Lịch xe của bên vận chuyển đổi mỗi tuần, cách trừ tiền đổi mỗi năm |

Ranh giới mô hình chưa phải là ranh giới **sở hữu**, tức nhóm nào duyệt code, vận hành và chịu trách nhiệm khi hỏng. Một nhóm nhỏ có thể sở hữu cả hai bounded context; ngược lại, hai nhóm cùng sửa một cách tính tiền vẫn phải dùng chung một mô hình.

Bounded context cũng không đồng nghĩa với **module** (một nhóm code gom sau một giao diện) hay **service** (một chương trình chạy riêng, nhận lời gọi qua mạng). Một ứng dụng chạy một tiến trình vẫn chứa được hai bounded context. Ngược lại, chia hai hàm ra hai service mà cả hai vẫn import cùng kiểu `Subscription` thì vẫn chỉ có một mô hình.

> **Nguồn.** Eric Evans mô tả phạm vi áp dụng của một mô hình ở trang 28, và yêu cầu chỉ rõ chỗ các mô hình tiếp xúc nhau ở trang 29 của [DDD Reference](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf).

### 2.3 Cái gì được phép lặp

Mã gói S7 có mặt ở cả hai bên, và đó là cố ý: Giao hàng cần nó để tìm đúng địa chỉ. Thứ không nên lặp là các trường chỉ một bên dùng. Hình dưới vẽ mỗi bộ test phải dựng kiểu dữ liệu nào. Màu cam đánh dấu chỗ phải sửa khi Thu tiền thêm trường `credit`.

<svg viewBox="0 0 560 222" role="img" aria-labelledby="arch21-b-t arch21-b-d" style="width:100%;max-width:560px;height:auto;display:block;margin:1.25rem auto">
<title id="arch21-b-t">Test nào bị kéo theo khi thêm credit</title>
<desc id="arch21-b-d">Bên trái, test Thu tiền và test Giao hàng dựng chung kiểu Subscription, nên cả hai phải sửa. Bên phải, mỗi test dựng kiểu riêng, chỉ phía Thu tiền phải sửa.</desc>
<defs><marker id="arch21-b-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle" fill="currentColor">
<text x="135" y="23">Kiểu chung</text>
<text x="425" y="23">Kiểu riêng</text>
<rect x="10" y="42" width="120" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="70" y="70">Test Thu tiền</text>
<rect x="140" y="42" width="120" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="200" y="70">Test Giao hàng</text>
<rect x="300" y="42" width="120" height="46" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="360" y="70">Test Thu tiền</text>
<rect x="430" y="42" width="120" height="46" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="490" y="70">Test Giao hàng</text>
<rect x="35" y="150" width="200" height="56" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="135" y="173">Subscription</text><text x="135" y="195">+ credit</text>
<rect x="300" y="150" width="120" height="56" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="360" y="173">Kiểu Thu tiền</text><text x="360" y="195">+ credit</text>
<rect x="430" y="150" width="120" height="56" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="490" y="183">Kiểu Giao hàng</text>
<path d="M70 88L112 147" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M200 88L158 147" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M360 88V147" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M490 88V147" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch21-b-m)"/>
<path d="M280 6V216" stroke="currentColor" stroke-dasharray="4 5"/>
</g>
</svg>

Với kiểu chung, test của Giao hàng buộc phải chọn một giá trị cho `credit`. Đặt bằng 0 có vẻ vô hại, cho tới khi có người hỏi "nhãn có phải đổi khi được trừ tiền không?". Câu hỏi đó không nên tồn tại ở nơi chỉ quyết định nội dung nhãn.

## 3. Con số và một phép tính thử

Đếm trên mô hình sáu trường ở 1.2. Có hai yêu cầu sửa, mỗi lần làm riêng từ bản gốc:

- Thu tiền thêm `credit`: kỳ giá 1.890 cent, khách được trừ 90 cent, nên chỉ thu 1.800 cent.
- Giao hàng thêm `zone`: in mã khu chia hàng, ví dụ khu B, lên nhãn.

Bản chung dùng một kiểu sáu trường. Bản tách dùng hai kiểu ở 1.3: Thu tiền 4 trường, Giao hàng 3 trường. "Chỗ phải sửa" đếm file kiểu, file luật và file test có nội dung đổi.

| Yêu cầu | Trường test phải điền (Thu / Giao), chung | tách | Chỗ phải sửa, chung | tách |
|---|---|---|---:|---:|
| Gốc | 6 / 6 | 4 / 3 | 0 | 0 |
| Thêm `credit` | 7 / 7 | 5 / 3 | 4 | 3 |
| Thêm `zone` | 7 / 7 | 4 / 4 | 4 | 3 |

Tính hàng `credit`. Bản chung: hai bộ test điền 7 + 7 = 14 giá trị. Bản tách: 5 + 3 = 8 giá trị. Sáu giá trị bớt đi đều là dữ liệu một bên phải điền chỉ để đủ kiểu của bên kia. Bản chung sửa 4 chỗ (kiểu chung, luật thu, test thu, test giao); bản tách sửa 3 (kiểu Thu tiền, luật thu, test thu).

Nếu hai yêu cầu luôn phát hành cùng nhau, hai cột cho hai kết quả ngược nhau. Chỗ phải sửa: bản chung 5 (kiểu chung và hai file test trùng giữa hai yêu cầu), bản tách 6 (hai file kiểu riêng). Trường test phải điền: kiểu chung có 8 trường nên 8 + 8 = 16, bản tách 5 + 4 = 9. Vậy tách tốn thêm một file kiểu, đổi lại mỗi bộ test chỉ điền trường của mình; lợi đó lớn khi hai bên đổi luật độc lập.

> **Chưa đo.** Đây là phép đếm trên mô hình sáu trường, chưa đo thời gian chạy test hay số lỗi lọt qua trên code thật.

## 4. Mô hình hoá từng bước

Đi lại ca ở 1.2 trên hai bản. Ở bản chung, hàm in nhãn đọc trạng thái mới nhất của gói. Ở bản tách, nó dùng thông điệp `Paid` đã nhận.

| Bước | Việc xảy ra | Trạng thái gói | Bản chung: in nhãn kỳ 2 | Bản tách: in nhãn kỳ 2 |
|---:|---|---|---|---|
| 1 | Thu kỳ 2 thành công, có `Paid` (S7, kỳ 2) | `active` | ✓ in được | ✓ in được |
| 2 | Kỳ 3 thu lỗi | `past_due` | | |
| 3 | In lại nhãn kỳ 2 | `past_due` | ✗ bị chặn | ✓ in được: 12 Lê Lợi, 2 túi, kỳ 2 |

Bản tách đúng luật vì câu "S7 đang nợ" nói về cả gói ở thời điểm hiện tại, còn `Paid` nói về một kỳ cụ thể đã xảy ra. Kỳ 3 lỗi làm đổi câu thứ nhất, không đổi được câu thứ hai.

**Đổi một chi tiết.** Giữa bước 2 và 3, khách đổi địa chỉ sang 5 Hai Bà Trưng. Nhãn cũ bị nhoè ghi 12 Lê Lợi, túi vẫn chưa gửi. Nhãn in lại ghi địa chỉ nào? Nếu Giao hàng luôn đọc địa chỉ mới nhất, nhãn mới ghi 5 Hai Bà Trưng. Điều đó có thể đúng ý khách, nhưng cũng có thể trái lời hứa nếu tiệm hứa giao kỳ 2 tới địa chỉ lúc thu tiền kỳ đó. `Paid` không trả lời được câu này.

<details>
<summary>Vậy ai quyết định, và Giao hàng phải lưu thêm gì?</summary>

Người chịu trách nhiệm lời hứa giao hàng quyết định: tiệm hứa giao theo địa chỉ lúc thu tiền kỳ đó, hay theo địa chỉ mới nhất. Nếu là lúc thu tiền, Giao hàng phải lưu một bản địa chỉ cho từng kỳ ngay lúc nhận `Paid`, và in lại nhãn từ bản đó. Đây là quyết định bên trong Giao hàng; Thu tiền không cần đổi gì.

</details>

## 5. Khi nào không dùng

**Chỉ khác số cột hiển thị.** Màn danh sách và màn chi tiết cùng hiểu "đã thu", cùng đọc một nguồn, chỉ khác số cột. Cho mỗi câu truy vấn chọn đúng cột cần là đủ. Tạo hai mô hình ở đây bắt nhóm giải thích cùng một phép tính hai lần.

**Chỉ khác cách gọi.** Quầy bán tại tiệm gọi "mã hội viên", Giao hàng gọi "mã khách". Thử với một khách đổi số điện thoại: nếu một bên lấy số điện thoại làm mã, hai mã sẽ lệch. Nếu hai bên luôn tìm ra cùng một người bằng cùng một mã, ghi hai tên vào bảng thuật ngữ và chọn một tên trong code. Tách hai mô hình rồi đồng bộ chỉ sinh ra khách có ở quầy mà Giao hàng chưa biết.

**Cắt nhỏ hơn một quyết định.** Giá kỳ, khoản được trừ và số còn phải thu bị tách ra ba nơi, nhưng đổi thứ tự áp dụng giảm giá là cả ba cùng phải đổi. Đó là một mô hình; gom về một hàm và một bộ test.

## 6. Tự kiểm

**1. Đã tách hàm thu tiền và hàm in nhãn ra hai service. Vì sao khi kế toán thêm `credit`, test của Giao hàng vẫn có thể phải sửa?**

<details>
<summary>Đáp án</summary>

Nếu cả hai service vẫn dùng chung kiểu `Subscription`, trường bắt buộc mới vẫn đi vào test của Giao hàng. Tách nơi chạy không tách mô hình. Phải cho mỗi bên một kiểu riêng.

</details>

**2. Mã gói S7 đã là duy nhất. Vì sao thông điệp `Paid` vẫn phải có số kỳ?**

<details>
<summary>Đáp án</summary>

Một gói có nhiều kỳ. S7 cho biết dùng chỉ dẫn giao nào, số kỳ cho biết đang giao lần nào. Nếu Giao hàng tự lấy kỳ mới nhất, nó có thể in kỳ 3 khi đang cần in lại kỳ 2.

</details>

**3. Vì sao hai yêu cầu phát hành cùng nhau lại khiến bản tách đụng nhiều chỗ hơn bản chung?**

<details>
<summary>Đáp án</summary>

Ở bản chung, hai yêu cầu trùng nhau ở kiểu chung và hai file test, nên gộp lại còn 5 chỗ; bản tách có hai file kiểu riêng nên ra 6. Nhưng số trường test phải điền vẫn là 16 so với 9, nên phải xét cả hai cột.

</details>

**Ôn lại — Bài 20. `Paid` là lệnh hay sự kiện, và vì sao điều đó quan trọng với Giao hàng?**

<details>
<summary>Đáp án</summary>

Là sự kiện: một việc đã xảy ra, không bị từ chối. Lệnh là yêu cầu có thể bị từ chối, như "Thu kỳ 2". Giao hàng dựa vào sự kiện để làm bước tiếp theo, nên `Paid` phải chỉ được gửi sau khi tiền đã thu thật.

</details>

## 7. Đi sâu

- [[arch-22-context-map-acl]] — các kiểu quan hệ giữa hai bounded context, và cách dịch mô hình của bên ngoài.
- [[arch-28-modular-monolith]] — giữ nhiều bounded context trong một ứng dụng, mỗi cái một module.
- [[msg-17-saga-outbox]] — khi `Paid` phải sang chương trình khác mà không được mất sau lúc lưu.

→ **Bài 22 — Context map và anti-corruption layer** — khi cổng thanh toán tự đặt tên và nghĩa cho từng trạng thái, ai dịch chúng sang thứ Thu tiền dùng được?
