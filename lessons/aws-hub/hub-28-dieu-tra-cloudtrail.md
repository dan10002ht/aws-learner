# Bài 28 — Điều tra bằng CloudTrail

## 1. Tình huống

Phòng số 3 của triển lãm mang nhãn tiếng Việt, nhưng tai nghe lại phát bản giới thiệu mặc định. Tệp tiếng Việt vẫn mở được, nhưng bảng định tuyến DynamoDB thiếu hàng `room-03` dùng để chọn bản phát. Khoảng 14:20–14:30 UTC vừa có một lượt đồng bộ từ máy dựng và một lượt chỉnh cấu hình triển lãm. Sau khi điền lại tuyến phát, bạn sẽ dựa vào dấu vết nào để xác định lời gọi đã xoá hàng?

## ⏸ Dừng lại — đoán trước

Bạn cần tìm bằng chứng về lần xoá một **item** trong bảng. Mở ở đâu trước?

- A. Tìm `DeleteItem` trong Event history của Region chứa bảng, lọc theo khoảng giờ sự cố.
- B. Kiểm tra bộ lọc ghi log có bao phủ API và key đó vào lúc xảy ra sự cố, rồi tìm trong đích nhận log tương ứng.
- C. Tìm `UpdateTimeToLive` trong Event history và dùng danh tính ở đó làm người thực hiện lần xoá.

## 2. Cơ chế

### 2.1 Kiểm phạm vi ghi trước khi gõ câu truy vấn

Chọn **B**. `DeleteItem` trên hàng `room-03` là **data event**, tức sự kiện thao tác trên dữ liệu. `DeleteTable` và `UpdateTimeToLive` quản lý bảng nên là **management event**, theo ranh giới đã gặp ở **Bài 1 — AWS là một đống API**.

Như **Bài 2 — Dựng account an toàn**, Event history dùng để tra sự kiện quản lý. Một bản ghi bật TTL cho biết ai sửa cấu hình hết hạn, còn các lần DynamoDB tự xoá theo TTL không được CloudTrail ghi lại.

Để trail giữ đúng lần xoá cần điều tra, chọn nhóm `Data` với kiểu `AWS::DynamoDB::Table`, tên `DeleteItem` và ARN của bảng. Nếu app xoá qua `BatchWriteItem`, phạm vi ghi cũng cần bao phủ API đó.

> **Nguồn.** Event history giữ 90 ngày management event theo Region. Data event cần cấu hình để ghi và có thể lọc theo loại tài nguyên, ARN và tên API. [Event history](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html) · [DynamoDB và CloudTrail](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/logging-using-cloudtrail.html)

<svg viewBox="0 0 490 174" role="img" aria-labelledby="hub28-r-t hub28-r-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub28-r-t">Hai đường tìm dấu vết</title>
<desc id="hub28-r-d">Tạo bảng đi vào Event history. Bộ lọc lab đưa lần xoá hàng vào S3.</desc>
<defs><marker id="hub28-r-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"><rect x="15" y="20" width="135" height="48" rx="8"/><rect x="332" y="20" width="143" height="48" rx="8"/></g>
<g fill="#10b981" fill-opacity=".14" stroke="#10b981"><rect x="15" y="104" width="135" height="48" rx="8"/><rect x="332" y="104" width="143" height="48" rx="8"/></g>
<g fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub28-r-arrow)"><path d="M154 44H326"/><path d="M154 128H326"/></g>
<g fill="currentColor" font-size="15" text-anchor="middle"><text x="82" y="49">CreateTable</text><text x="403" y="49">Event history</text><text x="82" y="133">DeleteItem</text><text x="403" y="133">File log S3</text><text x="242" y="34">management</text><text x="242" y="118">data qua bộ lọc</text></g>
</svg>

Đọc lịch sử `PutEventSelectors`, `StartLogging` và `StopLogging` để xác định phạm vi lúc 14:24. Bộ lọc thêm lúc 15:00 chỉ có hiệu lực cho sự kiện về sau.

### 2.2 Từ một lời gọi đến một kết luận có bằng chứng

Bộ `eventSource`, `eventName` và `eventTime` giúp khoanh lời gọi trước khi đọc tên bảng và key trong `requestParameters`. Nếu có `errorCode` như `AccessDenied`, bản ghi cho biết ai đã thử. Với lần gọi thành công, log ứng dụng có thể xác nhận hàng có tồn tại trước khi xoá. `eventID` định danh bản ghi CloudTrail, còn `requestID` cùng giờ UTC giúp tìm chính lời gọi ấy trong log client.

`userIdentity.arn` cho biết danh tính trực tiếp dùng để gọi. Với phiên role như **Bài 6 — Role và STS**, `userIdentity.sessionContext.sessionIssuer.arn` chỉ role phát hành phiên. Nếu hệ thống điền `sourceIdentity` khi cấp phiên, dùng trường này cùng tên phiên và UTC để đối chiếu với log cấp phiên. IP của một NAT dùng chung chỉ thu hẹp được đường mạng.

> **Nguồn.** AWS mô tả `requestID`, `eventID`, `errorCode` và cách CloudTrail ghi `sessionIssuer` trong sự kiện của phiên role. [Trường trong bản ghi CloudTrail](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html) · [Danh tính](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html)

#### ⏸ Dừng lại — đoán trước

Bạn tìm được một bản ghi `DeleteItem` trên đúng bảng và key lúc 14:24 UTC, không có `errorCode`. `userIdentity.arn` kết thúc bằng `assumed-role/ExhibitSync/console-44`, còn phòng triển lãm có hai nhóm dùng chung role `ExhibitSync`. Bạn ghi kết luận ở mức nào?

- A. Ghi nhóm sở hữu role thực hiện việc xoá, dựa vào phần `sessionIssuer` của event.
- B. Ghi nhân viên có IP khớp `sourceIPAddress` thực hiện việc xoá, dựa vào log của NAT dùng chung.
- C. Ghi đúng phiên role, API, key và giờ, rồi đối chiếu nguồn cấp phiên hoặc log job trước khi gán tên người.

Chọn **C**. Phiên `console-44` cho bạn một đầu mối để hỏi đội làm đồng bộ. Nếu chưa nối được nó với log cấp phiên hoặc lịch sử chạy của job, để danh tính con người ở trạng thái chưa xác định.

<svg viewBox="0 0 490 192" role="img" aria-labelledby="hub28-i-t hub28-i-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub28-i-t">Hai phiên dùng chung role</title>
<desc id="hub28-i-d">Bản ghi xoá chỉ nối với console-44. Danh tính người dùng phiên cần bằng chứng riêng.</desc>
<defs><marker id="hub28-i-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"><rect x="10" y="61" width="124" height="50" rx="8"/><rect x="174" y="18" width="130" height="50" rx="8"/><rect x="174" y="108" width="130" height="50" rx="8"/></g>
<rect x="346" y="18" width="133" height="50" rx="8" fill="#10b981" fill-opacity=".14" stroke="#10b981"/>
<g fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub28-i-arrow)"><path d="M137 72L168 48"/><path d="M137 101L168 129"/><path d="M309 43H341"/></g>
<g fill="currentColor" text-anchor="middle" font-size="15"><text x="72" y="92">ExhibitSync</text><text x="239" y="48">console-44</text><text x="239" y="138">scheduler-18</text><text x="413" y="48">Xoá room-03</text><text x="72" y="135">role</text><text x="239" y="182">phiên</text><text x="413" y="90">event 14:24 UTC</text></g>
</svg>

> **Suy luận.** Nếu log job cũng chứa đúng `requestID` ở cùng dịch vụ và mốc giờ, bạn có căn cứ nối API call với lần chạy. Để biết lần chạy do người bấm hay theo lịch, tiếp tục kiểm nguồn kích hoạt job.

### 2.3 Quét đúng lát log bằng Athena

Athena dùng bảng ngoài trỏ tới file log ở S3. Bộ đọc CloudTrail tách mỗi phần tử trong `Records` thành một dòng. Dùng `json_extract_scalar` để so chính xác `tableName` và `json_extract` để đọc cấu trúc `key`. Mẫu AWS cho thấy `DeleteItem` ghi cả tên bảng và key. [Bản ghi DynamoDB mẫu](https://aws.amazon.com/blogs/database/amazon-dynamodb-now-supports-audit-logging-and-monitoring-using-aws-cloudtrail/)

Có hai lớp lọc khác nhau. Đường dẫn S3 hoặc partition cắt tập **file cần đọc**. Điều kiện SQL trên `eventtime` và `key` cắt **dòng trong những file ấy**. Lab trỏ thẳng tới một Region của một trail nhỏ. Với kho log dài hạn, khai partition theo Region, năm, tháng và ngày giao log, rồi lấy đủ các thư mục quanh cửa sổ điều tra. Lời gọi sát nửa đêm UTC có thể xuất hiện trong thư mục ngày sau. `LIMIT 10` đặt số dòng trả về, vì vậy hãy đọc số byte quét trong thống kê Athena.

Với CloudTrail Lake, kiểm event data store đã nạp đúng loại event, rồi lọc theo API, giờ và tài nguyên bằng query editor. AWS thông báo Lake đóng với khách hàng mới từ 31/05/2026, còn khách hàng hiện hữu vẫn dùng được.

> **Nguồn.** AWS có mẫu bảng Athena với `CloudTrailInputFormat` và các partition Region/ngày. Tài liệu CloudTrail Lake ghi rõ điều kiện khách hàng mới. [Athena — tạo bảng CloudTrail](https://docs.aws.amazon.com/athena/latest/ug/create-cloudtrail-table.html) · [CloudTrail Lake](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake.html)

## 3. Con số và một phép tính thử

Giả sử mỗi partition ngày có 800 MB log. Ca sự cố sát nửa đêm UTC cần hai partition. Một truy vấn chỉ lọc `eventtime` trên bảng đầy đủ lại quét cả 30 ngày. Áp giá Athena SQL 5 USD/TB ngày 30/11/2026. [Giá Amazon Athena](https://aws.amazon.com/athena/pricing/)

```text
TB quét nếu lấy 30 ngày = 30 × 800 MB ÷ 1.000.000 = 0,024 TB
TB quét nếu lấy 2 ngày  =  2 × 800 MB ÷ 1.000.000 = 0,0016 TB
Tiền quét tương ứng     = 0,024 × 5 và 0,0016 × 5 = 0,12 và 0,008 USD
Chênh lệch cho 40 lượt điều tra có cùng dạng = (0,12 − 0,008) × 40 = 4,48 USD
```

> **Suy luận.** Đây là tiền quét, chưa cộng S3 và nạp log. Athena áp sàn 10 MB cho một SELECT, dù file chỉ vài KB.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù dưới 0,01 USD ở `us-east-1`. Một data event tốn `0,10 ÷ 100.000 = 0,000001 USD`. SELECT 10 MB tốn `10 ÷ 1.000.000 × 5 = 0,00005 USD`. Ba lượt ghi và hai lượt đọc mạnh DynamoDB với item dưới 1 KB tốn `(3 × 0,625 + 2 × 0,125) ÷ 1.000.000 = 0,000002125 USD`. S3 khoảng 0,000563 USD với 100 PUT/LIST, 100 GET và 1 MB giữ cả tháng. Giá tra 30/11/2026. [CloudTrail](https://aws.amazon.com/cloudtrail/pricing/) · [Athena](https://aws.amazon.com/athena/pricing/) · [S3](https://aws.amazon.com/s3/pricing/) · [DynamoDB](https://aws.amazon.com/dynamodb/pricing/on-demand/)

Dùng Bash, AWS CLI v2 và `jq`. Dành 20–30 phút. Sandbox cần quyền DynamoDB, CloudTrail, S3, Athena và Glue.

### 4.1 Dựng đích ghi và giới hạn event

Tạo bảng và bucket. `aws:SourceArn` giới hạn quyền giao log vào đúng trail.

```bash
export AWS_PROFILE=sandbox
aws sts get-caller-identity
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
export AWS_PAGER=""
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub28-XXXXXXXX") || exit 1
TAG=$(basename "$WORK" | tr '[:upper:]' '[:lower:]')
ROOMS="$TAG-rooms"
ROOMS_ARN="arn:aws:dynamodb:us-east-1:$ACCOUNT:table/$ROOMS"
LOGS="$TAG-logs-$ACCOUNT"
DB=$(printf '%s' "$TAG" | tr '-' '_')
TRAIL_ARN="arn:aws:cloudtrail:us-east-1:$ACCOUNT:trail/$TAG"
KEY='{"room":{"S":"room-03"}}'
ITEM='{"room":{"S":"room-03"},"audio":{"S":"vi.ogg"}}'
LOG_PREFIX="s3://$LOGS/AWSLogs/$ACCOUNT/CloudTrail/us-east-1/"

aws dynamodb create-table --table-name "$ROOMS" --billing-mode PAY_PER_REQUEST \
  --attribute-definitions AttributeName=room,AttributeType=S \
  --key-schema AttributeName=room,KeyType=HASH
aws dynamodb wait table-exists --table-name "$ROOMS"
aws s3api create-bucket --bucket "$LOGS"
aws s3api wait bucket-exists --bucket "$LOGS"
jq -n --arg b "arn:aws:s3:::$LOGS" --arg a "$ACCOUNT" --arg t "$TRAIL_ARN" '
  {Version:"2012-10-17",Statement:[
    {Effect:"Allow",Principal:{Service:"cloudtrail.amazonaws.com"},
     Action:"s3:GetBucketAcl",Resource:$b,
     Condition:{StringEquals:{"aws:SourceArn":$t}}},
    {Effect:"Allow",Principal:{Service:"cloudtrail.amazonaws.com"},
     Action:"s3:PutObject",Resource:($b+"/AWSLogs/"+$a+"/*"),
     Condition:{StringEquals:{"aws:SourceArn":$t,
                              "s3:x-amz-acl":"bucket-owner-full-control"}}}
  ]}' > "$WORK/bucket.json"
aws s3api put-bucket-policy --bucket "$LOGS" --policy "file://$WORK/bucket.json"
aws cloudtrail create-trail --name "$TAG" --s3-bucket-name "$LOGS" \
  --no-include-global-service-events --no-is-multi-region-trail
jq -n --arg arn "$ROOMS_ARN" '
  [{Name:"RoomDeletes",FieldSelectors:[
    {Field:"eventCategory",Equals:["Data"]},
    {Field:"resources.type",Equals:["AWS::DynamoDB::Table"]},
    {Field:"eventName",Equals:["DeleteItem"]},
    {Field:"resources.ARN",Equals:[$arn]}
  ]}]' > "$WORK/selectors.json"
aws cloudtrail put-event-selectors --trail-name "$TAG" \
  --advanced-event-selectors "file://$WORK/selectors.json"
aws cloudtrail start-logging --name "$TAG"
aws cloudtrail get-trail-status --name "$TAG" --query '{On:IsLogging,Error:LatestDeliveryError}'
```

File log tới trung bình sau khoảng 5 phút. [Chính sách bucket](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/create-s3-bucket-policy-for-cloudtrail.html) · [Thời gian giao file](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/get-and-view-cloudtrail-log-files.html)

### 4.2 Làm mất tuyến phát rồi truy dấu phiên đã gọi

Tạo tuyến phát rồi dùng `ALL_OLD` để thấy hàng vừa mất. Đọc mạnh ngay sau lần xoá sẽ thấy hàng vắng. Sau đó đối chiếu Event history và file log do trail giao.

```bash
sleep 60
aws dynamodb put-item --table-name "$ROOMS" --item "$ITEM"
SINCE=$(date -u +%Y-%m-%dT%H:%M:%SZ)
aws dynamodb delete-item --table-name "$ROOMS" --key "$KEY" --return-values ALL_OLD
aws dynamodb get-item --table-name "$ROOMS" --key "$KEY" --consistent-read

aws cloudtrail lookup-events --lookup-attributes "AttributeKey=ResourceName,AttributeValue=$ROOMS" \
  --query "Events[?EventName=='CreateTable'].EventId"
aws cloudtrail lookup-events --start-time "$SINCE" \
  --lookup-attributes AttributeKey=EventName,AttributeValue=DeleteItem \
  --query 'Events[].EventId' --output json
```

Truy vấn thứ hai trả `[]` vì `DeleteItem` là data event. Tìm lần xoá trong file trail.

```bash
FOUND=0
for ((attempt=1; attempt<=18; attempt++)); do
  FOUND=$(aws s3api list-objects-v2 --bucket "$LOGS" --no-paginate \
    --prefix "AWSLogs/$ACCOUNT/CloudTrail/us-east-1/" --query KeyCount --output text)
  if [ "$FOUND" -gt 0 ] 2>/dev/null; then break; fi
  sleep 30
done
printf 'Delivered files: %s\n' "$FOUND"
```

Khi file đã tới, tạo database Glue riêng cho lab. Workgroup ghi vào `queries/`, còn bảng đọc `AWSLogs/`. Nếu sau 9 phút vẫn thấy 0, kiểm trạng thái trail và bộ lọc.

```bash
aws glue create-database --database-input "Name=$DB"
aws athena create-work-group --name "$TAG" \
  --configuration "EnforceWorkGroupConfiguration=true,ResultConfiguration={OutputLocation=s3://$LOGS/queries/}"
run_sql() {
  local id state attempt
  id=$(aws athena start-query-execution --work-group "$TAG" \
    --query-execution-context "Catalog=AwsDataCatalog,Database=$DB" \
    --query-string "$1" --query QueryExecutionId --output text) || return 1
  for ((attempt=1; attempt<=30; attempt++)); do
    state=$(aws athena get-query-execution --query-execution-id "$id" \
      --query QueryExecution.Status.State --output text) || return 1
    case "$state" in
      SUCCEEDED) printf '%s\n' "$id"; return 0 ;;
      FAILED|CANCELLED)
        aws athena get-query-execution --query-execution-id "$id" \
          --query QueryExecution.Status.StateChangeReason --output text >&2
        return 1 ;;
    esac
    sleep 2
  done
  aws athena stop-query-execution --query-execution-id "$id"
  return 1
}

run_sql "$(cat <<SQL
CREATE EXTERNAL TABLE $DB.events (
  eventtime string, eventname string, eventsource string,
  requestparameters string, errorcode string, requestid string,
  useridentity struct<arn:string,sessioncontext:struct<sessionissuer:struct<arn:string>>>
)
ROW FORMAT SERDE 'org.apache.hive.hcatalog.data.JsonSerDe'
STORED AS INPUTFORMAT 'com.amazon.emr.cloudtrail.CloudTrailInputFormat'
OUTPUTFORMAT 'org.apache.hadoop.hive.ql.io.HiveIgnoreKeyTextOutputFormat'
LOCATION '$LOG_PREFIX'
SQL
)"
```

<details>
<summary>Lời giải truy vấn và phục hồi</summary>

Đối chiếu cột `item_key` với `room-03`. Lưu ARN và mã request rồi khôi phục tuyến phát.

```bash
QID=$(run_sql "$(cat <<SQL
SELECT eventtime, useridentity.arn AS caller,
       useridentity.sessioncontext.sessionissuer.arn AS issuer,
       json_format(json_extract(requestparameters,'$.key')) AS item_key,
       errorcode, requestid
FROM $DB.events
WHERE eventsource = 'dynamodb.amazonaws.com'
  AND eventname = 'DeleteItem'
  AND from_iso8601_timestamp(eventtime) >= from_iso8601_timestamp('$SINCE')
  AND json_extract_scalar(requestparameters,'$.tableName') = '$ROOMS'
ORDER BY eventtime
SQL
)") && aws athena get-query-results --query-execution-id "$QID" \
  --query 'ResultSet.Rows[].Data' --output json

aws dynamodb put-item --table-name "$ROOMS" --item "$ITEM"
aws dynamodb get-item --table-name "$ROOMS" --key "$KEY" --consistent-read
```

</details>

> **Chưa đo.** Thời gian giao log và kết quả SQL cần xác nhận trên sandbox.

### 4.3 Dọn cấu hình trước, rồi xoá dữ liệu mẫu

Dừng trail trước khi dọn bucket.

```bash
aws cloudtrail stop-logging --name "$TAG"
aws cloudtrail delete-trail --name "$TAG"
run_sql "DROP TABLE IF EXISTS $DB.events" && aws glue delete-database --name "$DB"
aws athena delete-work-group --work-group "$TAG" --recursive-delete-option
aws dynamodb delete-table --table-name "$ROOMS"
aws dynamodb wait table-not-exists --table-name "$ROOMS"
aws s3 rb "s3://$LOGS" --force
rm -r "$WORK"
```

## 5. Tự kiểm

**1. Vì sao tìm đúng Region và đúng giờ trong Event history vẫn chưa thấy lần xoá tuyến phát?**

<details>
<summary>Đáp án</summary>

Vì lệnh xoá hàng DynamoDB là data event. Tìm ở bucket log của trail hoặc event data store đã thu data event của đúng tài nguyên trước mốc sự cố. Có thể dùng Event history để lần theo thay đổi cấu hình ghi log.

</details>

**2. Vì sao một ARN phiên role và một IP dùng chung chưa đủ để viết tên người xoá?**

<details>
<summary>Đáp án</summary>

ARN cho biết phiên đã ký request. Người và job có thể cùng lấy phiên từ role ấy rồi đi qua cùng NAT. Hãy đối chiếu nguồn cấp phiên với log job hoặc log xác thực, dùng giờ và request ID đã ghi để tránh nối nhầm lượt gọi.

</details>

**3. Vì sao thêm `LIMIT 1` vào truy vấn sự cố chưa thay cho chọn partition?**

<details>
<summary>Đáp án</summary>

`LIMIT` giới hạn tập trả về. Cột partition hoặc đường dẫn bảng giới hạn file Athena cần đọc, trước cả bước kiểm từng key. Kiểm số byte quét để xác nhận tác dụng của cách đặt điều kiện.

</details>

**Ôn lại — Bài 27. Vì sao alarm tăng tỉ lệ phát bản mặc định giúp thu hẹp cửa sổ điều tra nhưng chưa xác định được phiên gọi API xoá?**

<details>
<summary>Đáp án</summary>

Metric tổng hợp nhiều lượt phát trong một cửa sổ, thích hợp để tìm lúc lỗi bắt đầu. Lấy log hoặc trace của lượt lỗi để xác định key, rồi tìm hành động quản lý hoặc thao tác dữ liệu tương ứng trong CloudTrail.

</details>

## 6. Đi sâu

- [[ch3-04-detective-controls]] — Đọc khi cần thiết kế nơi giữ log tách khỏi account chạy ứng dụng hoặc kiểm tính toàn vẹn của file log.
- [[17-monitoring-governance]] — Đọc khi cần quyết định câu hỏi nào nên giao CloudTrail, CloudWatch hay AWS Config.
- [[ch3-03-data-protection]] — Đọc khi xây chính sách giữ bản sao và muốn giảm nguy cơ dữ liệu bị xoá vĩnh viễn.
- [[sre-04-incident-postmortem]] — Đọc khi cần biến các mốc có bằng chứng thành timeline để bàn giao và viết postmortem.

→ **Bài 29 — Quota và throttling** — Khi dịch vụ từ chối theo nhịp tải, kiểm quota đang áp dụng và cách ứng dụng gửi lại request.
