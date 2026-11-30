# Bài 20 — SQS và SNS

## 1. Tình huống

Hai dòng sổ cùng ghi `export-418` sau khi khách bấm xuất báo cáo đúng một lần. API chỉ publish một sự kiện lên SNS, nhánh kiểm toán thấy một bản, còn hai worker ở nhánh tính phí đều ghi nhận hoàn thành. Log ở nhánh tính phí cho thấy worker A nhận việc tại giây 0, worker B nhận cùng SQS `MessageId` tại giây 31. A mất 42 giây để ghi sổ rồi dùng receipt handle của mình gửi lệnh xoá. Cùng một lần publish, vì sao hai worker của cùng nhánh đều có cơ hội ghi phí?

## ⏸ Dừng lại — đoán trước

Bạn chọn việc nào trước khi thay cấu hình topic?

- A. Đổi mỗi worker thành một subscriber riêng để SNS nhận diện được nơi đã xử lý.
- B. Đối chiếu lúc nhận, hạn visibility và lúc ghi sổ, rồi đặt khoá ghi phí theo lần xuất báo cáo.
- C. Tăng thời gian chờ của long poll để worker B thấy message muộn hơn.

## 2. Cơ chế

### 2.1 SQS giữ việc trong lúc worker xử lý

Chọn **B**. Sau `ReceiveMessage`, SQS giữ message trong queue và tạm ẩn nó trong **visibility timeout**. Trong ca này queue đặt 30 giây. Đến giây 30, SQS chưa có lệnh xoá hợp lệ nên message lại đủ điều kiện được giao. Worker B nhận ở giây 31, lúc A vẫn còn 11 giây làm việc. SQS điều khiển lúc message có thể được nhận lại, còn hai tiến trình vẫn tự chạy. Hết hạn ẩn không ngắt tiến trình A hay hoàn tác lệnh ghi của nó.

Mỗi lượt nhận trả một **receipt handle**, tức chuỗi dùng để thao tác lên lượt nhận đó. Dùng handle từ lần nhận mới nhất khi xoá message. AWS ghi rõ xoá bằng handle cũ có thể trả thành công mà message vẫn còn. Khi điều tra, ghép `MessageId` với thời điểm nhận, `ApproximateReceiveCount` và mốc xác nhận ghi sổ. Giữ correlation ID để nối tới log ghi sổ.

> **Nguồn.** SQS giải thích message ở lại trong queue khi đang ẩn, khả năng Standard giao lặp và yêu cầu dùng receipt handle mới nhất khi xoá. [Visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) · [At-least-once delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html) · [DeleteMessage](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_DeleteMessage.html)

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 236" role="img" aria-labelledby="hub20-lease-t hub20-lease-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub20-lease-t">Khoảng xử lý của hai worker chồng lên nhau</title>
<desc id="hub20-lease-d">A nhận lúc giây 0 và ghi sổ ở giây 42. Khoảng ẩn hết ở giây 30. B nhận ở giây 31. Hai worker cùng làm từ giây 31 đến 42.</desc>
<g data-step="1">
<path d="M101 186 H450 M104 179 V194 M328 179 V194 M418 179 V194" fill="none" stroke="currentColor"/>
<text x="104" y="214" text-anchor="middle">0 s</text><text x="322" y="214" text-anchor="end">30 s</text><text x="418" y="214" text-anchor="middle">42 s</text>
<text x="12" y="56">SQS</text><text x="12" y="105">Worker A</text><text x="12" y="153">Worker B</text>
<rect x="104" y="35" width="224" height="31" rx="6" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="216" y="56" text-anchor="middle">Khoảng ẩn đầu tiên</text>
<rect x="104" y="84" width="314" height="31" rx="6" fill="#14b8a6" fill-opacity="0.15" stroke="#14b8a6"/><text x="216" y="105" text-anchor="middle">Xử lý xuất báo cáo</text>
</g>
<g data-step="2" data-until="2"><text x="374" y="105" text-anchor="middle" font-size="14">A còn chạy</text><path d="M328 70 V175" fill="none" stroke="currentColor" stroke-dasharray="4 4"/></g>
<g data-step="3">
<rect x="335" y="83" width="83" height="81" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/>
<path d="M335 149 H449 M441 143 L449 149 L441 155" fill="none" stroke="#8b5cf6" stroke-width="3"/>
<path d="M335 165 V180" stroke="currentColor"/><text x="340" y="174" font-size="14">31 s</text><circle cx="418" cy="100" r="5" fill="currentColor"/>
<text x="370" y="56" font-size="14">Có thể nhận lại</text>
</g>
</svg>
<step-note data-step="1">Worker A giữ bản dữ liệu đã đọc trong tiến trình của mình. Queue giữ message và đặt mốc kết thúc khoảng ẩn.</step-note>
<step-note data-step="2">Tới giây 30, queue có thể giao lại dù worker A vẫn chạy.</step-note>
<step-note data-step="3">Vùng tô đỏ là phần thời gian hai lượt xử lý chồng nhau. Ngay cả khi xác nhận xoá kịp sau đó, B đã có dữ liệu để tiếp tục ghi.</step-note>
</step-flow>

Chọn visibility theo phân bố thời gian từ receive tới delete thành công. Đặt quá dài khiến lần giao lại sau khi worker chết phải đợi thêm. Với job dao động, worker còn sống có thể gọi `ChangeMessageVisibility` theo nhịp, đặt khoảng ẩn mới từ lần gọi. Giới hạn tổng thời gian gia hạn để job treo vẫn được giao lại.

Chốt thứ tự ghi sổ rồi mới xoá. Nếu xoá trước commit và tiến trình chết giữa hai bước, công việc mất khỏi queue. Nếu commit trước rồi tiến trình chết, message còn đó và một worker khác làm lại. Cách chịu được cửa sổ thứ hai là đặt **idempotency key**, tức khoá của hiệu ứng nghiệp vụ cần thực hiện một lần. Nhánh tính phí có thể dùng `(export_id, effect_type)` làm khoá duy nhất. Hai worker cùng thử INSERT, cơ sở dữ liệu chỉ nhận một bản ghi cho khoá đó. Nếu bản ghi vừa là sổ phí vừa là dấu đã xử lý thì commit tạo đủ cả hai cùng lúc. Nếu sổ phí và bảng dấu tách riêng trong cùng cơ sở dữ liệu, ghi chúng trong cùng transaction.

Nếu hiệu ứng là gọi API đối tác, transaction cục bộ chỉ bao được các thao tác trong cơ sở dữ liệu. Dùng cùng idempotency key qua các lần thử nếu API hỗ trợ, và giữ trạng thái cần đối soát khi timeout khiến kết quả chưa rõ. Hai thao tác SELECT rồi INSERT tách rời vẫn để A và B cùng thấy khoá chưa tồn tại.

### 2.2 Khoanh vùng việc lỗi trước khi giao lại

**Long polling** là để một lượt `ReceiveMessage` chờ có việc hoặc hết thời gian chờ. Đặt `WaitTimeSeconds` tối đa 20 giây theo giới hạn AWS tại ngày 30/11/2026. Lệnh có thể trả sớm khi có message. Visibility bắt đầu sau lúc nhận, nên long poll không nới thời gian cho A. Đặt timeout đọc HTTP của client dài hơn thời gian chờ yêu cầu.

Khi xử lý thất bại, để message được giao lại. Cấu hình `RedrivePolicy` ở queue nguồn để đưa message vượt ngưỡng `maxReceiveCount` sang **dead-letter queue** (DLQ). Ngưỡng đếm lượt nhận, nên cả một worker chết giữa chừng lẫn một job xử lý quá hạn đều có thể làm bộ đếm tăng. Dùng khoá nghiệp vụ để tìm lỗi và phiên bản worker trong log.

Đặt retention ở DLQ Standard dài hơn queue nguồn vì hạn xoá của message vẫn tính từ khi gửi ban đầu. Sửa nguyên nhân rồi **redrive**, tức đưa message từ DLQ về queue để xử lý. Nếu giới hạn nhánh là 80 việc/giây và việc mới chiếm 65, redrive 30 sẽ tạo 95 việc/giây. Đặt 10 cho tổng 75 và theo dõi tuổi message khi phát lại.

> **Nguồn.** AWS mô tả mốc hết hạn khác nhau của message Standard và FIFO khi sang DLQ, cũng như cách đặt tốc độ cho tác vụ redrive. [SQS dead-letter queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html) · [DLQ redrive](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-configure-dead-letter-queue-redrive.html) · [Short and long polling](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html)

#### ⏸ Dừng lại — đoán trước

Bạn đổi nhánh tính phí sang SQS FIFO. Producer gửi lại cùng deduplication ID trong vòng một phút. Worker vẫn chết sau commit nhưng trước delete. Điều gì bảo vệ sổ phí khi SQS giao lại?

- A. Deduplication ID chặn cả lần gửi lại lẫn lần giao lại sau khi hết visibility.
- B. Message group khoá bản ghi trong cơ sở dữ liệu tới lúc worker hồi phục.
- C. Consumer dùng khoá ghi phí duy nhất khi gặp lượt giao lại.

Chọn **C**. Deduplication ID giúp SQS FIFO nhận ra lần **gửi** lại trong cửa sổ 5 phút theo tài liệu AWS ngày 30/11/2026. Message đã có trong queue vẫn còn vòng đời receive, visibility và delete của nó. FIFO giữ thứ tự trong từng `MessageGroupId`. Nếu thao tác theo từng tài khoản cần tuần tự, dùng group theo tài khoản để các tài khoản khác tiếp tục chạy. Một group chung khiến message lỗi ở đầu chặn các message sau cùng group trong lúc đang ẩn. Chuyển message lỗi sang DLQ mở đường cho message sau, vì vậy cần xem việc bỏ qua có phá quy tắc nghiệp vụ về thứ tự không. [FIFO deduplication](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html) · [Visibility theo message group](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)

### 2.3 SNS giao theo nhánh, SQS giao trong một nhánh

Hai worker tính phí đọc chung một queue vì chúng chia việc của cùng một nhóm. Nhánh kiểm toán cần bản riêng nên producer publish lên **topic**, nơi SNS chuyển mỗi bản sao đến một subscription phù hợp. Mỗi queue có hàng tồn riêng, vì vậy số dòng kiểm toán chỉ phản ánh những gì đã xử lý ở nhánh đó.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 263" role="img" aria-labelledby="hub20-fan-t hub20-fan-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub20-fan-t">Một lần publish tạo bản riêng cho hai hàng đợi</title>
<desc id="hub20-fan-d">Topic giao cùng mã export vào queue phí và queue kiểm toán. Hai worker phí cạnh tranh đọc một queue. Worker kiểm toán đọc queue riêng.</desc>
<defs><marker id="hub20-fan-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="currentColor"/></marker></defs>
<g fill="none" stroke="currentColor" marker-end="url(#hub20-fan-arr)"><path d="M155 60 V80 H116 V104"/><path d="M345 60 V80 H384 V104"/><path d="M115 172 V190 H59 V214"/><path d="M115 172 V190 H174 V214"/><path d="M384 172 V214"/></g>
<g stroke="currentColor"><rect x="113" y="15" width="274" height="45" rx="8" fill="#3b82f6" fill-opacity="0.15"/><rect x="16" y="107" width="200" height="65" rx="8" fill="#14b8a6" fill-opacity="0.15"/><rect x="284" y="107" width="200" height="65" rx="8" fill="#8b5cf6" fill-opacity="0.15"/><rect x="85" y="141" width="62" height="24" rx="4" fill="none"/><rect x="353" y="141" width="62" height="24" rx="4" fill="none"/><rect x="13" y="217" width="92" height="33" rx="6" fill="none"/><rect x="128" y="217" width="92" height="33" rx="6" fill="none"/><rect x="321" y="217" width="126" height="33" rx="6" fill="none"/></g>
<g text-anchor="middle"><text x="250" y="43">SNS · Publish export-418</text><text x="116" y="131">SQS tính phí</text><text x="384" y="131">SQS kiểm toán</text><text x="116" y="158" font-size="14">418</text><text x="384" y="158" font-size="14">418</text><text x="59" y="239">Phí A</text><text x="174" y="239">Phí B</text><text x="384" y="239">Kiểm toán</text></g>
</svg>

Nếu chỉ tính phí khi `plan=paid`, gắn filter trên subscription phí và giữ subscription kiểm toán nhận mọi bản. `MessageAttributes` mặc định đọc thuộc tính SNS, còn `MessageBody` đọc trường trong body JSON. Chọn scope theo chỗ producer đặt `plan`. AWS ghi thay đổi filter có thể mất tới 15 phút để áp dụng (tra ngày 30/11/2026). Sau đó thử một message đáng nhận và một message đáng bỏ. Bật raw delivery nếu consumer cần body gốc, thay vì đọc nó từ phong bì JSON của SNS. [SNS subscription filter](https://docs.aws.amazon.com/sns/latest/dg/sns-subscription-filter-policies.html) · [SNS raw delivery](https://docs.aws.amazon.com/sns/latest/dg/sns-large-payload-raw-message-delivery.html)

## 3. Con số và một phép tính thử

Trong một giờ rỗng, 8 worker mỗi bên giữ một lượt receive tại một thời điểm. So short poll một lần mỗi giây với long poll đợi hết 20 giây. Bỏ qua độ trễ mạng và các API khác. Dùng giá Standard tại Virginia trước ưu đãi. [SQS pricing](https://aws.amazon.com/sqs/pricing/)

```text
Short poll: 8 × 3.600 / 1  = 28.800 lượt receive rỗng
Long poll:  8 × 3.600 / 20 =  1.440 lượt receive rỗng
Giảm: 27.360 × 0,40 / 1.000.000 = 0,010944 USD cho giờ đó
```

> **Suy luận.** Đây là phép tính cho giờ rỗng. Khi message tới trước hạn chờ, số receive phụ thuộc nhịp việc và cách batch. Giá tra ngày 30/11/2026, cộng vào dự toán cùng số lần send, delete và các thao tác khác. [SQS pricing](https://aws.amazon.com/sqs/pricing/)

## 4. Làm tay

Bật budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù 100 request SQS Standard và 10 request SNS Standard tại `us-east-1`, payload dưới 1 KiB. Tính trước ưu đãi cho request: `100 × 0,40 / 1.000.000 + 10 × 0,50 / 1.000.000 = 0,000045 USD` theo giá tra ngày 30/11/2026. Cộng thêm phí chuyển dưới 2 KiB qua SNS, kể cả trong cùng Region. Dùng sandbox, Bash, AWS CLI v2, `jq` và `sqlite3`. [SQS pricing](https://aws.amazon.com/sqs/pricing/) · [SNS pricing](https://aws.amazon.com/sns/pricing/)

### 4.1 Dựng hai nhánh

Thay `sandbox` bằng profile của bạn. Kiểm số account rồi chạy từng khối trong cùng một Bash. Visibility của queue phí là 8 giây để tái hiện ca lỗi trong vài giây.

```bash
export AWS_PROFILE=sandbox
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
aws sts get-caller-identity
```

```bash
PREFIX="hub20-$(date +%s)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/$PREFIX.XXXXXX")
TOPIC=$(aws sns create-topic --name "$PREFIX-export" \
  --query TopicArn --output text)
BILL=$(aws sqs create-queue --queue-name "$PREFIX-billing" \
  --attributes VisibilityTimeout=8 --query QueueUrl --output text)
AUDIT=$(aws sqs create-queue --queue-name "$PREFIX-audit" \
  --query QueueUrl --output text)
sleep 2

for queue in "$BILL" "$AUDIT"; do
  arn=$(aws sqs get-queue-attributes --queue-url "$queue" \
    --attribute-names QueueArn --query Attributes.QueueArn --output text)
  jq -n --arg q "$arn" --arg t "$TOPIC" '{
    Policy: ({Version:"2012-10-17",Statement:[{
      Effect:"Allow",Principal:{Service:"sns.amazonaws.com"},
      Action:"sqs:SendMessage",Resource:$q,Condition:{ArnEquals:{"aws:SourceArn":$t}}
    }]} | tojson)
  }' > "$WORK/attributes.json"
  aws sqs set-queue-attributes --queue-url "$queue" \
    --attributes "file://$WORK/attributes.json"
  aws sns subscribe --topic-arn "$TOPIC" --protocol sqs \
    --notification-endpoint "$arn" --attributes RawMessageDelivery=true \
    --query SubscriptionArn --output text >> "$WORK/subscriptions"
done
```

Cho phép đúng topic gửi vào từng queue. Chờ 60 giây cho queue policy lan truyền trước khi publish. Hàm đọc thử tối đa ba lượt poll, mỗi lượt chờ đến 12 giây. [CreateQueue](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_CreateQueue.html) · [SetQueueAttributes](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/APIReference/API_SetQueueAttributes.html)

```bash
receive_one() {
  local q="$1" dest="$2" attempt
  for attempt in 1 2 3; do
    aws sqs receive-message --queue-url "$q" --wait-time-seconds 12 \
      --max-number-of-messages 1 --message-system-attribute-names ApproximateReceiveCount \
      --output json > "$dest" || return 1
    jq -e '.Messages | length == 1' "$dest" >/dev/null && return 0
  done
  printf 'Không nhận được message từ %s\n' "$q" >&2
  return 1
}
sleep 60
aws sns publish --topic-arn "$TOPIC" --message '{"export_id":"export-418"}'
receive_one "$AUDIT" "$WORK/audit.json" &&
  jq -r '.Messages[0].Body' "$WORK/audit.json"
```

### 4.2 Ghi sổ hai lần sau một lượt publish

Lưu hai lần nhận ra hai file để so ID, số lần nhận và handle. Sau khi A nhận, chờ qua visibility 8 giây rồi để B nhận trước khi cả hai ghi sổ.

```bash
write_fee() {
  local message="$1" sql="$2" id
  id=$(jq -er '.Messages[0].Body | fromjson | .export_id |
    select(. == "export-418")' "$message") || return 1
  sqlite3 -cmd '.parameter init' -cmd ".parameter set @export_id '$id'" \
    "$WORK/billing.db" "$sql"
}
sqlite3 "$WORK/billing.db" 'CREATE TABLE fee (export_id TEXT NOT NULL);'
receive_one "$BILL" "$WORK/a.json" &&
  sleep 9 &&
  receive_one "$BILL" "$WORK/b.json" &&
  jq -es '.[0].Messages[0] as $a | .[1].Messages[0] as $b |
    ($a.MessageId == $b.MessageId) and ($a.ReceiptHandle != $b.ReceiptHandle) and
    ([$a.Body,$b.Body] | all(fromjson.export_id == "export-418"))' \
    "$WORK/a.json" "$WORK/b.json" &&
  write_fee "$WORK/a.json" 'INSERT INTO fee VALUES (@export_id);' &&
  write_fee "$WORK/b.json" 'INSERT INTO fee VALUES (@export_id);' &&
  sqlite3 "$WORK/billing.db" 'SELECT COUNT(*) FROM fee;'
```

Mỗi lần ghi truyền mã từ body vào tham số SQL. Kỳ vọng hai dòng sổ. In `jq '.Messages[0] | {MessageId, Attributes, Body}' "$WORK/a.json" "$WORK/b.json"` để xem dấu vết nhận lại. Giữ thứ tự commit rồi xoá và tìm cách sửa lần ghi thứ hai.

### 4.3 Sửa ghi sổ và xác nhận queue

<details>
<summary>Mở sau khi đã giải thích được vì sao có hai dòng</summary>

Đặt khoá duy nhất, rồi mô phỏng lại hai lần commit tại một bảng thử mới. Bảng dùng riêng một loại hiệu ứng nên khoá chỉ cần `export_id`. Lần ghi thứ hai xử lý đúng xung đột khoá và giữ bản ghi đầu.

```bash
sqlite3 "$WORK/billing.db" 'CREATE TABLE fixed_fee (export_id TEXT PRIMARY KEY NOT NULL);'
for message in "$WORK/a.json" "$WORK/b.json"; do
  write_fee "$message" 'INSERT INTO fixed_fee VALUES (@export_id) ON CONFLICT(export_id) DO NOTHING;'
done
sqlite3 "$WORK/billing.db" 'SELECT COUNT(*) FROM fixed_fee;'
```

Kỳ vọng một dòng sổ. Nhận lại message để lấy handle mới rồi xác nhận đúng body trước khi xoá.

```bash
receive_one "$BILL" "$WORK/latest.json" &&
  handle=$(jq -er '.Messages[0] | select((.Body | fromjson).export_id == "export-418")
    | .ReceiptHandle' "$WORK/latest.json") &&
  aws sqs delete-message --queue-url "$BILL" --receipt-handle "$handle"
```

</details>

Dọn subscription trước topic và queue. Xoá queue kiểm toán cũng xoá message lab còn trong đó. Giữ nguyên các biến từ phiên vừa chạy.

```bash
while IFS= read -r sub; do
  aws sns unsubscribe --subscription-arn "$sub"
done < "$WORK/subscriptions"
aws sns delete-topic --topic-arn "$TOPIC"
aws sqs delete-queue --queue-url "$BILL"
aws sqs delete-queue --queue-url "$AUDIT"
rm -f "$WORK"/{attributes.json,subscriptions,audit.json,a.json,b.json,latest.json,billing.db}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao tăng long poll từ 2 lên 20 giây không giải quyết lần ghi phí thứ hai?**

<details>
<summary>Đáp án</summary>

Long poll điều khiển một lượt đợi nhận. Message đủ điều kiện giao lại sau khi hết visibility, nên lượt đợi có thể trả ngay lúc đó. Kéo dài visibility theo thời gian xử lý và bảo vệ commit bằng khoá nghiệp vụ giải quyết hai phần khác nhau của ca này.

</details>

**2. Vì sao phải giữ khoá ghi phí cả khi redrive sau khi vừa sửa parser?**

<details>
<summary>Đáp án</summary>

Một lượt trước có thể đã commit rồi mới lỗi ở bước xác nhận. Consumer phải dùng mã việc để nhận ra lần commit cũ kể cả khi message đi qua DLQ, vì redrive tạo message có ID mới.

</details>

**3. Vì sao nhánh tính phí có thể ghi hai dòng dù nhánh kiểm toán chỉ ghi một dòng?**

<details>
<summary>Đáp án</summary>

SNS tạo một bản cho mỗi nhánh. Sau đó, từng queue tự quyết định khi nào được giao lại. Nhánh phí hết visibility trước khi có lệnh xoá, còn nhánh kiểm toán xử lý theo nhịp riêng.

</details>

**Ôn lại — Bài 18. Vì sao cần đưa trạng thái cần truy vấn vào khoá của GSI thay vì đọc nhiều item rồi lọc?**

<details>
<summary>Đáp án</summary>

Điều kiện khoá giới hạn tập item được đọc ngay từ đầu. Filter loại item sau bước đọc, nên lượng dữ liệu đã đọc có thể lớn hơn kết quả ứng dụng nhận về.

</details>

## 6. Đi sâu

- [[13-decoupling]] — Đọc khi cần chọn giữa queue, topic, bus và stream theo yêu cầu của hệ thống.
- [[msg-02-delivery-semantics]] — Đọc khi thiết kế hợp đồng xác nhận giữa producer, broker và consumer trong nhiều hệ thống messaging.
- [[ds-21-idempotency]] — Đọc khi một hiệu ứng đi qua cơ sở dữ liệu và API bên ngoài để thiết kế khoá và lưu trạng thái phù hợp.
- [[be-04-async-jobs]] — Đọc khi worker còn cần backpressure, retry có giới hạn và outbox để bảo toàn ý định phát việc.

→ **Bài 21 — EventBridge và Step Functions** — Theo dõi chỗ giao sự kiện kết thúc và chỗ chuỗi xử lý nhiều bước bắt đầu.
