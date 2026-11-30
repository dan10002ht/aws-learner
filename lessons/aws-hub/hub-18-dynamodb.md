# Bài 18 — DynamoDB theo access pattern

## 1. Tình huống

Trên bản đồ đường ống, cảnh báo số 42 đổi từ xám sang đỏ dù đội hiện trường đã xử lý xong. API đọc theo mã cảnh báo cũng trả `OPEN`. Lần sửa ở hiện trường mang phiên bản 12, còn job `alarm-backfill` vừa nạp ảnh chụp buổi sáng mang phiên bản 11. Log ghi lần nạp của job thành công. Đội cần giữ khả năng bổ sung cảnh báo còn thiếu từ ảnh chụp. DynamoDB phải kiểm điều gì trước khi cho job thay bản đang lưu?

## ⏸ Dừng lại — đoán trước

- A. Đọc mạnh bản hiện hành, so phiên bản ở client rồi gọi `PutItem` vô điều kiện.
- B. So phiên bản đang lưu với phiên bản của ảnh chụp ngay trong `PutItem`.
- C. Dùng phiên bản mới nhất xuất hiện trên màn danh sách để quyết định có ghi hay không.

## 2. Cơ chế

### 2.1 Chốt từng đường đọc trước khi chọn khóa

Chọn **B**. Nếu job đọc phiên bản 10 trước rồi chuẩn bị nạp phiên bản 11, ứng dụng vẫn có thể lưu phiên bản 12 trước khi job gửi lệnh ghi. Đọc nhất quán mạnh cũng chỉ xác nhận bản hiện hành lúc đọc. Điều kiện trong `PutItem` đưa việc so sánh vào chính thao tác ghi.

**Access pattern** mô tả đầu vào đã có và kết quả cần lấy. Route `/alarms/42` biết mã cảnh báo, nên bảng chọn `alarm_id` làm **partition key**, giá trị DynamoDB đưa qua hàm băm để phân bố dữ liệu. Dùng `GetItem` với mã đó. Khi cần xác nhận kết quả vừa ghi, bật `ConsistentRead=true` trên bảng.

Màn trực liệt kê các cảnh báo đang mở theo thời điểm phát hiện. `Scan` với filter `status=OPEN` vẫn đọc các cảnh báo đã xử lý trước khi loại chúng khỏi kết quả. Dùng **global secondary index** (GSI) để truy vấn theo một bộ khóa riêng. Trong thiết kế đầu tiên, `lane=OPEN` là partition key của chỉ mục, còn `detected_at` là **sort key**, trường dùng để sắp xếp trong cùng nhóm. `Query` cần một giá trị partition key cụ thể và có thể giới hạn khoảng thời gian trên sort key. Dùng UTC cùng định dạng để sắp chuỗi theo thời gian. Với `KEYS_ONLY`, kết quả chứa đủ khóa bảng và khóa chỉ mục cho màn danh sách, còn màn chi tiết đọc bảng theo ID.

> **Nguồn.** DynamoDB chọn partition của item qua khóa phân vùng. `Query` phải nêu giá trị partition key; `FilterExpression` áp sau khi đã đọc và trước khi trả kết quả. GSI có khóa riêng và được DynamoDB cập nhật từ bảng. [Partitions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.Partitions.html) · [Key conditions](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Query.KeyConditionExpressions.html) · [Global secondary indexes](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GSI.html)

### 2.2 Tìm chỗ traffic bị dồn, kể cả trong GSI

Mỗi cảnh báo có mã riêng trên bảng, nhưng các cảnh báo mới cùng ghi về khóa `OPEN` của GSI. Một partition vật lý nhận tải vượt khả năng xử lý là **hot partition**. Khi điều tra, đo xem mỗi giá trị khóa nhận bao nhiêu request trong cửa sổ có lỗi. Một bảng có hàng nghìn khóa vẫn có thể gặp lỗi nếu phần lớn request dồn vào một khóa.

Thêm hậu tố để chia lượt ghi giữa nhiều khóa gọi là **write sharding**. Chẳng hạn, lấy mã cảnh báo dạng số chia dư cho 8 để cảnh báo 42 luôn vào `OPEN#02`. Muốn xem toàn bộ cảnh báo mở, ứng dụng truy vấn từng lane rồi trộn kết quả theo thời gian. Khi phân trang, giữ tiến độ của từng lane và các mục đã tải nhưng chưa phát ra.

GSI cập nhật bất đồng bộ và chỉ hỗ trợ đọc nhất quán cuối cùng. Sau khi bảng ghi `RESOLVED` và bỏ khóa GSI, màn trực vẫn có thể thấy mục cũ. Dùng GSI để tìm ứng viên, rồi để bảng quyết định có chấp nhận thao tác lên phiên bản mà người trực đã xem hay không.

Chỉ mục cũng có thể giới hạn dòng ghi vào bảng. Khi GSI không theo kịp tải ghi, DynamoDB có thể throttle thao tác ghi bảng ảnh hưởng chỉ mục, dù khóa của bảng phân bố đều. Lúc điều tra, lưu cả lý do throttle và ARN trong lỗi SDK. Chẳng hạn `IndexWriteKeyRangeThroughputExceeded` với ARN chỉ mục hướng bạn đến tải trên vùng khóa của GSI. Sửa cách chia `lane` có tác dụng ở đúng đường đó. Nếu lý do chỉ ra tổng capacity provisioned của GSI, kiểm lượng cấp cho chính GSI và lúc autoscaling phản ứng.

Để chọn cách trả tiền, so tải đã đo với chi phí cấp capacity, kể cả lúc nhàn rỗi.

| Mode | Cách tính và điều cần kiểm |
|---|---|
| On-demand | Trả theo đơn vị request. Vượt gấp đôi đỉnh trước trong 30 phút có thể bị throttle. |
| Provisioned | Cấp đơn vị đọc và ghi mỗi giây. Có thể dùng autoscaling theo mục tiêu sử dụng. |

> **Suy luận.** Trước khi tăng capacity, lấy một cửa sổ có lỗi và chia số request theo `lane`. Nếu lỗi trỏ tới GSI và một lane chiếm phần lớn request, hãy sửa thiết kế khóa ở lane rồi chạy lại cùng dạng tải. Giữ thêm số `Query` cho mỗi lần tải trang để đo giá phải trả cho cách chia mới. [GSI back pressure](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/gsi-throttling.html) · [On-demand](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/on-demand-capacity-mode.html) · [Provisioned](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/provisioned-capacity-mode.html)

<svg viewBox="0 0 480 299" role="img" aria-labelledby="hub18-a-t hub18-a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub18-a-t">Tải ghi có thể dồn trên GSI</title>
<desc id="hub18-a-d">Ba dòng ghi phân tán ở bảng nhưng cùng đi tới khóa OPEN trên chỉ mục. Ở thiết kế theo lane, dòng ghi được chia giữa các khóa chỉ mục.</desc>
<defs><marker id="hub18-a-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<text x="110" y="22" text-anchor="middle">Bảng theo mã cảnh báo</text>
<text x="356" y="22" text-anchor="middle">GSI theo trạng thái</text>
<rect x="35" y="54" width="150" height="32" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="75" text-anchor="middle">Cảnh báo 42</text>
<path d="M185 70 L291 114" fill="none" stroke="currentColor" stroke-width="3" marker-end="url(#hub18-a-arrow)"/>
<rect x="35" y="104" width="150" height="32" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="125" text-anchor="middle">Cảnh báo 52</text>
<path d="M185 120 L291 120" fill="none" stroke="currentColor" stroke-width="3" marker-end="url(#hub18-a-arrow)"/>
<rect x="35" y="154" width="150" height="32" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="110" y="175" text-anchor="middle">Cảnh báo 87</text>
<path d="M185 170 L291 128" fill="none" stroke="currentColor" stroke-width="3" marker-end="url(#hub18-a-arrow)"/>
<rect x="293" y="97" width="128" height="122" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/>
<text x="357" y="125" text-anchor="middle">OPEN</text>
<text x="357" y="150" text-anchor="middle">Tải dồn vào</text><text x="357" y="171" text-anchor="middle">một khóa</text>
<text x="240" y="245" text-anchor="middle">Các khóa GSI sau khi thêm hậu tố</text>
<rect x="47" y="257" width="118" height="30" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="106" y="277" text-anchor="middle">OPEN#02</text><rect x="181" y="257" width="118" height="30" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="240" y="277" text-anchor="middle">OPEN#04</text><rect x="315" y="257" width="118" height="30" rx="6" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="374" y="277" text-anchor="middle">OPEN#07</text>
</svg>

#### ⏸ Dừng lại — đoán trước

Màn trực vẫn thấy cảnh báo 42 trong GSI, còn bảng đã lưu `RESOLVED` ở phiên bản 12. Job có một ảnh chụp phiên bản 11. Khi nào job được nạp ảnh chụp?

- A. Khi cảnh báo còn xuất hiện trong GSI.
- B. Khi lượt đọc đầu tiên cho thấy phiên bản nhỏ hơn 11, dù có lượt ghi chen vào.
- C. Khi item chưa tồn tại hoặc phiên bản đang lưu nhỏ hơn 11 tại lúc DynamoDB xét lệnh ghi.

### 2.3 Giữ điều kiện ở bảng, gửi thay đổi qua Streams

Chọn **C**. `PutItem` mặc định thay toàn bộ item trùng khóa. Dùng `attribute_not_exists(alarm_id) OR rev < :incoming` để bổ sung item còn thiếu hoặc thay bản cũ hơn. Điều kiện dựa trên `rev` đang lưu, còn `:incoming` mang phiên bản của ảnh chụp. Cách này cần một nguồn cấp phiên bản tăng theo từng cảnh báo và ảnh chụp đầy đủ các trường. Nếu ảnh chụp chỉ mang vài trường, dùng `UpdateItem` với điều kiện tương ứng để giữ những trường khác. Chỉ áp dụng nhánh tạo cho item mà job được phép bổ sung. Nếu hệ thống xóa item có chủ ý nhưng ảnh chụp cũ còn hiệu lực, hãy giữ dấu xóa có phiên bản để chặn bản cũ tạo lại nó.

Khi xử lý xong cảnh báo, ứng dụng có thể dùng `UpdateItem` để tăng phiên bản, đổi trạng thái và bỏ khóa GSI trong một thao tác. Hễ thiếu một khóa của GSI, item rời tập kết quả sau khi cập nhật lan tới. Nếu hai người cùng sửa, điều kiện `rev = :expected` cho phép ứng dụng phát hiện rằng một người đã lưu từ lúc người kia mở màn hình.

**DynamoDB Streams** lưu các thay đổi tối đa 24 giờ, theo thứ tự của từng item và có thể mang cả ảnh trước lẫn sau. Consumer nhìn hai ảnh để nhận ra lần chuyển `OPEN → RESOLVED`.

<step-flow>
<svg viewBox="0 0 480 210" role="img" aria-labelledby="hub18-b-t hub18-b-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub18-b-t">Phiên bản cảnh báo và stream khi backfill</title>
<desc id="hub18-b-d">Cảnh báo chuyển lên phiên bản 12 và sinh record mới. Backfill phiên bản 11 bị từ chối.</desc>
<defs><marker id="hub18-b-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="19" y="28" width="120" height="90" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="79" y="51" text-anchor="middle">Yêu cầu ghi</text>
<rect x="181" y="28" width="117" height="90" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="239" y="51" text-anchor="middle">Cảnh báo 42</text>
<rect x="340" y="28" width="121" height="90" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<text x="400" y="51" text-anchor="middle">Streams</text>
<g data-step="1" data-until="1"><text x="239" y="88" text-anchor="middle">OPEN · 11</text></g>
<g data-step="1" data-until="1"><text x="79" y="88" text-anchor="middle">Xử lý</text><path d="M140 74 H179" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub18-b-arrow)"/></g>
<g data-step="2"><text x="239" y="88" text-anchor="middle">RESOLVED · 12</text><path d="M298 74 H338" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub18-b-arrow)"/><text x="400" y="85" text-anchor="middle">MODIFY</text></g>
<g data-step="3"><text x="79" y="86" text-anchor="middle">Nạp bản 11</text><path d="M139 92 H177" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub18-b-arrow)"/><text x="239" y="158" text-anchor="middle">Bản 11 bị từ chối</text><text x="239" y="187" text-anchor="middle">Bảng giữ nguyên item và stream giữ record cũ</text></g>
</svg>
<step-note data-step="1">Ứng dụng chuẩn bị lưu kết quả xử lý dựa trên phiên bản 11.</step-note>
<step-note data-step="2">Phiên bản 12 được lưu và Streams có record thay đổi.</step-note>
<step-note data-step="3">Điều kiện chặn ảnh chụp phiên bản 11 vì bảng đã lưu bản 12.</step-note>
</step-flow>

> **Nguồn.** `PutItem` và `UpdateItem` đều hỗ trợ điều kiện. Lượt trượt điều kiện giữ nguyên item và không tạo record thay đổi. [PutItem](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_PutItem.html) · [UpdateItem](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_UpdateItem.html) · [DynamoDB Streams](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Streams.html)

## 3. Con số và một phép tính thử

Một partition được thiết kế cho tối đa 1.000 đơn vị ghi mỗi giây và 3.000 đơn vị đọc mỗi giây. Ghi chuẩn tính theo mỗi 1 KB, làm tròn lên. Giả sử đợt kiểm tra tạo 1.800 cảnh báo/s, mỗi lần ghi tạo đúng một entry GSI dưới 1 KB. Trong mô hình thời điểm đỉnh, toàn bộ entry dùng cùng một lane và dồn trên một partition vật lý của chỉ mục. Tính nhu cầu ghi trên phần đó, rồi so với trường hợp tám lane chia tải đều.

```text
Nhu cầu GSI trong mô hình một partition = 1.800 × 1 = 1.800 đơn vị ghi/s
Phần vượt mốc                        = 1.800 − 1.000 = 800 đơn vị ghi/s
Với 8 lane chia đều                  = 1.800 / 8 = 225 đơn vị ghi/s mỗi lane
Query để lấy danh sách từ 8 lane     = ít nhất 8 lượt, chưa tính phân trang
```

> **Chưa đo.** 225 là tải trung bình mỗi lane theo giả định. Các lane có thể cùng chia sẻ một partition vật lý và một lane có thể nhận lệch tải. Không suy được số lượt throttle thật từ phép trừ 800, vì trạng thái phân bố và khả năng thích ứng của dịch vụ còn tham gia. Kiểm lại bằng lưu lượng mô phỏng ở môi trường riêng và xem lý do throttle trên GSI. [Partition key design](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/data-modeling-blocks.html) · [Adaptive capacity](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/burst-adaptive-capacity.html) · [Cảnh báo vị đọc và ghi](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/read-write-operations.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dùng Bash và AWS CLI v2, profile sandbox có quyền tạo, đọc, cập nhật và xóa bảng DynamoDB. Chọn DynamoDB Standard on-demand tại `us-east-1`, tra ngày 30/11/2026. Dự trù 20 đơn vị ghi kể cả GSI và lượt trượt điều kiện, 40 đơn vị đọc, và dữ liệu dưới 0,001 GB trong một giờ. Chi phí là `(20 × 0,625 + 40 × 0,125) / 1.000.000 + 0,001 × 0,25 / 730 ≈ 0,000018 USD` trước tín dụng. Dành 20–30 phút để tự chỉ ra vì sao ảnh chụp buổi sáng từng ghi đè dữ liệu. Lab không bật consumer hay tạo tải lớn. [Giá DynamoDB](https://aws.amazon.com/dynamodb/pricing/)

### 4.1 Tạo bảng và ghi trạng thái ban đầu

Thay `sandbox` bằng profile của account thử. Kiểm ARN và account trong kết quả STS trước khi tạo bảng. GSI chứa khóa giúp liệt kê những cảnh báo đang mở theo lane.

```bash
export AWS_PROFILE=sandbox AWS_DEFAULT_REGION=us-east-1 AWS_REGION=us-east-1
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
aws sts get-caller-identity
```

```bash
TABLE="hub18-alarms-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
aws dynamodb create-table --table-name "$TABLE" --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=alarm_id,AttributeType=S \
    AttributeName=lane,AttributeType=S AttributeName=detected_at,AttributeType=S \
  --key-schema AttributeName=alarm_id,KeyType=HASH \
  --global-secondary-indexes '[{
    "IndexName":"OpenByLane",
    "KeySchema":[{"AttributeName":"lane","KeyType":"HASH"},
                 {"AttributeName":"detected_at","KeyType":"RANGE"}],
    "Projection":{"ProjectionType":"KEYS_ONLY"}
  }]' --query TableDescription.TableStatus &&
aws dynamodb wait table-exists --table-name "$TABLE"
```

Ảnh chụp sáng có cảnh báo 42 đang mở ở phiên bản 11. Lần xử lý ở hiện trường nâng bản đang lưu lên 12 và bỏ khóa GSI. Giữ nguyên ảnh chụp trong biến `SNAPSHOT` để lát nữa chạy backfill.

```bash
SNAPSHOT='{"alarm_id":{"S":"42"},"rev":{"N":"11"},"status":{"S":"OPEN"},"lane":{"S":"OPEN#02"},"detected_at":{"S":"2026-11-30T09:15:00Z"}}'
KEY='{"alarm_id":{"S":"42"}}'
resolve_alarm() {
  aws dynamodb update-item --table-name "$TABLE" --key "$KEY" \
    --update-expression 'SET #state = :resolved, rev = :new REMOVE lane, detected_at' \
    --condition-expression 'rev = :expected' \
    --expression-attribute-names '{"#state":"status"}' \
    --expression-attribute-values '{":resolved":{"S":"RESOLVED"},":new":{"N":"12"},":expected":{"N":"11"}}' \
    --return-values UPDATED_NEW --query 'Attributes.[rev.N,status.S]' --output text
}
aws dynamodb put-item --table-name "$TABLE" --item "$SNAPSHOT" &&
resolve_alarm
```

### 4.2 Nạp ảnh chụp bằng lệnh vô điều kiện

Mô phỏng job backfill rồi đọc mạnh từ bảng. Nếu thấy `11 OPEN`, dữ liệu cũ đã thay bản chính. Thử tìm lại ID trong danh sách, lưu ý GSI cần thời gian cập nhật.

```bash
aws dynamodb put-item --table-name "$TABLE" --item "$SNAPSHOT" &&
aws dynamodb get-item --table-name "$TABLE" --key "$KEY" \
  --consistent-read --query 'Item.[rev.N,status.S]' --output text

aws dynamodb query --table-name "$TABLE" --index-name OpenByLane \
  --key-condition-expression 'lane = :lane' \
  --expression-attribute-values '{":lane":{"S":"OPEN#02"}}' \
  --query 'Items[].alarm_id.S'
```

### 4.3 Đặt điều kiện theo phiên bản

<details>
<summary>Mở sau khi đã chỉ ra bản nào bị thay</summary>

Đưa cảnh báo về bản 12. Lệnh nạp phiên bản 11 bây giờ phải báo `ConditionalCheckFailedException`, rồi lượt đọc mạnh vẫn phải trả `12 RESOLVED`.

```bash
resolve_alarm &&
aws dynamodb put-item --table-name "$TABLE" --item "$SNAPSHOT" \
  --condition-expression 'attribute_not_exists(alarm_id) OR rev < :incoming' \
  --expression-attribute-values '{":incoming":{"N":"11"}}'
aws dynamodb get-item --table-name "$TABLE" --key "$KEY" \
  --consistent-read --query 'Item.[rev.N,status.S]' --output text
```

Làm thêm đối chứng với một cảnh báo chưa có trên bảng. Cùng điều kiện cho phép backfill bổ sung mục 50.

```bash
aws dynamodb put-item --table-name "$TABLE" \
  --item '{"alarm_id":{"S":"50"},"rev":{"N":"11"},"status":{"S":"OPEN"},"lane":{"S":"OPEN#02"},"detected_at":{"S":"2026-11-30T09:16:00Z"}}' \
  --condition-expression 'attribute_not_exists(alarm_id) OR rev < :incoming' \
  --expression-attribute-values '{":incoming":{"N":"11"}}'
```

</details>

### 4.4 Dọn tài nguyên

Xóa bảng thử. DynamoDB dọn luôn chỉ mục thuộc bảng. Waiter xác nhận tên bảng đã biến mất trước khi đóng ca.

```bash
printf 'Bảng lab: %s\n' "$TABLE"
aws dynamodb delete-table --table-name "${TABLE:?}" --query TableDescription.TableStatus &&
aws dynamodb wait table-not-exists --table-name "$TABLE"
```

## 5. Tự kiểm

**1. Vì sao thêm filter trên `Scan` chưa giải quyết lượng đọc của màn trực?**

<details>
<summary>Đáp án</summary>

Filter bỏ bớt các item đã đọc trước khi trả. Để tránh đi qua lịch sử cảnh báo, thiết kế GSI có partition key bắt đầu từ nhóm công việc mà màn hình đã biết, rồi `Query` theo chính khóa đó.

</details>

**2. Vì sao hệ thống vẫn có thể throttle ghi khi bảng có khóa chính rải đều?**

<details>
<summary>Đáp án</summary>

GSI có khóa và phân bố riêng. Nếu một lane nhận phần lớn lượt ghi, vùng khóa đó có thể throttle và dội áp lực về lượt ghi bảng. Lý do và ARN của lỗi cho biết cần kiểm bảng hay chỉ mục.

</details>

**3. Vì sao kết quả trong GSI chưa đủ để quyết định cảnh báo vẫn ở phiên bản vừa xem?**

<details>
<summary>Đáp án</summary>

Chỉ mục cập nhật bất đồng bộ sau bảng. Dùng `UpdateItem` với phiên bản kỳ vọng trên bản chính để kiểm và ghi trong cùng một thao tác.

</details>

**Ôn lại — Bài 17. Vì sao tên endpoint của RDS giữ nguyên qua failover mà socket của app vẫn hỏng?**

<details>
<summary>Đáp án</summary>

DNS của endpoint trỏ writer mới sau khi đổi vai. Socket đã mở tiếp tục gắn với địa chỉ cũ cho tới khi đứt, nên app phải kết nối lại và xác minh kết quả của giao dịch chưa rõ trạng thái.

</details>

## 6. Đi sâu

- [[dva-d1-04-dynamodb]] — Đọc khi cần tính từng loại RCU/WCU và phân biệt GSI với LSI trước khi thêm đường đọc thứ hai.
- [[dst-12-data-modeling-nosql]] — Đọc khi access pattern đã bao gồm nhiều loại thực thể và cần thử thiết kế một bảng dùng chung.
- [[dst-24-hotspot-noisy-neighbor]] — Đọc khi số tổng của hệ thống ổn định nhưng một số tenant hay khóa vẫn gặp lỗi để tìm cách đo skew.

→ **Bài 19 — Chọn kho dữ liệu và cache** — Khi một hệ thống có cả danh sách theo trạng thái, tệp tải xuống và lượt đọc lặp lại, mỗi thao tác cần một hợp đồng lưu trữ phù hợp.
