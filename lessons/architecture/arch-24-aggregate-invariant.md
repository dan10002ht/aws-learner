# Bài 24 — Aggregate giữ invariant

## 1. Tình huống

“Tôi đã bỏ hai đợt giao cà phê đầu tháng, nhờ cửa hàng bỏ giúp đợt thứ ba vì trên điện thoại tôi bấm mãi không được.” Nhân viên mở màn admin, chọn kỳ 3 và lưu được ngay. Khách tải lại lịch, thấy cả ba kỳ đều đã bỏ. Cửa hàng chỉ cho bỏ tối đa hai kỳ liền nhau, kể cả khi nhân viên thao tác hộ. Cùng một kỳ giao, vì sao bên khách từ chối mà bên admin lại cho qua?

## ⏸ Dừng lại — đoán trước

Bạn mở `routes/admin.ts` và thấy câu lệnh cập nhật đã có điều kiện `status = 'scheduled'`. Muốn tái hiện lỗi bằng một test, bạn cần chuẩn bị thêm dữ liệu nào?

- A. Cho kỳ 3 ở trạng thái đã thu tiền để xem admin có bỏ được không.
- B. Giữ kỳ 3 ở trạng thái chờ giao, lần lượt thử với hai kỳ trước còn chờ giao và đã bỏ cả hai.
- C. Gửi hai lần cùng yêu cầu bỏ kỳ 3 để xem lần thứ hai có ghi được không.

## 2. Cơ chế

### 2.1 Một dòng đúng, cả lịch sai

Chọn **B**. Ở cả hai lần thử, dòng mà admin sắp sửa giống hệt nhau. Kỳ 3 vẫn là `scheduled` nên đều thoả điều kiện trong câu `UPDATE`. Nhưng lần đầu khách mới bỏ một kỳ. Lần sau khách bỏ liền ba kỳ. Muốn phân biệt hai trường hợp, bạn phải đọc ra ngoài dòng sắp ghi.

**Invariant** là luật nghiệp vụ phải đúng ngay khi giao dịch (transaction) kết thúc thành công. Với lịch giao cà phê, sau mỗi lần lưu, trong các kỳ của cùng một gói đặt định kỳ không được có ba kỳ liên tiếp mang trạng thái `skipped`. Đợi tác vụ ban đêm sửa lịch thì đã muộn, vì cửa hàng đã xác nhận với khách ngay lúc lưu.

Thử đổi thứ tự yêu cầu. Khách bỏ kỳ 1 rồi bỏ kỳ 3. Giờ khách muốn bỏ nốt kỳ 2. Nếu chỉ đếm lùi, bạn thấy đúng một kỳ đã bỏ trước kỳ 2, cộng thêm kỳ đang xét là hai, vẫn cho qua. Còn nếu nhìn cả bên phải, bạn thấy kỳ 2 vừa nối hai đoạn rời thành một đoạn dài ba kỳ.

<svg viewBox="0 0 456 183" role="img" aria-labelledby="arch24-gap-t arch24-gap-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch24-gap-t">Kỳ 2 nối hai đoạn</title><desc id="arch24-gap-d">Hai đoạn dài một kỳ nhập thành chuỗi ba nếu bỏ kỳ 2.</desc>
<text x="148" y="23">Kỳ 1</text><rect x="114" y="35" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="148" y="59">Bỏ</text><rect x="114" y="105" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="148" y="129">Bỏ</text>
<text x="228" y="23">Kỳ 2</text><rect x="194" y="35" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="59">Giao</text><rect x="194" y="105" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="228" y="129">Bỏ</text>
<text x="308" y="23">Kỳ 3</text><rect x="274" y="35" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="308" y="59">Bỏ</text><rect x="274" y="105" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="308" y="129">Bỏ</text>
<text x="388" y="23">Kỳ 4</text><rect x="354" y="35" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="388" y="59">Giao</text><rect x="354" y="105" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="388" y="129">Giao</text>
<text x="54" y="59">Đang có</text><text x="54" y="129">Thử bỏ 2</text><path d="M228 75v24m-6-7 6 7 6-7 M114 146v7h228v-7" stroke="currentColor" fill="none" stroke-width="2"/><text x="228" y="175">3 kỳ liền nhau</text></svg>

Bỏ kỳ 1, 2 và 4 vẫn được vì kỳ 3 ngắt chuỗi. Đếm tổng số kỳ đã bỏ sẽ từ chối nhầm lịch này.

Ở `s0-crud/src/routes/subscriptions.ts`, hàm `skipCycle` đếm từ kỳ cần bỏ sang cả hai phía. Trong `routes/admin.ts`, hàm `adminSkipCycles` lặp qua các số kỳ nhân viên chọn rồi ghi thẳng từng dòng.

Nếu tách phần đếm thành hàm `canSkip` dùng chung, bạn sửa ngưỡng ở một nơi. Nhưng người viết màn mới vẫn phải nhớ gọi hàm ấy trước khi ghi. Trong `truoc/chay.ts`, so hai dòng gọi `markSkipped`.

```ts
  for (const n of [1, 2, 3]) if (canSkip(loadCycles(db, "s1"), n)) markSkipped(db, "s1", n);
  // …
  markSkipped(db, "s1", 3);
```

> **Nguồn.** Vaughn Vernon phân biệt luật phải đúng ngay trong giao dịch với dữ liệu có thể đồng bộ sau. Ông viết “When discussing invariants, we are referring to transactional consistency.” [Effective Aggregate Design, phần 1](https://www.dddcommunity.org/wp-content/uploads/files/pdf_articles/Vernon_2011_1.pdf)

### 2.2 Ai được sửa kỳ giao?

**Aggregate** là nhóm đối tượng mà ta giữ nhất quán cùng nhau khi lưu một thay đổi. Ở đây nhóm ấy gồm gói đặt định kỳ `Subscription` và các kỳ giao của gói. **Aggregate root** là thực thể đại diện cho cả nhóm, nơi code bên ngoài gửi yêu cầu thay đổi. Với lịch này, khách và nhân viên đều yêu cầu `Subscription` bỏ một kỳ bằng số kỳ của nó.

```ts
      const sub = repo.get("s1");
      sub.skip(n);
      repo.save(sub);
```

Trong `sau/subscription.ts`, `skip` tìm kỳ theo số, từ chối nếu kỳ không tồn tại hoặc không còn là `scheduled`, rồi thử đổi trạng thái ngay trong bộ nhớ.

```ts
    cycle.status = "skipped";
    try {
      this.#assertSkipRule();
    } catch (e) {
      cycle.status = "scheduled";
      throw e;
    }
```

Trong lúc kiểm tra, kỳ 2 có thể vừa nối thành chuỗi ba. Nếu thế, `skip` trả kỳ 2 về `scheduled` trước khi ném lỗi. Người gọi bắt lỗi rồi đọc lại chính đối tượng đó vẫn thấy lịch ban đầu. Lúc này chưa gọi `save`, nên không thể trông vào database để hoàn tác thay đổi trong bộ nhớ.

Hàm kiểm tra đi từ đầu lịch đến cuối lịch. Repository, lớp đọc và lưu đối tượng, lấy các kỳ theo `ORDER BY number`. Lab tạo đủ các kỳ từ 1 đến 4 nên hai phần tử kề nhau trong mảng cũng là hai kỳ liên tiếp.

```ts
  #assertSkipRule() {
    let run = 0;
    for (const c of this.#cycles) {
      run = c.status === "skipped" ? run + 1 : 0;
      if (run > 2) throw new TooManySkips("Không bỏ quá 2 kỳ liền nhau");
    }
  }
```

Giả sử màn admin cần đọc lịch để hiển thị. Nếu trả thẳng mảng trong `Subscription`, người nhận có thể gán lại `status` của kỳ 3 mà chẳng cần gọi `skip`.

Bản sau giữ mảng trong trường riêng `#cycles`. Muốn đọc, bên ngoài lấy một **snapshot**, tức bản sao trạng thái ở thời điểm gọi. Nhìn kỹ hai lớp sao chép trong dòng `return`.

```ts
  snapshot(): Snapshot {
    return { id: this.id, version: this.version, cycles: this.#cycles.map((c) => ({ ...c })) };
  }
```

`map` tạo mảng mới. Phần `{ ...c }` tạo luôn đối tượng mới cho từng kỳ. Nếu chỉ sao chép mảng, hai mảng vẫn trỏ tới cùng một kỳ và người nhận vẫn đổi được trạng thái bên trong. Ở đây mỗi kỳ chỉ có một số và một chuỗi, nên sao chép đến đó là đủ. Chiều đi vào cũng vậy. Constructor sao chép từng kỳ từ dữ liệu đầu vào rồi kiểm luật, phòng trường hợp người tạo còn giữ mảng gốc.

> **Nguồn.** Eric Evans giao trách nhiệm giữ luật cho root hoặc một cơ chế của framework, và chỉ cho bên ngoài giữ tham chiếu lâu dài đến root. Lab chọn cách trả bản sao. Martin Fowler cũng phân biệt việc kiểm luật nghiệp vụ với việc lưu dữ liệu. Ở đây `Subscription` quyết định có được bỏ kỳ, còn SQL nằm trong `SubscriptionRepository`. [DDD Reference — Aggregate](https://www.domainlanguage.com/wp-content/uploads/2016/05/DDD_Reference_2015-03.pdf) · [Anemic Domain Model](https://martinfowler.com/bliki/AnemicDomainModel.html)

Hai request cùng gọi `get("s1")` sẽ nhận hai đối tượng khác nhau. Mỗi đối tượng có một mảng riêng.

#### ⏸ Dừng lại — đoán trước

Kỳ 1 đã bỏ. A và B cùng đọc lịch trước khi ai ghi thêm. A muốn bỏ kỳ 2, B muốn bỏ kỳ 3. Giả sử mỗi kỳ có số phiên bản riêng, mỗi request chỉ kiểm phiên bản và ghi dòng mình sửa. A lưu trước. Điều gì xảy ra khi B lưu?

- A. B bị chặn vì kỳ 2 vừa đổi phiên bản.
- B. B bị chặn vì lúc gọi `skip(3)` đã thấy kỳ 2 bị bỏ.
- C. B lưu được và lịch có ba kỳ bị bỏ liền nhau.

### 2.3 Đặt phiên bản ở đâu để B biết lịch đã đổi?

Chọn **C**. A làm tăng phiên bản kỳ 2. B hỏi database “kỳ 3 có còn như lúc tôi đọc không?”. Câu trả lời là có. Thế nhưng lúc quyết định cho bỏ kỳ 3, B đã dựa vào một dữ kiện khác, **kỳ 2 vẫn còn trong lịch giao**. Chính kỳ 2 ngắt chuỗi giữa kỳ 1 và kỳ 3. A vừa làm mất chỗ ngắt ấy mà không hề đụng đến dòng B kiểm tra.

> **Suy luận.** Phiên bản riêng từng kỳ là giả thiết của câu hỏi. Bản `truoc` ghi từng dòng và chưa có phiên bản trên kỳ. Thêm điều kiện so phiên bản của riêng dòng được ghi vẫn cho cùng kết quả, vì hai request sửa hai dòng khác nhau.

Trong cách dùng optimistic lock ở **Bài 15 — Nghiệp vụ gặp database**, khi ghi ta so phiên bản đã đọc với phiên bản hiện tại để phát hiện có người vừa sửa dữ liệu. Lần này ta cần biết **lịch của gói `s1`** đã đổi chưa. Vì vậy bản `sau` đặt một số `version` trên dòng `subscriptions` của `s1`. Mọi lần lưu các kỳ của gói đều phải tăng cùng số ấy.

<step-flow>
<svg viewBox="0 0 456 254" role="img" aria-labelledby="arch24-save-t arch24-save-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" fill="currentColor" font-family="sans-serif" font-size="16" text-anchor="middle">
<title id="arch24-save-t">Hai bản đọc, một phiên bản chung</title><desc id="arch24-save-d">A và B cùng đọc phiên bản 2. A lưu trước, phiên bản lên 3. B không ghi được.</desc>
<defs><marker id="arch24-tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<text x="228" y="21">Subscription s1</text><rect x="130" y="32" width="196" height="36" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><g data-step="1" data-until="2"><text x="228" y="56">Phiên bản 2</text></g>
<g data-step="3"><text x="228" y="56">Phiên bản 3</text></g>
<text x="108" y="96">Kỳ 1</text><rect x="74" y="106" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="108" y="130">Bỏ</text>
<text x="188" y="96">Kỳ 2</text><g data-step="1" data-until="2"><rect x="154" y="106" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="188" y="130">Giao</text></g>
<g data-step="3"><rect x="154" y="106" width="68" height="36" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="188" y="130">Bỏ</text></g>
<text x="268" y="96">Kỳ 3</text><rect x="234" y="106" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="268" y="130">Giao</text>
<text x="348" y="96">Kỳ 4</text><rect x="314" y="106" width="68" height="36" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="348" y="130">Giao</text>
<g data-step="1" data-until="1"><rect x="12" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><rect x="248" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="110" y="233">A đọc bản 2</text><text x="346" y="233">B đọc bản 2</text></g>
<g data-step="2"><rect x="12" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><rect x="248" y="209" width="196" height="36" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="110" y="233">A bỏ kỳ 2 · bản 2</text><text x="346" y="233">B bỏ kỳ 3 · bản 2</text></g>
<g data-step="3"><path d="M188 207V149" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#arch24-tip)"/><text x="117" y="181">2 = 2, lưu</text></g>
<g data-step="4"><path d="M268 207V166m-10 0h20" stroke="currentColor" stroke-width="3"/><text x="351" y="184">2 ≠ 3, dừng</text></g>
</svg>
<step-note data-step="1">Kỳ 1 đã bỏ. Cả hai request lấy cùng phiên bản của gói trước khi có lần ghi tiếp theo.</step-note>
<step-note data-step="2">Mỗi bên chỉ sửa bản trong bộ nhớ của mình nên lịch trong database vẫn giữ nguyên.</step-note>
<step-note data-step="3">A lưu được vì phiên bản còn khớp. Database ghi nhận kỳ 2 đã bỏ cùng lần tăng phiên bản.</step-note>
<step-note data-step="4">B vẫn mang số 2. Phép so ở root chặn cả lần lưu nên kỳ 3 còn chờ giao.</step-note>
</step-flow>

Trong `sau/repository.ts`, hãy tìm câu lệnh đầu tiên sau `BEGIN IMMEDIATE`. Nó vừa so vừa tăng phiên bản trong một câu `UPDATE`.

```ts
      const { changes } = this.#db
        .prepare("UPDATE subscriptions SET version = version + 1 WHERE id = ? AND version = ?")
        .run(s.id, s.version);
      if (changes === 0) throw new Conflict("Subscription đã bị request khác thay đổi");
```

Ban đầu phiên bản là 1. Lưu việc bỏ kỳ 1 đưa nó lên 2. A và B đều đọc số 2. A tìm được dòng `s1` ở phiên bản 2, tăng lên 3 rồi ghi các kỳ. Đến lượt B, dòng `s1` vẫn còn nhưng điều kiện `version = 2` không còn khớp. Vì `changes` bằng 0, B dừng trước vòng lặp ghi kỳ.

Đó là nghĩa của câu **biên aggregate là biên transaction** trong lab. Tăng phiên bản gói và lưu các kỳ thuộc cùng một lần `COMMIT`. Nếu ghi kỳ bị lỗi, `ROLLBACK` huỷ cả phần tăng phiên bản lẫn các dòng đã ghi trong lần lưu ấy. `get` và `skip` diễn ra trước khi `save` mở transaction. Điều kiện phiên bản nối quyết định trong bộ nhớ với lần ghi sau đó. Nếu một màn vẫn ghi trực tiếp vào `cycles` mà bỏ qua phiên bản gói, mối nối này mất tác dụng.

Lần đầu, `Conflict` chỉ cho biết B cầm lịch cũ. Đọc lại, B thấy cả kỳ 1 và 2 đã bỏ. Lúc này chính `skip(3)` ném `TooManySkips`, nên B chưa đi tới `save`.

## 3. Con số và một phép tính thử

Đếm theo cùng yêu cầu “bỏ một kỳ”. Trong `labs/architecture/s0-crud/src`, tìm `UPDATE cycles SET status = 'skipped'`. Có hai kết quả, mỗi file route một câu. Tìm `run > 2` thì chỉ thấy ở `routes/subscriptions.ts`. Sang `arch-24-aggregate/sau`, tìm `UPDATE cycles` vì trạng thái được truyền qua tham số. Chỉ `repository.ts` có câu lệnh này.

| Đếm trong code bỏ kỳ | `s0-crud` | `sau` |
|---|---|---|
| Nơi định nghĩa giới hạn hai kỳ | 1, trong `skipCycle` | 1, trong `#assertSkipRule` |
| Chỗ ghi vào `cycles` để bỏ kỳ | 2, khách và admin ghi riêng | 1, cùng qua `save` |
| Màn đi qua phép kiểm trước khi ghi | 1/2 | 2/2 |

Luật vẫn nằm ở một nơi. Constructor và `skip` gọi nó ở hai thời điểm, nhưng đổi ngưỡng chỉ cần sửa một chỗ.

Nếu đếm mọi câu SQL ghi vào `cycles`, bạn sẽ thấy **6** ở `s0-crud`. Ngoài hai câu bỏ kỳ còn một câu tạo kỳ, một câu huỷ và hai câu cho hai kết quả thu tiền. Lab sau chỉ tách riêng nghiệp vụ bỏ kỳ, có **1** câu ghi trong `sau/`, không tính dữ liệu mẫu ở `db.ts`. Câu này chạy bốn lần mỗi lần lưu thành công vì lịch mẫu có bốn kỳ.

Giờ tính độ dài chuỗi chứa kỳ vừa bỏ. Cộng số kỳ đã bỏ sát bên trái, một kỳ đang xét và số kỳ đã bỏ sát bên phải. Lấy đúng lịch ban đầu của A và B, chỉ có kỳ 1 đã bỏ.

| Lúc xét | Bên trái + kỳ đang xét + bên phải | Kết luận |
|---|---|---|
| A xét kỳ 2 | 1 + 1 + 0 = 2 | Được bỏ |
| B xét kỳ 3 trên lịch cũ | 0 + 1 + 0 = 1 | Được bỏ vì gặp kỳ 2 là dừng |
| B xét lại kỳ 3 sau khi A lưu | 2 + 1 + 0 = 3 | Vượt giới hạn |

Nếu mỗi bên cứ ghi dòng của mình theo hai kết luận đầu, database sẽ chứa đúng chuỗi dài 3 ở dòng cuối. Bạn có thể kiểm lại bằng cách đảo thứ tự. Cho B lưu trước, A đọc lại sẽ thấy kỳ 2 nằm giữa hai kỳ đã bỏ, tức 1 + 1 + 1 = 3.

## 4. Thực hành

Dùng Node.js từ 22.18, không cần cài thêm package. Từ thư mục gốc của repo, chạy bản trước.

```bash
cd labs/architecture/arch-24-aggregate
npm run truoc
```

```text
khách bỏ 1, 2, 3 : skipped | skipped | scheduled | scheduled
admin bỏ 3       : skipped | skipped | skipped | scheduled
A được bỏ kỳ 2?  : true
B được bỏ kỳ 3?  : true
sau khi cả hai ghi: skipped | skipped | skipped | scheduled
```

Mở `truoc/chay.ts`. Hai khối lệnh gọi `openTwo()` riêng nên ca thứ hai bắt đầu với lịch mới. Trong `db.ts`, mỗi lần gọi tạo một file SQLite tạm rồi mở hai kết nối tới cùng file. Để tái hiện lỗi, chương trình xếp cả hai lần đọc trước hai lần ghi. Bạn không phải canh thời điểm bấm.

Đọc câu `UPDATE` trong `truoc/cycles.ts`. B ghi kỳ 3 có đụng đến kỳ 2 của A không?

Giờ mở `sau/chay.ts`. Đọc hai lời gọi bắt đầu bằng `attempt("B` và thử chỉ ra lần nào tới được `repoB.save`. Chạy để kiểm tra.

```bash
npm run sau
npm test
```

```text
khách bỏ 1 được
khách bỏ 2 được
admin bỏ 3 bị chặn: Không bỏ quá 2 kỳ liền nhau
kết quả: skipped | skipped | scheduled | scheduled
A bỏ 2 được
B bỏ 3 bị chặn: Subscription đã bị request khác thay đổi
B đọc lại rồi bỏ 3 bị chặn: Không bỏ quá 2 kỳ liền nhau
kết quả: skipped | skipped | scheduled | scheduled
```

Cả bốn test đều qua. Test thứ hai thử bỏ kỳ đã thu tiền. Hãy để ý test thứ tư khi làm hỏng bản sau.

**Cố ý bỏ điều kiện phiên bản.** Tạo bản sao tạm và chuyển vào đó. Giữ nguyên cửa sổ terminal để dùng lại biến `LAB` khi khôi phục.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Kiểm tra đường dẫn vừa in kết thúc bằng `/copy` trong thư mục tạm. Mở `sau/repository.ts` ở đó. Trong câu `UPDATE subscriptions`, xoá `AND version = ?` và bỏ đối số `s.version` tương ứng để còn `.run(s.id)`. Giữ phép tăng phiên bản, transaction và vòng lặp ghi kỳ. Trước khi chạy, ghi ra giấy trạng thái bạn dự đoán cho **kỳ 2**.

```bash
npm run sau
npm test
```

Bốn dòng đầu của chương trình vẫn như cũ. Đọc bốn dòng cuối rồi tìm test báo thiếu ngoại lệ.

```text
A bỏ 2 được
B bỏ 3 được
B đọc lại rồi bỏ 3 bị chặn: Kỳ 3 không bỏ được
kết quả: skipped | scheduled | skipped | scheduled
```

**Tự tìm.** A đã được báo thành công. Vì sao đến cuối kỳ 2 lại là `scheduled`? Tìm dòng ghi kỳ 2 lần thứ hai, dù B chỉ gọi `skip(3)`. Nếu chưa thấy, thử lần theo giá trị của `c.number` trong từng lượt lặp.

<details>
<summary>Đối chiếu sau khi đã tìm được câu ghi</summary>

```ts
      const put = this.#db.prepare("UPDATE cycles SET status = ? WHERE subscription_id = ? AND number = ?");
      for (const c of s.cycles) put.run(c.status, s.id, c.number);
```

B lấy snapshot từ bản đọc trước khi A lưu. Trong đó kỳ 2 vẫn là `scheduled`. B chỉ đổi kỳ 3 trong bộ nhớ, nhưng `save` ghi lại **cả bốn kỳ**. Ngay lượt thứ hai, B ghi `scheduled` vào kỳ 2, xoá kết quả của A. Lượt thứ ba mới ghi `skipped` vào kỳ 3. Đọc lại rồi bỏ tiếp kỳ 3 thì bị chặn vì kỳ đó đã bỏ rồi.

Bản `truoc` giữ được cả hai thay đổi và làm vỡ luật. Bản vừa sửa làm mất một thay đổi nên lịch cuối tình cờ vẫn hợp lệ. Nếu test chỉ đếm chuỗi dài nhất, nó sẽ bỏ lọt lỗi này. Test số 4 đòi lần lưu trên bản cũ phải ném `Conflict`, vì vậy báo `Missing expected exception (Conflict).`

</details>

**Khôi phục.** Chép lại đúng file vừa sửa từ bản gốc vào bản sao, chạy lại ngay tại đó. Kiểm tra B bị chặn ở lần lưu đầu, kỳ 2 vẫn là `skipped` và cả bốn test qua rồi quay về lab gốc.

```bash
cp "$LAB/sau/repository.ts" "$WORK/copy/sau/repository.ts"
npm run sau
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

Aggregate đáng giá khi có một luật nằm trên nhiều dòng và phải đúng ngay lúc lưu. Trước khi dựng, hãy viết luật đó ra thành một câu. Không viết được thì chưa có gì để root bảo vệ. Ba trường hợp dưới đây nên chọn cách gọn hơn.

**Luật chỉ nhìn một dòng.** Ghi chú giao hàng của một kỳ dài tối đa 200 ký tự thì không liên quan tới kỳ nào khác. Một hàm kiểm độ dài và một câu `UPDATE` là đủ. Đưa nó qua `Subscription` còn gây hại, vì hai người sửa ghi chú của hai kỳ khác nhau sẽ chặn nhau dù không có luật nào bị đe doạ.

**Database tự giữ được luật.** “Mỗi gói chỉ có một kỳ số 3” cũng là luật trên nhiều dòng, nhưng `PRIMARY KEY (subscription_id, number)` trong `db.ts` đã giữ giúp, kể cả với màn nào đó ghi thẳng bằng SQL. Luật hai kỳ liền nhau thì không viết được thành ràng buộc khoá như vậy, nên mới cần code.

**Luật chấp nhận đúng trễ.** Nếu cửa hàng chỉ muốn nhắc nhân viên gọi cho khách đã bỏ nhiều kỳ, một tác vụ chạy mỗi đêm đếm rồi lập danh sách là đủ. Hãy hỏi người phụ trách nghiệp vụ “sai trong vài giờ thì mất gì?” trước khi bắt mọi lần lưu phải xếp hàng.

Cả khi nên dùng, vẫn còn hai cái giá. Cái giá thứ nhất hiện ngay trong test số 4. A bỏ kỳ 1, B bỏ kỳ 4 và nhận cả hai vẫn đúng luật, vậy mà B gặp `Conflict` vì A đã tăng phiên bản gói. **Bài 25 — Aggregate to hay nhỏ** sẽ đo loại xung đột này. Cái giá thứ hai là dữ liệu cũ. Constructor kiểm luật lúc đọc, nên gói nào từng bị màn admin ghi thành ba kỳ liền nhau sẽ ném `TooManySkips` ngay ở `get`, và khách đó không mở nổi lịch của mình. Trước khi đưa bản sau vào dùng, phải tìm và sửa các gói đã sai.

## 6. Tự kiểm

**1. Vì sao test chỉ thử bỏ kỳ 3 sau kỳ 1 và 2 có thể bỏ sót lỗi trong cách đếm?**

<details>
<summary>Đáp án</summary>

Một hàm chỉ đếm lùi vẫn qua test ấy. Hãy bỏ kỳ 1 và 3 trước, rồi thử bỏ kỳ 2. Hàm phải tính cả kỳ 3 bên phải và khi từ chối phải giữ kỳ 2 ở trạng thái chờ giao.

</details>

**2. Vì sao đã khai báo `#cycles` riêng tư mà vẫn cần sao chép từng phần tử khi trả lịch?**

<details>
<summary>Đáp án</summary>

Trường riêng ngăn bên ngoài đọc trực tiếp qua tên trường. Nếu trả ra cùng đối tượng kỳ giao, người gọi đã có một đường khác để sửa `status`. Test số 3 sửa qua đường ấy rồi lấy bản mới để kiểm tra thay đổi có lọt vào trong hay không.

</details>

**3. Vì sao B nhận `Conflict` chưa đủ để báo khách đã bỏ quá hai kỳ?**

<details>
<summary>Đáp án</summary>

Phiên bản gói chỉ cho biết có lần lưu khác. Nếu A vừa bỏ kỳ 1 còn B muốn bỏ kỳ 4 như test số 4, đọc lại lịch thì B vẫn có thể bỏ kỳ 4. Cần xét lại yêu cầu trên lịch mới để biết câu trả lời.

</details>

**Ôn lại — Bài 23. Hai gói đặt định kỳ có cùng giá tiền và cùng kỳ hạn. Có thể dựa vào hai giá trị đó để kết luận chúng là cùng một entity không?**

<details>
<summary>Đáp án</summary>

Không. Hai gói có thể trùng cả giá và kỳ hạn nhưng mang hai mã định danh khác nhau. Khi đếm chuỗi cho `s1`, ta chỉ lấy các kỳ thuộc `s1`, dù gói khác có cùng giá và kỳ hạn.

</details>

## 7. Đi sâu

- [[sd-27-hotel-reservation]] — Đọc khi muốn thử tìm dữ liệu phải kiểm cùng nhau trong bài toán hai khách đặt phòng trùng ngày.
- [[msg-16-cqrs]] — Đọc khi màn xem lịch cần dữ liệu khác với phần xử lý yêu cầu bỏ kỳ.
- [[msg-15-event-sourcing]] — Đọc khi cần dựng lại lịch từ từng thay đổi đã xảy ra thay vì chỉ xem trạng thái cuối.

→ **Bài 25 — Aggregate to hay nhỏ** — Nếu hai yêu cầu bỏ kỳ 1 và kỳ 4 thường xuyên cản nhau, ta đo cái giá của việc giữ cả lịch trong một aggregate thế nào?
