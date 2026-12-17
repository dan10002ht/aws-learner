# Bài 28 — Modular monolith

## 1. Tình huống

Sau một năm vận hành, cứ sửa luật giao hàng là cả nhóm phải chạy lại toàn bộ test thu tiền. Lần này kho chỉ muốn đưa đơn mới vào hàng chờ, đến khi có người nhận đóng hàng mới chuyển sang “đang chuẩn bị”. Lần theo dữ liệu dùng để dựng một đơn trong test, bạn thấy Delivery đọc thẳng bảng của Billing để biết lần thử thẻ nào đã thành công. Tháng trước Billing đổi cách ghi lần thử, kho bỗng nhận thiếu đơn dù hàm giao hàng vẫn nhận đúng tham số cũ. Làm sao để người sửa luật ở kho có thể kiểm tra công việc của mình mà không cần dựng lại cả lịch sử thu tiền?

## ⏸ Dừng lại — đoán trước

Nhóm vẫn muốn phát hành cả ứng dụng trong một lần. Thay đổi nào cho phép viết ngay một test của kho chỉ với mã gói và số kỳ được phép giao?

- A. Chuyển câu truy vấn lịch sử thu sang thư mục `delivery`, giữ nguyên các bảng mà nó đọc.
- B. Để phía đã xác nhận kỳ được trả tiền gọi hàm mở đơn của kho, chỉ kho được ghi và đọc bảng đơn.
- C. Cho kho gọi hàm công khai trả về tất cả lần thử thẻ rồi tự chọn lần thành công.

## 2. Cơ chế

### 2.1 Kho cần biết đến đâu?

Chọn B. Với C, kho vẫn phải chọn lần thử thành công theo quy ước của cổng. A còn đòi người viết test biết dựng bảng nào trước. Với B, bạn có thể giao cho kho đúng việc “mở đơn cho kỳ 2 của S7” rồi kiểm tra trạng thái đầu tiên.

Bài 21 gọi phạm vi mà mỗi từ giữ cùng một nghĩa là bounded context. Một module hiện thực phạm vi ấy bằng cách gom các quyết định nghiệp vụ cùng code lưu dữ liệu của chúng. API công khai gồm những thao tác mà phần khác được phép dùng và cam kết đi kèm. Trong cùng tiến trình, một hàm TypeScript đã có thể làm API.

**Modular monolith là ứng dụng được triển khai thành một đơn vị, trong đó các module theo nghiệp vụ sở hữu dữ liệu riêng và chỉ phụ thuộc một chiều qua API công khai của nhau.**

Thử gom mọi câu SQL vào một tầng. Muốn đổi tên cột trạng thái đơn, bạn biết nên tìm ở đâu. Nhưng người viết truy vấn danh sách gói cũng đứng trong tầng ấy. Nếu họ lọc gói theo cột riêng của kho, quy tắc “tầng trên được gọi tầng dưới” vẫn cho qua.

Trong `labs/architecture/s4-modular/src`, tìm ba file có tên `api.ts`. Subscriptions quyết định kỳ nào đến hạn, giá của gói và khi nào được bỏ kỳ. Billing nhận yêu cầu thu một số cent qua cổng thẻ. Delivery quyết định cách mở đơn. Bên trong Subscriptions vẫn có các tầng đã học. Delivery chỉ cần một file vì hiện tại nó có đúng một việc và một câu ghi.

Ở đây có một quyết định dễ đặt nhầm chỗ. Cổng thẻ biết đã trừ tiền, nhưng lúc ấy có thể chưa lưu được kỳ. Nếu cổng gọi kho ngay, một lỗi ghi lịch sẽ để lại đơn mà màn khách vẫn báo chưa thu. Vì vậy Subscriptions chờ Billing trả kết quả, lưu lịch rồi mới yêu cầu kho mở đơn. Sự kiện `CyclePaid` ở Bài 26 được xử lý ngay trong tiến trình. Kho nhận mã gói và số kỳ, không phải hiểu các loại sự kiện còn lại.

Thư nằm ở Subscriptions vì nơi này có địa chỉ khách và biết vì sao gói bị huỷ. Đưa mẫu thư sang Billing sẽ buộc bên thu tiền học cả cách giải thích việc bỏ kỳ.

### 2.2 Đi qua đúng API vẫn có thể tạo vòng

Vẽ mỗi module thành một điểm. Nếu mã nguồn A nhập API của B, vẽ mũi tên từ A tới B. Tập điểm và mũi tên ấy là đồ thị phụ thuộc. Đi xuôi mũi tên từ A cho biết A dựa vào ai. Muốn trả lời “khi B đổi lời hứa, ai phải xem lại code?” thì đi ngược: tìm các mũi tên chĩa vào B. Kết quả hàm đi ngược về người gọi không tạo thêm một mũi tên import.

Đổi tab và lần từ Subscriptions theo các đầu mũi tên. Cả hai hình đều chỉ dùng file công khai. Nét đứt ngoài cùng bao quanh phần được phát hành chung.

<ab-toggle data-labels="Một chiều|Thêm vòng">
<svg viewBox="0 0 480 235" role="img" aria-labelledby="arch28-a-t arch28-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch28-a-t">Phụ thuộc giữa ba module</title>
<desc id="arch28-a-d">Subscriptions nhập Billing và Delivery.</desc>
<defs><marker id="arch28-a-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" font-family="sans-serif" fill="currentColor" text-anchor="middle">
<rect x="8" y="8" width="464" height="218" rx="10" stroke="currentColor" fill="none" stroke-dasharray="6 4"/>
<rect x="155" y="24" width="170" height="52" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="240" y="55">Subscriptions</text>
<rect x="36" y="155" width="142" height="50" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="107" y="185">Billing</text>
<rect x="302" y="155" width="142" height="50" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/>
<text x="373" y="185">Delivery</text>
<path d="M184 76L108 153" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-a-a)"/>
<path d="M285 76L360 153" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-a-a)"/>
<text x="119" y="108">thu</text>
<text x="385" y="122">mở đơn</text>

</g>
</svg>
<svg viewBox="0 0 480 235" role="img" aria-labelledby="arch28-b-t arch28-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch28-b-t">Phụ thuộc giữa ba module</title>
<desc id="arch28-b-d">Delivery nhập ngược Subscriptions tạo vòng.</desc>
<defs><marker id="arch28-b-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" font-family="sans-serif" fill="currentColor" text-anchor="middle">
<rect x="8" y="8" width="464" height="218" rx="10" stroke="currentColor" fill="none" stroke-dasharray="6 4"/>
<rect x="155" y="24" width="170" height="52" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="240" y="55">Subscriptions</text>
<rect x="36" y="155" width="142" height="50" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="107" y="185">Billing</text>
<rect x="302" y="155" width="142" height="50" rx="10" stroke="currentColor" fill="#f59e0b" fill-opacity="0.15"/>
<text x="373" y="185">Delivery</text>
<path d="M184 76L108 153" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-b-a)"/>
<path d="M285 76L360 153" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-b-a)"/>
<text x="119" y="108">thu</text>
<text x="385" y="122">mở đơn</text>
<path d="M410 155V50H327" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-b-a)"/><text x="375" y="36">xem gói</text>
</g>
</svg>
<ab-note>Đọc từ dưới lên để tìm bên bị ảnh hưởng nếu kho đổi cách gọi.</ab-note>
<ab-note>Đường quay về đi qua API công khai nhưng khiến hai bên phải biết nhau.</ab-note>
</ab-toggle>

Giả sử Delivery nhập API của Subscriptions để chặn đơn của gói đang nợ. Từ Subscriptions ta đã đi được tới Delivery, giờ có cả đường về. Đó là một vòng phụ thuộc. Hai hàm chưa chắc gọi nhau vô tận khi chạy, nhưng muốn hiểu điều kiện của một bên lại phải đọc quyết định của bên kia.

Nếu kỳ 2 vẫn được giao dù kỳ 3 vừa thu lỗi, luật giao không cần trạng thái gói, nên Delivery không phải đọc gói và không cần import Subscriptions. Nếu kho phải giữ hàng theo một lệnh riêng, chẳng hạn ngừng giao cho gói đang nợ, hãy hỏi ai phát lệnh và lệnh áp dụng cho đơn nào. Đó là một quyết định khác.

> **Nguồn.** [Shopify mô tả cách chia ứng dụng](https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity) theo nghiệp vụ với API công khai. Trong [bài nhìn lại](https://shopify.engineering/shopify-monolith), họ kể rằng khi đo, mỗi thành phần phụ thuộc vào hơn nửa số thành phần còn lại và có nhiều vòng. Đó là quan sát ở hệ thống của họ, không phải ngưỡng để chấm dự án khác.

Trong lab, `check-boundaries.ts` kiểm đường dẫn import, tìm vòng rồi kiểm tên bảng trong SQL. Nếu kho xoá import và đọc thẳng bảng lịch, đồ thị trông vẫn đúng nhưng đổi tên cột sẽ làm kho hỏng. Bài 35 đưa các phép kiểm này vào quy trình kiểm tra tự động mỗi lần sửa code.

#### ⏸ Dừng lại — đoán trước

Cả ba module dùng chung một kết nối SQLite. Cổng báo thành công, lịch đã lưu, câu ghi đơn ném lỗi. Khi chạy lại job cho cùng ngày, bạn dự đoán gì?

- A. SQLite hoàn tác cả lần thu vì các module chung một kết nối.
- B. Job thấy thiếu đơn nên tự gọi lại kho.
- C. Kỳ vẫn đã trả tiền, job bỏ qua kỳ đó và kho vẫn thiếu đơn.

### 2.3 Một lần triển khai bảo đảm được gì?

Chọn C. Mở `subscriptions/app/events.ts` và nhìn thứ tự hai câu lệnh cuối của `saveAndPublish`. Hàm lưu đã hoàn tất giao dịch trước khi phát sự kiện. Khi câu ghi đơn lỗi, chương trình không còn giao dịch đang mở để quay lui. Lần quét sau chỉ xét kỳ chờ thu hoặc từng thu lỗi. Không có bước quét tìm đơn bị thiếu.

```ts
  repo.save(sub);
  await publish(sub.id, sub.email, event);
```

Nhìn vào hai đường bao trong hình. Đường ngoài cho biết những gì chạy trên cùng tiến trình. Đường trong chỉ bao quanh những thay đổi SQLite có thể cùng hoàn tác trong lần lưu này.

<svg viewBox="0 0 480 205" role="img" aria-labelledby="arch28-c-t arch28-c-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="arch28-c-t">Phạm vi hoàn tác khi mở đơn lỗi</title>
<desc id="arch28-c-d">Chỉ gói và sáu kỳ cùng nằm trong giao dịch ghi. Lời gọi cổng xảy ra trước, ghi đơn xảy ra sau.</desc>
<defs><marker id="arch28-c-a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="currentColor"/></marker></defs>
<g font-size="15" font-family="sans-serif" fill="currentColor" text-anchor="middle">
<rect x="8" y="8" width="464" height="188" rx="10" stroke="currentColor" fill="none" stroke-dasharray="6 4"/>
<text x="240" y="32">Tiến trình Node.js</text>
<rect x="138" y="48" width="198" height="126" rx="10" stroke="currentColor" fill="#3b82f6" fill-opacity="0.15"/>
<text x="237" y="70">Giao dịch SQLite</text>
<rect x="22" y="87" width="95" height="46" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="69" y="115">Gọi cổng</text>
<rect x="152" y="87" width="78" height="46" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="191" y="115">1 gói</text>
<rect x="246" y="87" width="76" height="46" rx="10" stroke="currentColor" fill="#10b981" fill-opacity="0.15"/>
<text x="284" y="115">6 kỳ</text>
<path d="M117 110H149" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-c-a)"/>
<path d="M230 110H244" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-c-a)"/>
<path d="M322 110H355" stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#arch28-c-a)"/>
<rect x="357" y="87" width="101" height="46" rx="10" stroke="currentColor" fill="#f43f5e" fill-opacity="0.15"/>
<text x="407" y="115">Ghi đơn lỗi</text>
<text x="237" y="158">Đã COMMIT</text>
<text x="407" y="157">HTTP 500</text>
</g>
</svg>

Ở đây ta hưởng ba điều. Một lần phát hành đưa cả bên gọi và bên nhận lên cùng phiên bản. Truyền mã gói sang kho là một lần gọi hàm, không cần quy định cách mã hoá gói tin hay chờ phản hồi qua mạng. Việc ghi gói và sáu kỳ có thể dùng một giao dịch cục bộ, tức một database quyết định giữ hoặc bỏ toàn bộ thay đổi trong giao dịch. Nếu muốn ghi cả đơn trong đó, phải đổi chỗ gọi và để hai API tham gia cùng giao dịch. Khi ấy lỗi ghi đơn có thể làm mất cả bản ghi kỳ đã thu, trong khi cổng bên ngoài vẫn giữ tiền.

Microservices là cách tổ chức ứng dụng thành các dịch vụ có thể triển khai độc lập và trao đổi qua mạng. Nếu tách kho thành một dịch vụ, ta có thể chạy thêm bản sao riêng cho kho, phát hành bản sửa của kho riêng và đặt nó trong tiến trình khác để một lần hết bộ nhớ ở kho không kéo sập tiến trình thu. Nếu job vẫn phải đợi kho trả lời, kho ngừng phục vụ vẫn có thể làm job lỗi. Tách tiến trình chỉ cô lập được một số kiểu hỏng.

Ở s4, chạy thêm một bản ứng dụng mang theo cả ba module. Đổi một dòng SQL của kho vẫn phát hành cùng phần thu tiền.

> **Nguồn.** Trong [Monolith First](https://martinfowler.com/bliki/MonolithFirst.html), Martin Fowler lưu ý ngay cả người có kinh nghiệm cũng khó chọn đúng ranh giới từ đầu. Ông cũng cảnh báo không thể mặc nhiên coi mọi monolith đều tách được sau này.

Áp vào app cà phê: khi nhóm còn đổi ý về việc ai được phép mở đơn, chuyển trách nhiệm trong cùng ứng dụng ít tốn công hơn chuyển giữa hai dịch vụ.

## 3. Con số và một phép tính thử

Quay lại yêu cầu đưa đơn mới vào hàng chờ. Quy ước trạng thái mới là `queued` thay cho `preparing`. Giữ nguyên điều kiện được mở đơn và chưa đổi đơn cũ. Tình huống đọc bảng Billing ở đầu bài là giả định để xét quyết định. Bản s3 của lab đã truyền mã gói và số kỳ cho hàm giao hàng từ trước, nên ta có thể đo phần lợi còn lại khi tách quyền sở hữu.

Đếm file trong src, bỏ qua test. Tìm cả đường gọi trước, sau đó thu hẹp vào tên bảng và trạng thái ban đầu. Mở file chứa câu ghi và đếm số bảng tạo cùng chỗ.

| Cùng yêu cầu đổi trạng thái đơn mới | s3-domain | s4-modular |
|---|---:|---:|
| File cần xem nếu lần cả đường giao | 4 | 4 |
| File chứa tên bảng hoặc trạng thái cần sửa | 1 | 1 |
| Bảng được tạo trong file ấy | 4 | 1 |
| Dòng mã nguồn trong src, tính cả dòng trắng | 512 | 532 |

Số file giảm được là 4 − 4 = 0. Nếu hỏi cần dựng thêm bao nhiêu bảng ngoài bảng đơn khi dùng đúng hàm khởi tạo kho dữ liệu, s3 có 4 − 1 = 3, s4 có 1 − 1 = 0. Trên bản sao tạm, đổi đúng một file mỗi bên rồi mở đơn S7 kỳ 2 cho kết quả cùng là `queued`. Đếm bảng trong `sqlite_schema`, bảng hệ thống liệt kê mọi bảng của file SQLite, ngay sau đó cho kết quả 4 và 1.

Đổi lại, phần chạy của ứng dụng dài thêm 20 dòng, tức 20 / 512 × 100 ≈ 3,9%. Trong đó có cả việc thay tập khoá đã thu bằng bảng tạm của Billing, tức bảng chỉ sống trong một kết nối và mất khi kết nối đóng. Không thể quy cả 20 dòng cho việc chia thư mục. Cũng đừng lấy số test phải chạy ở máy cá nhân làm lý do bỏ kiểm thử tích hợp trước khi phát hành. Test riêng của kho sẽ không bắt được người gọi quên mở đơn.

> **Chưa đo.** Bốn file là phạm vi tìm kiếm, không phải số file ai cũng phải mở. Chưa đo thời gian sửa, chờ test hay số sự cố tránh được.

## 4. Thực hành

Dùng Node.js từ 22.18, bắt đầu tại gốc repo và giữ các thư mục trạng thái cạnh nhau. Chạy s3 trước. Hai dòng số test dưới đây trích từ phần tổng kết cuối kết quả.

```bash
cd labs/architecture/s3-domain
npm test
grep -rilE 'deliver|preparing' src | sort
```

```text
# pass 28
# fail 0
```

```text
src/adapters/sqlite.ts
src/app/events.ts
src/app/ports.ts
src/main.ts
```

Đọc `app/ports.ts` để biết kiểu của hàm giao. Trong `app/events.ts`, tìm điều kiện gọi nó. Lần sang `main.ts` xem hàm nào được truyền vào, cuối cùng mở `adapters/sqlite.ts` và tìm `preparing`. Thử vẽ đồ thị ở mức thư mục. Main nhập cả app lẫn adapters, adapter SQLite nhập kiểu từ app và dùng chung một kho dữ liệu cho việc liệt kê kỳ tới hạn và ghi đơn. Bạn chưa có một điểm riêng tên Delivery để hỏi nó phụ thuộc ai.

```ts
const publish = afterCommit(store.deliver, sendMail);
```

Chạy bản sau. Lệnh test khởi động cả hai máy chủ trên hai cổng mạng còn trống rồi gửi cùng yêu cầu cho từng bên. Sau mỗi yêu cầu, nó so cả phản hồi HTTP, dữ liệu đã lưu, thư và các lần trừ tiền. Trong 29 test có 17 kịch bản HTTP, gồm cả trường hợp lỗi ghi đơn vừa xét.

```bash
cd ../s4-modular
npm test
grep -rilE 'deliver|preparing' src | sort
node check-boundaries.ts
```

```text
# pass 29
# fail 0
```

```text
src/delivery/api.ts
src/subscriptions/api.ts
src/subscriptions/app/events.ts
src/subscriptions/app/ports.ts
subscriptions -> billing, delivery
billing -> -
delivery -> -
```

Dấu gạch cuối dòng cho biết module không nhập module nghiệp vụ nào khác. Trong `subscriptions/api.ts`, tìm chỗ ghép các hàm. Rồi đọc `delivery/api.ts` để xác nhận kho tự tạo bảng và chỉ nhận hai giá trị khi mở đơn.

```ts
  const publish = afterCommit(delivery(db), sendMail);
```

```ts
  return function deliver(id: string, number: number) {
    db.prepare("INSERT INTO deliveries (subscription_id, cycle_number, status) VALUES (?, ?, 'preparing')")
      .run(id, number);
  };
```

Để kiểm lại phép đếm hẹp, chạy các lệnh sau. Mở `test/delivery.test.ts` xem giữa lúc tạo database trống và lúc gọi `deliver("S7", 2)` có bước chuẩn bị dữ liệu thẻ nào không.

```bash
grep -rilE 'deliveries|preparing' ../s3-domain/src
grep -rilE 'deliveries|preparing' src
node --test test/delivery.test.ts
```

**Cố ý làm hỏng.** Trên bản sao tạm, thêm một import ở Delivery. Đường dẫn kết thúc bằng đúng tên API. Chạy riêng phép kiểm để không cần sao chép s3.

```bash
LAB=$PWD
T=$(mktemp -d)
cp -R . "$T"
cd "$T"
printf '%s\n' 'import "../subscriptions/api.ts";' >> src/delivery/api.ts
node check-boundaries.ts
echo $?
```

```text
Vòng phụ thuộc: subscriptions -> delivery -> subscriptions
1
```

**Tự tìm.** Mở hai file ở hai đầu mũi tên. Nếu bỏ dòng vừa thêm rồi viết một câu đọc bảng của Billing, liệu phép kiểm còn phát hiện được không? Thử với một chuỗi SQL chưa được gọi để phân biệt kiểm mã nguồn với chạy test nghiệp vụ.

```bash
cp "$LAB/src/delivery/api.ts" src/delivery/
printf '%s\n' 'const sql = "SELECT * FROM paid_keys";' >> src/delivery/api.ts
node check-boundaries.ts
```

<details>
<summary>Đối chiếu nguyên nhân</summary>

```text
src/delivery/api.ts: bảng paid_keys thuộc billing
```

Lần đầu, cạnh đi ra từ Subscriptions nằm trong file ghép hàm, còn cạnh quay về nằm ở dòng vừa thêm. Lần sau không còn vòng. Tên bảng trong chuỗi đã đủ để script tra ra chủ sở hữu. Bảng tạm này chỉ nhớ khoá thu thành công trong đời kết nối. Đọc nó để quyết định có giao sẽ mất căn cứ ngay khi khởi động lại. Script chỉ quét chuỗi tĩnh theo quy ước của lab, có thể bỏ lọt tên ghép lúc chạy và không cấp hay thu hồi quyền SQLite.

</details>

**Khôi phục.** Chép lại file gốc, kiểm tra đồ thị trở về hai cạnh rồi quay về thư mục ban đầu.

```bash
cp "$LAB/src/delivery/api.ts" src/delivery/
node check-boundaries.ts
cd "$LAB"
```

## 5. Khi nào không dùng

Lấy một thay đổi gần đây và xác định nhóm phải phối hợp để sửa cùng một luật hay chỉ để chờ nhau phát hành.

| Câu hỏi khi xem một thay đổi | Nghiêng về giữ chung một bản triển khai | Nghiêng về xem xét tách dịch vụ |
|---|---|---|
| Hai bên còn đổi cùng nhau không? | Vẫn sửa nghĩa của cùng một thao tác | Nhiều lần một bên chờ phát hành dù API giữ nguyên |
| Lúc tải tăng, phần nào hết tài nguyên? | Chưa thấy chênh lệch đáng kể giữa các phần | Một tác vụ hết bộ nhớ trong khi phần còn lại dư tài nguyên |
| Khi một phần dừng, phần kia phải làm gì? | Có thể cùng bảo trì | Vẫn phải nhận và lưu việc để xử lý sau |

**Chỉ có một việc đơn giản.** Nếu lịch sử sửa chỉ cho thấy thêm trường vào một mẫu nhập và in lại chính các trường ấy, giữ một hàm xử lý cùng truy vấn của nó. Tách từng bảng thành module sẽ bắt người sửa biểu mẫu đi qua nhiều API mà vẫn phải hiểu cùng một bộ trường.

**Đường chia cắt ngang một quyết định.** Nếu mỗi lần đổi luật bỏ kỳ đều phải sửa cả hai phía vì bên nào cũng đếm chuỗi kỳ đã bỏ, gom việc xét lịch về một chỗ trước. Giữ một module có hai đường vào cho khách và admin. Tạo thêm giao diện giữa hai bản sao của luật chỉ khiến người sửa phải tìm hiểu bản nào có quyền từ chối.

**Cần vận hành riêng ngay bây giờ.** Nếu số liệu sự cố cho thấy tác vụ in nhãn làm tiến trình hết bộ nhớ và yêu cầu thu tiền phải tiếp tục ngay cả lúc ấy, thêm file API không giải quyết được. Thử đưa riêng tác vụ nặng sang tiến trình làm việc khác, giữ phần còn lại cùng ứng dụng. Đo lại xem khi dừng tiến trình in, hệ thống có còn nhận và lưu được việc hay không trước khi chia tiếp.

Dù chọn modular monolith, vẫn phải cập nhật danh sách bảng, kiểm tra cam kết giữa hai bên và xử lý dữ liệu cũ. Các đơn `preparing` hôm qua có thể gồm cả đơn đang đóng lẫn đơn chưa ai nhận. Đổi hàng loạt sang `queued` sẽ đẩy cả đơn đang làm về đầu hàng. Nếu chưa ghi người nhận việc, giữ cách hiểu cũ cho lô ấy và nhờ kho đối chiếu trước khi chuyển.

## 6. Tự kiểm

**1. Vì sao đổi câu SQL thành API trả toàn bộ lần thử thẻ vẫn khiến kho phải hiểu luật thu?**

<details>
<summary>Xem đáp án</summary>

Kho vẫn phải chọn lần nào đủ căn cứ để giao. Chỉ cần Billing đổi nghĩa một trạng thái, phép chọn có thể sai dù kiểu trả về giữ nguyên. Chuyển quyết định xác nhận kỳ đã thu về nơi có đủ dữ kiện rồi giao cho kho một yêu cầu mở đơn cụ thể.

</details>

**2. Vì sao script báo vòng dù không có hàm nào gọi đệ quy?**

<details>
<summary>Xem đáp án</summary>

Nó lần quan hệ import trong mã nguồn. Chỉ cần có đường đi từ một module quay về chính nó qua module khác. Đệ quy lúc chạy còn đòi các hàm thật sự gọi lại nhau trên đường thực thi.

</details>

**3. Vì sao test riêng của kho qua mà khách vẫn có thể bị trừ tiền rồi thiếu đơn?**

<details>
<summary>Xem đáp án</summary>

Test riêng kiểm tra điều xảy ra khi kho nhận yêu cầu trên database dùng được. Nó không bảo đảm yêu cầu luôn tới nơi hay luôn ghi được. Trong kịch bản lỗi, lịch đã lưu, ghi đơn thất bại và lần chạy sau bỏ qua kỳ đã trả.

</details>

**Ôn lại — Bài 21. Vì sao cùng mã gói S7 mà bên thu tiền và bên giao hàng lại cần hai cách hiểu khác nhau về trạng thái?**

<details>
<summary>Xem đáp án</summary>

Bên thu cần biết hiện có được thử thẻ tiếp hay không. Bên giao cần biết một đơn cụ thể đang ở bước nào. Kỳ sau bị từ chối không xoá việc kỳ trước đã trả đủ. Mỗi cách hiểu phục vụ một quyết định trong phạm vi riêng.

</details>

## 7. Đi sâu

- [[be-05-testing]] — Đọc khi cần chọn phần nào kiểm riêng và phần nào phải chạy qua cả ứng dụng.
- [[msg-17-saga-outbox]] — Đọc khi muốn tìm cách giữ lại việc mở đơn nếu tiến trình chết ngay sau khi lưu kỳ.
- [[ds-21-idempotency]] — Đọc khi cần gửi lại yêu cầu mà vẫn chỉ tạo một đơn cho mỗi kỳ.

→ **Bài 29 — Khi nào tách service** — Delivery đã mở đơn được trên database trống, vậy còn cần bằng chứng nào để đáng vận hành nó như một dịch vụ riêng?
