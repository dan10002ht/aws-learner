# Bài 13 — Hexagonal, Onion, Clean

## 1. Tình huống

Ba thành viên gửi vào nhóm ba bài viết trên mạng, mỗi người bảo vệ một sơ đồ cho phần thu tiền cà phê. Người thứ nhất vẽ lục giác, người thứ hai vẽ củ hành, người thứ ba khoanh riêng một vòng cho từng việc ứng dụng làm. Đến lúc đặt ba bản code cạnh nhau, cả nhóm thấy cùng một chuyện lạ. File đọc SQLite nào cũng import kiểu dữ liệu từ phía nghiệp vụ, còn file quyết định có huỷ gói hay không chẳng hề import SQLite. Nếu cả ba cùng đảo một mũi tên, họ còn bất đồng ở đâu và bạn có cần làm theo không?

## ⏸ Dừng lại — đoán trước

Bạn đặt điểm dừng trong hàm quyết định trạng thái gói sau một lần thu lỗi. Bấm đi vào lời gọi lấy số lần lỗi cũ, trình gỡ lỗi mở ngay file SQLite. Bạn kết luận được gì?

- A. Cả ba bản đều sai vì từ nghiệp vụ vẫn chạy ra database.
- B. Chỉ biết hàm nào chạy tiếp. Muốn biết ai phụ thuộc ai còn phải xem nơi khai báo và nơi chọn hàm đọc.
- C. Đã có ít nhất hai file nên nghiệp vụ và database chắc chắn tách được.

## 2. Cơ chế

### 2.1 Hai mũi tên trên cùng một lời gọi

Chọn B. Bạn đang theo dõi luồng điều khiển, tức thứ tự chương trình trao việc cho các hàm khi chạy. Mở riêng file quyết định trạng thái, thử che thư mục SQLite đi rồi đọc lại các tên cần tra cứu. Nếu có một cái tên chỉ giải thích được bằng cách mở thư mục vừa che, bạn đã tìm thấy một phụ thuộc trong mã nguồn. Đó là câu hỏi khác với câu “hàm nào chạy tiếp?”.

**Cả Hexagonal, Onion và Clean đều giữ nghiệp vụ độc lập với công nghệ bằng cách cho phụ thuộc trong mã nguồn qua ranh giới trỏ vào trong, dù lúc chạy nghiệp vụ vẫn gọi ra ngoài.**

Xét một use case, tức một việc ứng dụng làm theo yêu cầu của người gọi. Khi vừa nhận kết quả thu tiền thất bại, ta muốn biết gói chuyển sang nợ tiền hay bị huỷ. Lần thứ ba thì huỷ. Đầu vào có mã gói, còn số lần lỗi đã ghi nằm ở SQLite. Lab chỉ tính trạng thái tiếp theo, chưa lưu kết quả và cũng chưa gửi thư.

Ở bản đầu, `truoc/app/failure.ts` tự tìm hàm đọc bằng tên file. Chuyển file sang chỗ khác mà quên sửa dòng đầu, chương trình không nạp được cả phép so sánh với 3.

```ts
import { failures } from "../adapters/sqlite.ts";

export function afterFailure(id: string) {
  return failures(id) + 1 >= 3 ? "cancelled" : "past_due";
}
```

Ở bản sau, phía ứng dụng tự nói nó cần gì. Trong `sau/app/port.ts` chỉ có một dòng.

```ts
export type Failures = (id: string) => number;
```

Kiểu này mô tả phần gọi được của một port, tức giao ước cho một cuộc trao đổi có mục đích qua biên ứng dụng. Hai bên còn phải thoả thuận con số ấy nghĩa là gì. Ở đây nó đếm các lần lỗi đã ghi trước lần vừa nhận. Nếu bên đọc tính luôn lần mới, ứng dụng sẽ cộng lần đó hai lần. TypeScript vẫn thấy cả hai đều trả số.

Đọc `sau/app/failure.ts` từ trái sang phải. Chữ hoa `Failures` là kiểu mà người viết hàm yêu cầu. Chữ thường `failures` là giá trị do người gọi đưa vào. Phép cộng không đổi.

```ts
import type { Failures } from "./port.ts";

export function afterFailure(id: string, failures: Failures) {
  return failures(id) + 1 >= 3 ? "cancelled" : "past_due";
}
```

Adapter là phần dịch giữa giao ước ấy và cách nói riêng của một công nghệ. Adapter SQLite nhận mã gói, gắn nó vào câu SQL, lấy cột `failed_count` rồi trả về một số. Chính nó khai báo phải đáp ứng `Failures`. Đổi tab trên hình và theo dõi chỗ mũi tên cắt đường đứt nét.

<ab-toggle data-labels="Mã nguồn|Lúc chạy">
<svg viewBox="0 0 500 198" role="img" aria-labelledby="arch13-0-t arch13-0-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch13-0-t">Khi đọc import</title><desc id="arch13-0-d">Hai bên cùng import kiểu ở trong ứng dụng.</desc>
<defs><marker id="arch13-0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="148" y="23" fill="currentColor">Trong ứng dụng</text><text x="407" y="23" fill="currentColor">Bên ngoài</text><path d="M310 5V192" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 5"/><rect x="12" y="48" width="144" height="43" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="84" y="74.5" fill="currentColor">afterFailure</text><rect x="328" y="48" width="158" height="43" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="407" y="74.5" fill="currentColor">failures · SQLite</text><rect x="103" y="139" width="164" height="42" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="185" y="165" fill="currentColor">Kiểu Failures</text><path d="M84 91V116H146V138" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-0-m)"/><path d="M407 91V160H268" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-0-m)"/><text x="359" y="149" fill="currentColor">import type</text>
</g>
</svg>
<svg viewBox="0 0 500 198" role="img" aria-labelledby="arch13-1-t arch13-1-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch13-1-t">Khi chạy</title><desc id="arch13-1-d">Ứng dụng gọi hàm của adapter.</desc>
<defs><marker id="arch13-1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="148" y="23" fill="currentColor">Trong ứng dụng</text><text x="407" y="23" fill="currentColor">Bên ngoài</text><path d="M310 5V192" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 5"/><rect x="12" y="48" width="144" height="43" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="84" y="74.5" fill="currentColor">afterFailure</text><rect x="328" y="48" width="158" height="43" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="407" y="74.5" fill="currentColor">failures · SQLite</text><rect x="103" y="139" width="164" height="42" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="185" y="165" fill="currentColor">Kiểu Failures</text><path d="M156 69H327" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-1-m)"/><text x="232" y="57" fill="currentColor">gọi với b</text><text x="406" y="128" fill="currentColor">trả về 2</text><path d="M405 92V105H84V92" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-1-m)"/>
</g>
</svg>
<ab-note>Adapter phải tìm kiểu ở phía ứng dụng.</ab-note>
<ab-note>Hàm được truyền vào nhận việc trực tiếp. Kiểu không tham gia lúc chạy.</ab-note>
</ab-toggle>

Ai đưa đúng hàm vào? Mở `sau/main.ts`. Đây là chỗ khởi động có quyền biết cả hai phía để nối chúng với nhau.

```ts
import { afterFailure } from "./app/failure.ts";
import { failures } from "./adapters/sqlite.ts";

for (const id of ["a", "b"]) console.log(id, afterFailure(id, failures));
```

Khi gọi với gói b, chương trình đi vào `afterFailure` rồi đi tiếp vào adapter. Kết quả 2 đi ngược về hàm gọi. Cả lượt đi lẫn lượt về đều không chạy qua file `port.ts`. Node xoá phần khai báo kiểu trước khi thực thi. Nếu vẽ port thành một trạm trung chuyển luôn chạy giữa hai hàm, bạn sẽ tìm mãi một bước không có trong trình gỡ lỗi.

### 2.2 Ba tác giả đặt ba câu hỏi khác nhau

Alistair Cockburn bắt đầu từ chuyện một ứng dụng có thể chạy khi thiếu giao diện người dùng hoặc thiếu hệ thống mà nó thường gọi hay không. Trong Hexagonal, hãy đứng bên trong lục giác và hỏi ai khởi xướng từng cuộc trao đổi. Màn hình yêu cầu tính trạng thái, nên adapter phía vào dịch thao tác của người dùng thành lời gọi ứng dụng. Một test cũng có thể khởi xướng đúng lời gọi ấy. Đến lượt ứng dụng hỏi số lần lỗi, SQLite ở phía được gọi. Có thể thay nó bằng hàm trả số trong bộ nhớ. Dữ liệu chảy về từ SQLite vẫn thuộc cuộc trao đổi do ứng dụng khởi xướng.

> **Nguồn.** Cockburn viết “A port identifies a purposeful conversation.” Ông phân biệt hai phía theo bên khởi xướng và giải thích vì sao số sáu của hình lục giác không ấn định số port. [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)

Jeffrey Palermo đặt câu hỏi tiếp theo ngay bên trong hình. Phần nào ở giữa để những phần khác dựa vào? Onion đặt domain model, tức mô hình diễn tả trạng thái và hành vi của nghiệp vụ, vào tâm. Với gói cà phê, thử cho mô hình biết số lần thu lỗi hiện tại và quy tắc chuyển trạng thái. Phần bao quanh có thể tìm số lần lỗi rồi nhờ mô hình quyết định. Mô hình không cần biết phần nào đã tìm số đó. Ra ngoài nữa mới gặp cách truy vấn, giao diện và công cụ kiểm thử.

> **Nguồn.** Palermo đặt mô hình ở tâm, cho phép số lớp quanh tâm thay đổi và nói rõ bối cảnh ông nhắm tới là ứng dụng nghiệp vụ sống lâu hoặc có hành vi phức tạp. [The Onion Architecture, phần 1](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/)

Robert C. Martin tổng hợp nhiều cách tổ chức trước đó trong Clean Architecture. Ông phân biệt entity, nơi giữ quy tắc có thể dùng chung giữa nhiều ứng dụng của tổ chức, với use case điều phối công việc riêng của một ứng dụng. Giả sử cả công cụ nhập dữ liệu và tác vụ ban đêm đều phải huỷ ở lần lỗi thứ ba. Quy tắc ấy có thể nằm trong entity. Việc tác vụ ban đêm đọc gói nào, vào lúc nào và báo kết quả cho ai thuộc về use case của tác vụ đó. Nếu công cụ nhập chỉ phục dựng lịch cũ, cần hỏi lại xem có thực sự dùng chung luật hôm nay không.

Hình dưới đặt hai cách phân chia cạnh nhau. Đường bao ngoài cùng bên trái giúp đếm các cuộc trao đổi. Bên phải, thử đặt ngón tay lên quy tắc “lần 3” rồi lần ra xem phần nào được phép biết tới nó.

<svg viewBox="0 0 500 257" role="img" aria-labelledby="arch13-c-t arch13-c-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch13-c-t">Hai cách nhìn cùng quyết định</title><desc id="arch13-c-d">Bên trái có hai cổng trên biên. Bên phải luật nằm trong cùng, phần điều phối ở quanh luật.</desc>
<defs><marker id="arch13-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<path d="M12 126L64 53H173L225 126L173 199H64Z" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/><text x="118" y="24" fill="currentColor">Màn hình / test</text><path d="M118 30V75" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/><text x="118" y="101" fill="currentColor">Tính trạng thái</text><text x="118" y="129" fill="currentColor">sau thu lỗi</text><text x="118" y="163" fill="currentColor">Hỏi số lần lỗi</text><path d="M118 171V224" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/><text x="118" y="245" fill="currentColor">SQLite</text><rect x="250" y="10" width="243" height="237" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="371" y="38" fill="currentColor">Giao diện, SQLite</text><rect x="267" y="54" width="209" height="175" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="371" y="82" fill="currentColor">Điều phối</text><rect x="285" y="102" width="173" height="87" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="371" y="137" fill="currentColor">Luật của gói</text><text x="371" y="163" fill="currentColor">Lần 3 thì huỷ</text><path d="M371 39V53" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/><path d="M371 86V101" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch13-c-m)"/>
</g>
</svg>

Martin còn hỏi dữ liệu nào được đi xuyên qua vòng tròn. Khi trả nguyên đối tượng kết quả của thư viện database, bạn buộc người tính trạng thái phải hiểu cách lấy cột, cách thư viện biểu diễn một dòng trống và cả tên cột. Trả một số giải quyết phần đọc cột. Vẫn cần nói rõ nếu thiếu gói thì sao. Lab ném lỗi khi không có dòng, vì trả 0 sẽ biến một mã không tồn tại thành một gói vừa thu lỗi lần đầu.

> **Nguồn.** Trong [The Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), Martin tách chiều điều khiển khỏi chiều phụ thuộc, cho phép truyền đối số đơn giản và dùng chính cấu trúc dòng do database trả về làm phản ví dụ.

Như vậy ba người có thể cùng chấp nhận bản sau ở biên SQLite. Người theo Cockburn đã chỉ được hai cách chạy ứng dụng. Người theo Palermo vẫn có lý do hỏi mô hình nằm đâu. Người theo Martin còn muốn biết luật dùng chung có nằm lẫn với việc lấy dữ liệu không. Lab giữ nguyên phép so sánh trong hàm điều phối để chỉ đo một thay đổi. Chưa có đủ bằng chứng để gọi nó là một bản dựng đầy đủ cả ba sơ đồ.

### 2.3 So với việc đóng tầng ở Bài 12

Ở bản Layered với giao diện, nghiệp vụ rồi truy cập dữ liệu xếp từ trên xuống, đóng tầng buộc giao diện đi qua nghiệp vụ. Nó ngăn màn hình nhảy cóc xuống SQL. Nhưng `truoc/app/failure.ts` vẫn được gọi đúng tầng ngay dưới. Nếu tầng dưới tự mở SQLite khi được nạp thì thử riêng tầng giữa cũng mở SQLite. Tách thêm một file chuyển tiếp giữa hai tầng vẫn giữ nguyên đường phụ thuộc đó.

#### ⏸ Dừng lại — đoán trước

Bạn giữ tham số `failures` nhưng chuyển khai báo `Failures` sang thư mục adapter. Test truyền hàm đọc giả vẫn qua. Điều gì vừa thay đổi?

- A. Lúc chạy, hàm đọc thật đã thay hàm giả.
- B. Lúc đọc và kiểm kiểu, phía ứng dụng phải tìm khai báo ở phía công nghệ.
- C. Không còn gì để kiểm vì test đã qua.

Chọn B. TypeScript có thể xoá dòng import kiểu trước khi chạy, nhưng người đổi tên khai báo ở adapter vẫn làm hỏng chỗ tham chiếu trong ứng dụng. Bạn hoàn toàn có thể giữ cách chia tầng của Bài 12 và chuyển quyền định nghĩa giao ước về phía trong. Khi review, hãy ghi riêng hai câu hỏi “được bỏ qua tầng nào?” và “tầng nào được đặt tên thứ phía kia phải dùng?”. Trả lời câu đầu không suy ra câu sau.

## 3. Con số và một phép tính thử

Đếm từ file có phép so sánh đến file có `SELECT`. Mỗi lần cần mở một file khác tính một bước nhảy. Để kiểm cả kiểu lẫn bản triển khai được chọn, ở bản sau phải đọc `failure.ts`, `port.ts`, `main.ts` rồi `sqlite.ts`. Ở bản trước đi thẳng từ `failure.ts` sang `sqlite.ts`. Đây là đường đọc để xác minh lựa chọn, không phải số lần nhấn phím tìm kiếm hay số lời gọi khi chạy.

| Cùng yêu cầu tính trạng thái sau thu lỗi | Trước | Sau |
|---|---:|---:|
| File TypeScript của chương trình | 3 | 4 |
| Dòng vật lý, kể cả dòng trắng | 19 | 22 |
| Bước nhảy khi lần đủ tới SQL | 1 | 3 |
| Import từ ứng dụng ra adapter | 1 | 0 |
| Ca chạy xong khi chặn nạp SQLite | 0/2 | 2/2 |

Tốn thêm 1 file, 22 − 19 = 3 dòng và 3 − 1 = 2 bước nhảy. Một dòng khai báo kiểu, một dòng để adapter nhận kiểu đó và một dòng để `main.ts` chọn hàm. Hai script kiểm chứng nằm ngoài hai thư mục nên không tính vào cả hai vế. Với gói a, hàm nhận 1 rồi tính 1 + 1 = 2, còn nợ. Với b, 2 + 1 = 3 nên huỷ. Nếu adapter trả số đã gồm lần hiện tại thì ngay a cũng thành 2 + 1 = 3. Không có thêm import nào để tố cáo lỗi này.

> **Chưa đo.** Hai bước nhảy thêm chưa cho biết một người mất bao lâu để tìm lỗi. Muốn dùng thời gian làm lý do giữ hay bỏ port, cho người chưa đọc lab tìm đúng câu truy vấn và giải thích ai chọn nó, rồi đo cả thời gian lẫn số lần chọn nhầm.

## 4. Thực hành

Dùng Node.js từ 22.18. Từ gốc repo, chạy bản đầu rồi thử chặn nạp SQLite. Lệnh thứ hai dự kiến thoát lỗi. Dưới đây chỉ trích stdout của chương trình và dòng lỗi chính, bỏ cảnh báo thử nghiệm của Node.

```bash
cd labs/architecture/arch-13-dao-chieu
npm run -s truoc
node test.ts truoc
```

```text
a past_due
b cancelled
```

```text
Error: Test cấm nạp SQLite
```

Mở `test.ts`. Hàm `registerHooks` gắn một phép kiểm vào lúc Node tìm module, trước lệnh `await import` nạp use case. Vì sao chưa đụng đến gói a đã lỗi? Lần theo import đầu tiên trong `truoc/app/failure.ts` tới dòng `new DatabaseSync(":memory:")` của adapter. Dù database chỉ sống trong bộ nhớ, nó vẫn cần module SQLite. Phép kiểm chặn ngay lúc tìm module ấy, trước khi mở kết nối.

Mở tiếp `sau/adapters/sqlite.ts` để tìm chỗ chuyển dòng SQL thành con số. So với `sau/main.ts` ở trên rồi chạy bản sau cả với database lẫn với hàm giả.

```bash
npm run -s sau
npm test -s
node imports.ts
```

```text
a past_due
b cancelled
2/2 ca qua, không nạp SQLite
adapters/sqlite.ts -> node:sqlite
app/failure.ts -> ../adapters/sqlite.ts
main.ts -> ./app/failure.ts
truoc 3 file, 19 dòng
adapters/sqlite.ts -type-> ../app/port.ts
adapters/sqlite.ts -> node:sqlite
app/failure.ts -type-> ./port.ts
main.ts -> ./app/failure.ts
main.ts -> ./adapters/sqlite.ts
sau 4 file, 22 dòng
```

Cố ý làm hỏng đúng chỗ vừa đoán. Chép lab vào thư mục tạm, giữ nguyên phiên shell. Chỉ làm bước kế khi `pwd` in đường dẫn bản sao kết thúc bằng `/copy`.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Chuyển file khai báo sang phía SQLite và sửa cả hai đường dẫn để chúng vẫn hợp lệ. Lệnh dùng Node nên không phụ thuộc phiên bản `sed` của máy.

```bash
mv sau/app/port.ts sau/adapters/port.ts
node --input-type=module -e '
import { readFileSync, writeFileSync } from "node:fs";
for (const [file, from, to] of [
  ["sau/app/failure.ts", "./port.ts", "../adapters/port.ts"],
  ["sau/adapters/sqlite.ts", "../app/port.ts", "./port.ts"]
]) writeFileSync(file, readFileSync(file, "utf8").replace(from, to));'
npm test -s
node imports.ts
```

Tự tìm dòng import sai trước khi xem đáp án. Trong `imports.ts`, điều kiện nào làm chương trình thoát với mã 1? Nếu chỉ đổi ý nghĩa của con số, điều kiện ấy còn đúng không?

<details>
<summary>Đối chiếu hai phép kiểm</summary>

Test vẫn in dòng này.

```text
2/2 ca qua, không nạp SQLite
```

Script quét mã nguồn lại báo trên stderr.

```text
Sai chiều: app/failure.ts ../adapters/port.ts
```

Ở bản sau, script đòi đường dẫn mà file trong `app/` import bắt đầu bằng `./`. Nó nhận cả `import type` viết theo mẫu một dòng, dấu nháy kép của lab. Nó không phân giải đường dẫn như `./../adapters/port.ts`, không kiểm nội dung kiểu và không hiểu “số lần trước lần này”. Nếu chép cấu trúc dòng SQLite vào một kiểu nội bộ rồi phụ thuộc tên cột, script cũng im. Cần đọc giao ước và thử với dữ liệu thật để phát hiện phần đó.

</details>

Khôi phục bằng cách giữ bản hỏng cạnh bản sạch để so sánh. Chạy lại cả ba lệnh ở bản sao, kiểm tra mũi tên từ adapter về `app/port.ts` đã trở lại.

```bash
mv sau sau-hong
cp -R "$LAB/sau" sau
node imports.ts && npm test -s && npm run -s sau
cd "$LAB"
```

## 5. Khi nào không dùng

Trước khi thêm một port, chọn một thay đổi có thật trong hàng đợi công việc. Thử chỉ ra phần code muốn giữ nguyên và viết phép thử chứng minh nó đứng riêng được. Bảng này dùng được cho cả máy in, hệ thống gửi thư hay một nguồn dữ liệu khác.

| Câu hỏi khi mở code | Giữ cách trực tiếp | Nghiêng về đảo chiều |
|---|---|---|
| Người gọi đã có đủ dữ liệu chưa? | Đã có số, chỉ cần tính | Phải tự hỏi hệ thống khác |
| Khi thiếu thiết bị, còn việc gì đáng thử? | Chỉ còn câu lệnh điều khiển thiết bị | Còn quyết định cần thử ở nhiều ngưỡng |
| Hai bên có cách thay đổi độc lập nào? | Mỗi lần sửa đều đổi cả câu hỏi | Đổi cách đọc, người hỏi vẫn cần cùng kết quả |

Nếu người gọi đã có số lần lỗi, truyền thẳng số vào hàm tính trạng thái. Đây còn là cách ngắn hơn cho chính lab nếu được phép đổi đầu vào. Truyền cả hàm đọc khiến người đọc phải đoán nó sẽ được gọi bao nhiêu lần và có thể lỗi ở đâu.

Nếu nhiệm vụ là một lệnh kiểm tra SQLite có mở được file hay không, cứ mở file thử trong một thư mục tạm. Thay bằng hàm giả thành công sẽ loại đúng rủi ro mà lệnh cần kiểm. Giữ cả ca file sai quyền trong môi trường kiểm thử nếu đó là sự cố bạn từng gặp.

Nếu một báo cáo nội bộ chỉ chuyển từng cột của một truy vấn thành đúng từng cột CSV, hãy để truy vấn cạnh đoạn xuất và so với file mẫu. Khi đổi cột phải đổi luôn cả hai phía, chèn thêm một kiểu lặp lại các cột chỉ tạo thêm chỗ cần sửa. Xét lại khi xuất hiện quy tắc lọc dùng chung với tác vụ khác.

Ngay cả khi nên tách vẫn phải kiểm dữ liệu cũ. Giả sử bảng trước đây cho phép `failed_count` rỗng. Trong JavaScript, `Number(null)` bằng 0. Một adapter có thể âm thầm cho gói cũ thêm lượt thử. Bảng mẫu đã chặn null nên hai ca vừa chạy không phát hiện được chuyện này. Trước khi thay cách đọc, đếm dòng thiếu số, chốt với nghiệp vụ trường hợp nào được coi là 0 và giữ một ca cho dữ liệu lịch sử. Cộng chi phí ấy với đường lần code dài hơn khi ghi quyết định.

## 6. Tự kiểm

**1. Vì sao đi từ hàm nghiệp vụ vào SQLite trong trình gỡ lỗi vẫn có thể đúng chiều phụ thuộc?**

<details>
<summary>Đáp án</summary>

Trình gỡ lỗi đi theo giá trị hàm đã được chọn ở lúc khởi động. Mở mã nguồn để kiểm xem ai định nghĩa kiểu của hàm ấy. Ở bản sau, cả nơi gọi và adapter cùng tham chiếu kiểu của ứng dụng.

</details>

**2. Vì sao bỏ hết SQL khỏi file nghiệp vụ vẫn có thể làm lộ database qua biên?**

<details>
<summary>Đáp án</summary>

Nếu người gọi còn phải đọc tên cột trên dòng kết quả của thư viện, đổi cấu trúc dòng vẫn buộc nó sửa theo. Cho adapter trả đúng giá trị cần và thử cả khi không tìm thấy dòng.

</details>

**3. Vì sao một lục giác có hai adapter phía vào chưa chứng minh có hai nghiệp vụ?**

<details>
<summary>Đáp án</summary>

Một test và một màn hình có thể cùng yêu cầu tính trạng thái cho một mã gói. Chúng khác cách khởi xướng nhưng dùng chung một cuộc trao đổi. Hãy so đầu vào và kết quả được hứa trước khi tách.

</details>

**Ôn lại — Bài 7. Nếu truyền hàm qua tham số nhưng kiểu vẫn do SQLite định nghĩa, đã làm được phần nào của dependency injection?**

<details>
<summary>Đáp án</summary>

Người gọi đã chọn và đưa bản triển khai vào từ ngoài. Muốn đảo cả phụ thuộc trong mã nguồn, phía ứng dụng còn phải tự định nghĩa điều nó cần, để phía triển khai dựa vào đó.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần chọn phép thử cho phần tính riêng và phần nối với database.
- [[msg-16-cqrs]] — Đọc khi câu hỏi của màn báo cáo đã khác xa dữ liệu cần cho lần ghi.
- [[sd-28-payment-system]] — Đọc khi cần lần tiếp chuyện gì xảy ra nếu bên thu tiền đã xử lý nhưng bên gọi chưa nhận kết quả.

→ **Bài 14 — Dựng hexagonal bằng TypeScript** — Khi phải chạy cả một buổi demo ngoại tuyến, ta thay được những gì mà vẫn giữ nguyên code ứng dụng?
