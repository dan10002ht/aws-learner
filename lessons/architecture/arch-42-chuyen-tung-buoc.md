# Bài 42 — Chuyển app theo từng bước

## 1. Tình huống

Tiệm vẫn phải nhận lịch mỗi ngày, nên không có tuần nào được phép dừng app để viết lại. Chủ tiệm đồng ý với sơ đồ hôm qua, nhưng sáng nay thu ngân vẫn phải lấy máy tính tay để kiểm tiền. Thợ muốn sửa kho trước vì vừa báo hết lọc rồi lại tìm thấy hai chiếc trên kệ. Bạn có thể giao từng bản nhỏ, miễn là cuối mỗi lần sửa lễ tân vẫn đặt được lịch. Bạn sẽ giao phần nào đầu tiên và dùng gì để chứng minh mình chưa làm hỏng phần còn lại?

## ⏸ Dừng lại — đoán trước

Trên bản CRUD, bảy test đều qua. Bạn muốn đưa phép tính tiền ra khỏi route. Bước nào giúp phân biệt việc chuyển code với việc sửa giá?

- A. Dùng ngay một công thức chung, cập nhật tất cả test theo giá mới rồi chạy một lần.
- B. Tách riêng hai phép tính đang có, chạy lại bảy test, sau đó đổi kỳ vọng của riêng ca thu tiền.
- C. Xoá các test chốt lỗi vì chúng cản trở thay đổi.

## 2. Cơ chế

Chọn B. Bạn sẽ phải giữ cả phép nhân sai trong một khoảng ngắn. Đổi lại, nếu số thu nhảy từ 100.000 lên 110.000 đồng ngay khi vừa di chuyển code, bạn biết mình đã vô tình thay đổi hành vi. Khi chủ động sửa lỗi, chính chênh lệch ấy lại là kết quả cần đạt.

**Hãy tách lần đổi cấu trúc khỏi lần đổi hành vi, rồi kiểm từng lần bằng kết quả quan sát được và dữ liệu còn lại sau khi yêu cầu kết thúc.**

### 2.1 Chia việc theo thứ có thể bàn giao

Mở `kich-ban.json` trong hồ sơ Bài 41. Chọn một kịch bản mà tiệm có thể xác nhận ngay. Bản mẫu bắt đầu từ K4 vì có hai bằng chứng độc lập là bảng giá và số tiền ghi trên phiếu. Nếu tiệm đang gọi nhầm khách mỗi giờ, bạn có thể chuyển K2 trước. Trình tự này phụ thuộc thiệt hại và khả năng đối chiếu, không phụ thuộc thứ tự khai báo bảng.

Một test ghi nhận hành vi hiện tại cho biết hôm qua ứng dụng làm gì. Nhìn test L4, bạn thấy cả số tiền trả về khi thu và số đọc lại. Nếu chỉ đổi phản hồi để hiển thị 110.000 mà vẫn lưu 100.000, thu ngân có thể không phát hiện tới lúc chốt sổ. Giữ cả hai phép so khi thay kỳ vọng. Đó là phần hữu ích của test ngay cả khi con số cũ sai.

> **Nguồn.** Martin Fowler đưa việc giữ hành vi quan sát được vào [định nghĩa refactoring](https://martinfowler.com/bliki/DefinitionOfRefactoring.html). Tách hai hàm tính giá thuộc bước này. Sửa số tiền thu là một thay đổi nghiệp vụ riêng.

Đừng giao cho tiệm một bản trung gian chỉ vì nó chạy được. Trong lab, chạy được nghĩa là có thể khởi động ứng dụng và đi qua các đường cũ sau từng bước. Trước khi để quầy dùng, còn phải kiểm giá đã hứa, người chịu trách nhiệm đối soát và việc nào vẫn cần làm bằng tay. Bản tách hàm đầu tiên vẫn thu sai nếu bỏ máy tính tay.

### 2.2 Chọn phép thử mà cách sửa sai cũng có thể vượt qua

Giả sử bạn sửa lỗi kho bằng cách bỏ qua mọi yêu cầu có tổng mới bằng tổng cũ. Test lưu hai lần cùng số sẽ qua. Nếu sau đó tăng từ hai lên ba, code cũ lại trừ nguyên ba. Khi giảm về một, nó vẫn tiếp tục lấy thêm hàng. Vì vậy cùng một phiếu phải trải qua cả ba thao tác giữ nguyên, tăng và giảm.

Đổi qua lại hai hình dưới đây. Mỗi ô ứng với một chiếc trong mười chiếc đầu ngày. Số trên ô chỉ để đếm, ứng dụng lưu số lượng. Cả hai bên đều nhìn thấy hai lọc trên phiếu sau khi bấm lưu lần thứ hai.

<ab-toggle data-labels="Trừ lại|Trừ phần tăng">
<svg viewBox="0 0 480 148" role="img" aria-labelledby="arch42-stock0-t arch42-stock0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch42-stock0-t">Mười lọc dầu sau hai lần lưu tổng hai</title>
<desc id="arch42-stock0-d">Sáu lọc trong kho, hai trên phiếu và hai không giải thích được.</desc>
<defs><marker id="arch42-stock0-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="11" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="31.5" y="75" fill="currentColor">1</text>
<rect x="57" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="77.5" y="75" fill="currentColor">2</text>
<rect x="103" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="123.5" y="75" fill="currentColor">3</text>
<rect x="149" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="169.5" y="75" fill="currentColor">4</text>
<rect x="195" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="215.5" y="75" fill="currentColor">5</text>
<rect x="241" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="261.5" y="75" fill="currentColor">6</text>
<rect x="287" y="47" width="41" height="46" rx="9" fill="#f43f5e" fill-opacity="0.14" stroke="currentColor"/><text x="307.5" y="75" fill="currentColor">7</text>
<rect x="333" y="47" width="41" height="46" rx="9" fill="#f43f5e" fill-opacity="0.14" stroke="currentColor"/><text x="353.5" y="75" fill="currentColor">8</text>
<rect x="379" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="399.5" y="75" fill="currentColor">9</text>
<rect x="425" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="445.5" y="75" fill="currentColor">10</text>

<text x="145" y="28" fill="currentColor">Kho còn 6</text>
<text x="422" y="28" fill="currentColor">Phiếu 2</text>
<text x="240" y="125" fill="currentColor">Lọc 7 và 8 không có trên phiếu</text>
</g>
</svg>
<svg viewBox="0 0 480 148" role="img" aria-labelledby="arch42-stock1-t arch42-stock1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch42-stock1-t">Mười lọc dầu sau hai lần lưu tổng hai</title>
<desc id="arch42-stock1-d">Tám lọc trong kho và hai trên phiếu.</desc>
<defs><marker id="arch42-stock1-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="11" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="31.5" y="75" fill="currentColor">1</text>
<rect x="57" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="77.5" y="75" fill="currentColor">2</text>
<rect x="103" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="123.5" y="75" fill="currentColor">3</text>
<rect x="149" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="169.5" y="75" fill="currentColor">4</text>
<rect x="195" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="215.5" y="75" fill="currentColor">5</text>
<rect x="241" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="261.5" y="75" fill="currentColor">6</text>
<rect x="287" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="307.5" y="75" fill="currentColor">7</text>
<rect x="333" y="47" width="41" height="46" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="353.5" y="75" fill="currentColor">8</text>
<rect x="379" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="399.5" y="75" fill="currentColor">9</text>
<rect x="425" y="47" width="41" height="46" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="445.5" y="75" fill="currentColor">10</text>

<text x="192" y="28" fill="currentColor">Kho còn 8</text>
<text x="422" y="28" fill="currentColor">Phiếu 2</text>
<text x="240" y="125" fill="currentColor">Đủ 10 lọc</text>
</g>
</svg>
<ab-note>Hai lần trừ hai khiến kho giảm bốn, trong khi phiếu chỉ giải thích được hai.</ab-note>
<ab-note>Lần sau cần thêm không nên cả tám chiếc còn lại đều ở kho.</ab-note>
</ab-toggle>

#### ⏸ Dừng lại — đoán trước

Bạn vừa sửa phép trừ theo phần tăng. SQLite đã cập nhật tồn thì câu ghi phiếu báo lỗi. Nếu test chỉ gọi lại cùng yêu cầu và thấy lần sau thành công, điều gì vẫn có thể sai?

- A. Kho đã trừ ở lần thất bại, lần sau lại trừ vì phiếu vẫn mang số cũ.
- B. Không có gì sai vì lần gọi sau đặt cùng tổng.
- C. SQLite luôn ghép hai câu ghi liên tiếp thành một lần lưu.

A. Tính phần tăng dựa trên phiếu cũ chỉ đúng khi kho và phiếu phản ánh cùng lần lưu. Hãy làm cho câu ghi thứ hai thất bại có chủ ý rồi đọc cả hai trước khi thử lại. Trong đáp án, một giao dịch bao lấy việc đọc phiếu, cập nhật kho và lưu tổng. Khi câu ghi phiếu ném lỗi, đường xử lý lỗi hoàn tác phần trừ đã chạy. Xem lại Bài 15 nếu cần phân biệt hoàn tác với phát hiện dữ liệu cũ.

### 2.3 Biết lúc nào được đi tiếp

Trước khi sửa, ghi vào sổ một dòng cho mỗi bước gồm hành vi cần giữ, khác biệt được phép, lệnh kiểm và cách trở về trạng thái dùng được. Bảng này cũng dùng cho một ứng dụng khác. Thử thay phiếu bằng đơn nhập hàng và tồn bằng hạn mức còn lại.

| Câu hỏi | Có thể đi tiếp | Nên dừng ở bước hiện tại |
|---|---|---|
| Lần này chủ định đổi kết quả nào? | Tách hàm thì không đổi, sửa lỗi thì nêu được ca và giá trị | Nhiều màn đổi số mà không giải thích được từng màn |
| Có nhìn thấy kết quả sau khi ghi? | Đọc lại bằng một yêu cầu khác hoặc đối chiếu sổ | Chỉ dựa vào mã thành công của yêu cầu ghi |
| Có trở về cách cũ được không? | Biết bản nào đọc được dữ liệu vừa ghi và ai xử lý phần lệch | Chỉ biết cách thay file chạy, chưa thử dữ liệu mới |
| Luật nào cần máy kiểm mỗi lần sửa? | Cài sai một chỗ đã làm lệnh kiểm thất bại | Lệnh luôn qua dù bỏ qua API công khai |

> **Suy luận.** Nếu bản trước vẫn thu sai, chuyển lại toàn bộ quầy sang bản ấy sẽ khôi phục cả lỗi cũ. Có thể tiếp tục nhận lịch trong lúc tạm giữ riêng phiếu có chênh lệch để thu ngân đối chiếu thủ công. Hãy hỏi tiệm chấp nhận cách xử lý đó trong bao lâu.

## 3. Con số và một phép tính thử

Từ gốc repo, đếm mọi file TypeScript bên dưới `src`, kể cả dòng trống. Tách test và script kiểm ra khỏi phép đếm để thấy riêng phần ứng dụng. Mỗi thư mục có một lệnh khởi động.

```bash
cd labs/architecture
find capstone-crud/src -name '*.ts' -exec wc -l {} +
find capstone-crud-dap-an/src -name '*.ts' -exec wc -l {} +
```

| Chỉ số | CRUD | Đáp án |
|---|---|---|
| File trong `src` | 3 | 7 |
| Dòng trong `src` | 90 | 178 |
| Dòng trong `src/routes.ts` | 61 | 46 |
| Công thức tính giá | 2 | 1 |
| Lỗi còn tái hiện trong năm ca của `LOI.md` | 5 | 0 |

Phần ngoài route tăng từ 90 − 61 = 29 lên 178 − 46 = 132 dòng. Trong 103 dòng tăng thêm ấy có cả việc mở giao dịch, xử lý xung đột lịch và công bố hàm cho module khác gọi. Nói “route ngắn đi 15 dòng” mà bỏ qua 103 dòng này sẽ khiến người bảo trì đánh giá thiếu phần cần đọc.

Kiểm lại bằng tồn kho. Với một phiếu duy nhất, các tổng 2, 2, 3, 1 ở bản cũ lấy khỏi kho 2 + 2 + 3 + 1 = 8 chiếc. Chỉ còn 2 trong kho và 1 trên phiếu, hụt dấu vết 7 chiếc. Bản sau lấy lần lượt 2, 0, 1, −2. Tổng lấy là 1 nên còn 9. Nếu có phiếu khác, phải cộng tất cả lượng đã giữ trước khi so với mười.

> **Chưa đo.** Số dòng và năm ca trên không cho biết thời gian chờ ghi khi nhiều thợ dùng cùng lúc. Cả hai bản chạy một tiến trình, cùng dữ liệu giả trong bộ nhớ. Chưa có phép đo gián đoạn khi thay phiên bản ở tiệm thật.

## 4. Thực hành

Từ `labs/architecture/`, dùng Node.js từ 22.18. Tạo hai bản sao ở thư mục tạm riêng. `bai` là nơi bạn làm, `goc` giữ test và code ban đầu để so. Chỉ mở đáp án sau khi thử từng bước. Để tự chấm, ghi lại lệnh và kết quả ngay khi chạy.

```bash
LAB="$PWD"
RUN=$(mktemp -d)
cp -R capstone-crud "$RUN/goc"
cp -R capstone-crud "$RUN/bai"
cd "$RUN/bai"
npm test
```

### 4.1 Chốt hành vi qua HTTP (Bài 6)

Mở `test/http.test.ts`. Mỗi ca mở cổng trống và SQLite riêng. Đọc `ticket(t)` trước khi tính tồn vì hàm này đã tạo phiếu và cấp hai lọc. Chạy `npm start` tại bản sao, mở terminal khác và gọi thử như bên dưới. Dừng server bằng Ctrl+C sau khi thử. Chỉ dùng dữ liệu giả trên máy cá nhân, lab không có đăng nhập.

```bash
curl -s http://127.0.0.1:4141/stock
```

```text
{"leftover":10}
```

Tồn là mười dù bạn vừa chạy test cấp lọc. Server vừa mở dùng bộ nhớ riêng. Vì thế, nếu muốn kiểm một lần thu, phải tạo phiếu, ghi số lượng, thu và đọc lại trên cùng server. Không khởi động lại giữa hai lần đọc để giả lập hoàn tác.

Chọn hai test đầu làm đối chứng. Một ca giữ khả năng nhận xe khác thợ, khác giờ và đặt lại sau khi huỷ. Ca kia đòi phiếu thứ hai và kho đứng yên khi hàng không đủ hoặc số lượng âm. Tự viết thêm một phép so cho lịch đã huỷ, chẳng hạn đọc danh sách và kiểm đúng mã còn lại thay vì chỉ đếm số dòng.

### 4.2 Tách nơi ra quyết định khỏi HTTP (Bài 11, 13)

Trong `src/routes.ts`, tìm hai phép nhân ở GET phiếu và POST thu. Tạo `src/rules.ts`. Đưa riêng từng biểu thức vào một hàm nhận số lượng và trả số đồng, giữ nguyên hai đơn giá khác nhau. Đưa việc chuyển kiểu về số đến chỗ gọi. Hàm mới không cần biết mã HTTP, kết nối SQLite hay tên bảng.

Chạy `npm test` trước khi đụng vào kỳ vọng. Nếu L4 đã hỏng, quay lại đối chiếu từng hệ số với `$RUN/goc/src/routes.ts`. Khi bảy test qua, lưu một bản bằng `cp -R "$RUN/bai" "$RUN/tach"`. Bạn có thể chạy lại bản đó khi nghi việc di chuyển làm đổi kết quả.

Vẫn giữ cách viết mỗi thao tác thành một hàm xử lý tuần tự. Với một bảng giá và một loại lọc, đọc hai phép tính đặt cạnh nhau đủ để quyết định cách gộp. Không cần xây một hệ phân cấp lớp để làm bước này.

### 4.3 Sửa mỗi lần một lời phàn nàn

Làm từng hàng theo thứ tự dưới đây. Chỉ đổi kỳ vọng trong test mang mã của hàng ấy, chạy cả bộ và tìm đúng một test thất bại. Sau đó sửa code, chạy lại, đọc kết quả và chép bản đang qua ra thư mục cùng cấp, chẳng hạn `cp -R "$RUN/bai" "$RUN/sau-L4"`. Giữ đường đặt lịch chạy được ở mỗi mốc.

| Ca | Thay kỳ vọng trước | Tự kiểm sau khi sửa |
|---|---|---|
| L4 | Thu và đọc lại 110.000 đồng | Báo cũng 110.000, thu nữa bị 409 |
| L5 | Sửa sau thu trả 409 | Kho 8, phiếu 2, giá 110.000, biên nhận giữ nguyên |
| L3 | Sau lần cấp đầu, ba lần lưu tiếp còn 8, 7, 9 | Đọc lại từng tổng, chạy ca thiếu hàng; ép câu ghi phiếu ném lỗi thì kho không đổi |
| L1 | Xe sau cùng thợ cùng giờ nhận 409 | Danh sách chỉ có xe đầu, huỷ rồi đặt lại được |
| L2 | Bỏ dòng lịch 1 khỏi kết quả nhắc | Lịch 2 cùng khách vẫn có tên |

<details>
<summary>Mở sau khi đã thử sửa từng ca và lưu mốc</summary>

Ở bước này code của bạn vẫn nằm trong `src/routes.ts` và `src/rules.ts`; các đường dẫn module dưới đây là chỗ đáp án đặt chúng sau mục 4.4. Với L4, bỏ phép tính thu cũ và dùng chung hàm báo giá. L5 cần chặn trước câu cập nhật kho. Với L3, đưa hai hàm dưới đây vào `rules.ts`. `null` là bị chặn, còn 0 là một lần đặt tổng hợp lệ.

```ts
export function price(qty: number) {
  return 50000 + qty * 30000;
}

export function required(oldQty: number, qty: number, paid: number | null) {
  if (paid !== null) return null;
  return qty - oldQty;
}
```

Trong `src/workshop/api.ts`, `write` mở giao dịch trước khi đọc. Câu giảm tồn chỉ chạy khi còn đủ cho phần tăng. Nếu nó không đổi dòng nào, chưa có thay đổi để hoàn tác. Một ngoại lệ ở câu ghi phiếu sau đó lại cần hoàn tác. Đọc `test/transaction.test.ts` để xem cách cài một trigger, đoạn lệnh SQLite tự chạy trước khi cập nhật phiếu, buộc lần ghi này thất bại. Test đọc tồn 10 và tổng 0 rồi mới gỡ trigger và thử lại.

L1 dùng một chỉ mục duy nhất có điều kiện trong `src/schedule/api.ts`. Chỉ những dòng còn hiệu lực mới tranh cùng cặp thợ và giờ.

```ts
    CREATE UNIQUE INDEX busy ON visits(mechanic, slot) WHERE active = 1;
```

Khi trùng, câu chèn bỏ qua đúng xung đột đó. Hàm `book` kiểm số dòng đã đổi trước khi trả mã lịch. Nếu chỉ lấy mã chèn gần nhất, bạn có thể đưa cho xe sau mã của xe đầu. L2 dùng cùng truy vấn lịch hiệu lực như màn lễ tân rồi chọn ba trường cần cho người gọi nhắc.

</details>

Một cách kiểm độc lập là mang riêng file `http.test.ts` của đáp án (bảy test HTTP) sang bản CRUD nguyên vẹn. Chạy trong bản sao thứ ba để không mất mốc của bạn.

```bash
cp -R "$RUN/goc" "$RUN/doi-chieu"
cp "$LAB/capstone-crud-dap-an/test/http.test.ts" "$RUN/doi-chieu/test/"
(cd "$RUN/doi-chieu" && npm test)
```

Đây là hai dòng tổng kết trên bản cũ. Lệnh này phải thất bại. Kiểm tên năm ca từ L1 đến L5 trước khi kết luận. Lỗi không mở được cổng không chứng minh bất cứ luật nào.

```text
# pass 2
# fail 5
```

### 4.4 Dựng ranh giới có thể kiểm (Bài 28, 35)

Chuyển phần đặt và huỷ lịch vào `schedule/api.ts` trước, giữ đường gọi cũ ở route. Chạy test. Chuyển cách chọn người nhận sang `reminders/api.ts`, chỉ đưa cho nó khả năng lấy lịch còn hiệu lực. Chạy lại. Cuối cùng chuyển mở phiếu, ghi số lượng, báo và thu vào `workshop/api.ts`, đặt luật thuần ở `workshop/rules.ts`. Mỗi lần chuyển, xoá đúng phần tạo bảng đã giao cho module mới để tránh tạo hai lần.

Dùng hình sau để so với import của bạn. Mũi tên chỉ từ file sử dụng tới file cung cấp. Cạnh dưới bên trái chỉ dùng kiểu khi viết TypeScript. Đối tượng lịch lúc chạy do route đưa vào.

<svg viewBox="0 0 480 276" role="img" aria-labelledby="arch42-mod-t arch42-mod-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch42-mod-t">Chiều phụ thuộc giữa các module</title>
<desc id="arch42-mod-d">Route dùng ba API. Nhắc phụ thuộc kiểu của Lịch. Chỉ Xưởng sử dụng luật nội bộ.</desc>
<defs><marker id="arch42-mod-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="currentColor"/></marker></defs>
<g font-family="sans-serif" font-size="14" text-anchor="middle">
<rect x="158" y="7" width="164" height="43" rx="9" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="33.5" fill="currentColor">routes.ts</text>
<rect x="6" y="108" width="130" height="52" rx="9" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/><text x="71" y="129" fill="currentColor">Nhắc</text><text x="71" y="149" fill="currentColor">api.ts</text>
<rect x="175" y="108" width="130" height="52" rx="9" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/><text x="240" y="129" fill="currentColor">Lịch</text><text x="240" y="149" fill="currentColor">api.ts</text>
<rect x="344" y="108" width="130" height="52" rx="9" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/><text x="409" y="129" fill="currentColor">Xưởng</text><text x="409" y="149" fill="currentColor">api.ts</text>
<rect x="344" y="222" width="130" height="44" rx="9" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/><text x="409" y="249" fill="currentColor">rules.ts</text>
<path d="M195 50L71 106" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M240 50V106" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M285 50L409 106" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M71 160V211H240V162" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<path d="M409 160V220" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch42-mod-a)"/>
<text x="155" y="235" fill="currentColor">Kiểu Calendar</text>
<text x="373" y="195" fill="currentColor">Nội bộ</text>
</g>
</svg>

Bản mẫu chủ động giữ kho và thu tiền trong Xưởng. Kho chỉ cấp một loại hàng cho phiếu, thu ngân chỉ ghi tiền mặt. Nếu chia kho riêng, phải quyết định bên nào mở giao dịch khi ghi phiếu lỗi. Hiện chưa có bên nào khác cần cấp hàng. Nhắc có một hàm riêng để thử ranh giới người tiêu thụ dữ liệu, chưa cần bảng riêng, tiến trình nền hay hệ thống gửi tin.

### 4.5 Cho máy kiểm tra như một lượt CI

Một fitness function ở đây là phép kiểm khách quan cho một đặc tính kiến trúc. Chọn luật “module khác chỉ được dùng API công khai theo chiều đã định”. Trong `check-boundaries.ts` của đáp án, đọc `allowed`, cách chuẩn hoá đường dẫn và cách đối chiếu chủ bảng. Viết phép kiểm tương tự cho cách chia của bạn. Khi phát hiện sai, tiến trình phải trả mã khác không để dừng lệnh ghép.

> **Nguồn.** Neal Ford, Rebecca Parsons và Patrick Kua mô tả cách đánh giá khách quan một đặc tính kiến trúc trong [Building Evolutionary Architectures](https://nealford.com/books/buildingevolutionaryarchitectures.html). Luật import và chủ bảng là lựa chọn riêng của lab.

Chạy bản sau rồi cố ý làm hỏng trên bản sao đáp án. Kiểm `pwd` trỏ đúng thư mục tạm trước khi nối thêm dòng.

```bash
cp -R "$LAB/capstone-crud-dap-an" "$RUN/thu"
cd "$RUN/thu"
pwd
npm run ci
printf '%s\n' 'import { price } from "../workshop/rules.ts";' >> src/reminders/api.ts
npm test
npm run ci
```

Cả tám test vẫn qua khi chạy riêng. Lệnh CI ghép kiểm ranh giới với test bằng `&&`, dừng ở bước đầu với mã 1.

```text
src/reminders/api.ts: import nội bộ ../workshop/rules.ts
```

Tự tìm vì sao một import chưa hề gọi vẫn bị chặn. Nếu đổi thành đường dẫn API của Xưởng, Nhắc có được dùng nó không? Tìm câu trả lời ở cả hai điều kiện kiểm đường dẫn và chiều phụ thuộc.

<details>
<summary>Đối chiếu rồi khôi phục bản sao</summary>

File luật nằm sau API công khai. Kể cả đi qua API, Nhắc chỉ được phụ thuộc Lịch. Việc tính giá chưa chạy nên các phép so hành vi không thấy gì khác. Script đọc mã nguồn nên thấy cạnh vừa thêm. Nó dùng biểu thức chính quy cho cách viết import và SQL tĩnh trong lab. Chuỗi ghép lúc chạy có thể lọt, còn đoạn code trong chú thích có thể bị nhận nhầm.

```bash
cp "$LAB/capstone-crud-dap-an/src/reminders/api.ts" src/reminders/
npm run ci
```

```text
# tests 8
# suites 0
# pass 8
# fail 0
```

</details>

### 4.6 Tự chấm và bàn giao

Mở lại sáu hàng ở Bài 41. Đặt cạnh mỗi hàng một bằng chứng của chính bạn. Ví dụ, hàng ranh giới được 2 nếu có cả lần qua, lần chặn và lần qua sau khôi phục. Hàng chuyển dần chỉ được 1 nếu bạn mới so hai đầu và chưa giữ bằng chứng từng lần đổi. Không lấy điểm từ lần chạy đáp án để cộng cho bản mình.

Chọn một mốc để tập lùi. Quay lại `$RUN/tach`, chạy test và xác nhận L4 vẫn chốt 100.000. Bản này đọc được dữ liệu giả của chính nó, nhưng khởi động lại đã mất toàn bộ phiếu. Đánh dấu rõ phần chưa chứng minh trên dữ liệu bền. Đưa cho chủ tiệm bảng năm lỗi, ca đối chứng và danh sách việc còn phải kiểm bằng tay trước khi trả lời có thể bỏ máy tính tay hay chưa.

## 5. Khi nào không dùng

Nếu chỉ đổi một nhãn và không đổi yêu cầu HTTP, so màn hình và chạy test sẵn có là đủ. Tạo thêm module vì nhãn thuộc về một phòng ban sẽ làm tăng số file mà không bảo vệ thêm luật nào.

Nếu tiệm sắp bỏ hẳn danh sách gọi tay và không có bên khác dùng nó, sửa truy vấn rồi giữ một test huỷ lịch. Một quy tắc phụ thuộc riêng cho phần sắp xoá sẽ buộc bạn duy trì cả script lẫn API đến ngày bỏ.

Nếu truy vấn được sinh từ nhiều đoạn lúc chạy, đừng dùng kết quả quét chữ để cam kết quyền truy cập bảng. Kiểm bằng một ca tích hợp qua kết nối giới hạn quyền khi hệ quản trị hỗ trợ, hoặc chỉ cho module nhận đúng hàm đọc cần thiết như Nhắc. Khi đó phạm vi cam kết trùng với thứ bạn kiểm được.

Ngay cả khi đi từng bước, dữ liệu cũ vẫn tốn công. Hai lịch trùng có thể khiến việc tạo chỉ mục thất bại. Cần xác nhận lại với cả hai khách trước khi huỷ một lượt. Kho hụt cần kiểm đếm thật, biên nhận thiếu tiền cần đối chiếu riêng. Chạy lại công thức mới trên lịch sử không cho biết khách đã trả bao nhiêu.

## 6. Tự kiểm

**1. Vì sao bảy test HTTP xanh ở cả hai bản chưa nói được lỗi nào đã sửa?**

<details>
<summary>Đáp án</summary>

Năm kỳ vọng đã đổi. Mang cùng bộ test cuối chạy trên bản đầu mới thấy đúng năm ca bị bắt, rồi kiểm từng mốc để biết lần sửa nào làm chúng qua.

</details>

**2. Vì sao trả 409 sau khi trừ tồn vẫn có thể làm sai kho?**

<details>
<summary>Đáp án</summary>

Mã HTTP không hoàn tác SQL. Chặn phiếu đã thu trước khi ghi và kiểm riêng lỗi ở câu ghi thứ hai bằng cách đọc cả kho lẫn phiếu.

</details>

**3. Vì sao cần thử phá script ngay cả khi mọi import hiện tại đều đúng?**

<details>
<summary>Đáp án</summary>

Một script bỏ qua cả thư mục cũng trả thành công. Cài một cạnh sai đã biết rồi xem tên file và mã thoát mới chứng minh nó nhìn thấy trường hợp cần chặn.

</details>

**Ôn lại — Bài 36. Nếu so song song hai cách tính khi thu, bên nào được ghi tiền?**

<details>
<summary>Đáp án</summary>

Chỉ bên đang được giao quyền ghi. Bên kia nhận cùng dữ kiện và trả số để so. Chuyển quyền sau khi giải thích được lệch và biết cách xử lý phiếu đã ghi nếu phải lùi.

</details>

## 7. Đi sâu

Nếu muốn thử bài toán này ở quy mô khác, đọc [[sd-27-hotel-reservation]] khi một lượt giữ chỗ kéo dài nhiều giờ. Chuyển sang [[dst-19-migrations-online-schema]] khi cần thêm ràng buộc trên bảng có dữ liệu mà quầy vẫn ghi. Khi thay tiền mặt bằng cổng thu có thể mất phản hồi, đọc [[ds-21-idempotency]] rồi viết lại ca thử thu lần thứ hai.
