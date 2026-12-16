# Bài 6 — Refactor mà không vỡ

## 1. Tình huống

Sáng thứ hai, kế toán gửi hai dòng đối soát của cùng một gói cà phê giá 18,90. Tuần trước cổng thanh toán ghi 1.889 cent, tuần này ghi 1.890 cent. Giữa hai kỳ chỉ có một bản phát hành mang tên “dọn code thu tiền”, cả hai kỳ đều hiện đã thanh toán. Người trực định trả lời rằng cuối cùng hệ thống cũng tính đúng, rồi nhận ra mình chưa biết những gói có giảm giá đổi theo hướng nào. Làm sao tách phần dọn code có thể giữ lại khỏi phần thay đổi tiền cần được duyệt riêng?

## ⏸ Dừng lại — đoán trước

Giả sử bạn được quay về ngay trước lúc sửa job. Bạn sẽ ghi gì vào test đầu tiên cho gói chưa giảm giá?

- A. Ghi 1.890 vì đây là số tính tay, rồi sửa job cho test qua trước khi di chuyển code.
- B. Ghi 1.889 sau khi xác nhận bằng bản cũ, mở riêng việc xác minh cách làm tròn và giữ nguyên con số khi tách hàm.
- C. Chỉ kiểm kỳ chuyển sang `paid` để sau này được tự do thay cách tính tiền.
- D. Đọc công thức trong job và chép nguyên phép tính vào phần tính kết quả mong đợi.

## 2. Cơ chế

Chọn B. Nếu viết 1.890 rồi làm test qua cùng lúc với việc di chuyển code, bạn đã chứng minh bản mới trả số mình muốn. Bạn vẫn chưa chứng minh có thể lấy riêng phần dọn code mà giữ nguyên khoản thu. C chỉ xác nhận trạng thái mà cả hai tuần đều có. Với D, hai bản sao của cùng công thức rất dễ cùng được “sửa cho đúng” trong một lượt tìm và thay.

**Refactor là thay đổi cấu trúc bên trong mà giữ nguyên hành vi quan sát được, nên mỗi bước phải được kiểm trên cùng dữ liệu và mọi thay đổi nghiệp vụ phải tách riêng.**

### 2.1 Ai có thể nhận ra ta vừa sửa code?

Người vận hành đọc mã HTTP để biết có cần điều tra. Kho đọc đơn giao đã lưu. Người mua nhận thư. Kế toán đối chiếu giao dịch với tiền trên từng kỳ. Mỗi người có thể phát hiện một thay đổi mà ba người kia không thấy.

> **Nguồn.** [Martin Fowler, Definition of Refactoring](https://martinfowler.com/bliki/DefinitionOfRefactoring.html) gắn thay đổi cấu trúc bên trong với mục đích giúp hiểu và sửa phần mềm, đồng thời giữ hành vi quan sát được. [Refactoring.com](https://refactoring.com/) mô tả cách ghép nhiều phép biến đổi nhỏ, giữ hệ thống hoạt động sau từng phép biến đổi.

Để chọn điểm quan sát, hãy thử làm hỏng đúng một câu lệnh. Trong `s0-crud/src/jobs/charge.ts`, cổng nhận tiền trước khi SQLite cập nhật kỳ. Nếu câu cập nhật đầu tiên bị chặn, hàm ném lỗi. Đọc thêm `s0-crud/src/server.ts` sẽ thấy lỗi ấy đi tới HTTP 500. Chỉ nhìn mã 500, bạn có dám trả lời khách rằng chưa mất tiền không?

Trong hình, nhìn hai ô bên trái để thấy vì sao câu trả lời là chưa thể. Hai ô bên phải cho biết lần chạy kế tiếp sẽ gặp trạng thái gì và khách đã được thông báo chưa. Đây là kết quả khi chỉ có kỳ đầu tới hạn và câu ghi kỳ bị chặn.

<svg viewBox="0 0 480 216" role="img" aria-labelledby="arch06a-t arch06a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch06a-t">Bốn nơi quan sát cùng một lần chạy</title><desc id="arch06a-d">HTTP báo kết quả chung. SQLite giữ trạng thái. Cổng giả và hộp thư ghi hai danh sách riêng.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<path d="M120 51L186 90M360 51L294 90M120 165L186 126M360 165L294 126" fill="none" stroke="currentColor"/>
<rect x="162.5" y="89" width="155" height="38" rx="8" fill="#8b5cf6" fill-opacity=".15" stroke="currentColor"/><text x="240" y="113">Job thu tiền</text>
<rect x="10" y="12" width="210" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="115" y="36">HTTP · 500</text><rect x="260" y="12" width="210" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="365" y="36">SQLite · scheduled</text>
<rect x="10" y="165" width="210" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="115" y="189">Cổng · 1889 cent</text><rect x="260" y="165" width="210" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="365" y="189">Hộp thư · rỗng</text>
</g>
</svg>

Lần chạy lại tìm kỳ `scheduled` nên gặp đúng kỳ vừa thu. Lần này câu ghi thành công, có đơn giao và thư, còn cổng đã ghi hai khoản. Nếu chỉ chụp trạng thái kỳ ở cuối lần chạy lại, bạn sẽ thấy một dòng `paid` trông hệt như lần chạy bình thường. Cần đọc cổng sau lần lỗi và sau lần chạy lại mới biết khoản nào xuất hiện lúc nào.

Test đòi gọi `dueCycles` còn không chạy được trên bản cũ vì hàm đó chưa ra đời. Hãy chọn điểm quan sát đủ xa để cùng một phép kiểm mô tả được cả hai bản.

Với yêu cầu về hiệu năng, kiểm ngưỡng đã thoả thuận như Bài 2. Ghim nguyên văn SQL sẽ chặn cả cách truy vấn khác đáp ứng cùng ngưỡng và trả đủ dữ liệu.

### 2.2 Viết test khi chưa biết thế nào mới đúng

`Characterization test` là phép kiểm ghi lại hành vi thực tế của hệ thống trên một đầu vào cụ thể để báo khi hành vi ấy đổi. Có thể bắt đầu từ một kết quả bạn đoán sai. Cho gói tuần tới hạn một lần, thử so số cent với 1.890, đọc giá trị thực trong lỗi, chạy lại từ database rỗng rồi kiểm đó đúng là giao dịch của gói mình vừa tạo. Chỉ khi giải thích được vì sao đang nhìn đúng giao dịch, bạn mới ghi 1.889 làm mốc.

> **Nguồn.** [Michael Feathers, Characterization Testing](https://michaelfeathers.silvrback.com/characterization-testing) minh hoạ cách dùng một phép so thất bại để khám phá kết quả, sau đó đặt tên test theo điều vừa biết. Mục đích là mô tả hệ thống hiện thời. Kết quả mong muốn của nghiệp vụ cần được xác định riêng.

Ngay trong `s0-crud/test/app.test.ts` đã có một ví dụ. Test dùng thẻ có tên riêng để tìm giao dịch, vì nhiều gói có thể tới hạn vào cùng ngày. Đọc dòng so sánh để thấy số 1889 nằm ở đâu và đối tượng nào được dùng để xác định khoản thu.

```ts
  assert.equal(charges.find((c) => c.token === "card_thu_tien")?.cents, 1889);
```

Nếu đổi thẳng `Math.floor` thành `Math.round` trên gói này, test cũ đã có cơ hội bắt lỗi. Muốn biết nó còn bỏ lọt điều gì, mở từng phép `assert` trong file. Có kiểm sáu kỳ, giới hạn bỏ kỳ, thu thành công, huỷ và tạm dừng. Không có phép so nào đọc hộp thư. Một phiên bản gửi đủ hai thư nhưng ngược thứ tự vẫn qua được cả năm test.

#### ⏸ Dừng lại — đoán trước

Bạn thêm phép kiểm “sau khi chạy job có hai thư”. Tạo một gói bắt đầu ngày 7 tháng 1 và chạy tới ngày 14 tháng 1. Nếu kết quả thực tế có ba thư, bạn kiểm gì trước khi kết luận job gửi thừa?

Mở `createSubscription`. Chính bước tạo gói đã gửi một thư xác nhận. Có thể giữ cả ba nếu đang kiểm hành trình từ lúc đăng ký. Ở đây ta chỉ đo tác dụng của job, nên xoá thư tạo gói trong hộp thư giả ngay sau khi tạo thành công. Sau đó giữ cả người nhận lẫn tiêu đề theo thứ tự. Nếu xoá thư ngay trước mỗi lần so, bạn lại mất bằng chứng cần kiểm.

Ghi riêng đầu vào, bản code tái hiện được, kết quả và người cần xác nhận. Với 1.889 cent, hỏi bên đối soát cách xử lý kỳ đã thu và kỳ chưa thu. Nếu cần chặn lỗi ngay, dừng dọn code, sửa lỗi riêng rồi lập mốc mới.

### 2.3 Chọn bước đủ nhỏ để quay lại được

Tách truy vấn thành hàm vẫn đọc một lần khác với đọc lại gói trước từng kỳ. Ở cách sau, một gói vừa bị huỷ tại kỳ ba có thể không còn được xử lý tại kỳ bốn. Thời điểm đọc quyết định dữ liệu nhìn thấy.

Danh sách kỳ chỉ được lấy một lần, còn bộ đếm lỗi được đọc lại trong vòng lặp. Nếu dùng bộ đếm từ danh sách ban đầu, ba kỳ lỗi cùng lượt có thể đều cộng một vào cùng giá trị cũ. Chạy ba lượt, mỗi lượt một kỳ, sẽ bỏ lọt lỗi này.

Khi quyết định gộp hoặc tách một thay đổi, nhìn vào diff và ghi ra câu trả lời cho từng hàng dưới đây. Dùng cột phải để nhận ra lúc cần dừng trước khi tiếp tục di chuyển code.

| Câu hỏi | Có thể tiếp tục bước hiện tại | Nên tách việc hoặc bổ sung phép kiểm |
|---|---|---|
| Cùng đầu vào, bên nào nhận kết quả khác? | Chỉ đổi cách tổ chức bên trong | Có bên nhận thêm thư, mất dòng hoặc đổi số tiền |
| Bằng chứng có chạy được ở cả hai bản? | Cùng test, cùng dữ liệu, đã qua trên bản đầu | Phải sửa kết quả mong đợi hoặc gọi hàm chỉ bản mới có |
| Nếu một thao tác lỗi giữa chừng thì sao? | Đã so phần việc hoàn tất trước lỗi | Chuyển một lần ghi qua trước hoặc sau một lần gọi ra ngoài |
| Có thể bỏ riêng bước vừa làm không? | Bản trước chạy được độc lập | Phải giữ thêm thay đổi nghiệp vụ mới chạy được |

Commit riêng bộ test mô tả bản đầu. Sau đó mỗi bước chỉ có một mục đích, chạy test, đọc diff và tạo một commit khi đã qua. Nếu bước kế hỏng, so với commit gần nhất còn chạy được. Lab dùng file riêng cho từng mốc để bạn so sánh mà không cần thay lịch sử Git.

> **Suy luận.** Một commit cho mỗi bước là cách tổ chức công việc ở bài này. Lợi ích là có thể lấy lại riêng phần tách truy vấn nếu phần tách nhánh lỗi chưa ổn. Một commit vẫn có thể quá lớn nếu đồng thời đổi thời điểm đọc, cách tính và thứ tự gửi thư.

## 3. Con số và một phép tính thử

Một gói tuần bắt đầu ngày 07/01/2030. Đến hết ngày 14/01 có hai kỳ tới hạn vì truy vấn lấy cả ngày bằng mốc chạy. Với thẻ thành công, cổng giả ghi 1.889 × 2 = 3.778 cent. Cộng hai số tiền SQLite theo đơn vị niêm yết được 18,90 × 2 = 37,80, tương ứng 3.780 cent nếu đổi theo giá niêm yết. Chênh hai cent là điều đo được trên bản đầu, trước khi ta chuyển bất cứ dòng nào.

Bây giờ chỉ hoán đổi hai thư. Tổng tiền vẫn là 3.778 cent, số đơn giao vẫn là hai và số thư vẫn là hai. Với hai tiêu đề khác nhau, có hai cách xếp. Đếm thư chấp nhận cả hai, so danh sách theo thứ tự chỉ chấp nhận một. Chuyển giữa hai hình và nhìn các đường nối để thấy phần thông tin mất đi khi chỉ đếm.

<ab-toggle data-labels="Gửi ngay|Gom rồi gửi">
<svg viewBox="0 0 480 212" role="img" aria-labelledby="arch06b-t arch06b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch06b-t">Trật tự hai biên nhận</title><desc id="arch06b-d">Kỳ một và kỳ hai mỗi kỳ giữ nguyên vị trí khi gửi thư.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<text x="115" y="21">Thứ tự thu</text><text x="365" y="21">Thứ tự gửi thư</text>
<path d="M200 65L280 65M200 157L280 157" fill="none" stroke="currentColor" stroke-width="2"/>
<rect x="30" y="46" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="115" y="70">Kỳ 1 · 1889 cent</text><rect x="280" y="46" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="365" y="70">Thư kỳ 1</text>
<rect x="30" y="138" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="115" y="162">Kỳ 2 · 1889 cent</text><rect x="280" y="138" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="365" y="162">Thư kỳ 2</text>
</g>
</svg>
<svg viewBox="0 0 480 212" role="img" aria-labelledby="arch06c-t arch06c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch06c-t">Trật tự hai biên nhận</title><desc id="arch06c-d">Hai biên nhận đổi vị trí, còn hai khoản thu giữ nguyên.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="15" text-anchor="middle">
<text x="115" y="21">Thứ tự thu</text><text x="365" y="21">Thứ tự gửi thư</text>
<path d="M200 65L280 157M200 157L280 65" fill="none" stroke="currentColor" stroke-width="2"/>
<rect x="30" y="46" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="115" y="70">Kỳ 1 · 1889 cent</text><rect x="280" y="138" width="170" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="365" y="162">Thư kỳ 1</text>
<rect x="30" y="138" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="115" y="162">Kỳ 2 · 1889 cent</text><rect x="280" y="46" width="170" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="365" y="70">Thư kỳ 2</text>
</g>
</svg>
<ab-note>Mỗi lần ghi thành công đều có thư tương ứng trước khi job xét kỳ sau.</ab-note>
<ab-note>Lấy thư cuối danh sách ra trước khiến hai đường nối cắt nhau dù số lần gửi vẫn bằng hai.</ab-note>
</ab-toggle>

Cùng yêu cầu tách phần đọc, tính và ghi khỏi hàm điều phối, ta đo số dòng từ khai báo `chargeDueCycles` tới dấu đóng hàm. Cột cuối đếm số test qua, mỗi mốc đều dùng chung năm test cũ và ba test mô tả bổ sung.

| Mốc | Phần vừa đưa ra khỏi hàm | Dòng còn lại | Test qua |
|---|---|---:|---:|
| 0 | Bản đầu | 28 | 8/8 |
| 1 | Truy vấn kỳ tới hạn | 23 | 8/8 |
| 2 | Quy đổi giá và cent | 23 | 8/8 |
| 3 | Ghi khi thu được tiền | 21 | 8/8 |
| 4 | Ghi khi bị từ chối | 16 | 8/8 |

Bước 2 vẫn cần một dòng lấy hai giá trị và một dòng gọi cổng. Hãy kiểm số nào đi vào SQLite, số nào tới cổng. Tổng 5 × 8 = 40 lượt chạy vẫn chỉ là tám phép thử trên năm bản.

## 4. Thực hành

### 4.1 Chạy mốc chưa sửa

Từ gốc repo, dùng Node 22.18 trở lên. Không cần cài thư viện. Mở `run.ts` sau lần chạy đầu để xem script dựng bản sao nào.

```sh
cd labs/architecture/arch-06-refactor
node run.ts 0
cat run.ts
```

```text
0 app # pass 5 # fail 0
0 characterization # pass 3 # fail 0
```

Script sao chép `s0-crud` vào thư mục tạm, đặt các file `.ts.txt` vào đúng đường dẫn TypeScript và chạy hai bộ test ở hai tiến trình riêng với SQLite trong bộ nhớ. Chạy xong, script dọn bản sao.

Mở `characterization.ts.txt` và lần lượt tìm ba tên test. Ca đầu thu hai kỳ rồi chạy lại cùng ngày, so cả hai lần để phát hiện đơn hoặc thư sinh thêm. Ca thứ hai dùng thẻ bị từ chối ba lần, mỗi lần chạy chỉ một kỳ tới hạn. Nó giữ cả điều dễ bị sửa lẫn vào lúc dọn code là sau khi huỷ vẫn còn năm kỳ `scheduled`. Ca cuối cài một trigger tạm, tức đoạn SQL tự chạy khi có lệnh cập nhật, để buộc lần ghi kỳ ném lỗi.

```ts
  try {
    await assert.rejects(chargeDueCycles(first), /write failed/);
  } finally {
    db.exec("DROP TRIGGER stop_write");
  }
  assert.deepEqual(charges, [{ token: "card_ok", cents: 1889 }]);
```

Đọc tiếp tới cuối test để thấy lần gọi sau chạy khi đã bỏ trigger. Nếu chỉ kiểm hàm ném lỗi, một bản chuyển câu ghi lên trước lúc thu cũng có thể qua. Phép so `charges` loại bản đó vì khi ấy danh sách còn rỗng. Đây là cách kiểm thứ tự hai việc bằng hậu quả của một lỗi ở giữa, ngay cả khi không ghi nhật ký từng lời gọi.

### 4.2 Đi từng bước và giữ nguyên phép kiểm

Dùng `diff` để xem hai bản liên tiếp. Mã thoát 1 của `diff` cho biết file khác nhau. Chạy từng dòng riêng, chỉ đi tiếp khi cả hai bộ test đều qua.

```sh
diff -u ../s0-crud/src/jobs/charge.ts steps/01-read.ts.txt
node run.ts 1
diff -u steps/01-read.ts.txt steps/02-price.ts.txt
node run.ts 2
```

Bước 1 giữ điều kiện chọn kỳ và thứ tự theo gói rồi số kỳ, bỏ cột `cycle_status` không dùng. Script lấy `status.ts` và `db.ts` của `s1`. So hai file `db.ts` sẽ thấy chỉ thêm kiểu. Bước 2 thêm `pricing.ts`. Kiểm `chargeWithFlooredCents` còn trả số tiền gốc bên cạnh số cent.

```sh
diff -u steps/02-price.ts.txt steps/03-paid.ts.txt
node run.ts 3
diff -u steps/03-paid.ts.txt ../s1-clean/src/jobs/charge.ts
node run.ts 4
```

Bước 3 giữ thứ tự ghi kỳ, đặt lại bộ đếm, tạo đơn rồi gửi thư. Ở bước 4, kiểm nguồn lấy bộ đếm trong `recordFailure` so với dòng cũ dưới đây.

```ts
      const failed = (db.prepare("SELECT failed_count FROM subscriptions WHERE id = ?").get(r.id) as any).failed_count + 1;
```

Bản sau giữ nguyên lần đọc ấy dù trong `cycle` đã có sẵn một trường cùng tên.

```ts
  const current = db.prepare("SELECT failed_count FROM subscriptions WHERE id = ?")
    .get(cycle.id) as Pick<Subscription, "failed_count">;
  const failures = current.failed_count + 1;
```

Mốc 4 dùng đúng file job của `s1-clean` trên các route của bản đầu. Để so cả hai ứng dụng qua HTTP, chạy thêm lệnh thứ hai dưới đây. Lệnh thứ nhất chạy lại trọn chuỗi và dừng ở mốc đầu tiên có lỗi.

```sh
node run.ts
node --test ../s1-clean/test/behavior.test.ts
```

Bộ so hai ứng dụng báo `# pass 8` tính cả test cha. Tìm ca “bốn kỳ cùng quá hạn khi thẻ bị từ chối” trong file vừa chạy. Nó đưa nhiều kỳ vào cùng một lượt, bổ sung cho ca thử lại một kỳ của lab riêng. Phần so phản hồi HTTP cũng nằm ở đây. Ba test bổ sung của lab gọi thẳng job nên thấy lỗi ném ra, không tự kiểm được server chuyển lỗi thành mã nào.

### 4.3 Một thay đổi qua được cả năm test cũ

Giả sử muốn đưa phần gửi biên nhận về cuối job để đọc phần ghi dữ liệu liền mạch. Chạy bản thử trước khi mở code. Lệnh này phải trả mã 1.

```sh
node run.ts broken
```

```text
broken app # pass 5 # fail 0
broken characterization # pass 2 # fail 1
```

Đọc phần `actual` và `expected` của ca hỏng. Hai dòng dưới đây cho biết vị trí đầu tiên khác nhau.

```text
    +     subject: 'Đã thu tiền kỳ 2',
    -     subject: 'Đã thu tiền kỳ 1',
```

Trước khi xem đáp án, chạy `diff` dưới đây. Tìm thao tác thêm thư, thao tác lấy thư và thử ghi thứ tự khi thêm hai phần tử 1 rồi 2. Nếu thay cách lấy phần tử để trả đúng thứ tự, còn tình huống nào khiến khách nhận ít thư hơn trước?

```sh
diff -u ../s1-clean/src/jobs/charge.ts steps/broken.ts.txt
```

<details>
<summary>Đối chiếu thứ tự và thử đặt lỗi ở kỳ thứ hai</summary>

Bản thử dùng `push` để thêm vào cuối, rồi `pop` lấy từ cuối. Kỳ 2 ra trước. Lấy từ đầu có thể làm ca hai kỳ thành công qua, nhưng nếu ghi kỳ 2 ném lỗi, vòng gửi cuối hàm không chạy. Kỳ 1 đã thu mà chưa gửi thư. Ở bản gốc, thư kỳ 1 đã đi trước khi bắt đầu kỳ 2. Muốn kiểm khác biệt này, cần một trigger chỉ chặn cập nhật kỳ 2 và so hộp thư ngay khi job ném lỗi. Ca lỗi ghi có sẵn chặn ngay kỳ 1 nên chưa phân biệt được hai cách đó.

</details>

Chọn lại mốc 4 để khôi phục. Script dựng bản sao mới mỗi lần chạy.

```sh
node run.ts 4
```

```text
4 app # pass 5 # fail 0
4 characterization # pass 3 # fail 0
```

## 5. Khi nào không dùng

**Đã có quyết định đổi hành vi.** Nếu yêu cầu ghi rõ từ kỳ tới phải thu 1.890 cent, viết ca nghiệm thu cho kỳ mới và giữ một ca cho lịch sử cũ. Tách bản sửa nghiệp vụ để người duyệt thấy đúng chênh lệch một cent. Ép cả hai thời kỳ theo cùng một kết quả cũ sẽ chặn yêu cầu thật.

**Đầu ra thay đổi sau mỗi lần chạy.** Nếu chạy hai lần từ cùng dữ liệu mà chỉ mã ngẫu nhiên khác nhau, kiểm mã có liên kết đúng kỳ với đơn giao hoặc cấp mã cố định trong test. So nguyên chuỗi phản hồi sẽ báo lỗi cả khi ứng dụng đứng yên. Đừng xoá luôn trường mã khỏi phép so nếu chính quan hệ giữa hai bản ghi là điều phải giữ.

**Đường gọi có hậu quả thật.** Nếu test chỉ chạy được bằng cách trừ tiền hoặc gửi thư thật, tách phép tính có thể kiểm tại máy trước. Dùng cổng giả và hộp thư trong bộ nhớ khi kiểm job. Lặp lại giao dịch thật để lấy mốc có thể tạo chính sự cố đang muốn tránh.

Ngay cả khi làm đúng từng bước, bộ test vẫn tốn công cập nhật khi quy tắc đổi. Dữ liệu cũ có thể chứa gói đã huỷ nhưng còn kỳ chờ, hoặc một kỳ gắn với hai khoản thu. Cần thống kê riêng và quyết định cách đối soát trước khi sửa. Trả code về commit cũ không thể rút lại thư đã gửi hay hoàn lại khoản đã trừ.

> **Chưa đo.** Cổng giả chỉ ghi giao dịch thành công. Danh sách rỗng chưa cho biết đã thử thẻ bao nhiêu lần. Hộp thư cho biết thứ tự gọi gửi trong tiến trình, chưa cho biết thứ tự thư đến thiết bị của khách.

## 6. Tự kiểm

<details>
<summary>Vì sao ghi 1889 vào test dù tính tay được 1890?</summary>

Ta cần nhận ra lúc kết quả rời khỏi mốc cũ. Việc xác nhận số phải thu và xử lý kỳ cũ cần quyết định riêng. Khi quyết định có rồi, thay kết quả mong đợi cùng bản sửa nghiệp vụ.

</details>

<details>
<summary>Vì sao nhìn một kỳ đã thanh toán chưa đủ để kết luận chỉ thu một lần?</summary>

Lần đầu có thể đã thu rồi lỗi khi ghi. Lần sau ghi thành công lên cùng dòng. Phải đối chiếu cả số giao dịch ở cổng và trạng thái sau từng lượt.

</details>

<details>
<summary>Vì sao một commit cho mỗi bước giúp điều tra dù số test vẫn vậy?</summary>

Nếu mốc 3 qua và mốc 4 hỏng với cùng đầu vào, ta có thể đọc riêng phần tách nhánh từ chối. Nếu chỉ chạy ở cuối, cả bốn thay đổi đều còn là ứng viên.

</details>

<details>
<summary>Ôn lại — Bài 5. Vì sao không tiện tay gom ba cách làm tròn khi tách hàm giá?</summary>

Phép tính giảm giá là phần chung. Kiểu dữ liệu, đơn vị và quy tắc ở từng đầu ra có thể thay đổi độc lập. Gộp cả ba đã làm đổi chuỗi màn khách và số cent của cổng.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần chọn giữa các loại test và cách tổ chức bộ kiểm cho toàn ứng dụng.
- [[be-04-async-jobs]] — Đọc khi một công việc bị chạy lại sau lúc đã tạo tác dụng bên ngoài.
- [[be-07-resilience-code]] — Đọc khi cần quyết định lỗi nào được thử lại và khi nào nên dừng.

→ **Bài 7 — SOLID và dependency injection** — Ta sẽ thay cổng thanh toán giả và kiểm xem phần nghiệp vụ phải biết bao nhiêu về cách tạo cổng.
