# Bài 15 — Nghiệp vụ gặp database

## 1. Tình huống

Cuối tháng, bạn đếm các kỳ giao theo từng gói cà phê để tính lượng hàng cần đóng. Trong bảng `subscriptions` có một gói mà đếm mãi vẫn ra đúng không kỳ, dù khi mở gói cửa hàng luôn lên lịch sáu kỳ. Bạn tìm trong log theo mã gói, chẳng có dòng báo lỗi nào cho biết vì sao. Thử tạo một gói khác với ngày bắt đầu là `sai-ngay`, bạn thấy màn hình báo lỗi và số gói trong bảng lại tăng thêm một. Vì sao một lần tạo thất bại vẫn để lại dữ liệu mà lần kiểm kê sau sẽ đếm vào?

## ⏸ Dừng lại — đoán trước

Bạn muốn thử cả trường hợp ngày hợp lệ nhưng database từ chối ghi kỳ thứ tư. Thay đổi nào giữ được lời hứa “hoặc đủ sáu kỳ, hoặc chưa mở gói”?

- A. Tính đủ sáu ngày trong bộ nhớ rồi mới bắt đầu ghi từng dòng.
- B. Cho mỗi hàm thêm một dòng tự mở và kết thúc một giao dịch riêng.
- C. Cho thao tác mở gói đặt cả bảy lần ghi vào cùng một giao dịch và huỷ toàn bộ nếu có lỗi.

## 2. Cơ chế

### 2.1 Người gọi cần biết gì về hai bảng?

Chọn C. Tính ngày trước rất đáng làm vì phát hiện được đầu vào sai ngay khi chưa ghi gì. Nhưng cứ thử cho kỳ thứ tư trùng khoá với một dòng có sẵn. Lúc database từ chối, cả sáu ngày đều đã tính đúng. Điều ta cần lúc đó là khả năng rút lại dòng gói và ba dòng kỳ vừa thêm.

Mở `s2-hexagonal/src/app/subscriptions.ts` của Bài 14. Hàm `createSubscription` gọi `store.add` rồi mới gọi `scheduleCycles`. Với đầu vào vừa thử, phép đổi ngày sang số mili giây cho ra `NaN`. Đến `toISOString()` ở vòng đầu thì chương trình ném lỗi, chưa gọi `store.schedule` lần nào. Adapter đã tách SQL ra khỏi hàm tạo gói, nhưng thứ tự gọi qua adapter vẫn để lọt lỗi.

**Use case quyết định những thay đổi nào phải thành công cùng nhau, còn khi lưu một bản đã đọc từ trước, ta phải kiểm ngay lúc ghi xem dữ liệu làm căn cứ cho quyết định ấy còn đúng không.**

Tách hai việc này ra bằng cách nhìn vào người sửa gói. Để đổi số túi, họ cần mở đúng gói, thấy số túi và phương thức thanh toán hiện tại rồi lưu bản sửa. Nếu chỉ có một lớp bọc bảng cung cấp thao tác chọn cột và cập nhật theo bộ lọc tuỳ ý, mỗi màn sẽ tự chọn cột, tự xử lý khi không tìm thấy gói và tự nhớ điều kiện ghi.

Repository cung cấp cách tìm và lưu đối tượng theo nhu cầu của code nghiệp vụ, gần với cách lấy một phần tử từ một tập hợp rồi đưa bản sửa trở lại. Trong `repository.ts` của lab, `forEdit(id)` trả đúng phần gói cần cho màn sửa, `save` nhận lại bản ấy. Người gọi không phải biết cột nào mang mã thẻ.

Một data mapper dịch qua lại giữa hình dạng dữ liệu trong database và hình dạng mà chương trình dùng. Nhìn chiều đọc của lab trước.

```ts
function fromRow(row: Row): Order {
  return { id: row.id, bags: row.quantity, card: row.card_token, version: row.version };
}
```

Ở chiều ghi, `save` đặt `s.bags` vào tham số ứng với `quantity` và `s.card` vào tham số ứng với `card_token`. Chữ A và B trong lab là hai mã giả. Đổi tên thuộc tính chỉ cần vài dòng, nên cả hai chiều nằm ngay cạnh câu SQL. Khi nhiều truy vấn cùng phải ghép địa chỉ từ năm cột hoặc cùng đổi đơn vị tiền, tách phép dịch ra để kiểm riêng hai chiều mới có lợi.

> **Nguồn.** Martin Fowler mô tả [Repository](https://martinfowler.com/eaaCatalog/repository.html) qua cách truy cập giống một tập hợp và [Data Mapper](https://martinfowler.com/eaaCatalog/dataMapper.html) qua việc giữ đối tượng và database độc lập. Lab minh hoạ hai trách nhiệm trong cùng một file. Phần tạo lịch vẫn giữ hai hàm nhỏ của Bài 14 để ta thay đúng một yếu tố ở thí nghiệm kế tiếp.

### 2.2 Ai biết lúc nào đã ghi đủ?

Một transaction là giao dịch mà database có thể chốt toàn bộ bằng `COMMIT` hoặc bỏ các thay đổi chưa chốt bằng `ROLLBACK`. Trong SQLite, khi chưa có giao dịch nào đang mở, lệnh truy cập database tự bắt đầu một giao dịch. Khi lệnh cuối đang chạy của giao dịch ngầm ấy kết thúc, SQLite tự chốt. Trong lab, lần `run` thêm gói đã xong trước khi JavaScript tính ngày. Đến khi bắt được ngoại lệ thì chẳng còn giao dịch nào đang mở để rút lại dòng ấy.

Đổi sang trường hợp kỳ bốn lỗi để nhìn thấy rõ phần đã ghi. Mỗi khung tím dưới đây bao các lần ghi mà database chốt cùng nhau. So vị trí lỗi với mép phải của từng khung.

<ab-toggle data-labels="Từng lệnh|Một giao dịch">
<svg viewBox="0 0 480 182" role="img" aria-labelledby="arch15-a0-t arch15-a0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-a0-t">Lỗi khi ghi kỳ 4</title><desc id="arch15-a0-d">Bốn giao dịch đã chốt trước lỗi.</desc>
<text x="240" y="21">Phạm vi mỗi giao dịch khi tạo gói</text><rect x="7" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="12" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="38" y="73">Gói</text><rect x="74" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="79" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="105" y="73">Kỳ 1</text><rect x="141" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="146" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="172" y="73">Kỳ 2</text><rect x="208" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="213" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="239" y="73">Kỳ 3</text><rect x="275" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="280" y="46" width="52" height="44" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="306" y="73">Kỳ 4</text><rect x="342" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="347" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="373" y="73">Kỳ 5</text><rect x="409" y="35" width="62" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="414" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="440" y="73">Kỳ 6</text><text x="306" y="123">Lỗi ghi</text><rect x="8" y="137" width="464" height="36" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="240" y="161">Đã chốt 1 gói và 3 kỳ</text>
</svg>
<svg viewBox="0 0 480 182" role="img" aria-labelledby="arch15-a1-t arch15-a1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-a1-t">Lỗi khi ghi kỳ 4</title><desc id="arch15-a1-d">Một giao dịch bao hết bảy lần ghi nên không còn dòng nào.</desc>
<text x="240" y="21">Phạm vi mỗi giao dịch khi tạo gói</text><rect x="6" y="35" width="468" height="67" rx="7" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/><rect x="12" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="38" y="73">Gói</text><rect x="79" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="105" y="73">Kỳ 1</text><rect x="146" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="172" y="73">Kỳ 2</text><rect x="213" y="46" width="52" height="44" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="239" y="73">Kỳ 3</text><rect x="280" y="46" width="52" height="44" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="306" y="73">Kỳ 4</text><rect x="347" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="373" y="73">Kỳ 5</text><rect x="414" y="46" width="52" height="44" rx="7" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/><text x="440" y="73">Kỳ 6</text><text x="306" y="123">Lỗi ghi</text><rect x="8" y="137" width="464" height="36" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="240" y="161">Sau hoàn tác còn 0 gói, 0 kỳ</text>
</svg>
<ab-note>Mỗi khung tím khép lại sau một lệnh. Hai kỳ màu vàng chưa chạy.</ab-note>
<ab-note>Khung tím bao cả lịch. Kỳ 4 lỗi kéo theo việc huỷ bốn lần ghi màu xanh.</ab-note>
</ab-toggle>

`add` chỉ biết đã thêm xong một gói. `schedule` chỉ biết đã thêm xong một kỳ. Nếu hàm nào cũng tự chốt sau khi làm xong việc của mình thì chẳng hàm nào đợi tới kỳ thứ sáu. Hàm `create` biết trọn yêu cầu nên nó chọn điểm bắt đầu và điểm kết thúc bằng cách truyền cả đoạn việc cho `run`.

```ts
  run(() => {
    store.add(id);
    const start = new Date(startDate).getTime();
    for (let i = 0; i < 6; i++) {
      const due = new Date(start + i * 7 * 86_400_000).toISOString().slice(0, 10);
      store.schedule(id, i + 1, due);
    }
  });
```

Bản trước chạy thẳng hàm được truyền vào. Bản sau dùng `transaction(a)` trong `db.ts` để phát `BEGIN`, chạy hàm rồi `COMMIT` nếu hàm kết thúc bình thường. Nếu gặp lỗi mà giao dịch còn mở, nó `ROLLBACK` rồi ném lại lỗi. Repository cũng phải dùng kết nối `a`. Mở giao dịch trên một kết nối rồi để repository tự mở kết nối khác sẽ đặt câu ghi bên ngoài giao dịch vừa mở.

Có một chi tiết dễ bỏ qua khi chuyển cách viết này sang app của bạn. Nếu bắt lỗi ở giữa vòng lặp rồi trả về một đối tượng mô tả lỗi, hàm vẫn kết thúc bình thường và `run` sẽ chốt phần đã ghi.

Unit of Work theo Fowler là cơ chế theo dõi các đối tượng bị một thao tác nghiệp vụ tác động và điều phối việc ghi các thay đổi, kể cả xử lý tranh chấp. Chẳng hạn nếu người dùng sửa ba mục trong một lần lưu, cơ chế này có thể giữ danh sách mục mới, mục đã đổi và mục bị xoá, rồi mới phát các lệnh cần thiết. Lab đã biết trước một gói và sáu kỳ nên ghi ngay từng dòng. Phần `run` chỉ làm nhiệm vụ quản lý giao dịch, chưa có danh sách đối tượng chờ ghi như một Unit of Work đầy đủ.

> **Nguồn.** Đối chiếu [Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html) với phần [Transactions của SQLite](https://www.sqlite.org/lang_transaction.html). Một bên giải thích ai theo dõi công việc của ứng dụng, bên kia quy định khi nào các lệnh trên kết nối có hiệu lực cùng nhau.

Còn thư xác nhận thì sao? Nếu gửi thư trước khi chốt, kỳ bốn có thể lỗi sau khi khách đã nhận thư. Gọi cổng thanh toán cũng vậy, `ROLLBACK` trên SQLite không lấy tiền từ cổng trả lại khách. Đưa việc gửi ra sau `COMMIT` tránh được thư xác nhận nhầm, nhưng tiến trình có thể chết giữa lúc chốt và lúc gửi.

Nếu cửa hàng cần gửi bù được, hãy lưu thêm một dòng “cần gửi thư” cùng giao dịch mở gói. Một tiến trình khác đọc các dòng đó để gửi và ghi nhận kết quả. Đó là cách dùng outbox, tức hộp thư đi bền vững trong database. Nếu đã gửi xong mà chưa kịp đánh dấu, lần sau có thể gửi trùng. Với tiền, cần thoả thuận cách nhận ra cùng một yêu cầu ở phía cổng và tra lại kết quả chưa rõ trước khi thử lại. Xem [[msg-17-saga-outbox]] để theo dõi khoảng trống này.

#### ⏸ Dừng lại — đoán trước

Hai người cùng mở gói có một túi, thẻ A. Người thứ nhất đổi thành ba túi rồi lưu. Người thứ hai đổi thẻ sang B trên màn hình cũ rồi lưu cả biểu mẫu. SQLite chỉ cho một bên ghi tại một thời điểm. Cuối cùng có gì trong database nếu câu ghi chỉ lọc theo mã gói?

- A. Ba túi, thẻ B vì SQLite lần lượt xử lý cả hai lần ghi.
- B. Một túi, thẻ B vì biểu mẫu thứ hai vẫn mang số lượng cũ.
- C. Ba túi, thẻ A vì SQLite tự từ chối biểu mẫu mở trước lần ghi gần nhất.

### 2.3 Hai lần ghi tuần tự vẫn làm mất một lần sửa

Chọn B. Lúc người thứ nhất lưu, cả hai câu đọc đã kết thúc. Mỗi người có một bản riêng trong bộ nhớ. Lúc người thứ hai ghi, database hoàn toàn rảnh. Câu ghi yêu cầu đặt lại cả số túi lẫn thẻ, và một túi là giá trị hợp lệ. Lần sửa số túi đã báo thành công nhưng bị xoá bởi một bản cũ. Đó là lost update, tức mất cập nhật.

<ab-toggle data-labels="Ghi đè|So phiên bản">
<svg viewBox="0 0 480 216" role="img" aria-labelledby="arch15-b0-t arch15-b0-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-b0-t">Hai bản sửa từ v1</title><desc id="arch15-b0-d">Bản đổi thẻ ghi lại một túi.</desc>
<text x="112" y="21">Bản đổi số túi</text><text x="368" y="21">Bản đổi thẻ</text><rect x="10" y="32" width="204" height="42" rx="7" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/><rect x="266" y="32" width="204" height="42" rx="7" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/><text x="112" y="58">3 túi · A · từ v1</text><text x="368" y="58">1 túi · B · từ v1</text><path d="M112 74V121H238 M368 74V121H242 M240 121V154" stroke="currentColor" fill="none"/><text x="59" y="105">① ghi được</text><text x="306" y="105">② ghi được</text><rect x="96" y="154" width="288" height="48" rx="7" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="240" y="184">Database · 1 túi · B · v3</text>
</svg>
<svg viewBox="0 0 480 216" role="img" aria-labelledby="arch15-b1-t arch15-b1-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="sans-serif" font-size="15" text-anchor="middle" fill="currentColor">
<title id="arch15-b1-t">Hai bản sửa từ v1</title><desc id="arch15-b1-d">Chỉ bản đổi số túi được ghi.</desc>
<text x="112" y="21">Bản đổi số túi</text><text x="368" y="21">Bản đổi thẻ</text><rect x="10" y="32" width="204" height="42" rx="7" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/><rect x="266" y="32" width="204" height="42" rx="7" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/><text x="112" y="58">3 túi · A · từ v1</text><text x="368" y="58">1 túi · B · từ v1</text><path d="M112 74V121H238 M368 74V121H242 M240 121V154" stroke="currentColor" fill="none"/><text x="59" y="105">① ghi được</text><text x="306" y="105">② v1 ≠ v2</text><path d="M309 113l16 16m0 -16l-16 16" stroke="#f43f5e" stroke-width="3"/><rect x="96" y="154" width="288" height="48" rx="7" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/><text x="240" y="184">Database · 3 túi · A · v2</text>
</svg>
<ab-note>Cả hai bản đều thay toàn bộ cặp giá trị, bản ghi sau quyết định kết quả.</ab-note>
<ab-note>Điều kiện của lần ghi thứ hai không còn khớp. Khách vẫn cần câu trả lời về việc đổi thẻ.</ab-note>
</ab-toggle>

Optimistic lock cho phép làm việc trên bản đã đọc mà không giữ khoá trong lúc người dùng cân nhắc. Đến khi lưu, ta kiểm xem bản ấy còn mới không. Lab gắn một số phiên bản `version` vào gói. Câu ghi phải so và tăng số ấy trong cùng một lệnh.

```ts
      const { changes } = db.prepare(`
        UPDATE subscriptions SET quantity = ?, card_token = ?, version = version + 1
        WHERE id = ? AND version = ?
      `).run(s.bags, s.card, s.id, s.version);
      if (changes !== 1) throw new Conflict("Gói đã đổi hoặc không còn");
```

Nếu tách thành câu đọc phiên bản rồi mới ghi theo mã, người khác có thể chen vào sau lúc so. Nếu màn sửa luôn lấy phiên bản mới nhất ngay trước khi ghi biểu mẫu cũ, nó cũng tự cấp phép cho mình ghi đè. Số cần gửi về cùng biểu mẫu là số mà người sửa đã thấy. Mọi đường ghi có thể làm thay đổi dữ kiện ấy đều phải tăng phiên bản, kể cả lệnh sửa hàng loạt của nhân viên.

> **Nguồn.** [Optimistic Offline Lock](https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html) đặt việc kiểm và cập nhật trong cùng giao dịch hệ thống. [Isolation của SQLite](https://www.sqlite.org/isolation.html) giải thích vì sao các bên ghi phải lần lượt đến lượt mình. Lab chủ động kết thúc từng lần đọc trước khi ghi để tách việc chờ khoá khỏi việc phát hiện bản cũ.

Pessimistic lock đi theo hướng giành quyền sửa trước khi dựa vào dữ liệu. Với SQLite, có thể dùng `BEGIN IMMEDIATE` trước khi đọc cho một phép tính ngắn rồi ghi và chốt ngay. Kết nối khác muốn ghi cùng file có thể gặp `SQLITE_BUSY`, kể cả khi định sửa gói khác. Nếu giữ quyền đó từ lúc mở màn hình đến lúc khách tìm xong thẻ, cả cửa hàng phải chờ. Cách này cũng không cứu được bản đọc từ trước khi giành quyền sửa.

Khi gặp xung đột, hãy hỏi người thứ hai thực sự đồng ý điều gì. Nếu họ vừa xác nhận số tiền cho một túi trên thẻ mới, đổi thành ba túi làm thay đổi điều họ đồng ý. Trả lại dữ liệu mới và yêu cầu xác nhận. Nếu thao tác chỉ là đổi thẻ mặc định cho các lần sau, độc lập với số túi và thẻ cũ vẫn là A, có thể đọc lại, kiểm lại quyền và điều kiện, áp riêng thay đổi thẻ rồi thử thêm một lần. Nếu lại xung đột thì báo lại. Gửi nguyên bản cũ với phiên bản mới sẽ tái tạo đúng lỗi vừa chặn.

## 3. Con số và một phép tính thử

Đếm các lời gọi ghi trong `create.ts` cho một gói tuần hợp lệ. Một lần `add` cộng sáu lượt `schedule` là bảy lần ghi. Lab chạy từng lệnh đồng bộ, không giữ câu truy vấn nào khác đang mở trên kết nối này. Từ đó suy ra số giao dịch bên dưới. Hai dòng cuối có thể kiểm trực tiếp từ chương trình.

| Cùng đầu vào | Chạy từng lệnh, ghi đè | Giao dịch chung, so phiên bản |
|---|---|---|
| Lệnh thêm dữ liệu cho một gói hợp lệ | 1 + 6 = 7 | 1 + 6 = 7 |
| Giao dịch ghi cho lần tạo hợp lệ | 7 | 1 |
| Gói còn lại ngay sau lần tạo sai ngày | 1 | 0 |
| Hai người cùng sửa từ v1 | 2 lần báo thành công, còn 1 túi | 1 thành công, 1 xung đột, còn 3 túi |

Thử tính tay số dòng khớp. Lần đầu, mã `s1` có phiên bản 1 nên khớp một dòng, phiên bản sau ghi là 1 + 1 = 2. Lần sau vẫn tìm `s1` với phiên bản 1 nên khớp không dòng, phiên bản giữ ở 2. Nếu đọc lại và đổi riêng thẻ thành công, phiên bản mới là 2 + 1 = 3. Bản ghi đè cũng kết thúc ở 3 nhưng chỉ có một túi. Chỉ so phiên bản cuối sẽ không biết hai ý định ban đầu còn được giữ đủ hay không.

> **Chưa đo.** Bảy giao dịch giảm còn một không cho biết thời gian tạo gói giảm bao nhiêu.

## 4. Thực hành

Dùng Node từ 22.18, không cần cài thư viện. Từ gốc repo, chạy bản trước. Lab rút gọn phần tạo gói tuần và hai bảng trong `s2-hexagonal`, thêm màn sửa giả lập. Mỗi lần chạy dùng một file SQLite tạm mới, mở hai kết nối rồi xoá file khi kết thúc.

```bash
cd labs/architecture/arch-15-repository
npm run -s truoc
```

```text
Invalid time value
gói=1, kỳ=0
gói=2, kỳ=6
Đã lưu số túi
Đã lưu thẻ
túi=1, thẻ=B, v=3
```

Đọc ba dòng đầu như hai lần kiểm kê liên tiếp. Trong `demo.ts`, `count` đọc bằng kết nối thứ hai nên nó thấy những gì đã chốt. Sau lần lỗi đã có một gói. Tạo thêm gói hợp lệ mới có sáu kỳ và hai gói.

Đọc tiếp hai lần `forEdit`. Cả hai đều xảy ra trước `first[write](x)`. Theo `overwrite` trong `repository.ts`, tìm tham số khiến một túi quay lại. Bây giờ giữ nguyên thứ tự, đổi cách chạy `create` và cách lưu bằng lệnh sau.

```bash
npm run -s sau
npm test
```

```text
Invalid time value
gói=0, kỳ=0
gói=1, kỳ=6
Đã lưu số túi
Gói đã đổi hoặc không còn
túi=3, thẻ=A, v=2
```

Lỗi ngày vẫn hiện nguyên văn. Lần này kiểm kê không thấy gói thừa. Test đầu trong `lab.test.ts` còn cài một trigger, tức đoạn SQL tự chạy trước khi thêm dòng, để buộc kỳ bốn thất bại dù ngày đúng. Test kiểm cả hai bảng từ kết nối kia. Test thứ hai đi xa hơn chương trình mẫu một bước, thử lại riêng việc đổi thẻ rồi kiểm đủ ba túi, thẻ B và phiên bản 3.

**Cố ý làm hỏng trên bản sao.** Giữ cửa sổ terminal này để còn đường dẫn quay lại.

```bash
LAB="$PWD"
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Kiểm tra đường dẫn kết thúc bằng `/copy` trong thư mục tạm. Mở `repository.ts` ở đó, chỉ xoá dòng `if (changes !== 1)` cùng lệnh ném lỗi trên dòng ấy. Giữ cả hai điều kiện sau `WHERE`. Trước khi chạy, dự đoán riêng câu trả lời của màn sửa thẻ và mã thẻ lưu trong bảng.

```bash
npm run -s sau
npm test
```

Ba dòng cuối của chương trình bây giờ là

```text
Đã lưu số túi
Đã lưu thẻ
túi=3, thẻ=A, v=2
```

**Tự tìm.** Nếu câu SQL vẫn chặn bản cũ thì dòng nào của chương trình đã cho phép in lời xác nhận? Vì sao test đầu vẫn xanh?

<details>
<summary>Đối chiếu với nhánh trả về trong demo.ts</summary>

`second[write](y)` kết thúc bình thường nên chương trình chạy tiếp câu in “Đã lưu thẻ”. Một câu SQL hợp lệ có thể cập nhật không dòng. [SQLite đếm số dòng thay đổi](https://www.sqlite.org/c3ref/changes.html) và ở đây `run` trả con số ấy qua `changes`. Bỏ phép kiểm đã làm mất tín hiệu duy nhất để chuyển sang nhánh báo xung đột. Test thứ hai báo `Missing expected exception (Conflict).` Test thứ nhất chỉ tạo gói, chưa từng gọi `save`.

</details>

**Khôi phục.** Chép lại file từ lab gốc. Xác nhận dòng báo xung đột xuất hiện lại và cả hai test qua.

```bash
cp "$LAB/repository.ts" "$WORK/copy/repository.ts"
npm run -s sau
npm test
cd "$LAB"
```

## 5. Khi nào không dùng

Khi xem một thay đổi ở ứng dụng khác, hãy bắt đầu bằng việc tìm câu ghi, những dữ kiện được đọc trước nó và điều người dùng được hứa sau khi lưu. Mỗi hàng trong bảng là một quyết định riêng.

| Câu hỏi khi đọc code | Có thể giữ cách đơn giản | Dấu hiệu cần thêm cơ chế |
|---|---|---|
| Hình dạng đọc có khác dữ liệu lưu? | Một truy vấn trả đúng các cột cần hiển thị | Nhiều màn tự ghép lại cùng đối tượng từ nhiều bảng |
| Có bao nhiêu lần ghi phải cùng thành công? | Một lệnh đã làm đủ | Lỗi giữa hai lệnh để lại kết quả vô nghĩa |
| Giá trị sắp ghi phụ thuộc bản cũ thế nào? | Một phép cộng ngay trong database là đủ | Biểu mẫu mang theo các giá trị đọc từ trước |

Với báo cáo chỉ đọc, nếu truy vấn đã trả đúng số gói theo tháng thì trả thẳng các dòng kết quả. Dựng repository chứa từng gói rồi ánh xạ ngược về số đếm sẽ kéo cả lịch vào bộ nhớ dù người đọc chỉ cần một con số.

Với một thao tác chỉ thêm một dòng và đã có ràng buộc duy nhất ở database, dùng ngay kết quả của câu thêm. SQLite đã bao lệnh ấy trong giao dịch. Dựng thêm danh sách đối tượng chờ ghi không cho phép hoàn tác gì thêm trong tình huống này.

Với bộ đếm lượt xem mà hai lần tăng độc lập đều phải được cộng, tăng ngay trên giá trị hiện tại bằng một lệnh. Đọc số ra, cộng một rồi bắt người xem tải lại khi lệch phiên bản sẽ biến hai lượt xem hợp lệ thành một tranh chấp người dùng phải xử lý.

Ngay khi cần phiên bản, cái giá còn lại là sửa hết đường ghi và xử lý màn hình đã mở từ trước khi có trường này. Không thể tự gán phiên bản mới nhất cho biểu mẫu cũ. Cần yêu cầu tải lại. Với gói đã thiếu kỳ từ tháng trước, giao dịch mới cũng không tự sinh lại ngày giao. Hãy đối chiếu yêu cầu ban đầu và lịch thu trước khi quyết định lập lịch bù hay huỷ gói.

## 6. Tự kiểm

**1. Vì sao kiểm ngày ở đầu hàm vẫn chưa đủ để bỏ giao dịch tạo gói?**

<details>
<summary>Đáp án</summary>

Ngày đúng vẫn có thể gặp lỗi khi ghi. Test gây lỗi ở kỳ bốn cho thấy phải có cách rút lại ba kỳ và gói đã thêm trước đó.

</details>

**2. Vì sao chỉ tăng phiên bản sau mỗi lần lưu vẫn làm mất số túi?**

<details>
<summary>Đáp án</summary>

`overwrite` vẫn tăng số ấy nhưng chỉ tìm theo mã. Nó không hỏi bản mang một túi có còn là bản hiện tại hay không, nên lần ghi thứ hai vẫn thành công.

</details>

**3. Vì sao không thử lại mọi lần đổi thẻ khi thấy không dòng nào khớp?**

<details>
<summary>Đáp án</summary>

Gói có thể đã bị xoá, thẻ có thể đã được thay hoặc số tiền vừa được xác nhận đã khác. Cần đọc lại và xác định ý định còn đúng trước khi thử lại có giới hạn.

</details>

**Ôn lại — Bài 8. Vì sao cần phân biệt gói đang nợ với gói đang tạm dừng khi xử lý yêu cầu mở lại?**

<details>
<summary>Đáp án</summary>

Mở lại từ trạng thái tạm dừng cho phép tiếp tục giao cà phê. Nếu cho gói đang nợ đi qua cùng đường chuyển về `active`, ta làm mất dấu khoản nợ dù chưa có kết quả thu thành công.

</details>

## 7. Đi sâu

- [[msg-17-saga-outbox]] — Đọc khi cần gửi thư sau lúc chốt và muốn thử tình huống tiến trình chết giữa hai việc.
- [[dst-19-migrations-online-schema]] — Đọc trước khi đưa cột phiên bản vào bảng mà nhiều bản ứng dụng đang cùng ghi.
- [[sd-27-hotel-reservation]] — Đọc khi muốn kiểm tra cách xử lý hai người cùng quyết định trên một chỗ trống.

→ **Bài 16 — Vertical slice** — Khi một thay đổi nhỏ đi từ biểu mẫu tới câu ghi, ta có thể đặt những phần thường sửa cùng nhau gần nhau đến đâu?
