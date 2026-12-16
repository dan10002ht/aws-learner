# Bài 11 — Bốn cách viết nghiệp vụ

## 1. Tình huống

Hai màn nội bộ của cửa hàng cà phê do cùng một nhóm phụ trách, nằm cạnh nhau trong danh sách việc tuần này. Màn sửa địa chỉ giao chỉ thay một trường sau khi kiểm tra địa chỉ có chữ. Màn huỷ gói có hẳn bảy luật, từ việc khách phải ghi lý do đến chuyện xử lý những kỳ chưa giao. Một người đề nghị viết cả hai theo cùng một khuôn để ai nhận việc tuần sau cũng biết mở file nào. Trước khi chốt khuôn, bạn muốn biết điều gì về lần sửa tiếp theo của mỗi màn?

## ⏸ Dừng lại — đoán trước

- A. Công ty có bao nhiêu người để quyết định khi nào cần viết lớp cho từng bảng?
- B. Lần tới đổi điều kiện huỷ, những đường nào phải đổi theo và cần biết chuyện gì đã xảy ra trước đó?
- C. Màn nào có nhiều ô nhập hơn để dành cho nó cách viết nhiều lớp hơn?

## 2. Cơ chế

Chọn B. Ô lý do có thể là ô nhập duy nhất trên màn huỷ. Nhưng để quyết định có nhận yêu cầu hay không, chương trình còn phải biết khách đã qua thời hạn cam kết chưa và có lần thu tiền nào đang chạy hay không. Đếm ô nhập sẽ bỏ sót cả hai dữ kiện này.

**Để chọn cách viết nghiệp vụ cho từng thao tác, hãy tìm nơi các luật phải đổi cùng nhau, dữ liệu chúng cần và phần lịch sử phải dựng lại được.**

### 2.1 Lần theo một lần ghi từ màn hình xuống database

Thử giao màn địa chỉ cho một người mới. Bạn dặn người ấy tìm thủ tục đổi địa chỉ, đọc gói theo mã, kiểm tra chuỗi sau khi bỏ khoảng trắng rồi cập nhật dòng vừa đọc. Đọc từ đầu đến cuối thủ tục là biết một yêu cầu đi qua những bước nào. Cách tổ chức luật theo từng việc người dùng yêu cầu như vậy gọi là transaction script. Dữ liệu lâu dài nằm trong database, còn trong lúc chạy thì thủ tục cầm những dòng nó cần, dưới dạng biến cục bộ.

Chữ transaction ở đây chỉ công việc cần hoàn thành cho người gọi. Đặt tên hàm là `cancel` chưa khiến một chuỗi lệnh ghi tự động cùng thành công hoặc cùng bị huỷ khi có lỗi. Hãy tìm chỗ mở và kết thúc giao dịch database nếu cần kiểm chứng điều ấy. Lab bên dưới chủ ý gói cả lịch vào một dòng để chỉ có một lệnh ghi khi huỷ.

Giờ giả sử cả màn tạo gói và màn sửa địa chỉ đều cần chuẩn hoá địa chỉ. Có thể tách một hàm dùng chung rồi giữ nguyên hai thủ tục. Cũng có thể cho đối tượng đại diện một dòng gói biết cách đọc và lưu chính nó, đồng thời kiểm tra địa chỉ trước khi lưu. Đó là active record. Khi đọc code, bạn thấy cả thuộc tính địa chỉ, luật về địa chỉ lẫn cách ghi dòng trong cùng một đối tượng. Đổi tên cột có thể buộc bạn mở đúng lớp vừa sửa vì thay luật.

Đến đây thử hỏi nhân viên giao hàng “khi đổi địa chỉ, túi đã đóng gói đi đâu?”. Nếu câu trả lời là vẫn đi địa chỉ cũ, việc chỉ sửa một dòng gói có đúng hay không còn tuỳ nơi lưu địa chỉ của đơn. Nếu nhãn được in bằng cách đọc lại địa chỉ hiện tại của gói thì đơn cũ cũng đi theo địa chỉ mới. Một yêu cầu tưởng chỉ liên quan tới chuỗi ký tự hoá ra cần phân biệt địa chỉ dùng cho kỳ tới và địa chỉ đã chốt cho đơn này.

Domain model là cách biểu diễn các khái niệm nghiệp vụ bằng những đối tượng mang cả dữ liệu lẫn hành vi. Chẳng hạn gói biết đổi nơi giao cho các kỳ sau, đơn biết có còn được sửa nhãn hay không. Mỗi đối tượng có đủ trạng thái trong bộ nhớ để trả lời phần việc của mình. Trong cách cài ở lab, code bên ngoài đọc dữ liệu, dựng đối tượng gói, yêu cầu nó huỷ rồi lưu kết quả. Bạn có thể thử luật huỷ trên một gói trong bộ nhớ mà không cần dạy gói câu lệnh SQL nào.

Đổi tab và nhìn vị trí của dấu thoi. Nó đánh dấu nơi có quyền từ chối huỷ. Đường nối với SQLite cho biết ai phải biết cách lấy và cất dữ liệu.

<ab-toggle data-labels="Thủ tục|Đối tượng">
<svg viewBox="0 0 460 195" role="img" aria-labelledby="arch11-0-t arch11-0-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch11-0-t">Luật trong thủ tục</title><desc id="arch11-0-d">Dấu thoi nằm ở nơi xét điều kiện huỷ. Chỉ phần điều phối nối với SQLite.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><rect x="12" y="14" width="436" height="67" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="40">Điều phối đọc và ghi</text><text x="163" y="65">read()</text><text x="296" y="65">save()</text><rect x="263" y="126" width="176" height="54" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="351" y="158">SQLite</text><path d="M350 81V126 M344 119L350 126L356 119 M344 88L350 81L356 88" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M230 48l12 12 -12 12 -12 -12Z" fill="#f59e0b" stroke="currentColor"/></g>
</svg>
<svg viewBox="0 0 460 195" role="img" aria-labelledby="arch11-1-t arch11-1-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch11-1-t">Luật trong gói</title><desc id="arch11-1-d">Dấu thoi nằm ở nơi xét điều kiện huỷ. Chỉ phần điều phối nối với SQLite.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><rect x="12" y="14" width="436" height="67" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="230" y="40">Điều phối đọc và ghi</text><text x="163" y="65">read()</text><text x="296" y="65">save()</text><rect x="263" y="126" width="176" height="54" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="351" y="158">SQLite</text><path d="M350 81V126 M344 119L350 126L356 119 M344 88L350 81L356 88" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="18" y="126" width="190" height="54" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="130" y="158">Subscription</text><path d="M113 81V126 M107 119L113 126L119 119" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M42 141l12 12 -12 12 -12 -12Z" fill="#f59e0b" stroke="currentColor"/></g>
</svg>
<ab-note>Thủ tục quyết định ngay giữa lần đọc và lần ghi.</ab-note>
<ab-note>Phần điều phối hỏi gói trước khi lưu. Gói không gọi SQLite.</ab-note>
</ab-toggle>

> **Nguồn.** Trong [catalog Patterns of Enterprise Application Architecture](https://martinfowler.com/eaaCatalog/), Martin Fowler xếp Transaction Script và Domain Model vào nhóm tổ chức logic nghiệp vụ, còn Active Record thuộc nhóm truy cập nguồn dữ liệu. Vì vậy một đối tượng có hành vi nghiệp vụ vẫn có thể tự lưu theo kiểu Active Record. Bốn cách trong bài là bốn lựa chọn để đối chiếu khi đọc code, không phải bốn mục cùng cấp trong catalog.

### 2.2 Cần biết quá khứ đến mức nào?

Một gói đang tạm dừng. Khách hỏi thứ hai tuần trước, khi cửa hàng chốt danh sách giao, gói của mình có đang tạm dừng không. Cột trạng thái hiện tại trả lời được cho hôm nay. Thêm thời điểm tạm dừng gần nhất vẫn chưa đủ nếu khách đã mở lại rồi tạm dừng lần nữa vào hôm qua. Bạn cần biết lần tạm dừng nào đi cùng lần mở lại nào.

Nếu câu hỏi chỉ là “ai bấm huỷ?”, có thể giữ mã nhân viên và thời điểm huỷ cùng kết quả. Nếu kế toán cần đúng danh sách đã gửi kho cuối ngày, lưu một bản danh sách ấy còn trả lời được cả trường hợp hôm đó chương trình chọn nhầm gói. Chạy lại luật chọn gói đã sửa của hôm nay trên dữ liệu cũ có thể cho một danh sách khác.

#### ⏸ Dừng lại — đoán trước

Bạn có bảng ghi mọi lần khách bấm nút, gồm cả lần bị từ chối. Có thể bỏ bảng gói và dùng bảng đó để dựng lại lịch giao không?

- A. Có, miễn là sắp theo thời điểm bấm.
- B. Có, chỉ cần bỏ các lần bấm trùng trong cùng một giây.
- C. Chưa đủ, vì chưa biết thay đổi nào được chấp nhận và còn thiếu những thay đổi do job thực hiện.

Chọn C. Hai khách cùng bấm huỷ có thể nhận hai kết quả khác nhau vì một người đang trong thời hạn cam kết. Nếu bảng chỉ lưu yêu cầu, muốn suy ra kết quả bạn lại phải tìm thời hạn khi ấy, phiên bản luật khi ấy và cả kết quả thu tiền mà job đã nhận.

Với event-sourced domain model, đối tượng vẫn quyết định có nhận yêu cầu mới dựa trên trạng thái trong bộ nhớ, nhưng dữ liệu gốc để dựng trạng thái ấy là chuỗi thay đổi đã xảy ra, chẳng hạn gói được tạo, tạm dừng rồi mở lại. Khi đọc, áp dụng lần lượt các thay đổi đã ghi đến mốc cần xét. Khi chấp nhận việc mới, ghi nối tiếp kết quả. Bạn phải giữ cách đọc cả những bản ghi cũ sau khi cấu trúc dữ liệu đổi. [Bản thảo Event Sourcing của Fowler](https://martinfowler.com/eaaDev/EventSourcing.html) mô tả riêng cách lưu này. Xem [[msg-15-event-sourcing]] để thử dựng lại trạng thái.

Đặt bốn cách cạnh nhau, khác biệt nằm ở chỗ luật được viết và thứ được coi là dữ liệu gốc.

| Cách | Luật nằm ở | Dữ liệu gốc | Hợp khi |
|---|---|---|---|
| Transaction script | Thủ tục của từng thao tác | Dòng hiện tại | Ít luật, mỗi thao tác khá độc lập |
| Active record | Đối tượng của một dòng, tự đọc và lưu | Dòng hiện tại | Luật xoay quanh đúng một dòng |
| Domain model | Đối tượng nghiệp vụ, không biết cách lưu | Dòng hiện tại | Nhiều thao tác phải giữ chung luật |
| Event-sourced domain model | Đối tượng nghiệp vụ, dựng từ lịch sử | Chuỗi thay đổi | Cần trạng thái ở mốc bất kỳ trong quá khứ |

### 2.3 Thử đổi một luật trước khi đổi cách viết

Quay lại bảy luật của màn huỷ. Trong lab riêng, nhóm thống nhất bốn điều kiện xét lần lượt. Gói đã huỷ thì trả về `already` dù lý do trống. Với gói còn lại, phải có lý do, phải hết cam kết và không được có lần thu đang chạy. Nếu qua cả bốn, ba quy định về kết quả là chuyển gói sang `cancelled`, huỷ mọi kỳ `scheduled` và giữ nguyên mọi kỳ khác. Vì vậy một kỳ thu lỗi vẫn mang dấu vết lỗi. Đây là hợp đồng của bài tập, kể cả khi bạn muốn chọn chính sách khác cho cửa hàng của mình.

Hãy thử đổi quy định cuối cùng thành “huỷ cả kỳ thu lỗi”. Nếu cả nhân viên và job đều gọi cùng thủ tục, bạn chỉ sửa một phép chọn kỳ. Nếu mỗi bên tự duyệt lịch, bạn phải tìm cả hai vòng lặp dù trong repo đã có lớp tên là Subscription. Bằng chứng có ích khi review là danh sách đường ghi thực sự đi qua quyết định ấy.

Đem ba câu hỏi dưới đây đến lần review tiếp theo. Hãy lấy một yêu cầu đã sửa gần đây để trả lời, vì người đề xuất cách viết nào cũng có thể tưởng tượng ra một tương lai có lợi cho cách đó.

| Câu hỏi khi đọc thay đổi | Dấu hiệu giữ cách đơn giản | Dấu hiệu nên thử cách khác |
|---|---|---|
| Cần đọc gì để quyết định? | Một việc đọc rồi ghi vài trường, dùng thủ tục | Nhiều việc đều kiểm cùng luật trên một dòng, thử active record nếu chấp nhận gắn luật với cách lưu |
| Sửa một điều kiện phải lần theo những đâu? | Các đường vào đã gọi chung một hàm | Huỷ, dời và mở lại đều tự tính kỳ nào còn sửa được, thử giao quyết định ấy cho đối tượng giữ lịch |
| Câu hỏi về quá khứ cần chính xác tới đâu? | Cần người thao tác hoặc bản chốt cuối ngày, lưu đúng dữ kiện ấy | Phải dựng trạng thái ở nhiều mốc bất kỳ từ từng thay đổi đã chấp nhận, cân nhắc lưu chuỗi thay đổi |

## 3. Con số và một phép tính thử

Yêu cầu thứ tám đến sau khi đã có dữ liệu về giao hàng. Nếu có đơn đang giao, từ chối huỷ với kết quả `shipping`. Nếu đồng thời đang thu tiền, vẫn báo `charging` trước. Để so sánh cùng một việc, cả hai bản đã có cờ `shipping`, cùng hàm đọc ghi và cùng bộ ca thử. Đếm dòng vật lý trong từng file xử lý, kể cả dòng trống giữa các hàm, bỏ phần trống cuối file. Không tính bộ chạy và phần lưu dùng chung.

<svg viewBox="0 0 460 160" role="img" aria-labelledby="arch11-2-t arch11-2-d" style="width:100%;max-width:460px;height:auto;display:block;margin:1.25rem auto">
<title id="arch11-2-t">Chi phí thêm luật</title><desc id="arch11-2-d">Cả hai thanh dài thêm đúng một dòng.</desc>
<g font-size="15" fill="currentColor" text-anchor="middle"><text x="52" y="44">Thủ tục</text><rect x="109" y="24" width="117" height="30" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="167.5" y="44">13</text><rect x="226" y="24" width="9" height="30" fill="#f59e0b"/><text x="256" y="44">14</text><text x="52" y="101">Đối tượng</text><rect x="109" y="81" width="279" height="30" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="248.5" y="101">31</text><rect x="388" y="81" width="9" height="30" fill="#f59e0b"/><text x="418" y="101">32</text><text x="230" y="143">Độ dài theo số dòng · màu cam là dòng thêm</text></g>
</svg>

| File xử lý | Trước | Sau | Số nơi sửa | Dòng thêm / xoá |
|---|---:|---:|---:|---:|
| `script.ts` | 13 | 14 | 1 | 1 / 0 |
| `model.ts` | 31 | 32 | 1 | 1 / 0 |

Transaction script thắng về lượng code phải giữ ở mức này. Sau khi thêm luật, bản đối tượng vẫn dài hơn 32 − 14 = 18 dòng. Xét riêng công sửa theo số vị trí và số dòng đổi thì hoà. Đọc phần chênh bạn sẽ thấy chỗ nhận bản sao dữ liệu, chỗ lấy kết quả ra và hàm đứng ngoài lo đọc ghi. Với một hành vi duy nhất, chưa có hành vi thứ hai nào tận dụng được cách giữ trạng thái đó.

> **Chưa đo.** Chênh lệch 18 dòng không cho biết người mới mất thêm bao nhiêu phút để hiểu code. Nếu cờ đang giao chưa tồn tại, còn phải đo phần lấy dữ liệu từ đơn, kể cả xử lý gói cũ thiếu thông tin. Phép thử này đã loại chi phí ấy khỏi cả hai bên.

Thử tính thêm một đại lượng độc lập. Có hai đường gọi là màn nội bộ và job chạy theo lịch. Nếu chỉ một đường kiểm điều kiện, tỉ lệ đường được kiểm là 1/2 = 50% dù số nơi định nghĩa luật vẫn bằng một. Đây là tỉ lệ theo đường vào. Muốn suy ra bao nhiêu yêu cầu huỷ thực tế có nguy cơ lọt thì phải biết mỗi đường nhận bao nhiêu yêu cầu và trong số đó có bao nhiêu đơn đang giao.

## 4. Thực hành

Dùng Node.js từ 22.18, chạy từ gốc repo. Tuỳ chọn dưới đây tắt cảnh báo thử nghiệm của SQLite để dễ so kết quả. Mỗi lần chạy dùng database mới trong bộ nhớ.

```sh
cd labs/architecture/arch-11-huy-hai-cach
node --disable-warning=ExperimentalWarning run.ts truoc
```

```text
truoc script 9 PASS
job ok cancelled
truoc model 9 PASS
job ok cancelled
```

Mở `run.ts` và tìm `cases`. Ba ca đầu đổi trạng thái xuất phát của gói. Mỗi ca kiểm cả giá trị trả về lẫn dòng đọc lại từ SQLite. Đặc biệt, hai kỳ cuối đều đang chờ. Nếu chỉ huỷ kỳ đầu tiên tìm thấy, hàm vẫn trả về `ok` nhưng phép so cả lịch sẽ báo sai. Dòng `job` bên dưới mỗi kết quả là một lần gọi thêm, nằm ngoài chín ca có kiểm tự động.

Trong `truoc/script.ts`, đọc từ `read()` tới `save(plan)`. Thử chỉ tay vào dòng đầu tiên thay đổi dữ liệu sau các lệnh trả về sớm. Sau đó mở cuối `truoc/model.ts` để xem hàm nào còn có quyền ghi.

```ts
export function cancel(reason: string) {
  const subscription = new Subscription(read());
  const result = subscription.cancel(reason);
  if (result === "ok") save(subscription.snapshot());
  return result;
}
```

Bên trong lớp, `cancel` chỉ sửa bản sao riêng. Dù phương thức đã trả về `ok`, nếu bỏ lời gọi `save` thì lần đọc tiếp theo vẫn thấy gói cũ. Cách tách này cho phép thử riêng quyết định huỷ, nhưng khi nghiệm thu vẫn cần thử cả phần lưu.

Giờ chạy bản sau và đo chênh lệch. Mở `measure.ts` để xem nó tìm đúng một dòng chứa `plan.shipping` ở từng bản sau, bỏ dòng ấy rồi so toàn bộ phần còn lại với bản trước. Nếu có thêm một sửa đổi ngoài dự kiến thì chương trình dừng ở phép so.

```sh
node --disable-warning=ExperimentalWarning run.ts sau
node measure.ts
```

```text
sau script 9 PASS
job shipping active
sau model 9 PASS
job shipping active
script 13 -> 14 +1 -0 if (plan.shipping) return "shipping";
model 31 -> 32 +1 -0 if (plan.shipping) return "shipping";
```

Tìm ca có cả hai cờ bật. Đặt điều kiện mới lên trên phép kiểm đang thu tiền sẽ đổi kết quả ca đó. Đây là lý do cần giữ một ca có hai điều kiện cùng đúng dù đã thử riêng từng điều kiện.

**Cố ý làm hỏng đường job.** Tạo bản sao và kiểm tra đường dẫn cuối lệnh kết thúc bằng `/copy`.

```sh
LAB=$PWD
WORK=$(mktemp -d)
cp -R "$LAB" "$WORK/copy" && cd "$WORK/copy"
pwd
```

Trong `run.ts` của bản sao, thay dòng `const job = () => cancel("move");` bằng đoạn sau. Vòng lặp sẽ thử cùng một cách ghi tắt ở cả hai bản.

```ts
  const job = () => {
    save({ ...read(), status: "cancelled" });
    return "ok";
  };
```

Chạy lại `node --disable-warning=ExperimentalWarning run.ts sau`.

```text
sau script 9 PASS
job ok cancelled
sau model 9 PASS
job ok cancelled
```

**Tự tìm.** Ngoài việc gói đang giao bị huỷ, còn dữ liệu nào sai nếu nhìn theo quy định về một lần huỷ thành công? Vì sao dấu `#` trước trường riêng của lớp không giúp phát hiện lần ghi này?

<details>
<summary>Đối chiếu đường ghi và lịch</summary>

Job chỉ thay trạng thái gói. Hai kỳ cuối vẫn là `scheduled`. Tìm `save` trong `db.ts` sẽ thấy nó nhận cả dòng do bên gọi đưa vào. Job không cần chạm trường riêng vì nó chẳng tạo đối tượng gói nào. Ở bản thủ tục, job cũng bỏ qua luôn hàm chứa luật. Cả chín ca vẫn chạy qua hàm cũ, nên cần kiểm thêm kết quả và lịch sau khi gọi chính job.

</details>

**Khôi phục.** Chép lại bộ chạy rồi thử ngay trong bản sao.

```sh
cp "$LAB/run.ts" "$WORK/copy/run.ts"
node --disable-warning=ExperimentalWarning run.ts sau
cd "$LAB"
```

Cả hai dòng job trở lại `job shipping active`. Trên hệ thống thật, sửa đường gọi chỉ ngăn lần ghi sai tiếp theo. Hãy tìm riêng gói đã huỷ mà còn kỳ chờ, đối chiếu với đơn đã giao trước khi quyết định sửa lịch.

## 5. Khi nào không dùng

**Đừng dựng đối tượng cho từng màn chỉ vì màn bên cạnh có một lớp.** Nếu lịch sử sửa địa chỉ chỉ có thay giới hạn độ dài và không có đơn nào đọc lại địa chỉ đó sau khi chốt, giữ thủ tục cập nhật và ca thử biên độ dài. Một lớp chỉ nhận chuỗi rồi chuyển tiếp cho hàm lưu chưa che được quyết định nào thêm.

**Đừng ép mọi luật vào đối tượng đại diện một dòng.** Nếu mỗi lần gọi điều kiện huỷ trong vòng lặp, log lại có thêm một truy vấn lấy đơn, hãy lấy trước danh sách mã gói đang giao rồi truyền kết quả vào hàm xét điều kiện. Như vậy người đọc thấy ngay chi phí đọc và có thể thử luật bằng dữ liệu cố định.

**Đừng chuyển sang lưu chuỗi thay đổi chỉ để in biên nhận.** Nếu bộ phận hỗ trợ chỉ tra biên nhận lúc huỷ, lưu bản chốt cùng mã gói sẽ trả lời trực tiếp. Dựng lại từ lịch sử còn đòi hỏi giữ cách hiểu của các phiên bản cũ, kể cả lúc cửa hàng đã đổi cách gọi trạng thái.

Khi đã thấy nhiều thao tác cùng sao chép phép chọn kỳ, hãy chuyển riêng phần chọn kỳ trước. Ghim kết quả trên lịch có cả kỳ lỗi và kỳ đã thu, cho thủ tục cũ gọi đối tượng mới rồi chuyển từng đường ghi còn lại qua cùng quyết định. Giữ nguyên nơi lưu trong đợt đó để có thể đổi lại đường gọi nếu đối chiếu lệch. Màn địa chỉ vẫn phát hành độc lập với việc chuyển luật huỷ.

Cái giá còn lại là phải quyết định cách đọc dữ liệu cũ. Nếu trước đây chỉ lưu trạng thái gói, ngày chuyển đổi có thể ghi nhận trạng thái đầu kỳ quan sát. Bạn vẫn không suy ra được những lần tạm dừng trước ngày đó. Hãy ghi rõ mốc sớm nhất trả lời được cho người dùng trước khi hứa tra cứu lịch sử.

## 6. Tự kiểm

**1. Vì sao một job mới chưa đủ để kết luận phải chuyển sang domain model?**

<details>
<summary>Đáp án</summary>

Job có thể gọi lại nguyên thủ tục huỷ. Hãy tìm xem job cần quyết định khác ở đâu và có đang tự lặp lại cách chọn kỳ của thao tác khác hay không.

</details>

**2. Vì sao phải thử cả gói đang thu và đang giao?**

<details>
<summary>Đáp án</summary>

Cả hai thứ tự kiểm đều chặn huỷ. Chỉ khi hai cờ cùng bật mới phân biệt được người gọi nhận lý do nào trước.

</details>

**3. Vì sao chỉ giữ trạng thái hiện tại và ngày cập nhật cuối không đủ để trả lời gói có hoạt động hôm qua không?**

<details>
<summary>Đáp án</summary>

Hai gói cùng tạm dừng sáng nay có thể khác nhau hôm qua. Một gói hoạt động cả ngày, gói kia chỉ vừa mở lại trước lần tạm dừng sáng nay.

</details>

**Ôn lại — Bài 3. Hai file không import nhau nhưng lần nào đổi tiêu chí huỷ cũng sửa cả hai. Nên tìm gì?**

<details>
<summary>Đáp án</summary>

Tìm cùng một quyết định bị viết hai lần và đối chiếu các ca biên. Lịch sử cùng sửa là dấu hiệu phụ thuộc khi thay đổi, vẫn phải đọc xem đó có thật là cùng một luật hay chỉ là hai việc được phát hành chung.

</details>

## 7. Đi sâu

- [[msg-15-event-sourcing]] — Đọc khi cần dựng lại trạng thái tại một mốc trong quá khứ.
- [[msg-16-cqrs]] — Đọc khi dữ liệu cần để hiển thị lịch khác hẳn dữ liệu cần để quyết định huỷ.
- [[sd-27-hotel-reservation]] — Đọc khi muốn thử chọn nơi giữ luật cho một yêu cầu đặt phòng.

→ **Bài 12 — Layered và MVC** — Khi đã chọn được nơi viết luật huỷ, làm sao biết màn nội bộ có đi qua nơi ấy trước khi ghi?
