# Bài 37 — Tách database

## 1. Tình huống

Bảng `deliveries` phải sang database của Delivery trong khi cửa hàng vẫn bán cà phê. Lần chuyển thử đầu tiên làm mất ba đơn trên danh sách đóng hàng. Cả ba khách đã bị trừ tiền, còn người chạy lệnh chép nhớ rất rõ màn hình báo đã gửi đủ hai đơn có trong bảng lúc ấy. Bật lại đường đọc cũ thì cả năm đơn đều hiện ra. Lần sau, trước khi giao danh sách cho kho, bạn sẽ kiểm điều gì để biết có thể đổi đường đọc?

## ⏸ Dừng lại — đoán trước

Bạn chỉ được chọn một điều kiện để chặn lần chuyển tiếp theo. Điều kiện nào bắt được cả trường hợp hai nơi bỏ sót cùng một đơn?

- A. Lệnh chép kết thúc thành công và Delivery trả lời được.
- B. Hai bảng có cùng số dòng và cùng mã đơn lớn nhất.
- C. Với từng gói và kỳ đã thu, mỗi bên có đúng một đơn, trạng thái khớp nhau, không bên nào có đơn ngoài tập ấy.

## 2. Cơ chế

### 2.1 Ai còn ghi sau khi bạn chép xong?

Chọn C. Trong cửa hàng này, một kỳ thu thành công phải sinh đúng một đơn. Nếu tiến trình chết ngay sau khi lưu kỳ đã thu, cả hai bảng đơn đều có thể thiếu cùng một dòng. So hai bảng với nhau sẽ cho kết quả khớp. Bằng chứng về nghĩa vụ giao hàng nằm trong `cycles`, ở trạng thái `paid`.

**Chỉ chuyển đường đọc khi đã đối soát từng đơn với nghĩa vụ giao hàng và biết cách bắt kịp những lần ghi phát sinh từ lúc bắt đầu chép.**

Đối soát là dựng lại cái đáng lẽ phải có từ một căn cứ độc lập, rồi tìm từng chỗ dữ liệu thực tế khác căn cứ ấy. Trước khi mở công cụ chuyển, hỏi người ở kho xem cái gì được tính là một đơn. Nếu một kỳ được tách làm hai kiện gửi riêng, cặp mã gói và số kỳ có thể nhận diện được yêu cầu giao, nhưng không nhận diện được từng kiện. Đặt ràng buộc duy nhất lên cặp đó ở bảng kiện sẽ làm rơi kiện thứ hai một cách rất đều đặn.

Ở s4, mở `src/delivery/api.ts`. Cột `id INTEGER PRIMARY KEY` do SQLite cấp khi thêm đơn. Hai file SQLite có thể cấp cùng số 3 cho hai đơn khác nhau. Trong s5, người gọi biết mã gói và số kỳ từ trước khi giao, nên dùng cặp ấy để nhận ra cùng một yêu cầu qua hai nơi. Trước khi áp dụng cách này ở hệ khác, tìm cả khoá ngoại, đường dẫn tra cứu trong thư cũ và mã đã in trên nhãn. Nếu ai đó dùng số 3 để tra lại, cần giữ mã đó hoặc lưu bảng ánh xạ cho họ.

Cách chuyển có tên expand/contract. Mở rộng (expand) bằng cách thêm nơi mới trong khi nơi cũ còn phục vụ. Di chuyển (migrate) cả dữ liệu lẫn người dùng dữ liệu sang nơi mới. Thu gọn (contract) khi đã bỏ được phụ thuộc vào nơi cũ. Chạy xong câu tạo bảng chỉ làm được một phần của bước đầu.

> **Nguồn.** Danilo Sato mô tả ba pha trong [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html) cho thay đổi giao diện làm hỏng bên dùng cũ. Ở đây ta áp dụng cách chia ấy cho nơi lưu đơn. Việc kiểm theo kỳ đã thu đến từ luật của cửa hàng.

Trên hình, mỗi dải ngang phủ những nơi nhận đơn phát sinh ở pha đó. Theo chấm tròn để thấy kho lấy danh sách ở đâu. Lượt chép lịch sử không tính là một đường ghi đơn phát sinh. Pha "ghi kép" là lúc ứng dụng ghi cùng một đơn vào cả hai nơi.

<step-flow>
<svg viewBox="0 0 460 196" role="img" aria-labelledby="arch37-move-t arch37-move-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch37-move-t">Ghi và đọc trong bốn pha</title>
<desc id="arch37-move-d">Dải dài là nơi còn nhận đơn mới. Chấm tròn là nguồn đọc của kho.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="60" y="26">Pha</text><text x="194" y="26">Bảng cũ</text><text x="360" y="26">Delivery</text>
<path d="M194 40V181 M360 40V181" stroke="currentColor" stroke-dasharray="3 5"/>
<g data-step="1">
<text x="60" y="61">Chép</text>
<rect x="121" y="42" width="146" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="194" cy="56" r="6"/>
</g>
<g data-step="2">
<text x="60" y="97">Ghi kép</text>
<rect x="121" y="78" width="312" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="194" cy="92" r="6"/>
</g>
<g data-step="3">
<text x="60" y="133">Đổi đọc</text>
<rect x="121" y="114" width="312" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="360" cy="128" r="6"/>
</g>
<g data-step="4">
<text x="60" y="169">Thu gọn</text>
<rect x="287" y="150" width="146" height="28" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<circle cx="360" cy="164" r="6"/>
</g>
</g>
</svg>
<step-note data-step="1">Chép lịch sử vẫn để nơi cũ nhận đơn phát sinh.</step-note>
<step-note data-step="2">Mở rộng vùng ghi để nuôi bản mới trong lúc kho vẫn tra bản cũ.</step-note>
<step-note data-step="3">Đổi nguồn đọc sau khi khớp, giữ đường lùi nhờ tiếp tục ghi cũ.</step-note>
<step-note data-step="4">Từ đây đơn phát sinh chỉ có ở Delivery nên quay về cần chép ngược.</step-note>
</step-flow>

Có một khoảng hở ngay trên hình. Lệnh chép đọc xong hai dòng đầu. Đơn thứ ba tới trước khi bật ghi kép. Đơn thứ ba chỉ có mặt ở bảng cũ. Kể cả từ giây đó trở đi mọi lần ghi kép đều thành công, đơn thứ ba vẫn thiếu. Trong lab, ta có thể đọc lại toàn bộ bảng cũ sau khi bật ghi kép và gửi lại. Phần sau sẽ giải thích vì sao hai dòng đầu không nhân đôi.

Một lựa chọn khác là bắt đầu lưu các thay đổi trước khi lấy bản chụp dữ liệu. Phải biết thay đổi nào đã nằm trong bản chụp để phát lại phần còn lại. Chẳng hạn, nếu đơn vừa chuyển từ đang chuẩn bị sang đã gửi, bản chụp cũ đến muộn không được phép đưa đơn về đang chuẩn bị. Chỉ so mã đơn lớn nhất bỏ lọt mọi sửa đổi trên mã nhỏ hơn.

### 2.2 Một lời gọi thất bại để lại mấy bản ghi?

Đọc `s5-extracted/src/delivery/api.ts` theo thứ tự thực thi. Khi `mode` là `dual` hoặc `read-new`, cả hai điều kiện đều đúng. Câu ghi vào bảng cũ kết thúc rồi bên gọi mới gửi HTTP tới Delivery.

```ts
    if (mode !== "new") {
      db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, 'preparing')")
        .run(id, number);
    }
    if (mode !== "old") await send({ subscription_id: id, cycle_number: number, status: "preparing" });
```

Kỳ đã được lưu trước khi vào đoạn này. Nếu đĩa cũ từ chối ghi thì hàm dừng ngay, bên mới chưa nhận gì. Nếu đĩa cũ ghi được nhưng Delivery đang tắt thì chỉ bên cũ có đơn. Đảo thứ tự hai lệnh làm đổi phía thiếu. Một transaction mở trên kết nối SQLite của Subscriptions không thể hoàn tác lần ghi mà tiến trình Delivery đã chốt trên file riêng.

#### ⏸ Dừng lại — đoán trước

Hết 200 ms, bên gọi chưa nhận được câu trả lời. Lúc ấy ở Delivery có bao nhiêu đơn cho kỳ này, giả sử ban đầu chưa có?

- A. Chắc chắn chưa có vì bên gọi đã hết thời gian chờ.
- B. Có thể chưa có, cũng có thể đã có một đơn.
- C. Chắc chắn có một đơn vì bảng cũ đã ghi thành công.

Chọn B. Có thể yêu cầu đầu còn đợi xử lý. Cũng có thể Delivery đã ghi và kết nối đứt trước khi bên gọi nhận được phản hồi. Thời gian chờ chỉ giới hạn việc đợi của bên gọi. Hãy thử hình dung nhân viên in nhãn ngay sau khi ghi. Khách sẽ nhận hai túi nếu mỗi lần thử lại sinh ra một đơn mới.

s5 gửi cùng khoá `idempotency-key` cho cả hai lần thử. Khoá này cho bên nhận biết hai lần gọi cùng muốn thực hiện một việc. Delivery kiểm khoá khớp với nội dung rồi dựa vào `UNIQUE(subscription_id, cycle_number)` trong `src/delivery/store.ts`. Nếu cặp ấy đã có, `ON CONFLICT(subscription_id, cycle_number) DO NOTHING` bỏ qua lần thêm. Hai yêu cầu đến gần nhau cũng phải qua cùng một ràng buộc. Đọc trước để kiểm tra rồi mới ghi mà không có ràng buộc sẽ để cả hai cùng thấy chỗ trống.

Cách đó đủ cho lệnh tạo đơn trong lab. Gửi lại với trạng thái khác cũng bị bỏ qua, vì thế lệnh chép không sửa được trạng thái sai. Nếu hệ thống có thao tác in nhãn, việc giữ một dòng trong SQLite cũng chưa chứng minh máy in chỉ chạy một lần. Cần lần theo tác dụng tới nơi cuối cùng trước khi hứa với kho.

> **Nguồn.** [AWS Prescriptive Guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) phân tích lỗi khi một lần ghi database đi cùng một thông báo sang hệ khác. Hai thao tác có thể thành công riêng rẽ. Trong s5 thao tác thứ hai là HTTP, và lab không có hàng đợi bền.

### 2.3 Đường nào đưa dữ liệu mới sang kịp?

Bắt đầu từ việc dữ liệu có thể thay đổi thế nào. Chép theo lô là đọc một nhóm dòng rồi ghi sang đích. Với bảng chỉ thêm như lab, quét lại và bỏ qua khoá đã có đủ để bắt phần thêm muộn. Nếu cho phép xoá, một dòng biến mất không tự để lại thông báo cho lần chép sau. Phải tìm cả dòng thừa bên đích.

Khi đã có luồng sự kiện nghiệp vụ được lưu bền, có thể cho Delivery nhận tin về từng kỳ đã thu. Cần kiểm tra có đọc lại được từ trước thời điểm chụp hay không. Sự kiện nội bộ của Bài 26 chạy xong trong tiến trình nên không cung cấp lịch sử đó. Một lựa chọn khác là CDC (change data capture), lấy các thay đổi từ nguồn, chẳng hạn nhật ký giao dịch, để chuyển tiếp. CDC thấy cả lần sửa bằng SQL ngoài ứng dụng, nhưng bên nhận phải hiểu một lần sửa dòng có nghĩa gì. Bài dst-19 đi sâu về chuyển lược đồ, msg-11 về CDC.

Khi xem một codebase khác, hãy tìm bằng chứng cho ba câu hỏi sau trước khi nhận thêm một đường đồng bộ chạy liên tục.

| Câu hỏi | Nghiêng về chép lại theo lô | Nghiêng về theo dõi thay đổi liên tục |
|---|---|---|
| Quét lại hết có kịp hạn kho cần số liệu? | Đo trên bản sao thấy quét và kiểm xong trước hạn | Lượt trước chưa xong thì kho đã cần bản kế |
| Ghi mới để lại dấu gì? | Chỉ thêm, khoá ổn định, có thể gửi lại | Sửa và xoá cả dòng cũ, cần giữ thứ tự hoặc dấu xoá |
| Ai có thể ghi ngoài ứng dụng? | Đã kiểm hết đường ghi, có thể dừng ngắn lúc chốt | Nhiều tác vụ ghi thẳng, cần bắt thay đổi tại nguồn hoặc gom lại đường ghi |

Dù chọn cách nào, phải xác định mốc hai bên cùng được đem ra so. Đọc bảng cũ lúc có năm đơn rồi đọc bảng mới sau khi đơn thứ sáu vừa tới có thể báo thừa oan. Trong lab ta để lượt thu kết thúc, ngừng khởi chạy lượt mới trong lúc chốt và chỉ chạy một lệnh chuyển mỗi lần. Ở hệ không thể dừng ghi, cần ghi lại vị trí trong luồng thay đổi và đợi đích xử lý tới mốc đó, rồi so hai ảnh dữ liệu tương ứng. Nếu chưa dựng được hai ảnh cùng mốc, kết quả lệch cần điều tra lại.

## 3. Con số và một phép tính thử

Gọi tắt năm mã gói là A đến E. Mỗi gói vừa trả kỳ 1. Hai đơn đầu đã chép, ba đơn sau gặp lỗi ở nửa thứ hai của lần ghi kép. Đọc dọc từng cột để tìm nơi cần bù.

<svg viewBox="0 0 456 171" role="img" aria-labelledby="arch37-diff-t arch37-diff-d" style="width:100%;max-width:456px;height:auto;display:block;margin:1.25rem auto" xmlns="http://www.w3.org/2000/svg">
<title id="arch37-diff-t">Năm kỳ đã thu và ba đơn thiếu</title>
<desc id="arch37-diff-d">Mỗi cột là một khoá gói và kỳ. Ba ô rỗng cuối hàng Delivery là ba đơn cần bù.</desc>
<g fill="currentColor" font-family="sans-serif" font-size="14" text-anchor="middle">
<text x="56" y="66">Kỳ đã thu</text>
<text x="139" y="24">A:1</text><rect x="115" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="139" cy="60" r="5"/>
<text x="208" y="24">B:1</text><rect x="184" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="208" cy="60" r="5"/>
<text x="277" y="24">C:1</text><rect x="253" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="277" cy="60" r="5"/>
<text x="346" y="24">D:1</text><rect x="322" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="346" cy="60" r="5"/>
<text x="415" y="24">E:1</text><rect x="391" y="45" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="415" cy="60" r="5"/>
<text x="56" y="108">Bảng cũ</text>
<rect x="115" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="139" cy="102" r="5"/>
<rect x="184" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="208" cy="102" r="5"/>
<rect x="253" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="277" cy="102" r="5"/>
<rect x="322" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="346" cy="102" r="5"/>
<rect x="391" y="87" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="415" cy="102" r="5"/>
<text x="56" y="150">Delivery</text>
<rect x="115" y="129" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="139" cy="144" r="5"/>
<rect x="184" y="129" width="48" height="30" rx="6" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/><circle cx="208" cy="144" r="5"/>
<rect x="253" y="129" width="48" height="30" rx="6" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
<rect x="322" y="129" width="48" height="30" rx="6" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
<rect x="391" y="129" width="48" height="30" rx="6" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
</g>
</svg>

Có 5 khoá cần giao, 2 khoá có mặt ở đích, 3 khoá thiếu. Tỉ lệ nghĩa vụ chưa thấy ở đích là 3 / 5 = 60%. Thử thay E bằng một đơn lạ F sau khi đã bù. Cả hai bảng có năm dòng, hiệu hai tổng bằng 0. Lấy tập phải giao trừ tập thực có tìm được E, lấy chiều ngược lại tìm được F. Kết quả là một thiếu và một thừa. Tự xoá F để làm đẹp số liệu có thể khiến kho mất dấu một đơn đã gửi.

Script còn đếm số dòng cũ vượt số khoá phân biệt và số khoá trùng nhau nhưng sai trạng thái. Vì một khoá có thể vi phạm nhiều điều kiện, `diff` là tổng số lỗi theo các phép kiểm, không dùng nó làm số khách phải liên hệ. Ví dụ một kỳ đã thu thiếu ở cả hai nơi đóng góp một vào `legacyGap` và một vào `missing`.

> **Suy luận.** Mốc chuyển của lab là không còn sai lệch nào vì chỉ cần thiếu một đơn là kho có thể bỏ sót một khách đã trả tiền. Tỉ lệ 60% đến từ việc chủ động tắt dịch vụ đúng ba lần bán, không ước lượng xác suất sự cố.

## 4. Thực hành

Chạy từng nhóm lệnh từ cùng một shell, bắt đầu tại gốc repo với Node từ 22.18. Dùng cổng 14371 còn trống. Ta sao cả hai thư mục vì lệnh `seed` dùng chính code s4 để tạo hai gói và thu kỳ đầu. Chỉ dùng file mới trong thư mục tạm.

```bash
work=$(mktemp -d)
cp -R labs/architecture/{s4-modular,s5-extracted} "$work/"
cd "$work/s5-extracted"
unset DB_FILE DELIVERY_FILE FAULT
export NODE_NO_WARNINGS=1 DELIVERY_PORT=14371
node migrate.ts seed
node src/delivery/server.ts & pid=$!
```

Đợi thấy cả hai dòng rồi mới chép.

```text
sold=2 deliveryErrors=0
Delivery http://127.0.0.1:14371
```

Mở `migrate.ts`, tìm `legacy`, `paid` và nhánh `read`. Nhánh này là người đọc danh sách ở kho trong bài tập. API khách s4 không có đường đọc bảng đơn. Nếu chỉ thử xem gói qua HTTP, bạn có thể thấy lịch đúng suốt buổi chuyển dù kho chẳng nhận được dòng nào.

```bash
node migrate.ts copy
node migrate.ts dual
node migrate.ts read
```

```text
sent=2
old -> dual
source=old orders=2
```

Bây giờ dừng đúng tiến trình vừa mở, đợi nó thoát rồi bán thêm ba gói. `sell` gọi hàm thu riêng từng lượt và đếm lỗi giao. Xem `src/subscriptions/app/events.ts` để tự xác định kỳ đã lưu chưa khi lệnh gửi bị lỗi.

```bash
kill "$pid"
wait "$pid" 2>/dev/null || true
node migrate.ts sell 3
node src/delivery/server.ts & pid=$!
```

```text
sold=3 deliveryErrors=3
Delivery http://127.0.0.1:14371
```

Trước khi bù, hãy dự đoán kết quả của `read` nếu người vận hành bỏ qua cảnh báo và vẫn yêu cầu chuyển. Chạy từng lệnh kể cả khi lệnh trước trả mã khác 0.

```bash
node migrate.ts check
echo $?
node migrate.ts read-new
node migrate.ts read
```

<details>
<summary>Đối chiếu dự đoán và tìm chỗ chặn</summary>

```text
paid=5 old=5 new=2 missing=3 extra=0 changed=0 legacyGap=0 duplicates=0 diff=3
2
paid=5 old=5 new=2 missing=3 extra=0 changed=0 legacyGap=0 duplicates=0 diff=3
source=old orders=5
```

Tìm `if (!await audit(action === "repair"))`. Lệnh đổi đọc tự kiểm lại và chỉ gọi `switchTo` khi tổng lỗi bằng 0. Mã thoát 2 cho phép một script bên ngoài dừng theo. Nếu Delivery vẫn tắt, không lấy được danh sách để so thì lệnh báo lỗi kết nối, không được coi bên mới có 0 đơn.

</details>

Khôi phục bằng cách bù theo kỳ đã thu. Hàm `audit` chỉ gửi những khoá Delivery còn thiếu rồi đọc lại để kiểm; khi chưa đổi đọc sang bản mới, `repair` cũng chèn vào bảng cũ các khoá bảng cũ còn thiếu. Chạy lại job thu không giúp gì vì `dueCycles` chỉ chọn kỳ chờ hoặc kỳ thu lỗi. Sau khi đổi đọc, bán thêm một gói để thử đường lùi còn được nuôi hay không.

```bash
node migrate.ts repair
node migrate.ts read-new
node migrate.ts read
node migrate.ts sell
node migrate.ts check
```

```text
paid=5 old=5 new=5 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
paid=5 old=5 new=5 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
dual -> read-new
source=new orders=5
sold=1 deliveryErrors=0
paid=6 old=6 new=6 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
```

Lúc này có thể dùng `node migrate.ts rollback` để đọc cũ nếu đã kiểm bảng cũ còn đúng, rồi `node migrate.ts read-new` để trở lại. Qua bước sau, thử tìm bằng chứng rằng bảng cũ thực sự đã ngừng nhận đơn. Dấu `-` trong báo cáo chỉ có nghĩa là phép so đã bỏ qua bảng đó.

```bash
node migrate.ts contract
node migrate.ts sell
node migrate.ts check
node -e 'const {DatabaseSync}=require("node:sqlite"); console.log(new DatabaseSync("subscriptions.sqlite").prepare("SELECT count(*) AS n FROM deliveries").get().n)'
kill "$pid"
```

```text
paid=6 old=6 new=6 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
read-new -> new
sold=1 deliveryErrors=0
paid=7 old=- new=7 missing=0 extra=0 changed=0 legacyGap=0 duplicates=0 diff=0
6
```

Bảng cũ còn sáu dòng. Lúc này bật lại code s4 trên file ấy sẽ bỏ sót đơn thứ bảy. Muốn quay về phải chuyển phần phát sinh ngược lại và kiểm lại trước khi cho kho đọc. Giữ file cũ giúp điều tra, nhưng không làm nó tự cập nhật.

## 5. Khi nào không dùng

Nếu người duy nhất cần xem đơn là một báo cáo chạy cuối ngày, kiểm thử quyền đọc và thời hạn của báo cáo trước. Một bản xuất theo giờ chốt có thể đủ vì bên nhận không cần sở hữu thao tác tạo đơn. Thêm đường ghi kép sẽ đưa lỗi của báo cáo vào ngay lúc thu tiền.

Nếu đo được thời gian dừng ghi cho phép dài hơn cả chép, kiểm và thử khôi phục, hãy cân nhắc khoá ghi một lần trong cửa sổ đó. Có bản sao để quay về, kiểm xong mới mở ghi. Bớt được khoảng hai ứng dụng cùng nhận thay đổi và không phải xử lý thứ tự hai luồng.

Nếu hai nhóm đang sửa cùng một trạng thái đơn qua SQL và chưa thống nhất ai có quyền quyết định, giữ một bảng và gom thao tác sửa qua một API trước. Khi nơi này nói đã gửi còn nơi kia nói đã huỷ, chạy lại chép không thể phân xử giúp người phụ trách kho.

Ngay cả khi nên tách, bạn vẫn phải tính thời gian giữ dữ liệu cũ, quyền truy cập bản sao, lúc xoá và cách phục hồi đúng cặp file. Trong lab, `BEGIN IMMEDIATE` giữ khoá ghi ở app trong khi đợi mạng và script nạp cả danh sách vào bộ nhớ. Với kho lớn, đo thời gian chặn ghi và bộ nhớ trước khi chọn kích thước lô. Sau khi bù đơn, thư báo thu bị lỡ vẫn chưa gửi. Phải kiểm riêng nếu đó cũng là cam kết với khách.

## 6. Tự kiểm

**1. Vì sao chép lại hết bảng có thể bù đơn thiếu nhưng không sửa đơn sai trạng thái?**

<details>
<summary>Đáp án</summary>

Lệnh thêm ở đích bỏ qua khoá đã tồn tại. Khoá thiếu được thêm, khoá sai vẫn giữ giá trị cũ. Cần xác minh nơi có quyền quyết định trạng thái trước khi cập nhật.

</details>

**2. Vì sao hai bảng cùng thiếu một đơn vẫn có thể phát hiện được?**

<details>
<summary>Đáp án</summary>

Kỳ đã thu được lưu trước khi tạo đơn. So từng khoá với tập kỳ đã thu cho thấy cả hai bên thiếu. Nếu nghiệp vụ cho phép hoàn tiền và thôi giao thì phải sửa lại cách lập tập nghĩa vụ.

</details>

**3. Vì sao đổi đọc và ngừng ghi cũ nên là hai bước riêng?**

<details>
<summary>Đáp án</summary>

Kho có thể phát hiện lỗi đọc sau khi có đơn mới. Còn ghi cũ thì có thể kiểm rồi đổi lại nguồn đọc. Ngừng ghi cũ ngay khiến đường lùi thiếu mọi đơn vừa phát sinh.

</details>

**Ôn lại — Bài 36. Khi chuyển dần một luồng, đặt quyết định gọi bản cũ hay bản mới ở đâu để có thể đổi lại?**

<details>
<summary>Đáp án</summary>

Đặt ở điểm gọi chung mà mọi đường đều đi qua: ở Bài 36 là module `delivery/api.ts`, nhận mã gói và số kỳ. Cờ chia nhóm theo băm mã gói nên một gói luôn ở cùng một bên, và đổi lại chỉ là hạ ngưỡng về 0. Với dữ liệu, còn phải xác nhận bản được chọn có đủ thay đổi trước khi đổi hướng; đó là việc của `check` ở bài này.

</details>

## 7. Đi sâu

- [[dst-19-migrations-online-schema]] — Đọc khi phải giữ hai phiên bản ứng dụng cùng dùng được lược đồ đang đổi.
- [[msg-11-kafka-connect]] — Đọc khi cần lấy thay đổi từ nhật ký thay cho quét lại toàn bảng.
- [[ds-21-idempotency]] — Đọc khi cần định nghĩa khoá cho một yêu cầu có thể được thử lại.
- [[msg-17-saga-outbox]] — Đọc khi cần giữ lại thông báo cùng lúc lưu kỳ đã thu.

→ **Bài 38 — Đánh giá kiến trúc** — Chuyển đủ cả bảy đơn rồi, ta dựa vào đâu để kết luận việc tách Delivery đáng công?
