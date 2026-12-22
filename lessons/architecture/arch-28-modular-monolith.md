# Bài 28 — Modular monolith

## 1. Bắt đầu từ ví dụ

### 1.1 Ba phần trong một app

Tiệm cà phê bán gói đăng ký gồm sáu lần giao, mỗi lần gọi là một **kỳ**. Đến hạn, tiệm thu tiền của kỳ đó qua **cổng thẻ**, tức dịch vụ bên ngoài trừ tiền thẻ của khách. Tiệm giữ một luật:

> Mỗi kỳ thu tiền thành công phải có đúng một đơn giao.

App có ba phần. Phần **quản lý gói** giữ bảng gói và bảng kỳ (sáu kỳ của mỗi gói), biết kỳ nào đến hạn, giá bao nhiêu và kỳ nào được bỏ. Phần **thu tiền** gọi cổng thẻ và ghi lại từng lần thử thẻ. Phần **kho** mở đơn giao và theo dõi đơn. Cả ba chạy trong cùng một chương trình, dùng chung một database, và được phát hành cùng lúc. Code ở phần nào cũng đọc được bảng nào.

### 1.2 Thu tiền đổi cách ghi, kho thiếu đơn

Để biết kỳ nào được mở đơn, code của kho đọc thẳng bảng lần thử thẻ của phần thu tiền và chọn những kỳ có lần thử mang trạng thái `success`.

1. Thứ Hai, phần thu tiền đổi trạng thái `success` thành `captured` cho khớp tên của cổng thẻ. Test của phần thu tiền xanh.
2. Test của kho cũng xanh, vì test đó tự dựng bảng lần thử thẻ với dòng `success` theo cách hiểu cũ.
3. Sáng thứ Ba, tiệm thu được tiền kỳ 2 của Lan. Kho quét bảng lần thử, không thấy dòng `success` nào, nên không mở đơn.

Đến giờ xe chạy, Lan thiếu đơn. Người sửa kho còn gặp chuyện khác: muốn test việc mở đơn, họ phải dựng cả bảng gói, bảng kỳ và bảng lần thử thẻ, vì câu truy vấn của kho nối (JOIN) lần thử với bảng kỳ và bảng gói để biết lần thử thuộc kỳ nào, gói nào.

### 1.3 Modular monolith là gì

**Module** là một nhóm code phụ trách trọn một phần nghiệp vụ: nó giữ luật của phần đó và là nơi duy nhất đọc, ghi các bảng của phần đó. **API công khai** của module là danh sách hàm mà module khác được phép gọi, kèm lời hứa về ý nghĩa của từng hàm.

**Modular monolith là app vẫn chạy và phát hành như một chương trình, nhưng bên trong chia thành các module theo nghiệp vụ; mỗi module chỉ đụng bảng của mình, và các module chỉ gọi nhau qua API công khai theo một chiều: đi theo các lời gọi từ một module không bao giờ quay về chính nó.**

Hình dung một toà nhà có ba phòng: quản lý gói, thu tiền, kho. Cả toà mở cửa và đóng cửa cùng giờ. Nhưng không ai vào phòng khác lục tủ hồ sơ; muốn nhờ việc thì đưa phiếu qua ô cửa của phòng đó.

Ba phần ở mục 1.1 nay là ba module. Một kỳ được thu tiền đi qua các bước sau:

1. Module quản lý gói gọi API của module thu tiền: "thu 1.890 cent cho kỳ 2 của gói Lan". Thu tiền gọi cổng thẻ rồi trả về thành công hoặc thất bại.
2. Module quản lý gói ghi kỳ 2 là đã trả tiền vào bảng kỳ.
3. Module quản lý gói gọi API mở đơn của kho, chỉ đưa mã gói và số kỳ.
4. Kho ghi đơn vào bảng đơn, bảng mà chỉ kho đọc và ghi.

Kho không còn đọc bảng lần thử thẻ, nên việc đổi `success` thành `captured` ở mục 1.2 không chạm tới kho. Test của kho chỉ cần một database có bảng đơn, rồi gọi "mở đơn cho kỳ 2 của gói Lan".

### 1.4 Modular monolith khác monolith thường và microservices thế nào

**Monolith** là app chạy và phát hành như một chương trình. **Microservices** là cách chia app thành nhiều chương trình chạy riêng, phát hành riêng và gọi nhau qua mạng (Bài 29). Modular monolith nằm giữa: giữ cách chạy của monolith, nhưng mượn ranh giới rõ ràng của microservices.

| | Monolith thường | Modular monolith | Microservices |
|---|---|---|---|
| Số chương trình phát hành | 1 | 1 | Mỗi phần một |
| Phần này dùng phần kia bằng cách | Gọi hàm bất kỳ, đọc bảng bất kỳ | Chỉ gọi API công khai | Gọi API qua mạng |
| Database | Chung, ai cũng đọc ghi mọi bảng | Có thể chung, mỗi module chỉ đụng bảng của mình | Thường mỗi phần một database |
| Sửa kho thì phát hành | Cả app | Cả app | Chỉ kho |
| Kho làm chương trình hết bộ nhớ | Sập cả app | Sập cả app | Chỉ kho dừng |
| Lỗi mất phản hồi giữa hai phần | Không có | Không có | Có, phải xử lý |

Ví dụ ở mục 1.2 là hệ quả trực tiếp của cột đầu, khi ai cũng đọc được bảng của nhau. Hai cột sau chặn được nó chỉ khi API trả quyết định, không trả dữ liệu thô (xem Tự kiểm 1).

### 1.5 Câu hỏi của bài này

Chia module thế nào để kho test được chỉ với mã gói và số kỳ? Làm sao biết các module thật sự chỉ phụ thuộc một chiều? Và chạy chung một chương trình bảo đảm được gì, không bảo đảm được gì?

## 2. Ý chính

**Modular monolith chia app theo phần nghiệp vụ: mỗi module giữ luật và bảng của mình, module khác chỉ gọi qua API công khai theo một chiều, còn cả app vẫn phát hành một lần.**

### 2.1 Chia theo nghiệp vụ, không chia theo tầng

Một cách chia hay gặp là chia theo **tầng**: tầng nhận HTTP, tầng xử lý, tầng SQL. Chia theo tầng chỉ có một luật: tầng trên được gọi tầng dưới. Truy vấn danh sách gói nằm trong tầng SQL nên được đọc mọi bảng, kể cả cột riêng của kho; luật tầng không chặn, và quản lý gói ngầm phụ thuộc vào bảng của kho.

Chia theo nghiệp vụ thì hỏi "ai quyết định việc này". Quản lý gói quyết định kỳ nào đến hạn, giá và việc bỏ kỳ. Thu tiền quyết định một lần thu có thành công hay không. Kho quyết định đơn được mở và đi qua những bước nào.

### 2.2 Đồ thị phụ thuộc và vòng

Vẽ mỗi module thành một hộp. Nếu code của A gọi API của B, vẽ mũi tên từ A tới B. Hình thu được gọi là **đồ thị phụ thuộc**. Đi ngược mũi tên trả lời câu "khi B đổi lời hứa, ai phải xem lại code?". Bấm tab để thêm một mũi tên.

<ab-toggle data-labels="Một chiều|Thêm vòng">
<svg viewBox="0 0 480 235" role="img" aria-labelledby="arch28-a-t arch28-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch28-a-t">Phụ thuộc một chiều</title><desc id="arch28-a-d">Quản lý gói gọi Thu tiền và Kho. Thu tiền và Kho không gọi module nào.</desc>
<defs><marker id="arch28-a-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="8" y="8" width="464" height="219" rx="10" fill="none" stroke="currentColor" stroke-dasharray="6 4"/>
<text x="240" y="214" font-size="13">một app, phát hành một lần</text>
<rect x="160" y="24" width="160" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="52">Quản lý gói</text>
<rect x="30" y="140" width="140" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="100" y="168">Thu tiền</text>
<rect x="310" y="140" width="140" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="380" y="168">Kho</text>
<path d="M200 70L112 138" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch28-a-m)"/><text x="122" y="102">thu tiền kỳ</text>
<path d="M280 70L368 138" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch28-a-m)"/><text x="362" y="102">mở đơn</text>
</g>
</svg>
<svg viewBox="0 0 480 235" role="img" aria-labelledby="arch28-b-t arch28-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch28-b-t">Thêm một vòng</title><desc id="arch28-b-d">Kho gọi ngược Quản lý gói để xem gói đang nợ, tạo vòng giữa hai module.</desc>
<defs><marker id="arch28-b-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="8" y="8" width="464" height="219" rx="10" fill="none" stroke="currentColor" stroke-dasharray="6 4"/>
<text x="240" y="214" font-size="13">một app, phát hành một lần</text>
<rect x="160" y="24" width="160" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="52">Quản lý gói</text>
<rect x="30" y="140" width="140" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="100" y="168">Thu tiền</text>
<rect x="310" y="140" width="140" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="380" y="168">Kho</text>
<path d="M200 70L112 138" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch28-b-m)"/><text x="122" y="102">thu tiền kỳ</text>
<path d="M280 70L368 138" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch28-b-m)"/><text x="300" y="118">mở đơn</text>
<path d="M430 140V47H322" stroke="#ef4444" fill="none" stroke-width="2" marker-end="url(#arch28-b-m)"/><text x="394" y="38">xem gói đang nợ</text>
</g>
</svg>
<ab-note>Đi theo mũi tên từ bất kỳ hộp nào cũng không quay về chính nó.</ab-note>
<ab-note>Quản lý gói tới Kho rồi quay về Quản lý gói: muốn hiểu luật của một bên phải đọc cả bên kia.</ab-note>
</ab-toggle>

Giả sử kho muốn chặn đơn của gói đang nợ, tức gói có kỳ đến hạn mà thu lỗi, nên gọi API của quản lý gói để hỏi. Giờ từ quản lý gói đi tới kho rồi quay về được, gọi là **vòng phụ thuộc**. Muốn đổi một bên lại phải đọc bên kia, nên hai module thực chất phải sửa cùng nhau.

Gỡ vòng bằng cách hỏi lại luật. Nếu kỳ 2 đã thu thì vẫn giao dù kỳ 3 vừa thu lỗi, kho không cần biết gói có nợ, và mũi tên ngược là thừa. Nếu tiệm thật sự muốn giữ hàng của gói đang nợ, thì khi kỳ 3 thu lỗi, quản lý gói, bên biết chuyện nợ, gửi lệnh "giữ các đơn chưa xuất của gói này" sang kho, ví dụ đơn kỳ 2 nếu chưa lên xe. Mũi tên vẫn một chiều.

> **Nguồn.** Shopify mô tả [cách chia monolith](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) theo nghiệp vụ với API công khai. Trong [bài nhìn lại](https://shopify.engineering/shopify-monolith), họ kể khi đo thì mỗi thành phần phụ thuộc hơn nửa số thành phần còn lại và có nhiều vòng.

Ranh giới chỉ giữ được nếu có máy kiểm. Một script kiểm ranh giới thường làm ba việc: chỉ cho import file API của module khác, tìm vòng trong đồ thị, và dò tên bảng trong câu SQL. Việc thứ ba cần vì kho có thể bỏ import mà đọc thẳng bảng kỳ: đồ thị trông sạch, nhưng quản lý gói đổi tên cột thì kho hỏng. Script chỉ dò chữ trong code nên bỏ lọt câu SQL ghép tên bảng từ biến lúc chạy. Cách chặn chắc nhất là cho mỗi module một tài khoản database chỉ có quyền trên bảng của nó.

### 2.3 Chạy chung một chương trình bảo đảm gì

Chạy chung cho ba điều. Một lần phát hành đưa bên gọi và bên nhận lên cùng phiên bản. Gọi kho là gọi hàm, không có chuyện mất phản hồi trên mạng. Và lưu gói cùng sáu kỳ nằm trong một **transaction**, tức một lần lưu mà database ghi hết hoặc không ghi gì.

Nhưng chạy chung không làm mọi thứ thành một lần lưu. Hình dưới vẽ phạm vi của transaction khi thu tiền kỳ 2 của Lan.

<svg viewBox="0 0 480 205" role="img" aria-labelledby="arch28-c-t arch28-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch28-c-t">Phạm vi transaction khi mở đơn lỗi</title>
<desc id="arch28-c-d">Thu tiền đã trừ tiền trước. Transaction chỉ bao gói và sáu kỳ, đã lưu xong. Kho ghi đơn sau đó và bị lỗi.</desc>
<defs><marker id="arch28-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<rect x="8" y="8" width="464" height="189" rx="10" fill="none" stroke="currentColor" stroke-dasharray="6 4"/>
<text x="240" y="30">Một chương trình</text>
<rect x="20" y="80" width="110" height="56" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="75" y="104">1. Thu tiền</text><text x="75" y="124" font-size="13">đã trừ tiền</text>
<rect x="160" y="46" width="160" height="124" rx="9" fill="#3b82f6" fill-opacity="0.12" stroke="currentColor" stroke-dasharray="4 3"/><text x="240" y="66" font-size="13">transaction</text>
<rect x="167" y="80" width="146" height="56" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="104">2. Quản lý gói</text><text x="240" y="124" font-size="13">gói + 6 kỳ</text>
<text x="240" y="158" font-size="13">đã lưu xong</text>
<text x="240" y="189" font-size="12">mũi tên ở đây là thứ tự các bước, không phải lời gọi</text>
<rect x="350" y="80" width="110" height="56" rx="7" fill="#ef4444" fill-opacity="0.15" stroke="currentColor"/><text x="405" y="104">3. Kho</text><text x="405" y="124" font-size="13">ghi đơn lỗi</text>
<path d="M130 108H158" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch28-c-m)"/>
<path d="M320 108H348" stroke="currentColor" fill="none" stroke-width="1.6" marker-end="url(#arch28-c-m)"/>
</g>
</svg>

1. Thu tiền gọi cổng thẻ, tiền của Lan đã bị trừ.
2. Quản lý gói lưu kỳ 2 là đã trả tiền trong một transaction. Transaction này đã xong.
3. Quản lý gói gọi kho mở đơn. Câu ghi đơn lỗi, nhưng không còn transaction nào đang mở để hoàn tác.
4. Lần chạy sau, việc thu tiền của quản lý gói tìm các kỳ đến hạn chưa trả để thu. Kỳ 2 đã ghi là đã trả nên bị bỏ qua, và không bước nào hỏi kho kỳ nào thiếu đơn. Lan thiếu đơn.

Dùng chung database không tự hoàn tác bước 2. Có thể kéo câu ghi đơn vào cùng transaction, nhưng khi đó lỗi ghi đơn sẽ xoá luôn bản ghi kỳ đã trả, trong khi cổng thẻ vẫn giữ tiền. Cách giữ việc mở đơn qua lỗi này nằm ở Bài 29.

## 3. Con số và một phép tính thử

Đếm trên mô hình ba module của tiệm, so với monolith thường ở mục 1.2.

| Đếm | Monolith thường | Modular monolith |
|---|---:|---:|
| Bảng phải dựng để test kho mở đơn | 4 | 1 |
| Phần phải sửa khi thu tiền đổi trạng thái lần thử | 2 | 1 |
| Mũi tên phụ thuộc giữa ba phần, tối đa 3 × 2 = 6 | không biết | 2 |
| Số lần phát hành khi chỉ sửa kho | 1, cả app | 1, cả app |

Ở monolith thường, test kho cần bảng gói, bảng kỳ, bảng lần thử thẻ và bảng đơn: 3 trong 4 bảng chỉ có mặt vì kho đọc dữ liệu của phần khác. Ô "không biết": phụ thuộc qua bảng không hiện trong import.

Dòng cuối không đổi: modular monolith không giúp kho phát hành riêng. Việc chia cũng có giá: code mẫu của khoá (không tính test) từ 512 dòng lên 532, thêm 20 / 512 ≈ 3,9%, chủ yếu là hàm API và chỗ nối module.

> **Chưa đo.** Đây là đếm trên mô hình. Chưa đo thời gian sửa, thời gian chờ test hay số sự cố tránh được.

## 4. Mô hình hoá từng bước

Đi lại tuần ở mục 1.2, đặt hai cách tổ chức cạnh nhau.

| Lượt | Monolith thường | Modular monolith |
|---:|---|---|
| 1 | Thứ Hai, thu tiền đổi `success` thành `captured` | Như bên trái |
| 2 | Sáng thứ Ba, thu tiền kỳ 2 của Lan thành công | Như bên trái, trả "thành công" cho quản lý gói |
| 3 | Kho quét bảng lần thử tìm `success`, không thấy | Quản lý gói lưu kỳ 2 đã trả, gọi kho mở đơn cho Lan kỳ 2 |
| 4 | Lan không có đơn, không test nào đỏ | Kho ghi đơn, Lan có đúng một đơn |

**Đổi một chi tiết.** Ở lượt 4 bên phải, database báo lỗi khi kho ghi đơn. Kỳ 2 đã được lưu là đã trả ở lượt 3, nên lần chạy sau của việc thu tiền bỏ qua nó. Lan vẫn thiếu đơn, dù ranh giới module hoàn toàn đúng.

<details>
<summary>Phải thêm gì để tìm lại kỳ đã trả tiền mà chưa có đơn, mà không phá ranh giới?</summary>

Có hai hướng. Một: lúc lưu kỳ đã trả, quản lý gói lưu luôn dòng "việc chờ: mở đơn kỳ 2" trong cùng transaction, rồi một chương trình chạy sau gửi việc đó cho kho tới khi kho nhận; cách này gọi là **outbox**. Hai: định kỳ lấy các kỳ đã trả và hỏi API của kho xem kỳ nào chưa có đơn. Cả hai đều đi qua API của kho. Kho cũng phải giữ mỗi cặp mã gói và số kỳ chỉ có một đơn, để gửi lại không sinh đơn thứ hai (tính luỹ đẳng, idempotency).

</details>

## 5. Khi nào không dùng

**App chỉ có một việc đơn giản.** Nếu mọi lần sửa chỉ là thêm trường vào một form rồi in lại, giữ một hàm xử lý cùng truy vấn của nó. Chia module ở đây bắt người sửa đi qua nhiều API mà vẫn phải hiểu cùng một bộ trường.

**Đường chia cắt ngang một luật.** Giả sử nhóm chia một module cho màn khách và một module cho màn admin, và cả hai tự đếm chuỗi kỳ đã bỏ. Mỗi lần đổi luật bỏ kỳ phải sửa cả hai, nghĩa là đường chia sai. Gom việc xét lịch về một module có hai lối vào cho khách và admin.

**Cần vận hành riêng ngay bây giờ.** Nếu việc in nhãn làm cả chương trình hết bộ nhớ trong khi thu tiền phải chạy tiếp, thêm API không giúp được vì mọi module vẫn chung một chương trình. Đưa riêng việc nặng đó sang một chương trình chạy nền khác.

## 6. Tự kiểm

**1. Kho thôi đọc bảng lần thử thẻ, chuyển sang gọi một API của thu tiền trả về mọi lần thử. Vì sao kho vẫn phải hiểu luật thu tiền?**

<details>
<summary>Đáp án</summary>

Kho vẫn phải tự chọn lần thử nào nghĩa là "đã thu". Thu tiền đổi ý nghĩa một trạng thái thì phép chọn của kho sai, dù kiểu dữ liệu trả về giữ nguyên. Quyết định "kỳ đã thu" phải nằm ở nơi có đủ dữ kiện, rồi kho chỉ nhận một yêu cầu mở đơn cụ thể.

</details>

**2. Vì sao script kiểm ranh giới báo có vòng dù không hàm nào gọi đệ quy?**

<details>
<summary>Đáp án</summary>

Script lần theo việc module này gọi API module kia trong code, không chạy chương trình. Chỉ cần có đường đi từ một module quay về chính nó là có vòng. Đệ quy lúc chạy thì còn đòi các hàm thật sự gọi lại nhau.

</details>

**3. Vì sao test riêng của kho xanh mà khách vẫn có thể bị trừ tiền rồi thiếu đơn?**

<details>
<summary>Đáp án</summary>

Test riêng chỉ kiểm điều xảy ra khi kho nhận được yêu cầu và database ghi được. Nó không bảo đảm yêu cầu luôn tới nơi. Như ở mục 4, kỳ đã được lưu là đã trả trước khi ghi đơn lỗi, và lần chạy sau của việc thu tiền chỉ tìm kỳ chưa trả nên bỏ qua kỳ đó.

</details>

**Ôn lại — Bài 21. Cùng gói của Lan, vì sao thu tiền và kho cần hai nghĩa khác nhau cho chữ "trạng thái"?**

<details>
<summary>Đáp án</summary>

Thu tiền cần biết lần thử thẻ có thành công không, để quyết định có thử tiếp. Kho cần biết đơn đang ở bước đóng hàng nào. Mỗi nghĩa phục vụ một quyết định trong phạm vi riêng, mà Bài 21 gọi là bounded context.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Chọn phần nào test riêng trong module và phần nào phải chạy qua cả app.
- [[msg-17-saga-outbox]] — Giữ lại việc mở đơn khi chương trình lỗi ngay sau khi lưu kỳ.
- [[ds-21-idempotency]] — Gửi lại yêu cầu mà mỗi kỳ vẫn chỉ có một đơn.

→ **Bài 29 — Khi nào tách service** — Kho đã test được riêng; cần thêm bằng chứng gì mới đáng cho nó chạy thành một chương trình riêng?
