# Bài 15 — Lambda dưới nắp

## 1. Tình huống

“Cậu thấy 202 rồi, sao bản xem trước vẫn chưa có?” đồng nghiệp hỏi khi kiểm job `render-preview`. Job đã gửi 240 sự kiện, nhưng kho kết quả mới có 183 bản. Trong CloudWatch, cùng mã việc xuất hiện lại sau một phút và cả hai lượt đều dừng ở ngưỡng timeout một giây. Gọi đồng bộ với cùng dữ liệu cho HTTP 200, nhưng tệp CLI lưu lại chứa lỗi. Tín hiệu nào xác nhận kết quả, và ai quyết định thử lại?

## ⏸ Dừng lại — đoán trước

Bạn chọn bằng chứng nào để kết luận về lần gửi bất đồng bộ?

- A. Dựa vào 202 vì Lambda đã chạy handler trước khi trả API.
- B. Theo mã việc từ lúc được nhận tới log của từng lần chạy và bản ghi kết quả cuối.
- C. Gọi đồng bộ một lần rồi dùng HTTP 200 để chứng minh yêu cầu bất đồng bộ đã xong.
- D. Dựa vào số môi trường đang chạy vì mỗi môi trường chỉ nhận một sự kiện trong suốt vòng đời.

## 2. Cơ chế

### 2.1 Môi trường thực thi được cấp theo lần gọi đang chạy

Chọn **B**. Mã việc là số hiệu nghiệp vụ do phía gửi đặt, chẳng hạn mã của một bản xem trước cần tạo. Dùng mã này để gom các dòng log và phân biệt việc nhận sự kiện với việc xử lý xong. AWS request ID giúp ghép log runtime và có thể lặp qua các lần thử. Dùng mốc thời gian để tách các lượt đó.

Mỗi **execution environment** của Lambda mặc định xử lý một lần gọi tại một thời điểm. Khi cần môi trường mới, Lambda chuẩn bị runtime, chạy phần khởi tạo của function rồi runtime mới gọi handler. Độ trễ khi lần gọi phải đợi phần khởi tạo này là **cold start**. Sau khi handler trả kết quả, Lambda có thể giữ lại và đóng băng môi trường để dùng cho lần gọi sau. Lần tới dùng lại môi trường sẽ có sẵn những đối tượng đã tạo ở phạm vi module. Nếu một request tới trong khi môi trường đó vẫn bận, Lambda cần một môi trường rảnh khác hoặc phải cấp thêm theo giới hạn đang áp dụng.

Giữ SDK client ngoài handler để tận dụng lần dùng lại, và xử lý socket đã hết hạn trong lúc môi trường bị đóng băng. Dữ liệu dưới `/tmp` cũng có thể còn, kể cả sau khi Lambda reset runtime vì timeout. Dùng nó để cache file tạo lại được. Kết quả công việc cần đọc xuyên qua nhiều môi trường phải nằm ở kho bên ngoài.

> **Nguồn.** AWS mô tả các pha khởi tạo, invoke và reset, gồm cả lần init bị gộp vào invoke. Timeout làm pha invoke thất bại và môi trường được reset. [Vòng đời môi trường Lambda](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)

<svg viewBox="0 0 500 231" role="img" aria-labelledby="hub15-a-t hub15-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub15-a-t">Một môi trường qua hai lần chạy</title>
<desc id="hub15-a-d">Trên trục thời gian, lần gọi đầu có pha init rồi invoke. Môi trường được đóng băng trong khoảng trống, và lần gọi sau có thể dùng lại môi trường để vào invoke. Đây là sơ đồ định tính.</desc>
<defs><marker id="hub15-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<path d="M28 166 H473" stroke="currentColor" fill="none" marker-end="url(#hub15-a-arr)"/>
<text x="472" y="202" text-anchor="end">Thời gian →</text>
<path d="M29 65 V53 H247 V65 M363 65 V53 H461 V65" fill="none" stroke="currentColor"/>
<text x="138" y="40" text-anchor="middle">Lần gọi cần môi trường mới</text>
<text x="412" y="40" text-anchor="middle">Lần dùng lại</text>
<rect x="29" y="83" width="119" height="56" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/>
<rect x="148" y="83" width="99" height="56" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/>
<rect x="247" y="83" width="116" height="56" fill="none" stroke="currentColor" stroke-dasharray="5 4"/>
<rect x="363" y="83" width="98" height="56" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/>
<g text-anchor="middle"><text x="89" y="117">Init</text><text x="197" y="117">Invoke</text><text x="305" y="117">Đóng băng</text><text x="412" y="117">Invoke</text></g>
</svg>

Timeout là ngân sách một lần invoke, mặc định 3 giây theo tài liệu tra 30/11/2026. Đặt timeout của lời gọi ra ngoài thấp hơn thời gian còn lại để còn chỗ ghi nhận lỗi. Nếu một lần chạy ghi sang dịch vụ khác rồi timeout trước khi báo thành công, lần sau có thể ghi lại. Dùng mã việc ổn định và ràng buộc kiểm trùng với thao tác ghi bền vững. [Cấu hình timeout](https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html)

### 2.2 Chọn ngân sách số lượt chạy và đường mạng

**Concurrency** đếm lượt invoke đang chạy đồng thời. Ở tải đều, ước tính bằng tốc độ đến nhân thời gian chạy trung bình rồi đối chiếu `ConcurrentExecutions` và `Throttles`. Reserved concurrency giữ một phần quota Region cho function và đặt trần cho lượt đang chạy. Pool còn giữ socket từ lượt trước, nên đo thêm số kết nối ở database.

Provisioned concurrency khởi tạo trước môi trường trên version đã publish hoặc alias. Nếu dùng cùng reserved concurrency, phần provisioned nằm trong ngân sách reserved. Lượt vượt phần đã chuẩn bị vẫn có thể chạy on-demand nếu còn quota và phải đợi init. Đo spillover trước khi mua thêm phần giữ sẵn. [Lambda concurrency](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html) · [Lambda pricing](https://aws.amazon.com/lambda/pricing/)

Function mặc định ra Internet qua mạng Lambda quản lý. Khi gắn function vào VPC để tới database riêng, lưu lượng đi qua subnet và security group đã chọn. Public subnet ở **Bài 9 — VPC từ số 0** không tự mở đường ra Internet cho function. Để gọi API IPv4 công cộng, thường dùng private subnet có route qua NAT gateway. Nếu đích là dịch vụ AWS, xem endpoint ở **Bài 10 — Nối riêng tư**. Khi timeout xuất hiện ngay sau lần gắn VPC, kiểm đường ra tại lời gọi bị kẹt. [Truy cập Internet từ VPC](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc-internet.html)

#### ⏸ Dừng lại — đoán trước

Phía gửi đã thấy 202. Handler bắt đầu chạy rồi bị Lambda cắt ở mốc một giây. Tăng thời gian đọc response của phía gửi có làm lượt đó hoàn tất không?

- A. Có, vì 202 là kết quả trung gian và phía gửi vẫn giữ kết nối tới handler.
- B. Có, vì thời gian của handler do client quyết định qua socket.
- C. Không, vì phía gửi đã nhận kết quả nhận sự kiện và giới hạn một giây nằm trên lần invoke của Lambda.

### 2.3 Bên giữ sự kiện quyết định xử lý lại

Chọn **C**. API Invoke với `InvocationType=Event` nhận sự kiện vào hàng đợi bất đồng bộ do Lambda quản lý và trả 202. Đường chạy handler diễn ra sau đó. Nếu handler báo lỗi hoặc timeout, Lambda mặc định thử lại hai lần sau lần đầu, chờ khoảng một phút rồi khoảng hai phút giữa các lượt. Throttling và lỗi hệ thống đi theo nhánh khác. Lambda có thể đưa sự kiện lại vào hàng đợi với backoff trong cửa sổ tuổi sự kiện, mặc định tối đa sáu giờ cho các lỗi đó. Mốc thời gian là cấu hình và hành vi mặc định theo tài liệu tra 30/11/2026.

> **Nguồn.** Lambda nêu lịch thử lại riêng cho lỗi function và cho throttling hoặc lỗi hệ thống. Hàng đợi có thể giao trùng, và cùng request ID có thể đi qua nhiều lần thử. [Retry bất đồng bộ](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-error-handling.html) · [Runtime API](https://docs.aws.amazon.com/lambda/latest/dg/runtimes-api.html)

<step-flow>
<svg viewBox="0 0 500 300" role="img" aria-labelledby="hub15-b-t hub15-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="16" fill="currentColor">
<title id="hub15-b-t">Một sự kiện bất đồng bộ từ 202 tới bản ghi thất bại</title>
<desc id="hub15-b-d">Producer gửi sự kiện vào hàng đợi Lambda và nhận 202. Hàng đợi đưa sự kiện đến handler, Lambda thử lại sau timeout, rồi gửi bản ghi tới SQS khi hết lượt.</desc>
<defs><marker id="hub15-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><rect x="24" y="32" width="136" height="52" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="318" y="32" width="158" height="52" rx="9" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><path d="M160 45 H312" stroke="currentColor" marker-end="url(#hub15-b-arr)"/><path d="M318 72 H166" stroke="currentColor" marker-end="url(#hub15-b-arr)"/><g text-anchor="middle"><text x="92" y="63">Job gửi việc</text><text x="397" y="63">Hàng đợi Lambda</text><text x="239" y="33">Sự kiện</text><text x="239" y="95">202</text></g></g>
<g data-step="2"><rect x="318" y="218" width="158" height="52" rx="9" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="397" y="249" text-anchor="middle">Handler</text><path d="M416 84 V211" stroke="currentColor" marker-end="url(#hub15-b-arr)"/><text x="429" y="154">Invoke</text><path d="M343 217 V90" stroke="#f43f5e" stroke-dasharray="5 4" marker-end="url(#hub15-b-arr)"/></g>
<g data-step="2" data-until="2"><text x="334" y="163" text-anchor="end">Timeout → thử lại</text></g>
<g data-step="3"><rect x="24" y="108" width="136" height="52" rx="9" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="92" y="139" text-anchor="middle">SQS đích</text><path d="M318 84 Q300 134 166 134" stroke="currentColor" fill="none" marker-end="url(#hub15-b-arr)"/><text x="229" y="117" text-anchor="middle">Bản ghi lỗi</text><text x="334" y="163" text-anchor="end">Timeout · hết lượt</text></g>
</svg>
<step-note data-step="1">202 xác nhận sự kiện được nhận. Producer đã có thể kết thúc kết nối.</step-note>
<step-note data-step="2">Lambda vẫn giữ sự kiện để thử lại sau timeout theo cấu hình async.</step-note>
<step-note data-step="3">Khi hết lượt retry, Lambda gửi bản ghi thất bại tới SQS đã cấu hình.</step-note>
</step-flow>

Khi cần bằng chứng để điều tra sự kiện bị bỏ, `OnFailure` destination của async invoke chuyển **bản ghi invocation** tới đích đã cấu hình. Bản ghi chứa payload và nguyên nhân bỏ sự kiện. Dead-letter queue của Lambda async giữ sự kiện gốc làm message body và một số thuộc tính lỗi đi kèm. Khi thiếu bản ghi, kiểm `DestinationDeliveryFailures` và quyền gửi của execution role. Giới hạn quyền đọc đích vì record chứa payload. [Giữ bản ghi cho invoke bất đồng bộ](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async-retain-records.html)

Với `RequestResponse`, caller đợi kết quả. API có thể trả 200 khi handler đã được gọi nhưng handler lại thất bại. Đọc `FunctionError` và file payload trong phản hồi CLI. SDK hoặc service đứng trước có chính sách retry riêng, nên xác định ai sẽ thử lại trước khi quyết định gửi lại một công việc đã có thể tạo tác dụng phụ. SQS event source mapping đọc từ queue nguồn và xử lý lại theo vòng đời message ở **Bài 20 — SQS và SNS**. [Invoke đồng bộ](https://docs.aws.amazon.com/lambda/latest/dg/invocation-sync.html) · [Lambda với SQS](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html)

## 3. Con số và một phép tính thử

Giả sử producer gửi đều 80 sự kiện mỗi giây. Khi dịch vụ xử lý ảnh trả lời trong ngân sách, mỗi lượt chiếm môi trường trung bình 0,25 giây. Sau một thay đổi ở dịch vụ đó, thời gian chiếm môi trường lên 0,75 giây. Function đang có reserved concurrency 40. Ước tính số lượt bận với quan hệ AWS đưa ra giữa request rate và duration. [Ước lượng concurrency](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html)

```text
Trước thay đổi = 80 × 0,25 = 20 lượt bận trung bình
Sau thay đổi = 80 × 0,75 = 60 lượt bận cần thiết
Công suất ở trần 40, nếu mỗi lượt chiếm 0,75 giây = 40 ÷ 0,75 ≈ 53,3 lượt/giây
Tốc độ tồn thêm ở tải đều = 80 − 53,3 ≈ 26,7 sự kiện/giây
```

> **Suy luận.** Phép tính bỏ qua burst, cold start, giao lại và thời gian giữ sự kiện. Nó giải thích vì sao 202 tiếp tục xuất hiện trong lúc phần đã nhận nhưng chưa chạy có thể tăng. Để kiểm giả thuyết trên tải thật, đối chiếu `ConcurrentExecutions`, `Throttles` và `AsyncEventAge`. Nếu đang bị giữ bởi trần concurrency, tăng phần provisioned trong cùng trần vẫn chỉ cho phép tối đa 40 lượt bận. [Lambda concurrency](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html)

## 4. Làm tay

Bật budget alarm theo **Bài 2 — Dựng account an toàn**. Ước tính ở `us-east-1` trước free tier với dự phòng 10 lần chạy, 60 giây tính tiền cộng dồn ở 128 MB, 20 API request SQS và 0,00001 GB log. Tính `10 × 0,20/10⁶ + 60 × 0,125 × 0,0000166667 + 20 × 0,40/10⁶ + 0,00001 × 0,50 ≈ 0,00014 USD` cho request, thời lượng và log nhập vào. Giá tra 30/11/2026 cho Lambda x86, SQS Standard và CloudWatch Logs Standard. [Lambda](https://aws.amazon.com/lambda/pricing/) · [SQS](https://aws.amazon.com/sqs/pricing/) · [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)

### 4.1 Dựng function có giới hạn thời gian và chỗ nhận bản ghi lỗi

Mở Bash với profile sandbox có quyền dùng IAM, Lambda, SQS, CloudWatch Logs và `iam:PassRole` cho role lab. Cần AWS CLI v2, `jq`, `openssl` và `zip`. Đổi `sandbox` thành tên profile thử nghiệm và kiểm account trước khối tạo tài nguyên.

```bash
export AWS_PROFILE=sandbox
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
aws sts get-caller-identity
```

Handler giả lập việc kéo dài hai giây. SQS chỉ nhận bản ghi thất bại.

```bash
N="hub15-$(openssl rand -hex 4)"
WORK=$(mktemp -d "/tmp/$N.XXXXXX")
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
QUEUE=$(aws sqs create-queue --queue-name "$N" --query QueueUrl --output text)
QUEUE_ARN=$(aws sqs get-queue-attributes --queue-url "$QUEUE" \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
GROUP="/aws/lambda/$N"
aws logs create-log-group --log-group-name "$GROUP"
aws logs put-retention-policy --log-group-name "$GROUP" --retention-in-days 1

jq -n '{Version:"2012-10-17",Statement:[{Effect:"Allow",
  Principal:{Service:"lambda.amazonaws.com"},Action:"sts:AssumeRole"}]}' > "$WORK/trust.json"
jq -n --arg log "arn:aws:logs:us-east-1:$ACCOUNT:log-group:$GROUP:log-stream:*" \
  --arg queue "$QUEUE_ARN" '{Version:"2012-10-17",Statement:[
    {Effect:"Allow",Action:["logs:CreateLogStream","logs:PutLogEvents"],Resource:$log},
    {Effect:"Allow",Action:"sqs:SendMessage",Resource:$queue}]}' > "$WORK/access.json"
ROLE=$(aws iam create-role --role-name "$N" \
  --assume-role-policy-document "file://$WORK/trust.json" --query Role.Arn --output text)
aws iam put-role-policy --role-name "$N" --policy-name LabAccess \
  --policy-document "file://$WORK/access.json"
aws iam wait role-exists --role-name "$N"
sleep 10
```

Tạo ZIP chứa handler ở cấp gốc. Khi function active, đặt một retry và tuổi event tối đa 300 giây.

```bash
cat > "$WORK/index.py" <<'PY'
import time

def handler(event, context):
    job = event["job"]
    print("begin", job, context.aws_request_id, flush=True)
    time.sleep(2)
    print("done", job, context.aws_request_id, flush=True)
    return {"job": job, "completed": True}
PY
zip -jq "$WORK/code.zip" "$WORK/index.py"
aws lambda create-function --function-name "$N" --role "$ROLE" \
  --runtime python3.12 --handler index.handler --memory-size 128 --timeout 1 \
  --zip-file "fileb://$WORK/code.zip" --query FunctionName --output text
aws lambda wait function-active-v2 --function-name "$N"
aws lambda put-function-event-invoke-config --function-name "$N" \
  --maximum-retry-attempts 1 --maximum-event-age-in-seconds 300 \
  --destination-config "OnFailure={Destination=$QUEUE_ARN}"
```

### 4.2 Đối chiếu hai lần gửi và tìm lần xử lý bị cắt

Dùng hai mã việc để phân biệt lượt đồng bộ với sự kiện bất đồng bộ trong log. Khi handler chạm timeout một giây, lượt đồng bộ trả metadata có `FunctionError`. Tệp kết quả chứa lỗi.

```bash
printf '{"job":"preview-sync"}\n' > "$WORK/sync.json"
printf '{"job":"preview-async"}\n' > "$WORK/event.json"
aws lambda invoke --function-name "$N" --invocation-type RequestResponse \
  --payload "fileb://$WORK/sync.json" "$WORK/sync.out"
jq . "$WORK/sync.out"
aws lambda invoke --function-name "$N" --invocation-type Event \
  --payload "fileb://$WORK/event.json" "$WORK/event.out"
```

Sau khoảng một phút, chờ bản ghi có `RetriesExhausted` và `approximateInvokeCount` bằng 2. Nếu bản ghi cho thấy hết tuổi, đối chiếu log với thời gian đã chờ.

```bash
for ((i=0; i<10; i++)); do
  RECORD=$(aws sqs receive-message --queue-url "$QUEUE" --wait-time-seconds 20 \
    --query 'Messages[0].Body' --output json)
  if [ -n "$RECORD" ] && [ "$RECORD" != null ]; then
    printf '%s\n' "$RECORD" | jq 'fromjson | .requestContext'
    break
  fi
done
aws logs tail "$GROUP" --since 10m
```

Ghép hai dòng `begin preview-async` với báo cáo timeout theo dấu thời gian. Bạn đổi gì để giữ nguyên thao tác hai giây nhưng handler chạy hết?

<details>
<summary>Nới ngân sách thời gian và kiểm điểm hoàn tất</summary>

Đặt timeout năm giây rồi gửi mã việc mới. Lần gửi vẫn trả 202, còn dòng `done` chứng minh handler đã chạy hết.

```bash
aws lambda update-function-configuration --function-name "$N" --timeout 5 \
  --query Timeout --output text
aws lambda wait function-updated-v2 --function-name "$N"
printf '{"job":"preview-fixed"}\n' > "$WORK/fixed.json"
aws lambda invoke --function-name "$N" --invocation-type Event \
  --payload "fileb://$WORK/fixed.json" "$WORK/fixed.out"
for ((i=0; i<12; i++)); do
  LOG=$(aws logs tail "$GROUP" --since 5m --filter-pattern '"done preview-fixed"')
  if [ -n "$LOG" ]; then printf '%s\n' "$LOG"; break; fi
  sleep 5
done
```

</details>

> **Chưa đo.** Các mốc trong lab là thời gian cấu hình và dấu hiệu dự kiến. Độ trễ nhận bản ghi SQS, log CloudWatch và lần khởi tạo môi trường cần quan sát trên account lab.

Dọn sau khi đã quan sát dòng `done`. Gỡ cấu hình gửi bản ghi trước rồi bỏ function, queue, log group và role.

```bash
aws lambda delete-function-event-invoke-config --function-name "$N"
aws lambda delete-function --function-name "$N"
aws sqs delete-queue --queue-url "$QUEUE"
aws logs delete-log-group --log-group-name "$GROUP"
aws iam delete-role-policy --role-name "$N" --policy-name LabAccess
aws iam delete-role --role-name "$N"
rm -f "$WORK"/{trust.json,access.json,index.py,code.zip,sync.json,sync.out,event.json,event.out,fixed.json,fixed.out}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao chuẩn bị SDK client ngoài handler giúp lượt gọi sau, còn lưu kết quả nghiệp vụ trong biến global vẫn làm mất việc?**

<details>
<summary>Đáp án</summary>

Lambda có thể dùng lại môi trường và phần khởi tạo của nó. Một lượt khác có thể vào môi trường khác, hoặc môi trường cũ đã bị reset. Tạo lại một client được, còn kết quả nghiệp vụ cần một điểm lưu bền vững để lần khác tra bằng mã việc.

</details>

**2. Vì sao đặt reserved concurrency 40 chưa xử lý được cold start ở giờ mở bán?**

<details>
<summary>Đáp án</summary>

Reserved giữ quota và giới hạn số lượt bận. Khi tải đến và cần tạo môi trường mới, hệ thống vẫn phải khởi tạo. Nếu phần khởi tạo đáng kể trong ngân sách trễ, đo lượng lượt cần môi trường đã khởi tạo rồi cân nhắc provisioned concurrency trên alias hoặc version.

</details>

**3. Vì sao cùng một timeout có thể xuất hiện dưới dạng `FunctionError` ở lần gọi này và bản ghi trong SQS ở lần gọi khác?**

<details>
<summary>Đáp án</summary>

`RequestResponse` gửi kết quả thực thi về caller đang đợi. `Event` xác nhận nhận sự kiện trước khi xử lý. Với `OnFailure` trỏ tới SQS, Lambda giao bản ghi lỗi sau khi chính sách async kết thúc các lượt xử lý của sự kiện đó.

</details>

**Ôn lại — Bài 14. Vì sao đổi task role chưa sửa được lỗi driver `awslogs` khi ECS Fargate tạo log stream?**

<details>
<summary>Đáp án</summary>

Driver thực hiện lời gọi dưới execution role. Task role cấp credential cho ứng dụng trong container. Tìm actor ghi trong lỗi và sửa quyền của role mà actor đó dùng trên đúng ARN stream.

</details>

## 6. Đi sâu

- [[dva-d1-02-lambda]] — Đọc khi ôn cấu hình runtime, package, memory, version và alias để phân biệt các lựa chọn triển khai.
- [[dva-d1-03-api-gateway]] — Đọc khi API Gateway đứng trước function và cần lần từ lỗi handler về response trả khách qua proxy integration.
- [[dva-d4-01-observability]] — Đọc khi muốn tổng hợp các dấu hiệu timeout và throttling thành truy vấn log và alarm phục vụ trực vận hành.

→ **Bài 16 — S3 thực chiến** — Khi bản xem trước cần sống lâu hơn lần invoke, chọn key, quyền đọc và vòng đời của object trong S3.
