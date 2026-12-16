# Bài 17 — CQRS ngay trong code

## 1. Tình huống

Nhân viên cửa hàng cà phê muốn thêm cột “Số kỳ đã bỏ” vào danh sách gói để chọn người cần gọi lại. Bạn lần từ bảng trên màn hình tới hàm trả danh sách, đặt con trỏ vào kiểu `Subscription` để thêm trường. Trình soạn thảo báo chính kiểu này còn được dùng để tạo gói mới và để khai báo dữ liệu cho job thu tiền. Nếu để trường bắt buộc, người tạo gói phải điền cả một con số mà màn hình có thể đếm từ lịch. Làm thế nào để lần sau nhân viên đổi cột mà người phụ trách thu tiền không cần xem lại kiểu dữ liệu của mình?

## ⏸ Dừng lại — đoán trước

Cột mới chỉ để xem. Nếu vẫn dùng một file SQLite, bạn chọn cách nào trước?

- A. Thêm trường tuỳ chọn vào `Subscription` rồi quy ước chỉ màn danh sách mới có giá trị.
- B. Lưu số kỳ đã bỏ trên gói, tăng lên sau mỗi lần nhân viên hoặc khách bỏ kỳ.
- C. Cho danh sách một câu truy vấn trả đúng các cột cần hiển thị, giữ nguyên dữ liệu đầu vào của job.

## 2. Cơ chế

### 2.1 Một hàm chỉ đọc vẫn có thể phụ thuộc vào cách ghi

Chọn C. Thử hỏi người làm job phải làm gì nếu nhận được gói có số kỳ đã bỏ bằng ba. Chỉ với số ba, họ chưa biết khách bỏ ba kỳ liền nhau hay bỏ các kỳ 1, 3 và 5. Để quyết định cho bỏ thêm kỳ 4, người xử lý cần biết vị trí của các kỳ đã bỏ. Để gọi điện, nhân viên chỉ cần biết tổng số. Hai người đang nhìn cùng một lịch ở hai mức chi tiết khác nhau.

Một command là yêu cầu thay đổi trạng thái, chẳng hạn bỏ kỳ 4. Nơi nhận lệnh có trách nhiệm kiểm luật trước khi ghi. Trong `truoc/app/subscriptions.ts`, `skipCycle` đọc trạng thái gói, lấy lịch, kiểm kỳ đang chờ và đếm các kỳ bỏ liền kề. Có thể đọc rất nhiều trong lúc xử lý một lệnh. Điều khiến nó là lệnh nằm ở việc nếu được chấp nhận, kỳ 4 sẽ chuyển thành `skipped`.

Một query trả lời câu hỏi bằng dữ liệu đang có và không làm đổi trạng thái quan sát được. Nhân viên tải lại trang năm lần thì lịch giao vẫn phải như cũ nếu không có ai sửa. Giả sử lần mở trang đầu tiên còn ghi “đã gọi khách”. Lúc đó một người chỉ thử bộ lọc cũng có thể khiến cả nhóm bỏ qua cuộc gọi. Hãy tách thao tác xác nhận đã gọi thành lệnh riêng.

Bertrand Meyer gọi nguyên tắc ở mức phương thức là Command Query Separation (CQS). Theo cách phát biểu chặt, phương thức sửa trạng thái không trả giá trị, phương thức trả kết quả không sửa trạng thái. Fowler chấp nhận ngoại lệ như `pop` vừa lấy vừa bỏ phần tử đầu ngăn xếp. Trong lab, `skipCycle` trả cả kết quả thành công hoặc lỗi cho người gọi. Nó là lệnh theo ý định nghiệp vụ, dù chữ ký ấy không theo CQS chặt.

Bây giờ bỏ giá trị trả về của lệnh đi. Nếu `listSubscriptions` vẫn phải lấy từng `Subscription` rồi hỏi thêm về gói giá và lịch thì việc đổi chữ ký lệnh chẳng giúp gì cho cột mới. Ta cần quyết định khác ở mức mô hình dữ liệu và hành vi mà chương trình dùng để xử lý mỗi việc.

**CQRS (Command Query Responsibility Segregation) tách mô hình dùng để quyết định và ghi thay đổi khỏi mô hình trả lời câu hỏi của người đọc, ngay cả khi cả hai dùng chung một database.**

<svg viewBox="0 0 456 235" role="img" aria-labelledby="arch17-read-t arch17-read-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch17-read-t">Một lịch, hai đường truy cập</title><desc id="arch17-read-d">Bỏ kỳ kiểm lịch trước khi ghi. Danh sách lấy các cột trực tiếp từ cùng database.</desc>
<defs><marker id="arch17-read-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<rect x="10" y="6" width="194" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="107" y="30">Bỏ kỳ 1</text><rect x="252" y="6" width="194" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="349" y="30">Xem danh sách</text><path d="M107 42V82" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-read-tip)"/><path d="M349 42V82" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-read-tip)"/><rect x="10" y="84" width="194" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="107" y="108">Kiểm cả lịch</text><rect x="252" y="84" width="194" height="36" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="349" y="108">SQL cho màn hình</text><path d="M61 182V122" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-read-tip)"/><path d="M155 120V180" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-read-tip)"/><path d="M349 182V122" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-read-tip)"/><text x="34" y="157">đọc</text><text x="185" y="157">ghi</text><text x="386" y="157">đọc</text><rect x="10" y="183" width="436" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="207">SQLite · subscriptions, cycles, plans</text>
</svg>

Bên trái cần thấy những kỳ xung quanh kỳ 1 trước khi ghi. Bên phải có thể trả một ngày hoặc `null` cho cả lịch. Lấy một dòng bên phải gửi ngược về để ghi đè gói sẽ làm mất những dữ kiện vốn không có trên màn hình. Khi nhân viên bấm bỏ kỳ, hãy gửi mã gói và số kỳ muốn bỏ để bên trái tự đọc lại lịch và kiểm tra.

> **Nguồn.** Martin Fowler truy nguyên tên CQS về Meyer và phân biệt hai loại phương thức. Trong bài về CQRS, ông mô tả hai mô hình có thể dùng chung database và cảnh báo rằng với đa số hệ thống, sự phức tạp tăng thêm mang theo rủi ro. [Command Query Separation](https://martinfowler.com/bliki/CommandQuerySeparation.html) · [CQRS](https://martinfowler.com/bliki/CQRS.html)

### 2.2 Chọn đúng một dòng cho mỗi gói

Trong `truoc/app/admin.ts`, xem hàm trả danh sách phải lấy những gì để tạo một dòng trên màn hình.

```ts
    return store.all().map((sub) => {
      const plan = store.plan(sub.plan_id)!;
      const nextDue = store.nextDue(sub.id);
      return {
        id: sub.id, email: sub.customer_email, status: sub.status,
        total: adminTotalRounded(plan.price, sub), nextDue,
      };
    });
```

`all()` trả về mảng `Subscription`. Trong `truoc/app/ports.ts`, kiểu `DueCycle` của job cũng lấy toàn bộ `Subscription` rồi thêm số kỳ và giá. Nếu thêm trường tuỳ chọn như A, nơi nào nhận gói cũng phải phân biệt “chưa đếm” với “đếm được 0”. Nếu chọn B, khi một lần bỏ kỳ bị từ chối, ta còn phải bảo đảm bộ đếm không tăng. Cả hai cách đều làm tăng việc cho phía ghi.

Ở `sau/list.ts`, hãy tìm ba chỗ quyết định số dòng. Một gói nối với một bảng giá theo khoá `p.id`. Lịch có thể có sáu kỳ, nên nếu nối thẳng cả lịch vào thì gói có thể lặp sáu lần. Ta đặt một truy vấn con ngay tại vị trí cần đúng một giá trị.

```sql
      SELECT s.id, s.customer_email AS email, s.status,
             admin_total(p.price, s.quantity, s.discount_percent) AS total,
             (SELECT due_date FROM cycles c
              WHERE c.subscription_id = s.id AND c.status = ?
              ORDER BY c.number LIMIT 1) AS nextDue
      FROM subscriptions s JOIN plans p ON p.id = s.plan_id
      ORDER BY s.rowid
```

Dấu `?` nhận `scheduled`. Truy vấn con chỉ xét các kỳ thuộc gói của dòng ngoài, xếp theo số kỳ rồi lấy ngày của kỳ đầu tiên. Nếu không còn kỳ nào khớp, SQLite trả `null` tại cột này. Dòng của gói vẫn còn. Đặt điều kiện trạng thái kỳ vào `WHERE` bên ngoài sau một phép nối trái có thể làm mất luôn gói đã huỷ vì không có kỳ nào thoả điều kiện.

Một giả thiết khác nằm ở `JOIN plans`. Lab tạo mọi gói qua hàm kiểm tra bảng giá và không xoá giá. Nếu dữ liệu cũ có gói mồ côi, bản trước sẽ gặp lỗi khi đọc `plan.price`, còn phép nối trong sẽ âm thầm loại gói. Trước khi thay đường đọc thật, hãy đếm các gói thiếu bảng giá bằng phép nối trái và chốt cách báo thiếu. Kết quả khớp trên dữ liệu hợp lệ chưa trả lời được câu hỏi ấy.

Câu SQL đã trả đúng năm cột, kể cả tên trường. Bản sau chỉ sao chép mỗi dòng thành đối tượng JavaScript thông thường để khớp bản trước. Nó không tạo `Subscription`, không lấy mã thẻ và không yêu cầu đối tượng nghiệp vụ biết màn hình muốn gì. Hàm `admin_total` được đăng ký với SQLite để gọi lại `adminTotalRounded`. Nhờ vậy ta có thể đổi cách đọc mà không viết lại phép làm tròn bằng một công thức SQL gần giống.

Điểm này có giới hạn. Màn admin vốn làm tròn, còn job trong `truoc/app/charge.ts` gọi `chargeWithFlooredCents` làm tròn xuống. Giữ kết quả cũ cho admin chưa bảo đảm đó là số cent thực thu. Nếu nhân viên cần cột “Đã thu”, phải tìm giao dịch đã thành công và số tiền thực tế của nó. Đổi tên cột `total` sẽ tạo ra một lời hứa sai.

#### ⏸ Dừng lại — đoán trước

Kỳ 1 đã bỏ. Kỳ 2 được dời sang ngày 01/02, kỳ 3 vẫn là 20/01 cùng năm. Cả hai còn chờ. Để thay đường đọc mà giữ nguyên nghĩa `nextDue` của `store.nextDue`, bạn trả ngày nào?

- A. Ngày 20/01 vì đó là ngày gần nhất trong các kỳ còn chờ.
- B. Ngày 01/02 vì kỳ 2 đứng trước kỳ 3 theo số kỳ.
- C. Không có ngày vì lịch đã đảo thứ tự.

### 2.3 Lúc nào mới cần lưu thêm một bản?

Chọn B. Mở `truoc/adapters/sqlite.ts` và đọc `ORDER BY number LIMIT 1`. Tên `nextDue` dễ khiến người viết câu SQL mới chọn A. Đường chéo trong hình cho thấy hai cách sắp xếp đổi chỗ đúng hai ngày còn lại.

<svg viewBox="0 0 456 197" role="img" aria-labelledby="arch17-due-t arch17-due-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch17-due-t">Chọn theo số kỳ hoặc theo ngày</title><desc id="arch17-due-d">Kỳ hai có số nhỏ hơn nhưng ngày muộn hơn kỳ ba.</desc>
<defs><marker id="arch17-due-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="70" y="24">Kỳ 1 · bỏ</text><text x="228" y="24">Kỳ 2</text><text x="386" y="24">Kỳ 3</text><rect x="10" y="38" width="120" height="36" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="70" y="62">06/01</text><rect x="168" y="38" width="120" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="62">01/02</text><rect x="326" y="38" width="120" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="386" y="62">20/01</text><path d="M228 75L379 139" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-due-tip)"/><path d="M386 75L235 139" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#arch17-due-tip)"/><rect x="10" y="142" width="120" height="36" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="70" y="166">06/01</text><rect x="168" y="142" width="120" height="36" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="166">20/01</text><rect x="326" y="142" width="120" height="36" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="386" y="166">01/02</text><text x="97" y="113">Xếp theo ngày</text>
</svg>

Nếu nghiệp vụ muốn chọn A, hãy đổi yêu cầu và test ở một lượt riêng. Trong lần này ta chỉ thay cách lấy cùng một kết quả. Một truy vấn mới có thể trả dữ liệu vừa ghi xong mà vẫn sai nghĩa. Lưu sẵn kết quả còn thêm một cách sai nữa, đó là trả kết quả đúng của một thời điểm đã qua.

Giả sử nhiều màn cùng đếm lịch và sau khi đo, thao tác đếm vẫn chiếm phần lớn thời gian. Ta có thể làm một bảng đọc riêng, mỗi gói một dòng đã có sẵn số kỳ bỏ. Khi ghi lịch và sửa bảng đọc trong cùng giao dịch, một lượt đọc mới sau khi giao dịch hoàn tất thấy cả hai thay đổi. Đổi lại, lúc bỏ kỳ phải chờ cập nhật thêm bảng và nếu cập nhật thất bại thì cả lần ghi cũng thất bại.

Nếu chuyển việc đếm sang tác vụ chạy sau, lệnh bỏ kỳ có thể trả lời trước. Giả sử lệnh hoàn tất lúc 10 giờ 00 phút 02 giây và tác vụ cập nhật xong lúc giây thứ 09. Trong bảy giây ấy nhân viên có thể thấy số cũ. Tách hẳn database đọc còn cho phép cấp tài nguyên hoặc tạo chỉ mục riêng cho tìm kiếm. Khi đồng bộ bất đồng bộ, phải đo thời gian chờ, phát hiện lần cập nhật bị mất và biết cách dựng lại bảng đọc.

> **Suy luận.** Khoảng bảy giây là ví dụ tính từ hai mốc giả định. Khoảng trễ phụ thuộc vào thời điểm cập nhật. Hai bảng cùng database cũng có thể lệch nếu ghi ở hai thời điểm. Lab chỉ dùng các bảng gốc, không đo độ trễ đồng bộ.

CQRS cũng không buộc phải dùng event sourcing, tức lưu chuỗi thay đổi để dựng lại trạng thái. Ở đây câu SQL đọc trạng thái hiện tại của gói và kỳ. Khi cần vận hành bản đọc riêng, xem [[msg-16-cqrs]].

## 3. Con số và một phép tính thử

Đếm số lần chương trình gọi `all` hoặc `get` của SQLite để trả một danh sách. Bản trước gọi một lần lấy các gói, rồi mỗi gói một lần lấy giá và một lần lấy ngày. Với 1.000 gói cùng gói giá tuần, nó vẫn hỏi lại giá 1.000 lần. Tổng là 1 + 2 × 1.000 = 2.001. Bản sau gọi `all` một lần cho toàn bộ câu SQL.

| Đo trên cùng số gói | Trước, số lần gọi | Sau, số lần gọi | p95 trước | p95 sau |
|---|---:|---:|---:|---:|
| 10 | 21 | 1 | 0,103 ms | 0,031 ms |
| 100 | 201 | 1 | 3,002 ms | 0,210 ms |
| 1.000 | 2.001 | 1 | 17,261 ms | 1,369 ms |

Ở 1.000 gói, lấy 17,261 chia 1,369 được khoảng 12,6. Vì sao số lần gọi giảm 2.001 lần mà tỉ số hai p95 chỉ khoảng 12,6? SQLite vẫn phải tìm kỳ cho từng gói, gọi hàm tính tiền và trả đủ 1.000 dòng. Truy vấn con còn tham chiếu `s.id` nên công việc bên trong không hề cố định khi N tăng. Muốn biết nó tìm kỳ bằng cách nào, hãy xem kế hoạch thực thi trước khi thêm chỉ mục.

> **Chưa đo.** Đây là thời gian gọi hàm với SQLite trong bộ nhớ, mỗi lần một người đọc. Chưa đo đường truyền, dựng bảng trên trình duyệt hay lúc có người cùng ghi. Đổi cách tải dữ liệu theo lô cũng có thể giảm số lần gọi mà vẫn dùng chung mô hình. Tỉ số trên chỉ so hai đoạn code trong lab.

## 4. Thực hành

Dùng Node.js từ 22.18. Từ gốc repo chạy bản trước. Các khối kết quả dưới đây chép phần đầu ra chuẩn, bỏ cảnh báo thử nghiệm của SQLite ở luồng báo lỗi.

```bash
cd labs/architecture/arch-17-cqrs
npm run -s truoc
```

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.090 0.103 21
100 0.836 3.002 201
1000 8.576 17.261 2001
```

Thư mục `truoc` chép `src/app/*.ts` và `src/adapters/sqlite.ts` từ `s2-hexagonal`. Chỉ thêm `ORDER BY rowid` vào `all()` để hai bản cùng có thứ tự xác định trên dữ liệu lab. Câu cũ không cam kết thứ tự. Với danh sách thật cần chốt khoá sắp xếp nghiệp vụ và cách phân xử khi hai dòng trùng khoá.

Đọc `measure.ts` cạnh `arch-02-quality-scenario/measure.ts` của Bài 2. Cùng làm nóng mười lượt, đo riêng 100 lượt rồi lấy hạng 95 từ nhỏ lên. Bộ đếm bọc các lần thực thi ở một lượt khác để chi phí đếm không lọt vào mẫu. Mỗi cỡ dữ liệu đều so sâu hai mảng và so thêm chuỗi JSON để bắt cả thứ tự trường. Giờ kiểm lại cột cuối và thử dữ liệu khác với 1.000 gói cùng giá.

```bash
npm run -s sau
npm test -s
```

```text
v22.23.4 darwin arm64 Apple M4
N p50_ms p95_ms queries
10 0.025 0.031 1
100 0.135 0.210 1
1000 1.216 1.369 1
nextDue 2031-02-01 2031-02-01
{"id":"s1","email":"an0@example.com","status":"active","total":14.18,"nextDue":"2031-02-01"}
Khớp từng trường và thứ tự.
```

Trong `verify.ts`, gói đầu giảm 25%, gói thứ hai đã huỷ, gói thứ ba thiếu toàn bộ kỳ. Hai gói cuối cùng trả ngày trống nhưng vẫn phải có mặt. Test còn thử danh sách rỗng. Trước khi sửa, hãy tìm lời gọi khiến kỳ 1 của gói đầu biến mất khỏi các kỳ chờ.

Tạo bản sao tạm rồi mở `sau/list.ts` trong bản sao. Giữ nguyên cửa sổ terminal để dùng lại biến `LAB`.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Khi đường dẫn kết thúc bằng `/copy` trong thư mục tạm, đổi `c.status = ?` thành `c.status IN (?, 'skipped')` rồi chạy `npm test -s`. Đọc hai ngày trước khi mở lời giải. Trường nào của gói vẫn đúng khiến bạn dễ bỏ qua lỗi nếu chỉ kiểm trạng thái?

<details>
<summary>Đối chiếu với lệnh đã chạy</summary>

```text
nextDue 2031-02-01 2031-01-06
```

Lệnh `skipCycle` đã bỏ kỳ 1 ngày 06/01. Gói vẫn `active`. Câu SQL sửa tay đưa chính kỳ đã bỏ trở lại đầu danh sách kỳ hợp lệ và phép so sâu thất bại. Nếu chỉ đổi thứ tự sang `ORDER BY c.due_date` trên bản sạch, test cũng thất bại nhưng ngày sai là 20/01. Hai lỗi có cùng tên trường và cần hai dữ kiện khác nhau để tái hiện.

</details>

Khôi phục truy vấn, chạy lại test, rồi áp bản vá thêm cột trong bản sao. Đếm các dòng bắt đầu bằng `+++` để biết file nào đổi.

```bash
cp "$LAB/sau/list.ts" sau/list.ts
npm test -s
grep '^+++' column.patch
patch -p1 < column.patch
node verify.ts --column
cd "$LAB"
```

```text
+++ copy/truoc/app/ports.ts
+++ copy/truoc/app/admin.ts
+++ copy/truoc/adapters/sqlite.ts
+++ copy/sau/list.ts
```

```text
nextDue 2031-02-01 2031-02-01
{"id":"s1","email":"an0@example.com","status":"active","total":14.18,"nextDue":"2031-02-01","skippedCount":1}
Khớp từng trường và thứ tự.
```

Bản trước sửa ba file để truy vấn thêm số đếm, khai báo kết quả `all` rồi đưa nó vào dòng trả về. Bản vá đã tránh sửa kiểu dùng chung bằng cách mở rộng riêng kết quả `all`. Bản sau sửa một file vì tên cột SQL đã là tên trường trả về. Số đếm này chỉ tính code phục vụ danh sách, chưa tính giao diện. Nếu có hợp đồng API khai báo riêng, cả hai bản còn phải cập nhật hợp đồng đó.

## 5. Khi nào không dùng

Trước khi quyết định cho cả module, chọn một màn cụ thể và mở lịch sử các lần sửa nó. Dùng ba câu hỏi dưới đây để phân biệt chi phí của mô hình dùng chung với chi phí của một truy vấn viết chưa tốt.

| Câu hỏi | Giữ cách đang có | Tách đường đọc |
|---|---|---|
| Màn xem có cùng hình dạng với dữ liệu sửa? | Cùng trường, cùng một dòng | Gom nhiều bảng, loại dữ liệu chỉ phục vụ ghi |
| Lần đổi cột gần nhất chạm đâu? | Chỉ sửa giao diện | Chạm kiểu dùng bởi job hoặc hàm tạo |
| Chi phí chính nằm ở đâu? | Một phép tìm thiếu chỉ mục | Tải cả lịch rồi bỏ gần hết ở nhiều màn |

Nếu màn chỉ sửa tên gói giá rồi hiện lại đúng tên ấy, dùng một kiểu và một phép đọc theo mã. Tách thêm một kiểu trùng hết các trường khiến mỗi lần đổi tên phải kiểm hai nơi.

Nếu truy vấn vốn trả đúng ba cột nhưng chậm do quét cả bảng theo email, kiểm kế hoạch và thử chỉ mục phù hợp trước. Đổi thư mục chứa hàm đọc không làm SQLite xét ít dòng hơn.

Nếu chỉ một báo cáo cuối tháng cần tổng hợp, viết một truy vấn riêng cho báo cáo. Chưa cần đổi mọi thao tác tạo, sửa và xem gói sang hai bộ mô hình hoặc nuôi thêm database cập nhật cả tháng.

Kể cả khi tách, mỗi lần đổi nghĩa “kỳ tới” vẫn phải tìm cả đường đọc và đường ghi liên quan. Giữ các ca lịch đảo ngày, gói thiếu kỳ và dữ liệu cũ trong test. Nếu lưu bản đọc riêng, còn phải nạp lại các gói có từ trước và đối chiếu trước khi chuyển màn sang đọc ở đó.

## 6. Tự kiểm

**1. Vì sao tách `get` và `save` thành hai hàm chưa đủ chứng minh đã có CQRS?**

<details>
<summary>Đáp án</summary>

Hai hàm vẫn có thể nhận và trả cùng một mô hình. Hãy thử thay một cột tổng hợp trên màn xem và kiểm xem phần quyết định thay đổi có buộc phải mang thêm dữ liệu ấy không.

</details>

**2. Vì sao còn một câu SQL mà tăng số gói vẫn làm thời gian đọc tăng?**

<details>
<summary>Đáp án</summary>

Mỗi dòng ngoài còn phải tìm kỳ, tính giá và tạo kết quả. Bộ đếm chỉ nhìn thấy lần ứng dụng gọi SQLite, không đếm công việc bên trong câu lệnh.

</details>

**3. Vì sao vừa tải lại màn hình vẫn phải kiểm lịch khi nhận lệnh bỏ kỳ?**

<details>
<summary>Đáp án</summary>

Một số đếm không cho biết các kỳ có kề nhau. Kể cả màn có đủ lịch, người khác vẫn có thể vừa đổi nó. Đường ghi cần kiểm dữ liệu hiện hành và bảo vệ lần lưu như ở Bài 15.

</details>

**Ôn lại — Bài 2. Trong 100 lượt, có sáu lượt lâu hơn 5 ms. Mục tiêu p95 không quá 5 ms có đạt không?**

<details>
<summary>Đáp án</summary>

Không. Chỉ có 94 lượt đạt, nên mẫu thứ 95 sau khi xếp tăng dần đã vượt 5 ms. Cần nói rõ đang đo hàm hay đo từ lúc nhân viên bấm tới lúc thấy dữ liệu.

</details>

## 7. Đi sâu

- [[sql-02-joins]] — Đọc khi một gói xuất hiện nhiều lần hoặc biến mất vì thiếu kỳ.
- [[sql-05-indexes-performance]] — Đọc khi cần kiểm tra cách database tìm kỳ đầu cho từng gói.
- [[msg-16-cqrs]] — Đọc khi quyết định lưu và đồng bộ một bản riêng cho màn xem.
- [[msg-15-event-sourcing]] — Đọc khi cần dựng lại lịch từ các thay đổi trong quá khứ.

→ **Bài 18 — Pipeline và plugin** — Khi cả hai đường cùng gọi một hàm tính giá, ai sẽ quyết định thứ tự áp dụng các khoản giảm trong hàm ấy?
