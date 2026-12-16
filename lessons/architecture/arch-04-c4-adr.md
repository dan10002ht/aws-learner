# Bài 4 — Vẽ và ghi quyết định

## 1. Tình huống

“Vì sao chỗ này lại làm vậy?” Bạn mới vào team chỉ vào dòng `await chargeDueCycles(body.today)` giữa các route HTTP của cửa hàng cà phê. Người duy nhất biết vì sao team đặt việc thu tiền ở đó đã nghỉ việc. Tuần tới cửa hàng muốn bảo trì API đúng giờ thu tiền và bạn mới định chuyển cả thư mục `jobs` sang một tiến trình riêng. Trước khi đồng ý, bạn cần biết tiến trình mới sẽ đọc lịch giao ở đâu và vì sao trước đây cả hai việc lại chạy chung. Bạn sẽ tìm hai câu trả lời ấy ở đâu?

## ⏸ Dừng lại — đoán trước

Nếu chỉ còn một buổi bàn giao với người viết job, bạn sẽ nhờ họ để lại gì?

- A. Một hình có đủ tên file, từng hàm và mọi câu SQL theo thứ tự gọi.
- B. Một hình chỉ ra ứng dụng nào đọc kho nào, kèm một bản ghi lý do chọn chạy chung và điều kiện cần xét lại.
- C. Một dòng trong README xác nhận chuyển job ra riêng là việc của phiên bản sau.

## 2. Cơ chế

Chọn **B**. Bạn có thể lần từ `server.ts` đến chỗ mở SQLite để kiểm lại hình. Còn giữa hai lý do “cần khởi động lab bằng một lệnh” và “đã thử chạy riêng nhưng chậm quá”, cả hai đều có thể dẫn tới đúng dòng `await` ấy. Chỉ người từng cân nhắc hai cách mới cho bạn biết nên tìm kết quả đo tốc độ hay thử khởi động từ máy mới.

**Vẽ để trả lời một câu hỏi, ghi quyết định để giữ lại lý do mà code không kể được.** Phần dưới đi lần lượt từng việc.

### 2.1 Chọn câu hỏi trước khi vẽ

Một **view** là cách nhìn hệ thống dành cho một mối quan tâm cụ thể. Nhân viên cần biết ai được nhờ bỏ kỳ hộ. Người tách job lại cần biết lịch giao nằm ở đâu. Tên kho dữ liệu thừa cho câu hỏi đầu mà cần cho câu sau.

**C4** của Simon Brown cho phép thay đổi độ chi tiết bằng cách chọn một ô trong hình trước rồi vẽ bên trong ô ấy. Ở **mức 1, system context**, ta hỏi hệ thống phục vụ ai và nhờ hệ thống nào làm việc gì. Trong hình này, hai vai trò người dùng ở trên, app mà ta chịu trách nhiệm ở giữa. Hai ô dưới biểu diễn những dịch vụ mà cửa hàng cần khi thu tiền và thông báo kết quả. Tên file nhỏ bên dưới cho biết lab mô phỏng chúng ở đâu.

<svg viewBox="0 0 500 330" role="img" aria-labelledby="arch04-1-t arch04-1-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch04-1-t">C4 mức 1 · Bối cảnh đặt cà phê</title>
<desc id="arch04-1-d">Người mua và nhân viên dùng hệ thống đặt cà phê. Hai vai trò bên ngoài là thanh toán và mail, đều được mô phỏng.</desc>
<defs><marker id="arch04-1-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="14">
<text x="250" y="20" font-weight="bold">C4 · Mức 1 · Bối cảnh nghiệp vụ</text>
<rect x="16" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="58" font-weight="bold">Người mua</text>
<rect x="284" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="58" font-weight="bold">Nhân viên</text>
<path d="M65 71V143" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="155" y="98">Đặt gói, bỏ kỳ</text>
<path d="M435 71V143" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="345" y="98">Xem danh sách, bỏ kỳ hộ</text>
<rect x="50" y="145" width="400" height="57" rx="10" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/>
<text x="250" y="167" font-weight="bold">Hệ thống đặt cà phê định kỳ</text>
<text x="250" y="187">Quản lý lịch giao và thu tiền</text>
<path d="M65 202V259" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="147" y="235">Yêu cầu thu tiền</text>
<path d="M435 202V259" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-1-a)"/>
<text x="350" y="235">Gửi thông báo</text>
<rect x="6" y="261" width="220" height="58" rx="10" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="283" font-weight="bold">Cổng thanh toán</text>
<text x="116" y="303">Mô phỏng · gateway.ts</text>
<rect x="274" y="261" width="220" height="58" rx="10" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="283" font-weight="bold">Dịch vụ mail</text>
<text x="384" y="303">Mô phỏng · mailer.ts</text>
</g>
</svg>

Đọc từ đuôi mũi tên đến đầu mũi tên thành một câu. “Nhân viên bỏ kỳ hộ qua hệ thống đặt cà phê” cho người phụ trách cửa hàng cơ hội hỏi lại “bỏ hộ một kỳ hay nhiều kỳ?”. Nhãn “sử dụng” làm mất cơ hội đó.

Đến câu “dừng API thì cái gì còn chạy?”, mở ô xanh ở giữa. **Mức 2, container**, chỉ ra những ứng dụng và kho dữ liệu hợp thành hệ thống, công nghệ của chúng và cách chúng liên lạc. Một **container trong C4** có thể là chính ứng dụng Node.js hoặc kho dữ liệu SQLite. Docker container là cách đóng gói và chạy phần mềm trong môi trường cô lập. Bạn có thể chạy lab bằng Node.js trên máy không cài Docker mà vẫn vẽ được cả hai container C4 này.

<svg viewBox="0 0 500 470" role="img" aria-labelledby="arch04-2-t arch04-2-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch04-2-t">C4 mức 2 · Các container của s0-crud</title>
<desc id="arch04-2-d">Hai nhóm người dùng gọi HTTP vào API. Job và hai hàm giả nằm trong cùng ứng dụng Node.js, dùng SQLite làm kho dữ liệu.</desc>
<defs><marker id="arch04-2-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" fill="currentColor" font-family="sans-serif" font-size="14">
<text x="250" y="20" font-weight="bold">C4 · Mức 2 · Bản chạy tại máy</text>
<rect x="16" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="116" y="58" font-weight="bold">Người mua</text>
<rect x="284" y="36" width="200" height="35" rx="10" fill="#8b5cf6" fill-opacity="0.14" stroke="currentColor"/>
<text x="384" y="58" font-weight="bold">Nhân viên</text>
<path d="M65 71V143" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2-a)"/>
<text x="155" y="98">Đặt gói · HTTP/JSON</text>
<path d="M435 71V143" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2-a)"/>
<text x="345" y="98">Bỏ kỳ hộ · HTTP/JSON</text>
<rect x="9" y="116" width="482" height="345" rx="14" fill="none" stroke="currentColor" stroke-dasharray="5 4"/>
<text x="250" y="136">Hệ thống đặt cà phê</text>
<rect x="28" y="145" width="444" height="148" rx="10" fill="#3b82f6" fill-opacity="0.14" stroke="currentColor"/>
<text x="250" y="167" font-weight="bold">Web/API · Node.js + TypeScript</text>
<text x="250" y="187">Xử lý đăng ký và chạy job thu tiền</text>
<text x="250" y="207">POST /jobs/charge gọi hàm trong API</text>
<rect x="40" y="222" width="200" height="57" rx="10" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/>
<text x="140" y="244" font-weight="bold">Cổng thanh toán giả</text>
<text x="140" y="264">chargeCard · TypeScript</text>
<rect x="260" y="222" width="200" height="57" rx="10" fill="#f59e0b" fill-opacity="0.14" stroke="currentColor"/>
<text x="360" y="244" font-weight="bold">Dịch vụ mail giả</text>
<text x="360" y="264">sendMail · TypeScript</text>
<path d="M250 293V373" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#arch04-2-a)"/>
<text x="366" y="337">Đọc và ghi · SQL (node:sqlite)</text>
<rect x="48" y="375" width="404" height="65" rx="10" fill="#10b981" fill-opacity="0.14" stroke="currentColor"/>
<text x="250" y="397" font-weight="bold">Kho dữ liệu · SQLite</text>
<text x="250" y="417">Gói, đăng ký, kỳ giao và đơn giao</text>
</g>
</svg>

Nét đứt bao quanh phần cửa hàng quản lý. Màu xanh dương chỉ ứng dụng, xanh lá chỉ kho dữ liệu. Hai ô nhỏ nằm **trong** ứng dụng để nhắc rằng ở bản chạy tại máy, hai vai trò dịch vụ của hình trước do hai hàm TypeScript đảm nhiệm. `gateway.ts` ghi lần thu thành công vào mảng `charges`, `mailer.ts` thêm thư vào mảng `outbox`. Vì thế bạn sẽ tìm vô ích nếu đi tìm địa chỉ mạng của cổng thanh toán trong lab. Tương tự, SQLite là kho riêng trên hình vì ta cần biết dữ liệu nằm đâu, dù thư viện xử lý SQL chạy ngay trong tiến trình Node.js.

Mở `labs/architecture/s0-crud/src/server.ts`. Lệnh khởi động chạy file này. Tên thư mục `jobs` gợi ý một việc chạy theo lịch, nhưng hãy tìm xem ai thực sự gọi hàm.

```ts
  if (method === "POST" && path === "/jobs/charge") {
    await chargeDueCycles(body.today);
    return { status: 200, body: { ok: true } };
  }
```

Bên gọi truyền ngày cần xét. API chờ hàm chạy xong mới trả kết quả thành công. Trong bản này không có bộ hẹn giờ tự gọi hàm mỗi sáng. Muốn nhờ một bộ hẹn giờ bên ngoài gọi HTTP cũng được, nhưng khi API dừng thì bộ hẹn giờ ấy sẽ gọi vào đâu? Đưa lịch kích hoạt ra ngoài vẫn để nguyên chỗ thực thi.

**Mức 3, component**, mở riêng một container. Một component gom phần code cùng đảm nhiệm một việc đằng sau một cách gọi xác định. Nếu đang tìm chỗ phát sinh thư, hãy mở Web/API. Bộ định tuyến HTTP chuyển yêu cầu cho phần quản lý đăng ký của khách, phần hỗ trợ của nhân viên hoặc phần thu tiền. Phần của khách và phần thu tiền cùng gọi `sendMail`. Phần hỗ trợ ghi việc bỏ kỳ mà không gọi hàm đó. Chỉ phần thu tiền gọi `chargeCard`. Vẽ hết các cột của SQLite ở mức này sẽ tốn chỗ mà vẫn không cho bạn biết vì sao khách không nhận thư khi nhân viên bỏ hộ.

> **Nguồn.** Simon Brown mô tả phạm vi của [system context](https://c4model.com/diagrams/system-context), [container](https://c4model.com/diagrams/container) và [component](https://c4model.com/diagrams/component). Ông phân biệt [container với Docker](https://c4model.com/abstractions/container) và khuyên ghi rõ hướng, ý nghĩa quan hệ cùng công nghệ giao tiếp giữa các container trong [hướng dẫn ký hiệu](https://c4model.com/diagrams/notation).

#### ⏸ Dừng lại — đoán trước

Bạn chạy thêm một tiến trình Node.js. Nó cũng import `db.ts` như API. Cả hai đều không đặt `DB_FILE`. Khách vừa tạo một gói qua API. Vì sao job mới có thể đọc được bảng `plans` mà chẳng thấy kỳ nào của khách?

- A. Hai tiến trình mở hai database trong bộ nhớ, mỗi bên đều tự tạo dữ liệu gói mẫu.
- B. Cùng import một file thì phải cùng kết nối, có lẽ khách đã huỷ.
- C. SQLite chỉ cho phép tiến trình tạo bảng đọc các dòng của bảng ấy.

### 2.2 Giữ lại lý do để người sau biết lúc nào nên đổi

Chọn **A**. Trong `db.ts`, khi không có `DB_FILE`, mỗi tiến trình chạy dòng sau với giá trị `:memory:`.

```ts
export const db = new DatabaseSync(process.env.DB_FILE ?? ":memory:");
```

Ngay bên dưới, file tạo các bảng rồi chèn hai gói `weekly` và `monthly`. Thấy hai gói ấy chỉ chứng minh bước khởi tạo đã chạy. Muốn kiểm việc chia sẻ dữ liệu, hãy tìm **mã đăng ký vừa được API tạo** từ phía job. Dùng một dòng chỉ một bên vừa ghi sẽ phân biệt được hai kho có cùng dữ liệu mẫu.

Một **Architecture Decision Record** (ADR) là bản ghi ngắn về một quyết định kiến trúc và những điều khiến nhóm chọn như vậy. Đặt tiêu đề sao cho đọc danh sách file là nhận ra lựa chọn. Sau đó viết cho người có thể sẽ phải đảo ngược nó. Thử đọc `sau/001.md` trong lab riêng của bài theo bốn câu hỏi.

**Context** trả lời “lúc ấy ta bị ràng buộc bởi những gì?”. Lab cần chạy bằng một lệnh, dữ liệu mặc định nằm trong bộ nhớ, còn chạy riêng sẽ cho phép thu tiền khi API nghỉ. Giữ cả lý do ủng hộ phương án kia. Nếu chỉ viết “chạy chung đơn giản hơn”, người sau phải đoán bạn muốn giảm số lệnh, giảm chi phí máy hay giảm thời gian chờ.

**Decision** trả lời “nhóm chốt làm gì?”. Câu “chúng tôi để POST /jobs/charge gọi và chờ chargeDueCycles trong tiến trình API” đủ cụ thể để lần theo code. Chữ “chờ” còn phân biệt với phương án nhận lệnh xong trả lời ngay, dù cả hai phương án đều có thể giữ nguyên URL.

**Status** cho biết người đọc có thể dựa vào lựa chọn này đến đâu. Một đề xuất còn chờ đồng ý là `proposed`. Khi đã nhận thì ghi `accepted`. Một lựa chọn được cho nghỉ có thể mang trạng thái `deprecated`. Khi có bản mới thay thế, dùng `superseded` và chỉ tới bản mới. Một quyết định đã được chấp nhận vẫn có thể đang chờ triển khai, nên kiểm bản đang chạy trước khi lên lịch bảo trì.

**Consequences** trả lời “từ ngày chọn như vậy, điều gì trở thành sự thật mà lần sau phải tính đến?”. Job thấy ngay dữ liệu API vừa ghi, nhưng dừng API cũng làm mất đường nhận lệnh thu. Người gọi còn phải đợi xử lý các kỳ tới hạn. Hệ quả thứ hai chính là bối cảnh của quyết định mới khi cửa hàng yêu cầu thu xuyên giờ bảo trì.

> **Nguồn.** Michael Nygard đề nghị mỗi bản ghi tập trung vào một quyết định, giữ cả hệ quả bất lợi và giữ lại bản cũ khi đảo quyết định. Xem [Documenting Architecture Decisions](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions). Cách đặt tên file ba chữ số và cú pháp liên kết dưới đây là quy ước của lab.

### 2.3 Quyết định nào đáng một file?

Dùng phép thử “khó đổi” của Bài 1. Giả sử sáng mai phải chọn ngược lại, hãy kể tên **người phải phối hợp, dữ liệu phải giữ và lời hứa với bên gọi**. Nếu bạn phải hỏi cửa hàng giờ nào được dừng thu, đưa lịch đã tạo sang chỗ job mới đọc được và tìm ai còn gọi đường HTTP cũ, lý do của lựa chọn hôm nay đáng để ghi. Đổi tên biến `rows` bên trong hàm thì người sửa tự kiểm được hết bằng code và test.

> **Suy luận.** Ta thấy cách chạy chung trong code. Yêu cầu khởi động bằng một lệnh và buổi bảo trì là giả định để tập ra quyết định. Khi tiếp quản hệ cũ mà không tìm thấy lý do ban đầu, hãy ghi điều đã quan sát, đánh dấu phần chưa biết rồi đề xuất quyết định cho hôm nay. Đừng gán suy đoán của mình cho người đã nghỉ.

## 3. Con số và một phép tính thử

Cùng một yêu cầu bàn giao “giải thích vì sao job chạy chung và khi nào cần tách”, thử đếm bằng chứng ở hai bản ghi. Trước hết, từ thư mục lab của Bài 4, đếm các file thực sự lấy kết nối trong hai thư mục xử lý nghiệp vụ.

```bash
cd labs/architecture/arch-04-c4-adr
grep -l 'import { db }' ../s0-crud/src/{routes,jobs}/*.ts
```

```text
../s0-crud/src/routes/admin.ts
../s0-crud/src/routes/subscriptions.ts
../s0-crud/src/jobs/charge.ts
```

Có 2 file route + 1 file job = 3 nơi dùng `db`. Khi cả ba cùng chạy trong API, chúng dùng một kết nối. Nếu chuyển riêng file job sang tiến trình mới và giữ cấu hình mặc định, ta có 1 kho của API + 1 kho của job = 2 kho độc lập. Số dòng import vẫn là 3. Vì thế đếm import đủ để tìm nơi cần đọc nhưng chưa đủ để quyết định việc tách có an toàn.

Với hai bản 001, chỉ tính câu trả lời có ghi trong file.

| Câu hỏi bàn giao | Trước · `truoc` | Sau · `sau` |
|---|---|---|
| Job chạy ở đâu? | Trong API | Trong API |
| Vì sao chạy riêng có thể mất dấu lịch? | Không ghi | SQLite mặc định nằm trong bộ nhớ |
| Khi nào cần xét lại? | Không ghi | Phải thu khi API nghỉ |
| Câu trả lời tìm thấy | 1/3 | 3/3 |

> **Chưa đo.** Hai bản dùng cùng code `s0-crud`. Chênh lệch hai câu trả lời là kết quả đọc bản ghi theo ba câu hỏi trên. Muốn biết bàn giao có nhanh hơn không, cần cho người chưa biết app tự lần ra chỗ mở database và đo thời gian.

## 4. Thực hành

Dùng Node.js từ 22.18 và Bash, không cần cài package. Đứng ở `labs/architecture/arch-04-c4-adr` như mục 3. Chạy bản trước rồi đọc file vừa kiểm.

```bash
node check.ts truoc
cat truoc/001.md
```

```text
Đúng hình thức: 1 ADR
# 001 — Chạy job thu tiền trong API

## Context
Cần thu tiền định kỳ.

## Decision
Chúng tôi chạy job trong API cho đơn giản.

## Status
accepted

## Consequences
Dễ vận hành.
```

Mở `check.ts`. Script tách mục theo dòng bắt đầu bằng `## `, kiểm bốn mục có chữ, đọc trạng thái ở dòng đầu của mục Status rồi đối chiếu đích liên kết với tên file Markdown trong cùng thư mục. Câu “Dễ vận hành” đủ để vượt qua phép kiểm có chữ. Bạn sẽ dùng bằng chứng nào để phản bác câu ấy nếu có người đề nghị dừng API?

**Vẽ lại trước khi đọc bản sau.** Che hai hình ở mục 2. Vẽ mức 1 bằng cách lần từ hai nhóm route đến việc cửa hàng nhờ bên ngoài làm. Sang mức 2, mở `../s0-crud/package.json` để tìm lệnh khởi động rồi lần qua `src/server.ts`, `src/jobs/charge.ts` và `src/db.ts`. Ghi tên công nghệ cạnh từng container và đặt động từ lên từng mũi tên. Nếu vẽ thêm một ứng dụng thu tiền, hãy chỉ ra lệnh nào khởi động nó trong bản này. Đối chiếu cả hai hình rồi đọc bản sau.

```bash
cat sau/001.md
node check.ts sau
```

```text
Đúng hình thức: 1 ADR
```

Lần này bạn có thể gạch dưới câu giải thích vì sao hai tiến trình cùng mở SQLite vẫn có thể thấy hai lịch khác nhau. Script cho kết quả y hệt trước. Nó **chỉ kiểm hình thức**, không thể xác nhận lý do đúng với code hay còn đúng với cửa hàng.

**Cố ý làm hỏng.** Giả sử nhóm vừa chấp nhận phương án chạy riêng trong `thay/002.txt`. Đây là tình huống mới để tập ghi lịch sử, code mẫu vẫn chạy chung. Tạo bản sao tạm, bỏ liên kết về quyết định cũ và ghi thẳng nội dung mới dưới số 001. Giữ cửa sổ terminal này đến hết lab.

```bash
WORK=$(mktemp -d)
cp -R sau "$WORK/adr"
sed '/^Supersedes:/d;s/^# 002/# 001/' thay/002.txt > "$WORK/adr/001.md"
node check.ts "$WORK/adr"
```

```text
Đúng hình thức: 1 ADR
```

**Tự tìm.** Chỉ đọc `"$WORK/adr/001.md"`. Người tiếp quản thấy cấu hình dùng chung một file. Họ có thể biết lần chạy thử đầu tiên đã dùng kho nào, hoặc vì sao trước kia người gọi HTTP phải chờ không? So với bản gốc bằng cách đếm dòng nhắc tới bộ nhớ.

```bash
grep -c 'bộ nhớ' "$WORK/adr/001.md"
grep -c 'bộ nhớ' sau/001.md
```

```text
0
2
```

<details>
<summary>Mở khi đã tìm ra điều mất đi</summary>

Bản hiện tại khiến người đọc dễ tưởng từ đầu hai bên đã dùng một file. Không còn dấu vết của ràng buộc chạy bằng một lệnh, cách chia sẻ kết nối cũ và cam kết chờ job xong. Nếu lưu trong Git thì vẫn có thể tìm lại phiên bản cũ, nhưng người đọc phải biết có một lần đảo quyết định mới đi tìm. Hai dòng vừa đếm là dấu vết của ví dụ này. Chèn chữ “bộ nhớ” hai lần vào bản mới cũng không khôi phục được lịch sử.

</details>

**Khôi phục và thay thế.** Lấy lại bản 001, giữ nguyên bối cảnh, quyết định và hệ quả. Chỉ cập nhật trạng thái cùng liên kết chỉ đường. Bản 002 có số mới và dòng `Supersedes` dẫn về 001. Đọc xuôi từ bản cũ biết hôm nay theo bản nào, đọc ngược từ bản mới biết vì sao phải đổi.

```bash
awk '/^accepted$/ {print "superseded"; print "Superseded by: [002](002.md)"; next} 1' \
  sau/001.md > "$WORK/adr/001.md"
cp thay/002.txt "$WORK/adr/002.md"
node check.ts "$WORK/adr"
```

```text
Đúng hình thức: 2 ADR
```

Thử phá cả ba điều kiện trên bản sao.

```bash
sed 's/^accepted$/done/;s/001.md/099.md/;/^## Context/d' thay/002.txt > "$WORK/adr/002.md"
node check.ts "$WORK/adr"
echo $?
```

```text
002.md: thiếu Context
002.md: trạng thái sai (done)
002.md: liên kết sai (Supersedes: [001](099.md))
1
```

Mã thoát 1 báo có lỗi. Chép lại bản 002 và kiểm cả hai file trước khi làm bài riêng.

```bash
cp thay/002.txt "$WORK/adr/002.md"
node check.ts "$WORK/adr"
```

**Tự viết 003.** Tạo `"$WORK/adr/003.md"` có tiêu đề và bốn mục như 001. Lần theo `skipCycle` và `adminSkipCycles` rồi quyết định có tiếp tục để mỗi route tự kiểm và ghi việc bỏ kỳ trong bản học thử hay không. Ghi một lợi ích, một hậu quả kiểm được bằng lịch ba kỳ và một yêu cầu khiến bạn xét lại. Dùng `proposed` cho lựa chọn còn chờ nhóm duyệt. Quyết định này độc lập với chuyện chạy job nên không thay 002.

```bash
node check.ts "$WORK/adr"
```

Hỏi người đọc cần kiểm lại luật nào khi thêm đường bỏ kỳ từ file nhập. Nếu họ chưa thấy hai route bất đồng ở đâu, hãy sửa mục hệ quả.

## 5. Khi nào không dùng

**Chỉ cần tìm một hàm.** Nếu câu hỏi là “ai gọi `chargeCard`?” và tìm tham chiếu chỉ ra ngay `jobs/charge.ts`, đưa đường dẫn tới hàm là đủ. Vẽ thêm mức 3 cho từng thư mục sẽ buộc người đổi tên file phải sửa cả hình dù trách nhiệm vẫn nguyên.

**Chỉ cần biết thứ tự.** Cùng một mũi tên từ API tới SQLite có thể ứng với việc ghi trước hoặc sau khi thu. Muốn biết chuyện gì xảy ra nếu dừng giữa hai việc, mở nhánh `result.ok` và ghi thứ tự gọi hàm rồi ghi dữ liệu. Thêm mũi tên vào hình container mà không ghi thời điểm vẫn để ngỏ câu hỏi ấy.

**Chỉ đổi chi tiết cục bộ.** Nếu thay tên biến trong vòng lặp mà mọi bên gọi, dữ liệu lưu và cách chạy đều giữ nguyên, để diff và test giải thích. Viết một ADR riêng cho lần đổi tên làm người tìm quyết định về thu tiền phải đọc thêm một tiêu đề không liên quan.

Ngay cả khi cần cả hình lẫn ADR, chúng có hai nhịp cập nhật khác nhau. Khi bản chạy riêng thực sự đi vào dùng, phải vẽ lại mức 2, giữ lịch sử 001 và kiểm xem còn ai gọi URL cũ. Đặt `DB_FILE` ngày mai không tự chép các kỳ đang ở trong bộ nhớ hôm nay. Nếu cần giữ chúng, phải đọc ra trước khi dừng tiến trình cũ và đối chiếu mã đăng ký cùng số kỳ sau khi chuyển. Nếu tiến trình đã dừng mà không có bản sao, ADR chỉ giải thích được nguyên nhân mất dữ liệu.

## 6. Tự kiểm

**1. Vì sao đổi từ gọi job bằng tay sang hẹn giờ gọi HTTP vẫn chưa đáp ứng yêu cầu bảo trì?**

<details>
<summary>Đáp án</summary>

Bộ hẹn giờ thay người gửi yêu cầu. Hàm thu tiền vẫn cần API đang nhận yêu cầu và kết nối mà API mở. Phải kiểm nơi thực thi và nơi đọc lịch khi API dừng.

</details>

**2. Vì sao thấy gói weekly ở cả hai tiến trình chưa chứng minh chúng dùng chung dữ liệu?**

<details>
<summary>Đáp án</summary>

Mỗi lần khởi tạo kho mới đều có thể chèn gói mẫu. Hãy tạo đăng ký ở một bên rồi dùng đúng mã vừa sinh để tìm ở bên kia.

</details>

**3. Vì sao 002 đã ghi đủ quyết định mới mà vẫn cần giữ 001?**

<details>
<summary>Đáp án</summary>

Khi một bản cài cũ chưa đặt đường dẫn database, 001 giải thích vì sao trước kia nó vẫn thu được. Người chuyển bản biết cần kiểm dữ liệu trong bộ nhớ trước khi dừng API.

</details>

**Ôn lại — Bài 3. Hai route bỏ kỳ không import nhau. Chúng có thể có coupling về nghiệp vụ ở đâu?**

<details>
<summary>Đáp án</summary>

Cả hai cùng quyết định lúc nào một kỳ được chuyển sang `skipped`. Đổi giới hạn số kỳ liền nhau buộc ta xét cả hai đường ghi, kể cả đường nhân viên đang thiếu phép kiểm. Chỉ đếm import giữa hai file sẽ bỏ sót sự phụ thuộc vào cùng một luật.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần chọn phép thử chứng minh hai tiến trình thấy cùng một đăng ký.
- [[sd-28-payment-system]] — Đọc khi muốn vẽ lại ranh giới thanh toán lúc thay hàm giả bằng dịch vụ thật.
- [[sd-22-email-service]] — Đọc khi cần phân biệt việc nhận yêu cầu gửi thư với việc chuyển thư đến người nhận.

→ **Bài 5 — Clean Code và code smell** — Khi đã khoanh được phần code cần đọc, làm sao chọn chỗ đáng sửa trước giữa những hàm dài và những phép tính lặp?
