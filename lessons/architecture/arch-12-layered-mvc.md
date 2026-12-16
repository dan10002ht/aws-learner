# Bài 12 — Layered và MVC

## 1. Tình huống

Trong tài liệu dự án có treo một sơ đồ ba tầng, từ giao diện xuống nghiệp vụ rồi mới đến dữ liệu. Bên cạnh sơ đồ, nhóm vừa dán danh sách import lấy từ code màn quản lý gói cà phê. Hai dòng đầu khớp với hai mũi tên trên hình, còn dòng thứ ba nối thẳng giao diện với nơi ghi trạng thái. Người viết nút tạm dừng nhanh bảo làm vậy đỡ phải đi vòng, vì màn này đã biết mã gói. Bạn cần đọc thêm dòng nào để quyết định sửa code hay sửa hình?

## ⏸ Dừng lại — đoán trước

- A. Dòng khai báo tên thư mục, để xem có đủ ba tên như trên hình không.
- B. Dòng cấu hình số tiến trình chạy ứng dụng, để xem mỗi tầng đã có máy riêng chưa.
- C. Dòng quyết định gói nào được tạm dừng, rồi kiểm xem cả hai nút có đi qua quyết định ấy không.

## 2. Cơ chế

Chọn C. Mở `truoc/service/plans.ts`, bạn sẽ thấy hàm `pause` chỉ chấp nhận gói đang hoạt động. Mở `truoc/data/store.ts`, bạn thấy `setPaused` cứ nhận mã là ghi. Vì vậy một nút có thể báo thành công khi nút kia từ chối.

**Một tầng logic được xác định bằng trách nhiệm của nó và luật cho phép phần nào phụ thuộc vào phần nào, còn tên thư mục chỉ giúp ta tìm code để kiểm tra luật ấy.**

### 2.1 Đọc mũi tên từ phía phải biết tên

Trong bản trước, dòng đầu và cuối thuộc `ui/controller.ts`, dòng giữa thuộc `service/plans.ts`.

```ts
import { status, total, pause } from "../service/plans.ts";
import { get, count, setPaused } from "../data/store.ts";
import { setPaused } from "../data/store.ts";
```

Trong bài này, mũi tên đi từ file viết import tới file được nhắc tên. Nếu tầng dữ liệu đổi tên hàm `setPaused`, cả service lẫn giao diện đều phải xem lại import. Ngược lại, việc hàm đọc dữ liệu trả một chuỗi lên cho giao diện chưa tạo ra mũi tên đi lên. Muốn tìm phụ thuộc ngược, hãy thử tìm xem tầng dưới có phải biết tên hàm hoặc kiểu dữ liệu do tầng trên định nghĩa hay không.

Layer là tầng logic, tức một nhóm trách nhiệm trong code có luật phụ thuộc chung. Với ứng dụng nhỏ này, tầng giao diện nhận thao tác và chọn cách báo kết quả. Tầng nghiệp vụ quyết định có được tạm dừng. Tầng dữ liệu đọc và ghi trạng thái theo mã. Hai file cùng tầng được phép dùng nhau theo bảng luật của lab, còn khi đi xuống chỉ được đi một bậc.

Tier là một phần của hệ thống được bố trí riêng khi chạy, chẳng hạn máy chủ ứng dụng và máy chủ database. Ở lab, ba tầng logic chạy trong một tiến trình Node.js với dữ liệu nằm trong bộ nhớ của tiến trình đó. Chuyển dữ liệu sang một máy chủ riêng sẽ thêm một chặng liên lạc có thể hết giờ chờ. Việc ấy không tự xoá được dòng import thứ ba. Ngược lại, sửa nút nhanh để nó gọi service cũng chẳng đòi hỏi mua thêm máy.

> **Nguồn.** Martin Fowler phân biệt [ba tầng logic với cách đặt chúng trên máy](https://martinfowler.com/bliki/PresentationDomainDataLayering.html). [Tài liệu N-tier của Microsoft](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier) mô tả cả luật gọi tầng kế tiếp và luật cho gọi bất kỳ tầng nào bên dưới. Lab dùng import tĩnh làm bằng chứng về những tên mà code phải biết.

### 2.2 Tầng nào có thể đi xuyên?

Tầng đóng buộc bên gọi đi qua tầng ngay kế tiếp khi đi xuống. Trong trường hợp tạm dừng, cái giá là thêm một lần gọi hàm trong cùng tiến trình. Đổi lại, người sửa điều kiện chỉ cần tìm đường ghi trong service và kiểm rằng giao diện không thể chạm thẳng hàm ghi qua một import hợp lệ.

Tầng mở cho phép bên trên bỏ qua tầng giữa để dùng tầng thấp hơn. Thử áp dụng cho số lượng gói hiển thị ở góc màn hình. Nếu con số luôn bằng số bản ghi trong kho và ai dùng màn này cũng được xem cùng con số, đi qua một hàm chỉ gọi `count()` đem lại điều gì? Nếu nhiều màn dùng chung hàm đó, lần sau có thể đổi cách đếm ở một chỗ.

Đổi tab để theo dõi đường đọc số lượng. Đường ghi vẫn phải qua quyết định tạm dừng ở cả hai tab. Tab thứ hai là một ngoại lệ có giới hạn mà nhóm có thể chọn, còn lab giữ luật đóng để kiểm được bằng tên file.

<ab-toggle data-labels="Đóng|Mở đường đọc">
<svg viewBox="0 0 460 236" role="img" aria-labelledby="arch12-0-t arch12-0-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch12-0-t">Đường đọc và đường ghi</title><desc id="arch12-0-d">Cột trái là đường lấy tổng. Cột phải luôn đi qua kiểm tra trạng thái.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="62" y="37">Giao diện</text><rect x="129" y="8" width="311" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="37">Nút dừng</text><text x="202" y="37">Ô tổng</text><text x="62" y="123">Nghiệp vụ</text><rect x="129" y="94" width="311" height="46" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="123">Kiểm trạng thái</text><text x="202" y="123">total()</text><text x="62" y="209">Dữ liệu</text><rect x="129" y="180" width="311" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="209">Ghi gói</text><text x="202" y="209">count()</text><path d="M202 54v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M202 140v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M355 54v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M355 140v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/></g>
</svg>
<svg viewBox="0 0 460 236" role="img" aria-labelledby="arch12-1-t arch12-1-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch12-1-t">Đường đọc và đường ghi</title><desc id="arch12-1-d">Cột trái là đường lấy tổng. Cột phải luôn đi qua kiểm tra trạng thái.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="62" y="37">Giao diện</text><rect x="129" y="8" width="311" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="37">Nút dừng</text><text x="202" y="37">Ô tổng</text><text x="62" y="123">Nghiệp vụ</text><rect x="129" y="94" width="311" height="46" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="123">Kiểm trạng thái</text><text x="62" y="209">Dữ liệu</text><rect x="129" y="180" width="311" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="209">Ghi gói</text><text x="202" y="209">count()</text><path d="M355 54v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M355 140v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M202 54V180 M196 173L202 180L208 173" fill="none" stroke="currentColor" stroke-width="1.6"/></g>
</svg>
<ab-note>Cả hai đường đi qua tầng giữa.</ab-note>
<ab-note>Chỉ ô tổng được gọi thẳng phép đếm.</ab-note>
</ab-toggle>

Có một chi tiết dễ bỏ qua khi duyệt ngoại lệ. Trong lab, `count` và `setPaused` cùng được xuất từ `data/store.ts`. Nếu bảng cho phép giao diện import cả file ấy, một người thêm `setPaused` ngay cạnh `count` vẫn qua được kiểm tra theo file. Muốn cấp riêng đường đọc, có thể tách nơi xuất các phép đọc thành file riêng và chỉ cho phép đi xuyên tới file ấy. Sau đó xem tiếp kiểu dữ liệu trả ra. Một hàm đọc trả thẳng đối tượng có thể bị sửa tại chỗ vẫn để lộ đường ghi.

#### ⏸ Dừng lại — đoán trước

Ngày mai cửa hàng muốn nhân viên mỗi vùng chỉ thấy số gói thuộc vùng mình. Màn vẫn hiện một con số. Nhận xét nào cần xem lại trước?

- A. Hàm đếm chỉ chuyển tiếp nên cứ để mọi màn đọc thẳng tổng số dòng.
- B. Mỗi vùng cần một tiến trình riêng mới có thể hiển thị hai số khác nhau.
- C. Phải xác định ai quyết định phạm vi được đếm rồi kiểm lại mọi đường lấy tổng.

Chọn C. Hai người mở cùng một màn giờ có thể nhận hai kết quả hợp lệ khác nhau. Trước khi sửa câu truy vấn, hãy tìm dữ kiện cho biết nhân viên phụ trách vùng nào. Nếu màn danh sách lọc theo vùng còn ô tổng vẫn đếm cả kho, người dùng nhìn thấy hai con số không thể đối chiếu. Một hàm từng chỉ chuyển tiếp nay có thể là chỗ nhận phạm vi đã xác định và yêu cầu đếm đúng phần đó.

### 2.3 MVC cắt giao diện theo một hướng khác

MVC là cách tách ba vai trò khi người dùng tương tác với trạng thái của ứng dụng. Model biểu diễn trạng thái và những việc có thể làm với nó. View trình bày trạng thái ấy, chẳng hạn biến `paused` thành dòng chữ “Đang tạm dừng”. Controller nhận hành động của người dùng, chẳng hạn bấm nút, rồi yêu cầu thực hiện việc tương ứng. Khi kết quả đã có, giao diện cần hiển thị trạng thái mới hoặc lý do bị từ chối.

Nếu muốn đổi dòng chữ trên màn mà giữ nguyên luật tạm dừng, bạn tìm view. Nếu muốn ngăn tạm dừng gói đang thu tiền kể cả khi lệnh đến từ job, bạn phải lần tiếp từ controller vào phần quyết định. Chữ M không cho biết phần đó dùng thủ tục, đối tượng tự lưu hay đối tượng được dựng từ dữ liệu như ở Bài 11.

> **Nguồn.** [Catalog MVC của Fowler](https://martinfowler.com/eaaCatalog/modelViewController.html) nói đến ba vai trò trong tương tác giao diện. Trong [GUI Architectures](https://martinfowler.com/eaaDev/uiArchs.html), ông mô tả controller phản ứng với thao tác và view hiển thị trạng thái của model. Lab chỉ mô phỏng đầu nhận lệnh và mã trả về, không dựng một bộ giao diện MVC đầy đủ.

Controller thường phình ra theo từng lần thêm nút. Lần đầu nó đổi mã kết quả thành thông báo, lần sau nó đọc gói để chọn thông báo, rồi nhân tiện tự quyết định luôn có cho tạm dừng. Khi job cũng cần điều kiện đó, hãy tách hàm nhận mã gói để job khỏi phải giả lập thao tác bấm nút.

Dời nguyên thân controller vào một file tên service cũng có thể làm service phình ra. Dấu hiệu cụ thể là mỗi lần sửa tên trường của biểu mẫu, cách trả mã HTTP hay cách tính trạng thái đều phải mở cùng một hàm. Hãy thử gọi nó từ một chương trình dòng lệnh. Nếu chương trình phải dựng cả request chỉ để truyền một con số, hãy tách phần đọc request ở nơi nhận, rồi để mỗi bên tự diễn đạt kết quả.

## 3. Con số và một phép tính thử

Để kiểm nhận xét “tầng giữa chỉ chuyển tiếp”, hãy chốt đơn vị đếm trước khi mở file. Ở đây mẫu số là tất cả hàm công khai do tầng service định nghĩa. Tử số chỉ gồm hàm gọi đúng một hàm bên dưới, chuyển nguyên đối số và trả nguyên kết quả, không kiểm điều kiện, đổi dữ liệu hay làm thêm việc nào khác. Một hàm một dòng có phép đổi đơn vị tiền vẫn không thuộc tử số.

Hai hàm đầu trong `sau/service/plans.ts` đều trả nguyên kết quả.

```ts
export function status(id: number) {
  return get(id);
}

export function total() {
  return count();
}
```

Hàm thứ ba đọc trước khi ghi và có thể từ chối. Tỉ lệ chuyển tiếp là 2/3, xấp xỉ 66,7%. Bây giờ thử xoá cả tầng chỉ vì hơn một nửa số hàm chuyển tiếp. Bạn vừa làm mất đúng chỗ quyết định hai nút có được báo thành công hay không. Đếm theo hàm cho ta danh sách cần xem, chứ chưa cho biết mỗi quyết định được gọi bao nhiêu lần hay gây thiệt hại gì nếu bỏ qua.

<svg viewBox="0 0 460 269" role="img" aria-labelledby="arch12-2-t arch12-2-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch12-2-t">Đếm theo hành vi</title><desc id="arch12-2-d">Chỉ pause có nhánh từ chối trước khi ghi.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="230" y="23">Ba hàm công khai của service</text><rect x="13" y="38" width="130" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="78" y="62">status(id)</text><rect x="13" y="187" width="130" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="78" y="211">get(id)</text><path d="M78 76V187m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="165" y="38" width="130" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="62">total()</text><rect x="165" y="187" width="130" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="211">count()</text><path d="M230 76V187m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="317" y="38" width="130" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="382" y="62">pause(id)</text><rect x="317" y="187" width="130" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="382" y="211">setPaused(id)</text><path d="M382 76V99L443 130L382 161L321 130L382 99 M382 161V187m-6 -7l6 7 6 -7 M321 130H276m7 -6l-7 6 7 6" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="382" y="135">active?</text><text x="266" y="112">Từ chối</text><text x="154" y="251">2 hàm chuyển tiếp</text><text x="382" y="251">1 hàm xét luật</text></g>
</svg>

Giữ nguyên yêu cầu “chỉ tạm dừng gói đang hoạt động”, so hai bản của cùng ứng dụng. Mỗi khai báo import nội bộ tính một lần dù có nhiều tên bên trong. Chỉ tính ba file ứng dụng, bỏ bộ test và công cụ kiểm. Số hàm được đếm bằng cách đọc code theo tiêu chí vừa nêu.

| Đại lượng | Trước | Sau |
|---|---:|---:|
| Import nội bộ | 3 | 2 |
| Import đi xuyên | 1 | 0 |
| Hàm service chỉ chuyển tiếp | 2/3 | 2/3 |
| Nút đi qua điều kiện trong `pause` | 1/2 | 2/2 |
| Mã nút nhanh trả cho gói đã tạm dừng | 200 | 409 |

> **Suy luận.** Lần sửa cải thiện độ phủ của điều kiện trên các đường gọi dù tỉ lệ chuyển tiếp đứng yên. Nếu đo riêng thao tác ghi, cả trước và sau service chỉ có một hàm ghi và hàm đó có quyết định. Điều thay đổi nằm ở phía gọi nó.

## 4. Thực hành

Dùng Node.js từ 22.18 trên macOS hoặc Linux. Chạy từng lệnh từ gốc repo rồi ở lại thư mục lab. Công cụ trả mã thoát 1 khi phát hiện vi phạm, nên đừng nối các lần thử bằng `&&`.

```sh
cd labs/architecture/arch-12-tang
node test.ts truoc
node check.ts truoc
```

```text
truoc quick(2) 200
5 PASS
SKIP ui/controller.ts -> data/store.ts
files 3 imports 3 violations 1
```

Mở `test.ts`. Bốn phép kiểm đầu thử đọc và dùng nút thường. Phép thứ năm ghi nhận hành vi theo từng phiên bản, nên bản trước vẫn xanh khi nút nhanh trả 200 cho gói số 2 vốn đã tạm dừng. Đọc `quick` trong `truoc/ui/controller.ts` để tìm xem nó có hỏi trạng thái cũ không.

Trong `check.ts`, các số 0, 1, 2 lần lượt chỉ giao diện, nghiệp vụ và dữ liệu. Lấy số tầng của file viết import làm chỉ số vào bảng sau, rồi tra xem tầng đích có nằm trong hàng đó không.

```ts
const allowed = [ [0, 1], [1, 2], [2] ];
```

Hàng 0 thiếu số 2 nên đường vừa thấy bị in là `SKIP`. Nếu đích có số nhỏ hơn nguồn thì công cụ in `UP`. File lạ chưa xếp được tầng làm công cụ dừng để bạn bổ sung bảng phân loại. Biểu thức đọc import chỉ phục vụ cách viết trong hai thư mục mẫu, với đường dẫn tương đối trên một dòng bắt đầu bằng `import`. Nó tính cả `import type` vì bên viết vẫn phải biết tên kiểu, bỏ qua thư viện Node.js và không lần theo lệnh nạp động.

Giờ mở `sau/ui/controller.ts`. Nút nhanh gọi `submit(id)`, nhờ vậy đi qua cùng phép kiểm rồi cùng hàm đổi kết quả ra mã HTTP. Chạy lại và thử luôn trên mã nguồn của chương trước. Lệnh cuối chỉ đọc file.

```sh
node test.ts sau
node check.ts sau
node check.ts ../s1-clean/src
```

```text
sau quick(2) 409
5 PASS
files 3 imports 2 violations 0
SKIP routes/admin.ts -> db.ts
SKIP routes/subscriptions.ts -> db.ts
SKIP routes/subscriptions.ts -> mailer.ts
files 9 imports 16 violations 3
```

Để hiểu ba dòng `SKIP`, đọc `layers` trong script. Ta thử xếp `server.ts` và các route vào tầng nhận yêu cầu, job thu tiền cùng phần giá và trạng thái vào nghiệp vụ, còn database, cổng thu và gửi thư vào tầng truy cập hệ thống bên ngoài. Mở `routes/admin.ts` và tìm `adminSkipCycles`. Ngay trong hàm trả mã HTTP đã có cả lệnh cập nhật kỳ. Đây là bằng chứng cụ thể cho việc route thực hiện nhiều trách nhiệm.

Với giả thuyết ấy, `s1-clean` có phần tính giá tách riêng, nhưng chưa tuân theo ba tầng đóng. Có 3/16 import đi xuyên, tức 18,75%, và không có import ngược theo bảng này. Nếu xem job là một đầu vào giống route thì phải phân loại và đếm lại. Công cụ không thể tự suy ra nhóm tác giả từng định áp dụng sơ đồ nào.

**Cố ý tạo vòng.** Tạo bản sao rồi kiểm tra mình đang ở thư mục `copy`.

```sh
LAB=$PWD
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Trong bản sao, ở `sau/ui/controller.ts` đổi `return respond(pause(id));` thành `return pause(id);`. Giữ nguyên hàm `respond`. Thêm dòng sau vào đầu `sau/service/plans.ts`.

```ts
import { respond } from "../ui/controller.ts";
```

Trong hàm `pause`, thay hai kết quả `"denied"` và `"paused"` lần lượt bằng `respond("denied")` và `respond("paused")`. Chạy `node test.ts sau` rồi `node check.ts sau`.

```text
sau quick(2) 409
5 PASS
UP service/plans.ts -> ui/controller.ts
files 3 imports 3 violations 1
```

**Tự tìm.** Lần theo import từ controller cho đến khi quay lại chính nó. Vì sao lần này chương trình chạy được? Nếu bỏ import vừa thêm mà vẫn bắt service chọn mã trả về, script còn báo gì?

<details>
<summary>Đối chiếu và thử vi phạm thứ hai</summary>

Controller cần `pause`, còn file định nghĩa `pause` cần `respond` của controller. Hai hàm chỉ được gọi khi test đã nạp xong các module. Vòng giữa các file không dẫn đến đệ quy vì `respond` trả về một số rồi dừng. Script chỉ báo cạnh đi ngược. Ta nhận ra vòng nhờ tìm được cả cạnh đi xuống.

Xoá import vừa thêm trong service. Thay `respond("denied")` bằng `409` và `respond("paused")` bằng `200`, giữ nguyên controller của lần phá đầu. Chạy lại hai lệnh vừa rồi.

```text
sau quick(2) 409
5 PASS
files 3 imports 2 violations 0
```

Service vẫn quyết định mã HTTP. Thử đổi quy ước thành trả 204 khi thành công bằng cách sửa mỗi `respond` sẽ không còn tác dụng vì không ai gọi hàm đó. Cái tên đã biến mất khỏi import nhưng sự phụ thuộc vào quy ước giao diện vẫn còn.

</details>

**Khôi phục.** Chép lại cả hai file từ bản gốc rồi chạy lại.

```sh
cp "$LAB/sau/ui/controller.ts" sau/ui/
cp "$LAB/sau/service/plans.ts" sau/service/
node test.ts sau
node check.ts sau
cd "$LAB"
```

Kết quả vẫn là 5 phép kiểm qua và 0 vi phạm. Để phân biệt với lần phá thứ hai, mở lại `pause` và kiểm xem nó đã trả về `"denied"` khi từ chối chưa.

## 5. Khi nào không dùng

Chọn thao tác vừa sửa gần nhất để trả lời ba câu dưới đây.

| Câu hỏi | Nghiêng về giữ tầng đóng | Nghiêng về rút ngắn đường gọi |
|---|---|---|
| Bỏ qua tầng giữa thì mất gì? | Mất điều kiện ghi hoặc giới hạn dữ liệu được đọc | Chỉ mất hàm trả nguyên một kết quả công khai |
| Đường đọc có tách riêng được không? | Cùng file xuất cả lệnh ghi và đối tượng sửa được | Có giao diện chỉ đọc với kết quả độc lập |
| Đã có bên thứ hai cần cùng quyết định chưa? | Job và màn hình phải cho cùng kết quả | Một nơi gọi và chưa có chính sách dùng chung |

**Báo cáo chỉ đọc một bản chốt.** Nếu cả màn lẫn file tải về chỉ lấy cùng dữ liệu đã chốt và được phép công bố, có thể cho chúng đọc trực tiếp qua một hàm truy vấn riêng. Thêm hai hàm service chỉ đổi tên truy vấn làm tăng số chỗ phải lần theo khi sửa tên cột.

**Công cụ dòng lệnh chỉ có một việc.** Nếu đầu vào là một mã gói, đầu ra là một dòng văn bản và chưa có trạng thái giao diện cần đồng bộ, dùng một hàm nhận tham số rồi in kết quả. Tách đủ ba vai MVC thành ba lớp lúc này khiến người sửa định dạng phải mở thêm file mà chưa tách được quyết định nào.

**Ranh giới đã có trong cùng tiến trình.** Nếu mục đích duy nhất là ngăn controller ghi thẳng dữ liệu, giữ bảng luật và kiểm đường ghi ngay trong code. Tách thêm máy khiến một lần gọi cục bộ có thêm khả năng mất kết nối trong khi controller vẫn có thể gọi nhầm nơi nếu giao diện ghi còn mở.

Ngay cả khi đáng giữ tầng đóng, việc đưa các đường cũ về chung một hàm có thể làm thay đổi hợp đồng với bên gọi. Một công cụ từng coi mọi lần bấm nhanh là thành công nay phải xử lý 409. Và nếu từng có mã gói chưa tồn tại được truyền cho `setPaused`, phép `Map.set` có thể đã tạo thêm bản ghi. Trước khi chuyển một hệ thống có lưu lâu dài, đối chiếu các mã cũ với nguồn tạo gói. Đổi chiều gọi không tự dọn được dữ liệu đã ghi.

## 6. Tự kiểm

**1. Vì sao trả dữ liệu lên giao diện chưa phải là phụ thuộc ngược?**

<details>
<summary>Đáp án</summary>

Hàm đọc có thể trả chuỗi mà không biết ai nhận. Khi nó phải dùng tên kiểu hay hàm do giao diện định nghĩa thì thay đổi ở giao diện mới có thể buộc nó sửa theo cách đang xét.

</details>

**2. Vì sao cùng tỉ lệ 2/3 hàm chuyển tiếp mà hai bản xử lý nút nhanh khác nhau?**

<details>
<summary>Đáp án</summary>

Tỉ lệ chỉ mô tả thân các hàm service. Bản trước đi vòng qua chính hàm có kiểm điều kiện, bản sau đi qua nó.

</details>

**3. Vì sao sửa hết import ngược vẫn có thể phải sửa service khi đổi mã HTTP?**

<details>
<summary>Đáp án</summary>

Mã số có thể được viết trực tiếp vào giá trị trả về. Hãy kiểm thêm hợp đồng của hàm bằng cách thử dùng kết quả từ một bên gọi không nói HTTP.

</details>

**Ôn lại — Bài 11. Nếu cả hai nút đều gọi một thủ tục đọc gói, kiểm điều kiện rồi lưu, đã cần dựng domain model chưa?**

<details>
<summary>Đáp án</summary>

Chưa có đủ lý do. Một transaction script đã gom được quyết định cho hai nút. Hãy xem những thao tác khác có đang tự lặp lại luật trên cùng trạng thái hay không.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — Đọc khi cần chốt cách trả lỗi cho nhiều bên gọi HTTP.
- [[be-02-database-engineering]] — Đọc khi cần đánh giá chi phí thật của truy vấn nằm dưới một hàm chuyển tiếp.
- [[msg-16-cqrs]] — Đọc khi đường đọc báo cáo và đường ghi cần hai cách biểu diễn dữ liệu khác nhau.

→ **Bài 13 — Hexagonal, Onion, Clean** — Nếu luật nghiệp vụ vẫn phải biết tên file lưu dữ liệu, có thể đổi chiều phụ thuộc ấy mà vẫn ghi được gói bằng cách nào?
