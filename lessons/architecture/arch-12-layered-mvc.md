# Bài 12 — Layered và MVC

## 1. Bắt đầu từ ví dụ

### 1.1 App và luật cần giữ

Ở khoá này ta làm app cho một tiệm cà phê bán **gói đăng ký**: khách trả tiền định kỳ, tiệm giao cà phê theo lịch. Mỗi gói có một trạng thái: đang hoạt động (`active`), tạm dừng (`paused`) hoặc đã huỷ (`cancelled`). Khi khách đi vắng, nhân viên có thể tạm dừng gói, nhưng tiệm đặt một luật:

> Chỉ gói đang hoạt động mới được tạm dừng.

Luật này chặn một lỗi tốn tiền. Gói đã huỷ mà bị chuyển thành tạm dừng thì về sau có thể được bấm "tiếp tục" và bị thu tiền lại, dù khách đã huỷ.

### 1.2 Hai nút cùng việc, hai kết quả khác nhau

Code của màn quản lý gói chia làm ba thư mục: `ui/` nhận thao tác của nhân viên, `service/` giữ luật, `data/` đọc và ghi trạng thái. Hàm `pause` trong `service/plans.ts` đọc trạng thái bằng `get`, chỉ cho qua gói `active`, rồi mới gọi hàm ghi `setPaused`. Còn `setPaused` trong `data/store.ts` thì nhận mã gói nào cũng ghi.

Màn này có nút **Tạm dừng** từ đầu. Sau đó một người thêm nút **Dừng nhanh**, và để đỡ đi vòng, họ cho nút mới gọi thẳng hàm ghi:

```ts
// ui/controller.ts
import { pause } from "../service/plans.ts";
import { setPaused } from "../data/store.ts";

export const pauseButton = (id: number) => respond(pause(id));
export const quickPause = (id: number) => { setPaused(id); return 200; };
```

`pause` trả về chữ `"paused"` (đã tạm dừng) hoặc `"denied"` (bị từ chối). `respond` là một hàm nhỏ trong cùng file giao diện, đổi hai chữ đó thành mã HTTP: 200 nghĩa là thành công, 409 nghĩa là bị từ chối vì trạng thái hiện tại không cho phép. Nhân viên bấm thử trên gói số 7, vốn đã huỷ:

1. Bấm **Tạm dừng**: `pause(7)` đọc thấy `cancelled`, trả `"denied"`. Màn hình nhận 409.
2. Bấm **Dừng nhanh**: `setPaused(7)` ghi luôn, màn hình nhận 200. Gói đã huỷ giờ thành tạm dừng.

Sơ đồ của dự án vẽ giao diện, nghiệp vụ, dữ liệu xếp từ trên xuống, thư mục cũng đặt đúng ba tên ấy, vậy mà luật vẫn bị bỏ qua.

### 1.3 Tầng và chiều phụ thuộc là gì

**Tầng (layer) là một nhóm code cùng làm một loại việc, kèm một luật nói nhóm này được phép dùng tới nhóm nào.** Ba tầng ở đây là giao diện (nhận thao tác, báo kết quả), nghiệp vụ (quyết định việc có được làm không) và dữ liệu (đọc, ghi).

Hình dung quầy của tiệm: nhân viên quầy nhận phiếu, quản lý ký duyệt, rồi người giữ sổ mới ghi. Nếu nhân viên quầy tự mở sổ ghi được, chữ ký của quản lý không còn chặn được gì.

Trong code, luật đó được kiểm bằng **chiều phụ thuộc**:

1. File A **phụ thuộc** file B khi A phải biết tên hàm hoặc tên kiểu do B định nghĩa, thường thấy qua dòng `import`. Nếu B đổi tên hàm, A phải sửa theo. Ta vẽ mũi tên từ A tới B.
2. Ba tầng xếp từ trên xuống: giao diện, nghiệp vụ, dữ liệu. Luật cơ bản là mũi tên chỉ đi xuống. Một mũi tên đi lên, tức tầng dưới biết tên do tầng trên định nghĩa, gọi là **phụ thuộc ngược**.
3. Một tầng **đóng** buộc bên trên đi qua nó, không được nhảy cóc xuống tầng thấp hơn. Một tầng **mở** cho phép bên trên bỏ qua nó.

Áp vào ví dụ: tầng nghiệp vụ phải đóng, vì nó giữ luật tạm dừng. Dòng `import { setPaused } from "../data/store.ts"` trong file giao diện là một mũi tên nhảy cóc qua tầng đó, và chính nó cho nút Dừng nhanh bỏ qua luật.

### 1.4 Tầng khác tier thế nào

Hai chữ này hay bị dùng lẫn vì sơ đồ của chúng trông giống nhau.

| Tầng (layer) | Tier |
|---|---|
| Cách chia code theo trách nhiệm | Cách đặt phần mềm lên máy khi chạy |
| Ba tầng có thể cùng chạy trong một tiến trình Node.js | Ví dụ máy chủ ứng dụng và máy chủ database tách riêng |
| Kiểm bằng cách đọc import | Kiểm bằng cách xem chương trình chạy ở đâu |

Đưa tầng dữ liệu sang máy riêng không xoá được dòng import nhảy cóc. Ngược lại, sửa nút Dừng nhanh cho đi qua `pause` không cần thêm máy nào.

### 1.5 Câu hỏi của bài này

Nhìn vào đâu để biết code có theo đúng sơ đồ tầng? Đường nào được phép nhảy cóc? Tầng nghiệp vụ toàn hàm chỉ chuyển tiếp lời gọi xuống dưới thì có nên bỏ? Và MVC liên quan gì đến ba tầng?

## 2. Ý chính

**Chia tầng chỉ có ích khi mọi đường ghi đều phải đi qua tầng giữ luật; muốn biết điều đó có đúng không, phải đọc chiều import, còn tên thư mục chỉ cho biết nên tìm ở đâu.**

### 2.1 Đọc mũi tên từ phía phải biết tên

Code ở mục 1.2 có ba dòng import nội bộ: hai dòng trong file giao diện và một dòng trong file nghiệp vụ, lấy các hàm đọc, ghi như `get`, `setPaused` từ `data/store.ts`. Hai dòng đi xuống đúng một bậc. Dòng còn lại đi từ giao diện xuống thẳng dữ liệu.

Mũi tên đi theo tên chứ không đi theo dữ liệu. Hàm `get` trả chuỗi `"cancelled"` lên tầng trên, nhưng nó không cần biết ai nhận chuỗi đó, nên không có mũi tên đi lên. Phụ thuộc ngược chỉ xuất hiện khi tầng dưới phải nhắc tên do tầng trên định nghĩa. Ví dụ, nếu `pause` gọi `respond` để tự chọn mã HTTP, file nghiệp vụ phải import từ file giao diện. Khi đó hai file import lẫn nhau thành một vòng, và đổi cách báo lỗi trên màn hình buộc phải sửa cả file giữ luật.

> **Nguồn.** Martin Fowler phân biệt [ba tầng logic với cách đặt chúng lên máy](https://martinfowler.com/bliki/PresentationDomainDataLayering.html). [Tài liệu N-tier của Microsoft](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/n-tier) mô tả cả hai luật: chỉ gọi tầng ngay dưới (tầng đóng), hoặc được gọi bất kỳ tầng nào bên dưới (tầng mở).

### 2.2 Tầng nào được nhảy cóc

Góc màn quản lý có một **ô tổng** hiện tổng số gói. Ô này gọi `total()`, và `total()` chỉ gọi `count()` ở tầng dữ liệu rồi trả nguyên kết quả. Hàm như vậy gọi là **hàm chỉ chuyển tiếp**. Nếu ai cũng được xem cùng con số, cho ô tổng gọi thẳng `count()` không làm mất luật nào.

Hình dưới so hai cách. Ở cả hai tab, đường ghi của hai nút dừng vẫn phải qua `pause()`.

<ab-toggle data-labels="Đóng|Mở đường đọc">
<svg viewBox="0 0 460 236" role="img" aria-labelledby="arch12-0-t arch12-0-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch12-0-t">Tầng nghiệp vụ đóng</title><desc id="arch12-0-d">Cột trái là đường đọc của ô tổng, cột phải là đường ghi của hai nút dừng. Cả hai đi qua tầng nghiệp vụ.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="62" y="37">Giao diện</text><rect x="129" y="8" width="311" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="37">Hai nút dừng</text><text x="202" y="37">Ô tổng</text><text x="62" y="123">Nghiệp vụ</text><rect x="129" y="94" width="311" height="46" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="123">pause()</text><text x="202" y="123">total()</text><text x="62" y="209">Dữ liệu</text><rect x="129" y="180" width="311" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="209">setPaused()</text><text x="202" y="209">count()</text><path d="M202 54v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M202 140v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M355 54v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M355 140v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/></g>
</svg>
<svg viewBox="0 0 460 236" role="img" aria-labelledby="arch12-1-t arch12-1-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch12-1-t">Mở riêng đường đọc</title><desc id="arch12-1-d">Ô tổng gọi thẳng count(). Hai nút dừng vẫn đi qua pause().</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="62" y="37">Giao diện</text><rect x="129" y="8" width="311" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="37">Hai nút dừng</text><text x="202" y="37">Ô tổng</text><text x="62" y="123">Nghiệp vụ</text><rect x="129" y="94" width="311" height="46" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="123">pause()</text><text x="62" y="209">Dữ liệu</text><rect x="129" y="180" width="311" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="355" y="209">setPaused()</text><text x="202" y="209">count()</text><path d="M355 54v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M355 140v39m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M202 54V180 M196 173L202 180L208 173" fill="none" stroke="currentColor" stroke-width="1.6"/></g>
</svg>
<ab-note>Cả hai đường đi qua tầng nghiệp vụ.</ab-note>
<ab-note>Chỉ ô tổng gọi thẳng count(). Hai nút dừng vẫn phải qua pause().</ab-note>
</ab-toggle>

Mở đường đọc có một bẫy. `count` và `setPaused` cùng nằm trong `data/store.ts`. Nếu luật cho phép giao diện import file đó để lấy `count`, người sau thêm `setPaused` vào cùng dòng import vẫn không vi phạm luật nào. Muốn chỉ mở đường đọc, hãy đưa các hàm đọc sang một file riêng và chỉ cho phép nhảy cóc tới file ấy.

### 2.3 MVC chia phần giao diện theo một hướng khác

**MVC (Model–View–Controller) là cách chia code của phần người dùng tương tác thành ba vai.** Model giữ trạng thái và những việc làm được với nó. View trình bày trạng thái, ví dụ biến `paused` thành dòng chữ "Đang tạm dừng". Controller nhận thao tác như bấm nút, rồi yêu cầu model làm việc tương ứng.

Đặt lên ba tầng: controller và view nằm ở tầng giao diện, còn model ứng với tầng nghiệp vụ cùng tầng dữ liệu bên dưới nó. Trong ví dụ, controller là `pauseButton` và `quickPause`. View là đoạn code của màn chi tiết gói gọi `status(id)` rồi đổi `paused` thành chữ "Đang tạm dừng". Model là `pause` cùng `get`, `setPaused`. Muốn đổi dòng chữ thì sửa view; muốn đổi luật tạm dừng thì sửa model, không đụng controller.

Controller hay phình ra theo từng nút mới, đến lúc tự quyết luôn có cho tạm dừng không. Dấu hiệu rõ nhất: một chương trình không có màn hình, ví dụ tác vụ chạy tự động mỗi sáng, cũng cần quyết định đó mà phải giả lập một lần bấm nút. Lúc ấy hãy đưa quyết định về model, thành một hàm chỉ nhận mã gói.

> **Nguồn.** [Catalog MVC của Fowler](https://martinfowler.com/eaaCatalog/modelViewController.html) mô tả ba vai trong tương tác giao diện. Bài [GUI Architectures](https://martinfowler.com/eaaDev/uiArchs.html) mô tả controller phản ứng với thao tác còn view hiển thị trạng thái của model.

## 3. Con số và một phép tính thử

Tầng nghiệp vụ có ba hàm công khai: `status(id)` (màn chi tiết gói gọi để hiện trạng thái), `total()` và `pause(id)`. Thấy nhiều hàm chỉ chuyển tiếp, có người muốn xoá cả tầng. Thử đếm. Mẫu số là mọi hàm công khai của `service/plans.ts`. Tử số là hàm chỉ chuyển tiếp, tức gọi đúng một hàm bên dưới, truyền nguyên đối số, trả nguyên kết quả, không kiểm hay đổi gì.

<svg viewBox="0 0 460 269" role="img" aria-labelledby="arch12-2-t arch12-2-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch12-2-t">Ba hàm của tầng nghiệp vụ</title><desc id="arch12-2-d">status và total chỉ chuyển tiếp. Riêng pause kiểm active trước khi gọi setPaused và có nhánh từ chối.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="230" y="23">Ba hàm công khai của tầng nghiệp vụ</text><rect x="13" y="38" width="130" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="78" y="62">status(id)</text><rect x="13" y="187" width="130" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="78" y="211">get(id)</text><path d="M78 76V187m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="165" y="38" width="130" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="62">total()</text><rect x="165" y="187" width="130" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="211">count()</text><path d="M230 76V187m-6 -7l6 7 6 -7" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="317" y="38" width="130" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="382" y="62">pause(id)</text><rect x="317" y="187" width="130" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="382" y="211">setPaused(id)</text><path d="M382 76V99L443 130L382 161L321 130L382 99 M382 161V187m-6 -7l6 7 6 -7 M321 130H276m7 -6l-7 6 7 6" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="382" y="135">active?</text><text x="266" y="112">Từ chối</text><text x="154" y="251">2 hàm chỉ chuyển tiếp</text><text x="382" y="251">1 hàm giữ luật</text></g>
</svg>

`status(id)` trả nguyên `get(id)`, `total()` trả nguyên `count()`. Chỉ `pause` đọc trạng thái và có thể từ chối. Tỉ lệ chuyển tiếp là 2/3, xấp xỉ 66,7%. Xoá cả tầng vì hơn nửa số hàm chuyển tiếp thì mất luôn `pause`, chỗ duy nhất giữ luật tạm dừng.

Giờ sửa nút Dừng nhanh cho gọi `pause(id)` rồi `respond`, giống nút Tạm dừng, và so hai bản. Mỗi dòng import tính một lần dù kéo vào nhiều tên.

| Đại lượng | Trước | Sau |
|---|---:|---:|
| Dòng import nội bộ | 3 | 2 |
| Import nhảy cóc qua tầng nghiệp vụ | 1 | 0 |
| Hàm nghiệp vụ chỉ chuyển tiếp | 2/3 | 2/3 |
| Số nút đi qua phép kiểm trong `pause` | 1/2 | 2/2 |
| Mã HTTP nút Dừng nhanh trả cho gói đã huỷ | 200 | 409 |

Tỉ lệ hàm chỉ chuyển tiếp vẫn là 2/3, nhưng luật giờ được giữ ở cả hai nút, vì lần sửa chỉ đổi phía gọi. Vậy tỉ lệ này chỉ cho biết nên xem lại hàm nào, không cho biết có nên xoá tầng hay không.

> **Chưa đo.** Đây là phép đếm trên ba file của ví dụ, chưa đo số lần nút Dừng nhanh đã bấm trên gói không hoạt động.

## 4. Mô hình hoá từng bước

Đi lại lần bấm **Dừng nhanh** trên gói số 7 (đã huỷ), ở bản trước (code mục 1.2) và bản sau (nút gọi `pause`).

| Bước | Bản trước | Bản sau |
|---:|---|---|
| 1 | `quickPause(7)` nhận mã gói | `quickPause(7)` nhận mã gói |
| 2 | Gọi thẳng `setPaused(7)` ở tầng dữ liệu | Gọi `pause(7)` ở tầng nghiệp vụ |
| 3 | Không ai đọc trạng thái | `pause` gọi `get(7)`, thấy `cancelled`, trả `"denied"` |
| 4 | Ghi `paused`, trả 200. Gói đã huỷ thành tạm dừng | Không ghi, `respond` đổi `"denied"` thành 409 |

Ở bản sau, hai nút chạy cùng bước 2 đến 4, nên sửa luật chỉ phải mở một hàm.

**Đổi một chi tiết.** Tiệm mở thêm chi nhánh, nhân viên mỗi vùng chỉ được thấy số gói thuộc vùng mình. Nếu ô tổng đang gọi thẳng `count()` theo tab "Mở đường đọc", nó đếm cả tiệm trong khi danh sách bên dưới đã lọc theo vùng. Lúc này `total()` không còn là hàm chỉ chuyển tiếp nữa, vì nó phải biết vùng của nhân viên, nên đường đọc phải đóng lại.

<details>
<summary>Vì sao không chỉ sửa câu đếm trong count() cho lọc theo vùng?</summary>

`count()` không biết nhân viên đang đăng nhập phụ trách vùng nào. "Ai được xem phần nào" là luật của tiệm, nên đặt ở `total()`; `count()` chỉ nhận vùng làm tham số. Nếu để từng màn tự truyền vùng vào `count()`, mỗi màn là một chỗ có thể quên lọc.

</details>

## 5. Khi nào không dùng

**Báo cáo chỉ đọc một bản số liệu đã chốt.** Nếu ai xem cũng thấy như nhau, cho màn báo cáo gọi thẳng một hàm truy vấn riêng. Thêm hàm nghiệp vụ chỉ chuyển tiếp truy vấn đó là thêm một chỗ phải lần theo mỗi khi đổi tên cột, mà không giữ thêm luật nào.

**Công cụ dòng lệnh chỉ làm một việc.** Đầu vào là một mã gói, đầu ra là một dòng chữ, không có màn hình nào cập nhật theo trạng thái. Một hàm nhận tham số rồi in kết quả là đủ. Tách ba vai MVC thành ba lớp chỉ bắt người sửa câu in mở thêm file mà chưa tách được quyết định nào.

**Tách máy để ngăn ghi thẳng.** Nếu chỉ muốn controller không ghi thẳng dữ liệu, hãy giữ luật import và kiểm nó trong code. Đưa tầng dữ liệu sang máy khác biến một lần gọi hàm thành một lần gọi mạng có thể mất kết nối, mà controller vẫn gọi nhầm được nếu hàm ghi còn mở cho nó.

## 6. Tự kiểm

**1. Vì sao hàm `get` trả chuỗi trạng thái lên tầng trên mà không tạo ra phụ thuộc ngược?**

<details>
<summary>Đáp án</summary>

`get` trả một chuỗi mà không cần biết ai nhận, nên file dữ liệu không nhắc tên nào của giao diện. Phụ thuộc ngược chỉ có khi tầng dưới phải import hàm hoặc kiểu do tầng trên định nghĩa.

</details>

**2. Vì sao cùng tỉ lệ 2/3 hàm chỉ chuyển tiếp mà hai bản xử lý nút Dừng nhanh khác nhau?**

<details>
<summary>Đáp án</summary>

Tỉ lệ chỉ mô tả thân các hàm ở tầng nghiệp vụ, và tầng đó không đổi. Cái đổi là phía gọi: bản trước đi vòng qua `pause`, bản sau đi qua nó.

</details>

**3. Vì sao bỏ hết import ngược mà vẫn có thể phải sửa tầng nghiệp vụ khi đổi mã HTTP?**

<details>
<summary>Đáp án</summary>

`pause` có thể trả thẳng con số 409 thay vì `"denied"`. Khi đó không có dòng import nào đi lên, nhưng tầng nghiệp vụ vẫn đang theo quy ước của HTTP. Cách kiểm là thử gọi `pause` từ một chương trình không dùng HTTP: nếu nó phải hiểu 409 là gì thì quy ước giao diện đã lọt xuống dưới.

</details>

**Ôn lại — Bài 11. Cả hai nút cùng gọi một hàm thủ tục đọc gói, kiểm rồi lưu (transaction script). Đã cần dựng domain model, tức đối tượng tự giữ luật của mình, chưa?**

<details>
<summary>Đáp án</summary>

Chưa có đủ lý do. Một hàm thủ tục đã gom được quyết định cho cả hai nút vào một chỗ. Chỉ nên đổi khi nhiều thao tác khác bắt đầu tự lặp lại luật trên cùng trạng thái của gói.

</details>

## 7. Đi sâu

- [[be-01-api-design]] — chốt cách trả lỗi như 409 cho nhiều bên gọi HTTP.
- [[be-02-database-engineering]] — chi phí thật của câu truy vấn nằm dưới một hàm chỉ chuyển tiếp như `count()`.
- [[msg-16-cqrs]] — khi đường đọc báo cáo và đường ghi cần hai cách biểu diễn dữ liệu khác nhau.

→ **Bài 13 — Hexagonal, Onion, Clean** — nếu tầng nghiệp vụ vẫn phải import file của database, có cách nào đảo mũi tên đó mà vẫn ghi được gói?
