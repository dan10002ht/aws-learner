# Bài 41 — Thiết kế lại một app CRUD khác

## 1. Tình huống

Chủ tiệm sửa xe gửi bạn danh sách năm phàn nàn gom được sau một ngày đứng quầy. “Một thợ nhận hai xe lúc chín giờ, còn khách đã huỷ vẫn có tên trong danh sách gọi nhắc. Thợ bấm lưu lại phiếu thì kho mất thêm hai lọc dầu. Khách nhìn phiếu thấy 110.000 đồng, ra quầy chỉ thu 100.000 đồng, rồi thợ còn sửa được cả phiếu đã thu.” Cuối tin, chủ tiệm hỏi “Anh xem có nên viết lại không?”

## ⏸ Dừng lại — đoán trước

Bạn có một buổi cùng lễ tân và thợ trước khi phải trả lời. Bạn muốn mang gì ra khỏi buổi đó?

- A. Tên năm dịch vụ, mỗi dịch vụ nhận xử lý một phàn nàn.
- B. Một vài ca có dữ liệu đầu vào, kết quả tiệm chịu nhận và người quyết định khi hai kết quả mâu thuẫn.
- C. Sơ đồ tất cả bảng hiện có, mỗi bảng giao cho một người viết lại.

## 2. Cơ chế

Chọn B. Nhìn vào hai giá tiền, bạn biết ít nhất một số sai. Kể cả tìm ra hai dòng nhân đơn giá, bạn vẫn chưa biết khách đã được hứa giá nào. Hỏi thu ngân xem hoá đơn giấy và hỏi thợ xem khách đã đồng ý thay mấy lọc. Câu trả lời quyết định phải sửa đường thu hay đường báo giá. A và C đều chia việc trước khi biết hai đường nào cần dùng chung một luật.

**Khi thiết kế lại một ứng dụng, hãy lần từ kết quả người dùng cần giữ tới nơi có quyền quyết định kết quả ấy và phép thử có thể bác bỏ thiết kế.**

### 2.1 Đọc hồ sơ của một ngày làm việc

Đây là bài cuối chương trình dành riêng cho việc thiết kế. Bạn sẽ đem chính hồ sơ này sang Bài 42 để sửa code. Trong `labs/architecture/capstone-crud/`, mở `LOI.md` như biên bản đã hỏi lại chủ tiệm. Chỉ dùng dữ liệu giả. App lưu một ngày trong bộ nhớ, mỗi thợ nhận một xe mỗi giờ tròn. Một khách có thể đặt hai giờ khác nhau. Thợ vẫn mở phiếu cho xe ghé thẳng.

Đừng vội gắn mã lịch vào mọi phiếu. Hãy kể lại chuyện một khách gọi đặt chỗ cho xe X1 rồi đến bằng xe X2. Nếu tiệm cho đổi xe, giữ chỗ vẫn đúng vì thợ đã dành giờ ấy cho khách. Tiền lại phải ghi theo xe thực sự thay lọc. Câu hỏi “Xe nào?” có hai câu trả lời hợp lệ tuỳ lúc bạn hỏi. Ghi tình huống đổi xe vào danh sách cần xác nhận, vì đề chỉ xác nhận khách ghé thẳng.

Trong code, CRUD là các thao tác tạo, đọc, cập nhật và xoá dữ liệu. Ở đây huỷ lịch đổi cờ hiệu lực để còn dấu vết. Cùng một dòng đã huỷ, lễ tân muốn tra lại khi có tranh cãi, nhưng người gọi nhắc cần nó biến khỏi danh sách. Vì vậy hãy ghi rõ người đang đọc trước khi viết yêu cầu “xoá lịch”.

### 2.2 Đi thử từ lời thợ tới phép thử

Hỏi thợ “anh vừa lưu gì?” có thể nhận câu trả lời “hai lọc”. Hỏi tiếp “bấm lần nữa thì anh muốn lấy thêm hai cái hay vẫn dùng hai cái vừa lấy?” sẽ phân biệt được hai lệnh khác nhau. Một lệnh xuất thêm cần biết lần xuất nào đã thực hiện. Một lệnh đặt tổng cần biết tổng đang giữ. Tiệm chọn cách thứ hai, nên phép thử phải có hai lần ghi trên cùng phiếu.

Từ đây, viết một dòng trên giấy gồm lời thợ, dữ kiện cần đọc, nơi quyết định và số quan sát sau khi ghi. Chẳng hạn, muốn giảm từ ba xuống một thì thợ xác nhận trả hai lọc còn nguyên, phiếu cho biết đang giữ ba, người quản lý kho chấp nhận nhận lại hai. Nếu lọc đã lắp không thể trả, dừng ở đó để hỏi quy trình đổi trả. Tự suy ra hàng đã về kệ từ một phép trừ có thể làm sai tồn thực.

#### ⏸ Dừng lại — đoán trước

Kho còn một lọc, phiếu đang giữ hai. Thợ sửa tổng thành ba. Đọc dữ kiện nào cho phép quyết định đúng cả lần này và lần bấm lưu lại ngay sau đó?

- A. Chỉ tồn hiện tại và tổng mới.
- B. Tổng cũ trên đúng phiếu, tổng mới và tồn của loại lọc ấy tại lúc quyết định.
- C. Tổng số lần thợ đã bấm nút lưu hôm nay.

B. Lần đầu cần thêm một, lần sau cần thêm không. Nếu so thẳng tổng mới với tồn như A, ngay lần đầu bạn từ chối một yêu cầu hợp lệ. Nếu dựa vào số lần bấm, bạn chưa biết lần trước đã lưu thành công chưa. Đó là lý do cần vẽ cả nhánh bị từ chối trong buổi làm việc.

### 2.3 Chọn mức thay đổi

Thử dùng bảng sau cho từng cặp thao tác trước khi xếp chúng vào cùng một phần của ứng dụng. Bắt đầu từ một ví dụ được phép và tìm thêm một phản ví dụ. Chỉ cần một phiếu hợp lệ thiếu lịch đã đủ bác bỏ điều kiện “muốn có phiếu phải có lịch”.

| Câu hỏi | Dấu hiệu nên giữ cùng nơi | Dấu hiệu nên cho phép độc lập |
|---|---|---|
| Ai kết luận khi hai kết quả lệch nhau? | Một bảng giá đã chốt quyết định cả báo và thu | Người nhận lịch và người nhận xe có thể xác nhận hai biển khác nhau |
| Nếu chỉ ghi được một nửa thì sao? | Phiếu nhận hàng mà tồn chưa giảm sẽ khiến thợ sau lấy nhầm | Mở phiếu cho khách ghé thẳng vẫn hợp lệ khi chưa có lịch |
| Khi đổi quy tắc, bên kia cần biết gì? | Cả hai phải đổi cách tính trong cùng đợt | Bên nhắc chỉ cần danh sách còn hiệu lực dù cách huỷ đổi |

> **Suy luận.** Với một quầy và một kho, có thể giữ việc cấp lọc và sửa phiếu trong cùng giao dịch. Nếu mai kia nhà cung cấp giữ tồn và xác nhận sau, phải hỏi tiệm có cho ghi phiếu ở trạng thái chờ hay không. Khi đó thay đổi đầu tiên là lời hứa với thợ.

## 3. Con số và một phép tính thử

Đọc hai dòng sau ở `src/routes.ts`. Dòng đầu ở nhánh xem phiếu, dòng sau ở nhánh thu. Chọn cùng một phiếu có hai lọc để loại trừ khả năng lệch vì xem nhầm xe.

```ts
      return [200, { ...ticket, total: 50000 + Number(ticket.qty) * 30000 }];
      // …
      const paid = 50000 + Number(ticket.qty) * 25000;
```

Chênh lệch bằng 2 × (30.000 − 25.000) = 10.000 đồng. Nếu chỉ thử phiếu không thay lọc, cả hai đường cùng trả 50.000 đồng. Thử phiếu một lọc nữa để phân biệt lỗi đơn giá với giảm cố định 10.000 đồng mỗi phiếu. Theo hai công thức trên, lúc đó chỉ còn lệch 5.000 đồng.

Chạy test ở mục 4 để đối chiếu cột giữa. Cột cuối là kết quả phải đạt sau khi chuyển, dùng để chấm bài của bạn. Đếm chỗ chứa cả phép tính trong mã chạy, bỏ qua giá trị mong đợi trong test.

| Cùng yêu cầu báo và thu | CRUD hiện tại | Đích thiết kế |
|---|---|---|
| Nơi định nghĩa công thức | 2 trong cùng một file | 1 |
| Phiếu hai lọc, báo rồi thu | 110.000 và 100.000 đồng | Cùng 110.000 đồng |
| Tiền đã lưu lệch giá báo | 10.000 đồng | 0 đồng |

Bây giờ thử một thiết kế cũng có một công thức nhưng đặt đơn giá 25.000 đồng. Độ lệch giữa hai màn vẫn bằng không. Muốn bắt trường hợp này, kịch bản cần thêm con số độc lập từ bảng giá chủ tiệm. Khi tự chấm, che cột đích đi rồi nhờ một người khác tính lại từ `LOI.md`.

## 4. Thực hành

Dùng Node.js từ 22.18, không cần cài package. Chạy từ gốc repo trong cùng một terminal. Bài 42 dùng lại hồ sơ này, nên khi làm xong hãy chép nó ra một thư mục cố định; đường dẫn tạm sẽ mất khi mở terminal mới.

```bash
cd labs/architecture/capstone-crud
npm test
cd ../arch-41-thiet-ke
WORK=$(mktemp -d)
cp -R mau "$WORK/ho-so"
node check.ts "$WORK/ho-so"
```

Bảy test qua vì năm test cuối chốt đúng những gì đang xảy ra. Script thứ hai trả mã khác không trên bộ mẫu trống. Đây là hai dòng đầu của nó.

```text
kich-ban: mục 1 thiếu tinhHuong
su-kien: mục 1 thiếu lenh
```

Mở `check.ts` xem tên trường và giới hạn số mục. Mỗi file trong `ho-so` là một đầu ra. Có thể điền đường dẫn kèm tóm tắt vào trường sơ đồ nếu vẽ trên giấy. Làm xong từng bước mới mở đáp án tương ứng. Bộ `vi-du` chỉ minh hoạ cách điền tối thiểu.

### 4.1 Viết ba hoặc bốn kịch bản chất lượng (Bài 2)

Trong `kich-ban.json`, ghi ai gây tác động gì, lúc nào, phần nào của hệ thống chịu tác động, phản hồi và cách đo. Một kịch bản chất lượng cho phép người khác dựng cùng hoàn cảnh rồi kết luận đạt hay trượt. Tự kiểm bằng cách đổi một phản hồi thành lỗi 500. Một phép đo chỉ đòi “không trùng” có thể cho qua ứng dụng từ chối mọi lượt đặt.

<details>
<summary>Đối chiếu sau khi đã ghi ngưỡng và ca đối chứng</summary>

K1. Lúc thợ M1 còn trống giờ 9, lễ tân nhập hai xe nối tiếp vào cùng giờ. Lịch trả đúng một 201 rồi một 409, đọc lại chỉ có xe đầu. Đổi thợ cho xe sau thì phải nhận được cả hai.

K2. Có hai lịch cùng khách ở hai giờ. Lễ tân huỷ lịch đầu thành công rồi lập ngay danh sách nhắc. Danh sách còn đúng một dòng của lịch sau và không dòng nào của lịch đầu.

K3. Kho đầu ngày có mười lọc. Thợ đặt tổng trên một phiếu lần lượt 2, 2, 3, 1. Sau mỗi lần, tồn cộng số trên phiếu phải bằng 10. Khi thợ khác xin vượt tồn, số dòng phiếu và kho bị thay đổi bởi yêu cầu ấy phải bằng 0.

K4. Thu ngân thu phiếu hai lọc đúng một lần với giá báo và biên nhận cùng bằng 110.000 đồng. Sau đó thợ đổi thành một lọc phải nhận 409, cả tồn và số tiền đã ghi thay đổi 0 đơn vị. Ưu tiên K4 nếu tiệm đang thất thu, hỏi lại khi mất chỗ gây thiệt hại lớn hơn.

Đối chiếu phần tính tiền trong `capstone-crud-dap-an/src/workshop/rules.ts`. Cả đường báo và thu của bản sau gọi hàm này. Khi kiểm, thử thay đơn giá bằng 25.000 trên giấy để thấy vì sao K4 cần số tuyệt đối.

```ts
export function price(qty: number) {
  return 50000 + qty * 30000;
}
```

</details>

### 4.2 Dựng lại một luồng bằng event storming (Bài 20)

Chọn K3. Event storming là cách cùng người làm việc sắp các sự việc đã xảy ra theo thời gian để tìm luật còn thiếu. Trong `su-kien.json`, đặt lệnh của thợ cạnh kết quả đã xảy ra, thêm nhánh thất bại và câu cần hỏi. Tự kiểm bằng cách tìm dấu vết cho từng động từ quá khứ. Có lệnh chưa chứng minh được hàng đã xuất.

<details>
<summary>Đối chiếu sau khi đã vẽ nhánh thiếu hàng</summary>

Phiếu đã mở, đã cấp hai lọc. Thợ yêu cầu đặt tổng thành ba. Nếu còn một, kho đã cấp thêm một và phiếu đã ghi tổng ba trong cùng lần lưu. Nếu hết, yêu cầu đã bị từ chối, phiếu vẫn hai. Không ghi “đã xuất ba” vì như thế kho phải mất năm chiếc. Hỏi thợ khi giảm tổng ai kiểm hàng trả. Lab giả định lọc trả dùng lại được ngay. Các sự việc trên giấy có thể kiểm qua hai lần đọc, app chưa có nhật ký riêng.

</details>

### 4.3 Phân miền và khoanh nghĩa của từ (Bài 19, 21)

Trong `mien.json`, chia việc của tiệm thành các miền con (subdomain), tức các phần của bài toán kinh doanh. Sau đó vạch bounded context, phạm vi mà một từ và các luật đi kèm có một nghĩa nhất quán. Tự kiểm bằng cách chỉ ra một trường có thể bỏ ở bên này nhưng phải giữ ở bên kia.

<details>
<summary>Đối chiếu sau khi đã thử trường hợp khách ghé thẳng</summary>

Giả sử tiệm cạnh tranh bằng khả năng báo đúng và có đồ để sửa ngay. Sửa xe là phần cốt lõi, đặt lịch và nhắc là việc hỗ trợ. Việc chuyển tin qua nhà mạng có thể mua sẵn nếu cần, hiện chỉ lập danh sách. Nếu tiệm chuyên điều phối thợ lưu động, phải xét lại thứ tự này.

Lịch giữ giờ thợ và biển dự kiến. Nhắc hiểu một lượt là một người cần liên hệ vào một giờ hẹn, dùng mã lịch để phân biệt hai lượt của cùng khách. Sửa giữ biển thực tế, số lọc, tồn và tiền. Phiếu bỏ được mã lịch. Lịch bỏ được toàn bộ giá và số lượng. Có thể gộp Nhắc vào Lịch nếu chỉ có một cách lập danh sách.

</details>

### 4.4 Vẽ quan hệ giữa các phạm vi (Bài 22)

`ban-do.json` chứa context map, bản đồ cho biết ai cung cấp nghĩa của dữ liệu và ai phải thích nghi khi nghĩa ấy đổi. Ghi chiều mũi tên, phần được phép đọc, bên dịch và một cặp không cần gọi nhau. Tự kiểm bằng cách đổi cột `active` thành ngày huỷ rồi đếm nơi phải hiểu cột mới.

<details>
<summary>Đối chiếu sau khi đã ghi chú chiều mũi tên</summary>

Theo chiều cung cấp dữ liệu, Lịch → Nhắc. Lịch công bố `active()` trả các lịch còn hiệu lực theo mã tăng dần. Nhắc gọi API này rồi lấy `id`, `customer`, `slot`. Theo chiều gọi hàm, mũi tên đi ngược lại. Khi đổi cột, chỉ Lịch đổi truy vấn. Khi Lịch không đọc được, báo thất bại để lễ tân thử lại, vì trả danh sách rỗng sẽ khiến họ tưởng hôm nay đã hết việc.

Sửa đứng riêng. Lễ tân có thể nhập lại biển từ giấy nhận xe. Cái giá là gõ nhầm biển, đổi lại tiệm không phải tạo lịch giả cho xe ghé thẳng.

</details>

### 4.5 Vẽ hai mức C4 (Bài 4)

Ở `c4.json`, mức context đặt hệ thống giữa người dùng và hệ thống ngoài. Mức container mở nó ra thành ứng dụng và nơi lưu dữ liệu, ghi cách chúng giao tiếp. Tự kiểm bằng cách chỉ vào nơi còn giữ phiếu khi tắt Node. Nếu sơ đồ khiến đồng nghiệp tưởng sẽ còn dữ liệu, hãy sửa chú thích.

<details>
<summary>Mở hai sơ đồ sau khi đã xác định ai thật sự dùng app</summary>

Khách gọi điện cho lễ tân. Trong đề, ba vai trò nội bộ mới thao tác với ứng dụng. Chưa có hệ thống gửi tin bên ngoài.

<svg viewBox="0 0 480 194" role="img" aria-labelledby="arch41-context-t arch41-context-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch41-context-t">C4 mức hệ thống</title>
<desc id="arch41-context-d">Ba vai trò trong tiệm cùng dùng một ứng dụng; khách không dùng trực tiếp mà liên hệ qua lễ tân.</desc>
<defs><marker id="arch41-context-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="8" y="8" width="128" height="40" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="72" y="33" fill="currentColor">Lễ tân</text>
<rect x="176" y="8" width="128" height="40" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="33" fill="currentColor">Thợ</text>
<rect x="344" y="8" width="128" height="40" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="408" y="33" fill="currentColor">Thu ngân</text>
<rect x="80" y="122" width="320" height="62" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="148" fill="currentColor">Ứng dụng tiệm sửa xe</text><text x="240" y="168" fill="currentColor">Giữ lịch và quản lý phiếu</text>
<path d="M72 48V89L145 121" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-context-a)"/>
<path d="M240 48V120" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-context-a)"/>
<path d="M408 48V89L335 121" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-context-a)"/>
<text x="116" y="72" fill="currentColor">Đặt, nhắc</text>
<text x="280" y="72" fill="currentColor">Sửa phiếu</text>
<text x="368" y="72" fill="currentColor">Thu tiền</text>
</g>
</svg>

<svg viewBox="0 0 480 267" role="img" aria-labelledby="arch41-container-t arch41-container-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch41-container-t">C4 mức container</title>
<desc id="arch41-container-d">Ba vai trò gọi ứng dụng Node qua HTTP. SQLite nằm trong bộ nhớ tiến trình.</desc>
<defs><marker id="arch41-container-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="80" y="6" width="320" height="38" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="30" fill="currentColor">Lễ tân, thợ, thu ngân</text>
<rect x="12" y="84" width="456" height="175" rx="9" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<rect x="72" y="115" width="336" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="143" fill="currentColor">Ứng dụng Node.js · xử lý yêu cầu</text>
<rect x="72" y="204" width="336" height="41" rx="9" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="229.5" fill="currentColor">SQLite · lịch, phiếu, tồn trong bộ nhớ</text>
<path d="M240 44V113" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-container-a)"/>
<path d="M240 161V202" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch41-container-a)"/>
<text x="304" y="69" fill="currentColor">HTTP / JSON</text>
<text x="101" y="105" fill="currentColor">Phạm vi ứng dụng</text>
<text x="308" y="188" fill="currentColor">Đọc, ghi SQL</text>
</g>
</svg>

Hai khối bên trong hình thứ hai dùng chung thời gian sống. SQLite trong bộ nhớ mất dữ liệu khi tiến trình kết thúc. Ba phạm vi ở bước trước cùng chạy trong ứng dụng Node. Đếm số phạm vi rồi vẽ bấy nhiêu máy chủ sẽ khiến người trực đi tìm một tiến trình Nhắc không tồn tại.

</details>

> **Nguồn.** Simon Brown sắp xếp các sơ đồ từ system context đến container, component và code trong [C4 model](https://c4model.com/). Hai mức đầu ở đây trả lời ai dùng và dữ liệu nằm ở đâu.

### 4.6 Ghi hai hoặc ba quyết định (Bài 4, 39)

Mỗi ADR là một bản ghi giải thích một quyết định kiến trúc. Điền `adr.json` với bối cảnh, lựa chọn, phương án bị loại, hệ quả và dấu hiệu cần xét lại. Tự kiểm bằng cách đóng sơ đồ rồi đọc riêng từng bản. Người trực phải biết khi nào được phép nghi ngờ quyết định của bạn.

<details>
<summary>Đối chiếu sau khi đã viết lý do loại một phương án khả thi</summary>

ADR 1, đề xuất cho K1. Giữ phiếu độc lập với lịch vì có khách ghé thẳng. Loại cách bắt buộc một mã lịch trên mỗi phiếu vì nó buộc tạo lượt đặt giả và có thể chiếm giờ của khách khác. Chấp nhận nhập biển lần nữa. Xét lại liên kết tuỳ chọn khi tiệm cần thống kê khách vắng hẹn.

ADR 2, đề xuất cho K3. Giữ phiếu và kho trong một giao dịch SQLite. Loại cách nhận phiếu trước rồi xếp hàng trừ kho vì hai thợ có thể cùng tin rằng mình lấy được chiếc cuối. Chấp nhận các lượt ghi phải chờ nhau. Xét lại khi kho phục vụ thêm tiệm khác và không còn nằm trong ứng dụng này.

</details>

> **Nguồn.** Michael Nygard đề nghị ghi cả hệ quả bất lợi của quyết định trong [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions). Trường phương án bị loại là yêu cầu của bài tập này.

Chạy lại `node check.ts "$WORK/ho-so"`. Để thử riêng bộ kiểm, dùng bản sao đã điền sẵn.

```bash
cp -R vi-du "$WORK/thu"
node check.ts "$WORK/thu"
```

```text
Đủ 6 phần. Chỉ kiểm hình thức.
```

Trong `$WORK/thu/kich-ban.json`, đổi riêng giá trị `do` đầu tiên thành `"đúng"` rồi chạy lại. Đọc thông báo và tìm phép kiểm tạo ra nó. Thử nghĩ xem `"0 lịch"` có lọt qua không.

```text
kich-ban: mục 1 thiếu số đo
```

<details>
<summary>Đối chiếu và khôi phục</summary>

Biểu thức `/\d/` chỉ tìm chữ số. “0 lịch” lọt qua dù K1 đòi giữ xe đầu. Script cũng chỉ kiểm có điền phương án bị loại và nó khác lựa chọn bằng chữ. Nó không chấm đúng sai.

```bash
cp vi-du/kich-ban.json "$WORK/thu/"
node check.ts "$WORK/thu"
```

</details>

### 4.7 Giữ bảng chấm cho Bài 42

Mỗi hàng lấy mức cao nhất bạn chứng minh được. Hôm nay chấm bốn hàng đầu trên 8 điểm. Sau khi chuyển, chấm lại cả sáu trên 12 điểm. Ghi tên file hoặc test bên cạnh từng điểm. Nếu còn một lỗi đã biết, vẫn ghi rõ lỗi dù tổng cao.

| Tiêu chí | 0 | 1 | 2 |
|---|---|---|---|
| Kịch bản | Chỉ có tính từ | Có số nhưng thiếu ca đối chứng | 3–4 ca đo được, phủ năm lỗi và có đối chứng |
| Luồng và miền | Chỉ kể bảng | Có luồng thuận | Có nhánh từ chối, người quyết định, từ đổi nghĩa |
| Bản đồ và C4 | Thiếu cả hai | Có hình nhưng mơ hồ chiều gọi | Rõ hợp đồng, hai mức và đời sống dữ liệu |
| ADR | Chỉ ghi lựa chọn | Có phương án khác | 2–3 bản có lý do loại, giá phải trả và mốc xét lại |
| Chuyển dần | Chỉ có bản cuối | Đã ghi hành vi cũ | Chứng minh từng lỗi đổi riêng, đọc lại dữ liệu và có đường lùi |
| Ranh giới | Chỉ đặt tên thư mục | Có lệnh kiểm chạy qua | Cài sai thì lệnh thất bại, khôi phục lại qua |

## 5. Khi nào không dùng

Nếu thay chữ trên nút và đường ghi không đổi, so hai màn trước và sau là đủ. Không có tranh chấp về nghĩa để phải mời cả tiệm dựng lại luồng.

Nếu chỉ một truy vấn bỏ quên điều kiện và mọi nơi đều đồng ý thế nào là lịch hiệu lực, viết ca hồi quy rồi sửa truy vấn. Vẽ thêm một context riêng cho từng màn sẽ tạo hai chỗ phải cập nhật khi cách huỷ đổi.

Nếu chưa ai xác nhận lọc trả có bán lại được, lấy ba phiếu trả thực tế đã ẩn thông tin khách và hỏi thủ kho trước. Một ADR chốt tự động cộng kho lúc này có thể biến hàng hỏng thành hàng bán được.

Ngay cả khi cần cả sáu phần, mỗi lần đổi lời hứa phải sửa hồ sơ và test. Lịch trùng cũ vẫn cần người gọi xác nhận lại. Không tự xoá lượt sau chỉ vì thiết kế mới từ chối nó. Cả hai khách có thể đã được hẹn thật.

## 6. Tự kiểm

**1. Vì sao một công thức duy nhất vẫn có thể làm tiệm thất thu?**

<details>
<summary>Đáp án</summary>

Hai màn cùng nhân với 25.000 vẫn khớp nhau. Phải so với bảng giá đã xác nhận, dùng phiếu có ít nhất một lọc.

</details>

**2. Vì sao không lấy mã khách làm khoá của danh sách nhắc?**

<details>
<summary>Đáp án</summary>

Một khách có thể giữ hai giờ. Huỷ một giờ không xoá nghĩa vụ nhắc giờ kia. Mã lịch phân biệt hai lượt.

</details>

**3. Vì sao bản đồ có ba phạm vi mà sơ đồ chạy chỉ có một ứng dụng?**

<details>
<summary>Đáp án</summary>

Quyền giải thích dữ liệu có thể chia giữa các module cùng tiến trình. Muốn tách nơi chạy cần thêm lý do như nhu cầu phát hành độc lập.

</details>

**Ôn lại — Bài 20. “Đặt tổng thành ba” và “Đã cấp thêm một” nằm ở đâu trên bảng sự kiện?**

<details>
<summary>Đáp án</summary>

Câu đầu là lệnh của thợ. Câu sau chỉ đặt ở nhánh đủ hàng khi phiếu cũ giữ hai. Nhánh từ chối có cùng lệnh nhưng kết quả khác.

</details>

## 7. Đi sâu

- [[sd-27-hotel-reservation]] — Đọc khi một lượt đặt kéo dài qua nhiều khung giờ và việc so giờ bắt đầu không còn đủ.
- [[sd-08-tradeoff-strategy]] — Đọc khi tiệm cân nhắc mua hệ thống nhắc lịch và bạn cần so chi phí tự làm.
- [[be-05-testing]] — Đọc khi chọn ca nào phải đi qua HTTP để kiểm cả hai màn.

→ **Bài 42 — Chuyển app theo từng bước** — Mang sáu file và bảng điểm sang để kiểm từng quyết định bằng code chạy được.
