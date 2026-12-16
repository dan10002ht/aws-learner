# Bài 14 — Dựng hexagonal bằng TypeScript

## 1. Tình huống

Còn đúng một giờ nữa đến buổi demo thu tiền cà phê, ban tổ chức báo phòng trình bày không có mạng. Nhóm cũng chưa có tài khoản thử của cổng thanh toán. Người xem muốn thấy hai kỳ đã đến hạn, đơn nào được tạo trước và khách nhận thư theo thứ tự nào. Đồng nghiệp vừa nạp kỳ 2 trước kỳ 1 vào dữ liệu mẫu. Làm sao chạy đúng hàm thu tiền hằng sáng ngay trên máy và biết thứ tự trình diễn có giống lúc dùng SQLite?

## ⏸ Dừng lại — đoán trước

Bạn tìm gì đầu tiên trong tác vụ thu tiền?

- A. Tìm mọi chỗ có thể thêm cờ `demo` để trả kết quả mẫu.
- B. Đếm bảng trong database rồi viết một interface cho từng bảng.
- C. Tìm ai khởi động tác vụ, nó hỏi gì ở bên ngoài và ai chọn nơi trả lời từng câu hỏi.

## 2. Cơ chế

### 2.1 Đi từ lời gọi thật đến port

Chọn C. Mở `labs/architecture/s1-clean/src/jobs/charge.ts` tại nhánh thu thành công rồi tìm nơi khai báo từng tên.

```ts
    const result = await chargeCard(cycle.card_token, cents);
    if (result.ok) {
      recordPayment(cycle, amount);
      await sendMail(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
```

File này import `chargeCard`, `sendMail` và cả `db` dùng trong `recordPayment`. Người gọi chỉ đưa được ngày chạy vào. Sửa file cổng cho buổi demo thì mọi nơi import nó đều nhận cách trình diễn của bạn.

Đọc `gateway.ts` và `mailer.ts` trước khi viết bản giả. Cả hai bản lab đã ghi yêu cầu thu vào mảng `charges` và thư vào `outbox`. SQLite cũng chạy ngoại tuyến. Nếu chỉ cần trình bày khi mất mạng, bạn có thể dừng ở đây. Ta thử thêm một yêu cầu cho `s2`. Chạy riêng tác vụ từ terminal với hai kỳ viết tay, không mở server hay SQLite và không chép lại luật thu tiền.

**Muốn thay một phần bên ngoài mà giữ nguyên nghiệp vụ, hãy định nghĩa port theo điều ứng dụng cần, viết adapter đáp ứng giao ước ấy và chọn adapter tại nơi khởi động.**

Bước đầu là tách các cuộc trao đổi theo người khởi xướng. Phía vào chỉ cần yêu cầu “thu các kỳ đến hạn tính đến ngày này”. Phía ra, ứng dụng hỏi kho về kỳ đến hạn, nhờ thu tiền, ghi kết quả rồi báo khách. Cổng thẻ không cần biết địa chỉ nhận thư. Bên gửi thư cũng không cần biết mã thẻ.

Tiếp theo, đọc `s2-hexagonal/src/app/ports.ts` để xem mỗi bên cần dữ liệu nào.

```ts
export type Notify = (email: string, subject: string) => Promise<void>;
export type CollectPayment = (token: string, cents: number) => Promise<{ ok: boolean }>;
// …
export type Billing = {
  dueCycles(today: string): DueCycle[];
  failureCount(id: string): number;
  recordFailure(cycle: DueCycle, status: string, failures: number): void;
  recordPayment(cycle: DueCycle, amount: number): void;
};
```

`Promise` cho biết phải đợi kết quả. `ok: false` nghĩa là cổng đã trả lời từ chối. Nếu lời gọi ném lỗi do mất mạng mà adapter cũng trả về từ chối, ứng dụng sẽ tăng số lần thu lỗi của khách dù chưa biết cổng đã xử lý hay chưa.

Cổng nhận `cents`, kho nhận `amount` theo đơn vị tiền của gói. Cả hai đều là `number` nên đảo chỗ vẫn có thể qua kiểm kiểu. Lab sẽ kiểm cả hai giá trị.

> **Nguồn.** [Alistair Cockburn](https://alistair.cockburn.us/hexagonal-architecture/) mô tả nhiều adapter có thể cùng dùng một port, gồm cả chương trình kiểm thử phía gọi và database trong bộ nhớ ở phía được gọi. Cách chia riêng thu tiền và gửi thư ở đây xuất phát từ người dùng của hai hàm trong lab.

### 2.2 Nối hai phía ở đâu?

Bước thứ ba là viết adapter. Ở `s2-hexagonal/src/adapters/sqlite.ts`, đọc cuối câu truy vấn trong `dueCycles` để tìm cam kết còn thiếu trong chữ ký.

```ts
        WHERE c.status IN (?, ?) AND c.due_date <= ? ORDER BY s.id, c.number
      `).all(SCHEDULED, FAILED, today) as DueCycle[];
```

Kỳ đúng ngày cũng được lấy. Kỳ đã thất bại vẫn có thể xuất hiện trong lần chạy tiếp. Khi có nhiều kỳ, SQLite xếp theo mã gói rồi theo số kỳ. Vì `app/charge.ts` duyệt thẳng kết quả bằng `for ... of` và đợi gửi thư xong mới sang lượt kế, thứ tự lấy ra cũng là thứ tự ghi vào hộp thư đi của lab. Chữ `DueCycle[]` không hứa điều nào trong ba điều vừa kể.

Ở phía vào, `adapters/http.ts` nhận `POST /jobs/charge`, lấy `today` khỏi body rồi gọi hàm. Còn `app/charge.ts` chỉ biết ngày và những thứ đã nhận từ lúc khởi tạo.

```ts
export function billing(store: Billing, collect: CollectPayment, notify: Notify) {
  return async function chargeDueCycles(today: string) {
    for (const cycle of store.dueCycles(today)) {
      if (cycle.status !== ACTIVE && cycle.status !== PAST_DUE) continue;
      const { amount, cents } = chargeWithFlooredCents(cycle.price, cycle);
      const result = await collect(cycle.card_token, cents);
      if (result.ok) {
        store.recordPayment(cycle, amount);
        await notify(cycle.customer_email, "Đã thu tiền kỳ " + cycle.number);
```

Lúc khởi động, gọi `billing` một lần để nhận lại hàm nhớ ba đối số vừa truyền. Mỗi request chỉ gọi hàm đó với ngày mới. Vì vậy request không cần mang theo lựa chọn cổng thanh toán.

Bước cuối là tìm composition root đã gặp ở Bài 7, nơi chọn các bản triển khai cụ thể và ghép chúng thành chương trình chạy được. Với server, đó là `src/main.ts`.

```ts
export const { db, store } = openStore(process.env.DB_FILE ?? ":memory:");
const server = httpServer(
  subscriptions(store, () => randomUUID(), sendMail),
  administration(store),
  billing(store, chargeCard, sendMail),
);
```

Cùng một `store` phục vụ ba nhóm nhu cầu. Riêng hàm `billing` chỉ nhìn thấy bốn thao tác của kiểu `Billing`. TypeScript cho phép truyền một đối tượng có đủ các thao tác này dù nó còn nhiều hàm khác. Nhờ vậy kho cho buổi demo không cần làm luôn chức năng liệt kê gói cho admin. Đổi tab để thấy phần nào còn dùng lại khi bỏ server.

<ab-toggle data-labels="Server|Demo">
<svg viewBox="0 0 500 227" role="img" aria-labelledby="arch14-0-t arch14-0-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch14-0-t">Chạy qua HTTP</title><desc id="arch14-0-d">Server truyền ngày vào tác vụ đã được nối với SQLite, cổng và thư.</desc>
<defs><marker id="arch14-0-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<rect x="10" y="86" width="109" height="48" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="64.5" y="115" fill="currentColor">HTTP</text><rect x="180" y="86" width="124" height="48" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="242" y="115" fill="currentColor">Hàm thu</text><path d="M119 110H179" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><text x="149" y="98" fill="currentColor">ngày</text><rect x="365" y="12" width="126" height="48" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="428" y="41" fill="currentColor">SQLite</text><rect x="365" y="86" width="126" height="48" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="428" y="115" fill="currentColor">chargeCard</text><rect x="365" y="160" width="126" height="48" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="428" y="189" fill="currentColor">sendMail</text><path d="M242 86V36H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><path d="M304 110H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><path d="M242 134V184H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-0-m)"/><text x="110" y="209" fill="currentColor">Nối trong main.ts</text>
</g>
</svg>
<svg viewBox="0 0 500 227" role="img" aria-labelledby="arch14-1-t arch14-1-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch14-1-t">Demo từ terminal</title><desc id="arch14-1-d">Kho demo thay SQLite, hàm thu và hai adapter còn lại không đổi.</desc>
<defs><marker id="arch14-1-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<rect x="10" y="86" width="109" height="48" rx="10" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.14"/><text x="64.5" y="115" fill="currentColor">demo.ts</text><rect x="180" y="86" width="124" height="48" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.14"/><text x="242" y="115" fill="currentColor">Hàm thu</text><path d="M119 110H179" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><text x="149" y="98" fill="currentColor">ngày</text><rect x="365" y="12" width="126" height="48" rx="10" stroke="currentColor" fill="#8b5cf6" fill-opacity="0.14"/><text x="428" y="41" fill="currentColor">Kho demo</text><rect x="365" y="86" width="126" height="48" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="428" y="115" fill="currentColor">chargeCard</text><rect x="365" y="160" width="126" height="48" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="428" y="189" fill="currentColor">sendMail</text><path d="M242 86V36H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><path d="M304 110H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><path d="M242 134V184H364" fill="none" stroke="currentColor" stroke-width="1.6" marker-end="url(#arch14-1-m)"/><text x="110" y="209" fill="currentColor">Nối trong demo.ts</text>
</g>
</svg>
<ab-note>HTTP nhận ngày. Cùng kho SQLite còn phục vụ màn khách và admin.</ab-note>
<ab-note>Chương trình chỉ nối tác vụ thu, nên kho mới chỉ cần đáp ứng <code>Billing</code>.</ab-note>
</ab-toggle>

#### ⏸ Dừng lại — đoán trước

Kho demo giữ thứ tự nạp 2 rồi 1. Test ngày đầu đã thu đúng kỳ 1. Thử thế nào để biết có cần sắp xếp?

- A. Chạy lại đúng ngày đầu thêm mười lần với kho mới.
- B. Chọn ngày cả hai kỳ đã đến hạn, so dãy số kỳ hai kho trả về trước khi thu.
- C. Chỉ kiểm tổng số cent của cả buổi.

Chọn B. Ngày đầu chỉ có một phần tử sau khi lọc nên mọi cách sắp xếp đều cho cùng đáp án. Cộng tiền hai kỳ cũng cho cùng tổng khi đảo thứ tự. Đọc dãy số trước khi thu giúp tách lỗi lấy dữ liệu khỏi lỗi ở vòng lặp gửi thư.

### 2.3 Ba phép thử đi qua ba đoạn code

Test qua port phía vào gọi thẳng hàm ứng dụng. Trong `s2-hexagonal/test/use-cases.test.ts`, tìm `billingFixture`. Nó ghi lần lượt đối số đưa cho cổng, lần ghi kết quả và lần gửi thư. Ca mất mạng cho hàm thu ném đúng một lỗi rồi kiểm dấu vết chỉ còn một lần gọi cổng. Nếu code bắt lỗi rồi tự ghi một lần từ chối, dấu vết sẽ dài thêm. Test này không biết route có đọc đúng `today` hay không.

Test qua HTTP của lab khởi động hai server ở loopback, gửi cùng kịch bản vào `s0` và bản cần so. Mở `s1-clean/test/compare.ts` tại `snapshot`. Sau mỗi request, bộ so giữ cả mã HTTP, JSON, dữ liệu gói, kỳ, đơn giao và hai mảng ghi thư với yêu cầu thu. Vì thế nó bắt được cả trường hợp trả 200 nhưng tạo đơn sai kỳ. Nếu chỉ so body `{ ok: true }`, lợi ích ấy biến mất. Và nếu cả hai bản cùng thu thiếu một cent, phép so vẫn cho qua.

Contract test ở Bài 7 lấy một cam kết cụ thể và chạy cùng phép kiểm trên các bản triển khai. Ta chọn giữ hành vi xếp kỳ hiện tại cho buổi demo, vì thứ tự hiển thị đã được người xem hỏi đích danh. Nếu nghiệp vụ chấp nhận mọi thứ tự, buộc mọi kho phải bắt chước SQL ở điểm này sẽ là một ràng buộc thừa.

> **Nguồn.** [Martin Fowler, Contract Test](https://martinfowler.com/bliki/ContractTest.html) đề nghị đối chiếu bản thay thế với dịch vụ mà nó mô phỏng bằng một bộ kiểm riêng. Lab áp dụng ý đó tại chỗ cho hai kho, chỉ với phần hành vi được nêu trong từng ca.

Hình dưới đánh dấu những phần thực sự chạy trong từng phép thử. Đọc theo cột SQLite để tìm phép thử có cơ hội phát hiện lỗi trong câu tạo đơn. Sau đó đọc theo hàng cuối để thấy vì sao cần kiểm riêng phần ghi.

<svg viewBox="0 0 500 211" role="img" aria-labelledby="arch14-c-t arch14-c-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="arch14-c-t">Phạm vi ba phép kiểm</title><desc id="arch14-c-d">HTTP dùng SQLite, ca qua port trong demo dùng kho mới, hợp đồng đọc cả hai kho mà không gọi hàm thu.</desc>
<defs><marker id="arch14-c-m" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="15" font-family="sans-serif">
<text x="174" y="26" fill="currentColor">HTTP</text><text x="263" y="26" fill="currentColor">Hàm thu</text><text x="352" y="26" fill="currentColor">SQLite</text><text x="441" y="26" fill="currentColor">Kho demo</text><text x="64" y="67" fill="currentColor">Port demo</text><text x="174" y="67" fill="currentColor">–</text><rect x="224" y="43" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="263" y="66.5" fill="currentColor">Chạy</text><text x="352" y="67" fill="currentColor">–</text><rect x="402" y="43" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="441" y="66.5" fill="currentColor">Chạy</text><text x="64" y="118" fill="currentColor">HTTP của s2</text><rect x="135" y="94" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="174" y="117.5" fill="currentColor">Chạy</text><rect x="224" y="94" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="263" y="117.5" fill="currentColor">Chạy</text><rect x="313" y="94" width="78" height="37" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.14"/><text x="352" y="117.5" fill="currentColor">Chạy</text><text x="441" y="118" fill="currentColor">–</text><text x="64" y="169" fill="currentColor">Thứ tự kỳ</text><text x="174" y="169" fill="currentColor">–</text><text x="263" y="169" fill="currentColor">–</text><rect x="313" y="145" width="78" height="37" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="352" y="168.5" fill="currentColor">Đọc</text><rect x="402" y="145" width="78" height="37" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.14"/><text x="441" y="168.5" fill="currentColor">Đọc</text>
</g>
</svg>

## 3. Con số và một phép tính thử

Đếm dòng vật lý trong `src` bằng `wc -l`, kể cả dòng trống và chú thích. Với `s1`, tính `routes`, `jobs`, `pricing.ts` và `status.ts` là phía nghiệp vụ. Đếm cả import kiểu, mỗi khai báo một lần. Ba import từ job, hai từ route khách và một từ route admin đi tới database, thư hoặc cổng thẻ. Với `s2`, kiểm cùng chiều từ `src/app` sang `src/adapters`.

| Phép đo | `s1-clean` | `s2-hexagonal` |
|---|---:|---:|
| File trong `src` | 9 | 12 |
| Dòng trong `src` | 298 | 404 |
| Khai báo import toàn `src` | 19 | 26 |
| Import từ nghiệp vụ sang adapter | 6 | 0 |
| File phải đọc để lần đủ từ job đến câu tạo đơn | 1 | 4 |

Chênh lệch là 404 − 298 = 106 dòng, tăng 106 / 298 × 100 ≈ 35,6%. Riêng `ports.ts` có 31 dòng. Ngay cả khi bỏ qua cả file đó trong phép đếm, vẫn còn 75 dòng chênh lệch. Một phần nằm ở chỗ dịch HTTP và khởi động, từ 31 dòng của `server.ts` sang 54 + 17 = 71 dòng. Đừng lấy riêng việc file thu tiền giảm từ 53 xuống 26 dòng để kết luận chương trình ngắn hơn.

Thử lần một đơn giao. Ở `s1`, từ dòng 44 của `jobs/charge.ts` đi ngược lên dòng 22 là thấy `INSERT INTO deliveries`. Ở `s2`, đi từ `app/charge.ts` dòng 14 tới `app/ports.ts` dòng 30 để biết chữ ký, mở `main.ts` dòng 10 và 14 để biết kho nào được chọn, cuối cùng tới `adapters/sqlite.ts` dòng 82. Bốn file là chi phí xác minh cả giao ước và nơi nối. Tìm chuỗi `INSERT` vẫn ra ngay một chỗ nhưng chưa cho biết buổi demo có chạy qua nó không.

> **Suy luận.** Muốn biết nên giữ phép thử nào, hãy thử cài một lỗi mà nhóm sợ. Trên bản sao, khi ghi `cycle.number + 1` vào đơn giao của SQLite, cả 5 ca qua port vẫn qua. Bộ HTTP báo hỏng kịch bản 3, 5 và 7 cùng test cha. Bộ qua port không chạy câu SQL đó. Bộ HTTP có so bảng đơn giao nên thấy chênh lệch.

## 4. Thực hành

Dùng Node.js từ 22.18. Từ gốc repo, tạo bản sao tạm. Giữ ba thư mục cạnh nhau vì test HTTP của `s2` dùng bộ so ở `s1` và chạy cả `s0`. Kiểm tra `pwd` trỏ vào thư mục tạm trước khi làm tiếp. Lab chỉ dùng dữ liệu giả, server không có xác thực.

```bash
cd labs/architecture
LAB="$PWD"
WORK=$(mktemp -d)
cp -R s0-crud s1-clean s2-hexagonal "$WORK/" && cd "$WORK"
pwd
(cd s1-clean && npm test -s)
```

Bản đầu báo `# pass 13` và `# fail 0`. Mở `s1-clean/src/jobs/charge.ts`, chỉ ra câu quyết định khi nào được gửi thư và câu thực sự ghi đơn. Đối chiếu bốn vị trí ở mục 3 rồi chạy bản sau.

```bash
(cd s2-hexagonal && npm test -s)
for version in s1-clean s2-hexagonal; do
  (cd "$version" && wc -l $(find src -name '*.ts'))
done
```

Bản sau cũng báo 13 test qua. Đọc dòng `total` ở hai bảng để kiểm lại 298 và 404. Giờ thêm chương trình demo nằm cạnh bản sao `s2`. Nó có điểm khởi động riêng nên người chạy server cũ vẫn dùng đúng cấu hình cũ.

```bash
cp -R "$LAB/arch-14-adapter-moi" . && cd arch-14-adapter-moi
```

Mở `memory.ts`. Với đúng một gói, `pending` là bảng tra theo số kỳ, giữ ngày đến hạn của các kỳ chưa thu thành công. Khi thu được tiền, kho xoá kỳ đó khỏi bảng và ghi một đơn vào mảng `deliveries`. Khi thu lỗi, kỳ vẫn có thể được thử lại. Đọc phần lấy kỳ trước khi xem cách nối.

```ts
    dueCycles(today) {
      return [...pending]
        .filter(([, due]) => due <= today)
        .sort(([a], [b]) => a - b)
        .map(([number]) => ({ ...current, number, price: 18.9 }));
    },
```

Mở `fixture.ts` để xác nhận ngày 07/01/2030 chỉ kỳ 1 đến hạn, ngày 14/01 có cả hai. Tại `demo.ts`, ba dòng sau thay chỗ khởi động server.

```ts
const { store, deliveries } = memoryBilling();
const charge = billing(store, chargeCard, sendMail);
await charge(second);
```

Chạy thử, kiểm hợp đồng và so toàn bộ cây `src/app` với bản gốc. Dòng cuối chỉ in khi `diff` không thấy khác biệt.

```bash
npm run -s demo
npm test -s | grep -E '^# (SQLite|Demo|pass|fail)'
diff -ru "$LAB/s2-hexagonal/src/app" ../s2-hexagonal/src/app && echo "src/app không đổi"
```

```text
Cent đã yêu cầu: 1889, 1889
Thứ tự giao: 1, 2
Thư: Đã thu tiền kỳ 1 | Đã thu tiền kỳ 2
# SQLite 1, 2
# Demo 1, 2
# pass 3
# fail 0
src/app không đổi
```

Mở `port.test.ts`. Chạy lại ngày đầu hai lần vẫn chỉ có một yêu cầu 1.889 cent và một đơn với `amount` bằng 18,9. Phép lấy phần nguyên ở `chargeWithFlooredCents` giữ nguyên lỗi làm tròn của bản trước. Đừng dùng kết quả so khớp này để xác nhận giá thu đúng.

Cố ý làm hỏng kho trên bản sao. Mở `memory.ts` ngay tại thư mục đang đứng, xoá riêng dòng `.sort(([a], [b]) => a - b)`. Giữ nguyên thứ tự trong `fixture.ts`. Chạy riêng từng phép thử để không lẫn ca qua với ca hỏng.

```bash
node --test port.test.ts | grep -E '^# (pass|fail)'
node --test contract.test.ts > result.txt
echo "contract=$?"
grep -E '^(# (SQLite|Demo|pass|fail)|not ok)' result.txt
npm run -s demo
```

```text
# pass 1
# fail 0
contract=1
# SQLite 1, 2
# Demo 2, 1
not ok 2 - kho demo trả kỳ theo số
# pass 1
# fail 1
Cent đã yêu cầu: 1889, 1889
Thứ tự giao: 2, 1
Thư: Đã thu tiền kỳ 2 | Đã thu tiền kỳ 1
```

Tự tìm chỗ đầu tiên hai đường chạy khác nhau. Nếu sửa bằng cách đảo hai dòng dữ liệu mẫu, phép thử nào sẽ xanh trở lại và lỗi nào vẫn còn? Xem `checkOrder` trong `contract.test.ts`.

<details>
<summary>Đối chiếu với thứ tự nạp</summary>

`Map` duyệt theo thứ tự chèn. Khi lọc ngày thứ hai, cả hai kỳ đều còn nên dãy 2, 1 đi thẳng tới vòng lặp. SQLite sắp theo số kỳ dù nhận dữ liệu giống hệt. Đảo đầu vào thành 1, 2 khiến cả bộ qua, nhưng lần nạp ngược tiếp theo lại hỏng. Ca một kỳ có chạy qua kho mới, chỉ thiếu dữ liệu phân biệt hai cách làm. Test HTTP cũ thậm chí không nạp kho mới.

</details>

Khôi phục file trong bản sao, kiểm ba test đều qua và thứ tự giao trở về 1, 2.

```bash
cp "$LAB/arch-14-adapter-moi/memory.ts" .
npm test -s
npm run -s demo
diff -ru "$LAB/s2-hexagonal/src/app" ../s2-hexagonal/src/app
cd "$LAB"
```

## 5. Khi nào không dùng

Đừng đếm số phương thức để ấn định số port. Hãy lấy một đề nghị tách cụ thể, tìm người gọi và thử thay bản triển khai. Với kho demo, bốn thao tác cùng phục vụ một tác vụ. Tách thành bốn đối số độc lập còn cho phép nối phần đọc vào kho này, phần ghi vào kho khác mà không ai có ý đó.

| Câu hỏi trước khi tách | Giữ chung hoặc gọi thẳng | Tách một port |
|---|---|---|
| Có ai cần chọn cách thực hiện riêng? | Mọi nơi đều dùng cùng phép tính | Demo dùng bộ nhớ, server dùng SQLite |
| Người gọi cần biết bao nhiêu? | Cùng dùng đủ một nhóm thao tác | Job bị buộc làm thêm cả màn admin |
| Có cam kết nào kiểm được? | Chỉ lặp lại chữ ký hàm sẵn có | Có thể thử từ chối, mất mạng hoặc thứ tự kỳ |

Nếu chỉ tính từ giá và số lượng, gọi hàm thuần. Một `PricingPort` chuyển nguyên tham số cho công thức duy nhất sẽ khiến người sửa giá phải tìm một lựa chọn chưa từng tồn tại.

Nếu đầu vào đã là hàm nhận ngày, để HTTP và test gọi thẳng. Bọc thêm một lớp có cùng chữ ký không giúp thử ngày khác. Cũng không cần dịch vụ đồng hồ vì người gọi đã chọn ngày.

Nếu buổi demo cần trình bày chính câu SQL và thứ tự đọc nhiều gói, dùng luôn SQLite với `:memory:`. Kho vừa viết cố định một gói và một giá, không kiểm được sắp xếp giữa các gói. Mở rộng nó cho mọi bảng sẽ tạo thêm một chương trình phải bảo trì song song.

Ngay khi đáng tách, bạn vẫn phải nuôi bộ kiểm chung. Kho mẫu chỉ có ngày hợp lệ, số kỳ khác nhau và hai dòng mới. Với dữ liệu cũ, hãy tìm gói có kỳ thất bại xen kỳ chờ, ngày trống hoặc ngày lưu khác định dạng. Hỏi bên vận hành muốn xử lý chúng thế nào rồi thêm ca tương ứng trước khi đổi kho. Còn nếu một lần ghi dừng giữa chừng, biết thứ tự đúng cũng chưa đủ để biết database còn giữ được gì.

## 6. Tự kiểm

**1. Vì sao không cần sửa `main.ts` khi thêm kho demo dù đây là nơi chọn kho?**

<details>
<summary>Đáp án</summary>

`main.ts` khởi động server. Buổi demo là một chương trình khác có `demo.ts` tự nối cùng hàm `billing` với kho mới. Nếu muốn chính server dùng kho mới, phải xem lại cả hai nơi dùng `store` còn lại.

</details>

**2. Vì sao test HTTP trả 200 vẫn có thể thấy đơn ghi sai kỳ?**

<details>
<summary>Đáp án</summary>

Bộ so còn đọc bảng đơn giao sau từng yêu cầu. Sai số kỳ làm dữ liệu khác bản gốc dù response giống nhau. Chỉ gửi HTTP và kiểm mã 200 sẽ bỏ lọt lỗi.

</details>

**3. Vì sao test chung cần nạp kỳ 2 trước kỳ 1?**

<details>
<summary>Đáp án</summary>

Nạp thuận khiến thứ tự chèn trùng thứ tự đã hứa. Đảo đầu vào và cho cả hai kỳ cùng đến hạn mới buộc hai cách lấy dữ liệu bộc lộ khác biệt.

</details>

**Ôn lại — Bài 13. Khi hàm thu gọi `store.recordPayment`, phụ thuộc mã nguồn qua biên đi về phía nào?**

<details>
<summary>Đáp án</summary>

Lúc chạy, tác vụ gọi ra kho. Trong mã nguồn, adapter nhập kiểu `Billing` của ứng dụng. Hàm thu chỉ cần biết kiểu đó và không cần tra file SQLite hay kho demo.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần phân bổ ca thử giữa hàm, adapter và đường HTTP.
- [[sd-28-payment-system]] — Đọc khi cần phân biệt từ chối rõ ràng với mất phản hồi sau khi gửi yêu cầu thu.
- [[msg-12-schema-registry]] — Đọc khi dữ liệu qua biên được gửi thành thông điệp và hai phía nâng phiên bản khác lúc.

→ **Bài 15 — Nghiệp vụ gặp database** — Nếu lưu gói thành công rồi tạo lịch thất bại, ai chịu trách nhiệm để lần đọc sau không thấy một gói thiếu kỳ?
