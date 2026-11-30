# Bài 21 — EventBridge và Step Functions

## 1. Tình huống

“Có nên gửi lại cả 40 lượt đăng ký, hay chỉ xử lý những lượt chưa phát được lịch?” lead hỏi trước buổi hướng dẫn trực tuyến. Với lượt đăng ký thử, nhóm giữ được EventBridge ID và tìm thấy một execution nhận đúng ID đó. Workflow dừng ở bước đọc cấu hình lịch dù trình phát sự kiện đã nhận kết quả thành công. DLQ của rule vẫn trống. Bạn mở bằng chứng nào để biết nên gửi lại event hay sửa bước chạy bên trong workflow?

## ⏸ Dừng lại — đoán trước

Với các bằng chứng này, bạn chọn bước nào?

- A. Xem input và state lỗi trong execution history để tìm lỗi mà workflow gặp.
- B. Tăng số lần EventBridge thử giao target vì trạng thái kho vẫn đang chờ.
- C. Mở rộng bộ lọc EventBridge để rule nhận cả các nguồn sự kiện khác.

## 2. Cơ chế

### 2.1 Theo event qua bus, rule và target

Chọn **A**. Execution với đúng EventBridge ID cho thấy target đã nhận lệnh khởi động. Lấy input và tìm state đầu tiên gặp lỗi.

Producer gọi `PutEvents` để gửi source, loại sự kiện và detail lên **event bus**. Bus đối chiếu sự kiện với các rule. Rule dùng **event pattern**, tức bộ điều kiện chọn sự kiện, để quyết định có gọi target hay không. Ví dụ, một rule chỉ mở workflow cho `source=demo.training` và `detail-type=SessionConfirmed`. API nhận chuỗi JSON trong `Detail`, rồi target nhận đối tượng `detail` trong event.

Dù API trả HTTP 200, hãy đọc `FailedEntryCount` và kết quả từng entry để chỉ gửi lại những entry lỗi. Đồng thời xác nhận tên bus vì AWS có trường hợp bus không tồn tại mà API vẫn trả 200 và bỏ event. Sau bước gửi, kiểm rule bằng event đầy đủ, vì thiếu trường trong pattern cũng làm event trượt. Giữ `EventId` để đối chiếu với input execution.

Lab dùng Custom Event Bus - Classic theo mô hình rule và target. Dòng Custom Event Bus dùng subscriber và CLI riêng. [Tên CLI và endpoint](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-custom-bus-names.html)

> **Nguồn.** Hướng dẫn AWS phân biệt gửi entry, pattern matching và giao target. Test pattern đánh giá một mẫu event, còn kết quả gửi entry chỉ nói về API nhận sự kiện. [PutEvents](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-putevents.html) · [Event patterns](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-create-pattern.html) · [TestEventPattern](https://docs.aws.amazon.com/cli/latest/reference/events/test-event-pattern.html)

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 289" role="img" aria-labelledby="hub21-route-t hub21-route-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub21-route-t">Dấu vết giao event và dấu vết chạy workflow</title>
<desc id="hub21-route-d">Bus và rule dẫn đến StartExecution. Nếu không giao được, rule có thể gửi event vào DLQ. Nếu StartExecution thành công, lỗi của bước đọc cấu hình nằm trong execution.</desc>
<defs><marker id="hub21-route-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1">
<g fill="none" stroke="currentColor" marker-end="url(#hub21-route-arr)"><path d="M100 50 H131"/><path d="M251 50 H280"/></g>
<g stroke="#3b82f6" fill="#3b82f6" fill-opacity="0.15"><rect x="12" y="28" width="88" height="44" rx="7"/><rect x="134" y="28" width="117" height="44" rx="7"/><rect x="284" y="28" width="201" height="44" rx="7"/></g>
<g text-anchor="middle"><text x="56" y="56">Bus</text><text x="193" y="56">Rule khớp</text><text x="385" y="56">StartExecution</text></g>
</g>
<g data-step="2">
<path d="M317 72 V88 H197 V125" fill="none" stroke="currentColor" stroke-dasharray="5 4" marker-end="url(#hub21-route-arr)"/>
<rect x="105" y="129" width="184" height="44" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/>
<text x="197" y="157" text-anchor="middle">DLQ của target</text><text x="185" y="107" text-anchor="end" font-size="14">Giao lỗi</text>
</g>
<g data-step="3">
<g fill="none" stroke="currentColor" marker-end="url(#hub21-route-arr)"><path d="M385 72 V124"/><path d="M385 173 V210"/></g>
<text x="377" y="105" text-anchor="end" font-size="14">Đã nhận</text>
<rect x="302" y="129" width="183" height="44" rx="7" fill="#14b8a6" fill-opacity="0.15" stroke="#14b8a6"/>
<rect x="302" y="214" width="183" height="48" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/>
<text x="394" y="157" text-anchor="middle">Đọc cấu hình</text>
<text x="394" y="244" text-anchor="middle">Execution FAILED</text>
</g>
</svg>
<step-note data-step="1">Điểm gắn rule là bus. Event được nhận nhưng trượt pattern sẽ dừng trước lời gọi target.</step-note>
<step-note data-step="2">Khi giao lỗi, DLQ của rule giữ sự kiện để xử lý sau nếu đã cấu hình và cấp quyền ghi.</step-note>
<step-note data-step="3">Ca đăng ký đi theo đường liền. Tìm lỗi và lần retry trong dữ liệu của execution đã khởi động.</step-note>
</step-flow>

### 2.2 Đặt chính sách lỗi ở đúng bên

Khi giao target gặp lỗi tạm thời, EventBridge mặc định thử tối đa 185 lần trong 24 giờ, có backoff và jitter (tra ngày 30/11/2026). Lỗi thiếu quyền có thể đi thẳng sang DLQ. Dùng SQS Standard và cấp `sqs:SendMessage` cho EventBridge với điều kiện ARN của rule. Mã lỗi, ARN rule và ARN target trong message giúp xác định lần giao cần xử lý. [Retry policy](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-retry-policy.html) · [Target DLQ](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html)

Ở state `Task`, đặt `Retry` cho lỗi tạm thời. `IntervalSeconds: 2`, `BackoffRate: 2` và `MaxAttempts: 2` cho thêm hai lượt ở khoảng chờ 2 và 4 giây nếu không đặt jitter. Step Functions xét retry trước. Khi hết lượt thử hoặc không có retrier phù hợp, `Catch` chuyển luồng sang state xử lý lỗi.

> **Nguồn.** Step Functions nêu thứ tự xét retrier và catcher, kiểu state hỗ trợ các trường này và cách dùng `ResultPath` giữ input. [Error handling in Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-error-handling.html)

#### ⏸ Dừng lại — đoán trước

Sau khi hết retry, bước xử lý tay cần biết lượt đăng ký nào bị lỗi và lỗi gì. Cấu hình nào giữ được cả hai?

- A. Đặt `ResultPath: "$.failure"` trên catcher.
- B. Để `ResultPath` mặc định rồi đọc mã đăng ký từ đầu vào của bước xử lý tay.
- C. Đặt `ResultPath: null` rồi đọc chi tiết lỗi từ trường `failure`.

Chọn **A**. Catcher ghi lỗi vào `failure` và giữ phần còn lại của input. Mặc định là `$` nên kết quả lỗi thay toàn bộ input. Giá trị `null` giữ input và bỏ kết quả lỗi.

### 2.3 Chọn bên sở hữu bước kế tiếp

Trong **choreography**, mỗi dịch vụ phản ứng với sự kiện mình đăng ký. Nhánh kiểm toán nhận `SessionConfirmed` và lưu dấu vết theo nhịp riêng. Trong **orchestration**, workflow sở hữu thứ tự các bước, chẳng hạn đọc cấu hình, dựng lịch rồi gửi lời mời. EventBridge có thể mở workflow đó song song với nhánh kiểm toán.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 223" role="img" aria-labelledby="hub21-owner-t hub21-owner-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub21-owner-t">Hai nhánh độc lập và một nhánh có thứ tự</title>
<desc id="hub21-owner-d">SessionConfirmed mở hai nhánh: kiểm toán hoạt động riêng, quy trình gửi lịch đọc cấu hình trước khi dựng lịch và gửi lời mời.</desc>
<defs><marker id="hub21-owner-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="currentColor"/></marker></defs>
<path d="M250 62 V75 H90 V105" fill="none" stroke="currentColor" marker-end="url(#hub21-owner-arr)"/>
<rect x="165" y="17" width="170" height="45" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/>
<rect x="17" y="108" width="146" height="45" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/>
<rect x="207" y="81" width="270" height="128" rx="10" fill="#14b8a6" fill-opacity="0.15" stroke="#14b8a6"/>
<g fill="none" stroke="currentColor" marker-end="url(#hub21-owner-arr)"><path d="M250 75 H244 V119 H270"/><path d="M327 129 V145"/><path d="M327 165 V182"/></g>
<text x="343" y="102" text-anchor="middle" font-size="14">Workflow gửi lịch</text>
<g text-anchor="middle"><text x="250" y="45">SessionConfirmed</text><text x="90" y="135">Kiểm toán</text><text x="327" y="124">Đọc cấu hình</text><text x="327" y="161">Dựng lịch</text><text x="327" y="198">Gửi lời mời</text></g>
</svg>

**Standard** chạy tối đa một năm, giữ execution history và tính tiền theo transition. Mô hình exactly-once của nó vẫn cho phép state chạy lại theo cấu hình Retry. Với API đích, dùng khoá nghiệp vụ theo **Bài 20 — SQS và SNS**. **Express** chạy tối đa 5 phút, tính theo số lượt chạy, thời lượng và bộ nhớ. Express bất đồng bộ là at-least-once, còn đồng bộ là at-most-once. Ca gửi lịch chọn Standard vì cần tra từng execution. Các mốc tra ngày 30/11/2026. [Choosing workflow type](https://docs.aws.amazon.com/step-functions/latest/dg/choosing-workflow-type.html)

## 3. Con số và một phép tính thử

Giả sử có 20.000 lượt/tháng, mỗi execution Standard đi qua 4 transition, và 8% execution có đúng một lần retry. Tính trước ưu đãi tại Virginia, với một custom event đến target cùng account cho mỗi lượt. [Step Functions pricing](https://aws.amazon.com/step-functions/pricing/) · [EventBridge pricing](https://aws.amazon.com/eventbridge/pricing/)

```text
Chạy bình thường: 20.000 × 4         = 80.000 transition
Retry:            20.000 × 0,08 × 1  =  1.600 transition
Step Functions:   81.600 × 0,025 / 1.000 = 2,04 USD
EventBridge:      20.000 × 1 / 1.000.000 = 0,02 USD
Tổng hai phần: 2,06 USD/tháng
```

> **Suy luận.** Giá tra ngày 30/11/2026, giả sử event vừa một đơn vị tính phí. Các dịch vụ được workflow gọi tính phí riêng.

## 4. Làm tay

Bật budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù 2 custom event dưới 64 KiB, 10 transition Standard và 10 request SQS Standard ở `us-east-1`. Giá trước ưu đãi ngày 30/11/2026: `(2 × 1 + 10 × 0,40) / 1.000.000 + 10 × 0,025 / 1.000 = 0,000256 USD`. Parameter Store Standard không thêm phí với throughput mặc định. Dùng Bash, AWS CLI v2, `jq` và profile sandbox có quyền tạo các tài nguyên lab và `iam:PassRole` cho hai role. [Step Functions pricing](https://aws.amazon.com/step-functions/pricing/) · [EventBridge pricing](https://aws.amazon.com/eventbridge/pricing/) · [SQS pricing](https://aws.amazon.com/sqs/pricing/) · [Systems Manager pricing](https://aws.amazon.com/systems-manager/pricing/)

### 4.1 Dựng bus và workflow gửi lịch

Kiểm account rồi dùng cùng một Bash đến hết phần dọn. Role của EventBridge có quyền mở workflow. Role thực thi ban đầu thiếu quyền đọc cấu hình.

```bash
export AWS_PROFILE=sandbox
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
aws sts get-caller-identity
```

```bash
PREFIX="hub21-$(date +%s)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/$PREFIX.XXXXXX")
EXEC_ROLE="$PREFIX-exec"
RULE_ROLE="$PREFIX-target"
PARAM="/$PREFIX/calendar"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)

trust_for() {
  jq -nc --arg service "$1" '{
    Version:"2012-10-17",Statement:[{
      Effect:"Allow",Principal:{Service:$service},Action:"sts:AssumeRole"
    }]
  }'
}
ROLE_ARN=$(aws iam create-role --role-name "$EXEC_ROLE" \
  --assume-role-policy-document "$(trust_for states.amazonaws.com)" \
  --query Role.Arn --output text)
TARGET_ROLE_ARN=$(aws iam create-role --role-name "$RULE_ROLE" \
  --assume-role-policy-document "$(trust_for events.amazonaws.com)" \
  --query Role.Arn --output text)
aws iam wait role-exists --role-name "$EXEC_ROLE" &&
  aws iam wait role-exists --role-name "$RULE_ROLE" &&
  sleep 10
```

Task gọi Parameter Store để đọc chuỗi cấu hình. Lab cố ý retry lỗi Task một lần để xem history, kể cả khi nguyên nhân là quyền. Khi vận hành, chỉ retry nhóm lỗi tạm thời.

```bash
aws ssm put-parameter --name "$PARAM" --type String --tier Standard --value demo-calendar
cat > "$WORK/workflow.json" <<'JSON'
{
  "StartAt": "ReadCalendar",
  "States": {
    "ReadCalendar": {
      "Type": "Task",
      "Resource": "arn:aws:states:::aws-sdk:ssm:getParameter",
      "Parameters": {"Name.$": "$.detail.parameter"},
      "Retry": [{"ErrorEquals": ["States.TaskFailed"], "IntervalSeconds": 1, "MaxAttempts": 1}],
      "Catch": [{"ErrorEquals": ["States.TaskFailed"], "ResultPath": "$.failure", "Next": "Reject"}],
      "ResultPath": "$.calendar",
      "End": true
    },
    "Reject": {"Type": "Fail", "Error": "Calendar.ReadFailed"}
  }
}
JSON
MACHINE=$(aws stepfunctions create-state-machine --name "$PREFIX-calendar" \
  --type STANDARD --role-arn "$ROLE_ARN" --definition "file://$WORK/workflow.json" \
  --query stateMachineArn --output text)

aws events create-event-bus --name "$PREFIX"
PATTERN='{"source":["demo.training"],"detail-type":["SessionConfirmed"]}'
RULE=$(aws events put-rule --event-bus-name "$PREFIX" --name "$PREFIX-route" \
  --event-pattern "$PATTERN" --query RuleArn --output text)

jq -n --arg arn "$MACHINE" '{
  Version:"2012-10-17",Statement:[{
    Effect:"Allow",Action:"states:StartExecution",Resource:$arn
  }]
}' > "$WORK/invoke.json"
aws iam put-role-policy --role-name "$RULE_ROLE" --policy-name StartCalendar \
  --policy-document "file://$WORK/invoke.json"

DLQ=$(aws sqs create-queue --queue-name "$PREFIX-delivery-dlq" --query QueueUrl --output text)
sleep 2
DLQ_ARN=$(aws sqs get-queue-attributes --queue-url "$DLQ" \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)
jq -n --arg q "$DLQ_ARN" --arg r "$RULE" '{
  Policy: ({Version:"2012-10-17",Statement:[{
    Effect:"Allow",Principal:{Service:"events.amazonaws.com"},Action:"sqs:SendMessage",
    Resource:$q,Condition:{ArnEquals:{"aws:SourceArn":$r}}
  }]} | tojson)
}' > "$WORK/dlq.json"
aws sqs set-queue-attributes --queue-url "$DLQ" --attributes "file://$WORK/dlq.json"
sleep 60

TARGETS=$(jq -nc --arg m "$MACHINE" --arg r "$TARGET_ROLE_ARN" --arg q "$DLQ_ARN" \
  '[{Id:"calendar",Arn:$m,RoleArn:$r,DeadLetterConfig:{Arn:$q}}]')
aws events put-targets --event-bus-name "$PREFIX" --rule "$PREFIX-route" \
  --targets "$TARGETS" --output json | jq -e '.FailedEntryCount == 0'
sleep 15
```

### 4.2 Gửi sự kiện rồi tìm điểm dừng

Đối chiếu ID event vì lần liệt kê tiếp theo có thể vẫn trả execution cũ.

```bash
send_registration() {
  local entries
  entries=$(jq -nc --arg bus "$PREFIX" --arg p "$PARAM" '[
    {Source:"demo.training",DetailType:"SessionConfirmed",EventBusName:$bus,
     Detail:({registrationId:"reg-271",parameter:$p} | tojson)}
  ]')
  aws events put-events --entries "$entries" --output json |
    jq -er 'select(.FailedEntryCount == 0) | .Entries[0].EventId'
}

find_result() {
  local expected="$1" attempt arn
  for ((attempt=1; attempt<=18; attempt++)); do
    arn=$(aws stepfunctions list-executions --state-machine-arn "$MACHINE" \
      --max-items 1 --query 'executions[0].executionArn' --output text) || return 1
    if [ "$arn" != None ] && [ -n "$arn" ]; then
      aws stepfunctions describe-execution --execution-arn "$arn" \
        --output json > "$WORK/current.json" || return 1
      if jq -e --arg id "$expected" '
        (.input | fromjson | .id) == $id and
        (.status == "SUCCEEDED" or .status == "FAILED")
      ' "$WORK/current.json" >/dev/null; then
        printf '%s\n' "$arn"
        return 0
      fi
    fi
    sleep 5
  done
  printf 'Chưa tìm được execution kết thúc cho event %s\n' "$expected" >&2
  return 1
}

BAD_ID=$(send_registration) &&
  BAD_RUN=$(find_result "$BAD_ID") &&
  aws stepfunctions get-execution-history --execution-arn "$BAD_RUN" --output json |
  jq '.events[] | select(.type == "TaskFailed" or .type == "FailStateEntered") |
    {type, error: .taskFailedEventDetails.error,
     input: (.stateEnteredEventDetails.input | fromjson? // null)}'
aws sqs receive-message --queue-url "$DLQ" --wait-time-seconds 5 --output json
```

> **Chưa đo.** Dự kiến thấy hai lỗi Task và input vào `Reject` còn cả `detail.registrationId` lẫn `failure`. DLQ của target trống vì EventBridge đã giao được lệnh mở execution. Xem `failure.Cause` để tìm action và role bị từ chối. [AWS SDK integrations](https://docs.aws.amazon.com/step-functions/latest/dg/supported-services-awssdk.html) · [GetExecutionHistory](https://docs.aws.amazon.com/step-functions/latest/apireference/API_GetExecutionHistory.html)

### 4.3 Cấp quyền đọc đúng tham số rồi dọn

<details>
<summary>Mở sau khi đã đọc lỗi và tìm được role</summary>

Cấp `ssm:GetParameter` cho role thực thi trên đúng ARN. Gửi cùng lượt đăng ký để đối chiếu hai execution trong lab. [IAM cho Parameter Store](https://docs.aws.amazon.com/systems-manager/latest/userguide/sysman-paramstore-access.html)

```bash
jq -n --arg arn "arn:aws:ssm:$AWS_REGION:$ACCOUNT:parameter$PARAM" '{
  Version:"2012-10-17",Statement:[{Effect:"Allow",Action:"ssm:GetParameter",Resource:$arn}]
}' > "$WORK/read.json"
aws iam put-role-policy --role-name "$EXEC_ROLE" --policy-name ReadCalendar \
  --policy-document "file://$WORK/read.json" &&
  sleep 10 &&
  GOOD_ID=$(send_registration) &&
  GOOD_RUN=$(find_result "$GOOD_ID") &&
  jq -e '.status == "SUCCEEDED" and (.output | fromjson | .calendar.Parameter.Value) == "demo-calendar"' \
    "$WORK/current.json"
```

</details>

Dọn khi execution đã kết thúc. Tháo target trước khi xoá rule và bus.

```bash
aws events remove-targets --event-bus-name "$PREFIX" --rule "$PREFIX-route" \
  --ids calendar --output json | jq -e '.FailedEntryCount == 0' &&
  aws events delete-rule --event-bus-name "$PREFIX" --name "$PREFIX-route" &&
  aws events delete-event-bus --name "$PREFIX" &&
  aws sqs delete-queue --queue-url "$DLQ"

aws stepfunctions delete-state-machine --state-machine-arn "$MACHINE"
aws ssm delete-parameter --name "$PARAM"
aws iam delete-role-policy --role-name "$RULE_ROLE" --policy-name StartCalendar
aws iam delete-role-policy --role-name "$EXEC_ROLE" --policy-name ReadCalendar
aws iam delete-role --role-name "$RULE_ROLE"
aws iam delete-role --role-name "$EXEC_ROLE"
rm -f "$WORK"/{workflow.json,invoke.json,dlq.json,current.json,read.json}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao ID từ `PutEvents` chưa chứng minh rule đã mở execution?**

<details>
<summary>Đáp án</summary>

ID là dấu vết từ bước gửi. Sau đó event còn cần khớp rule và target phải nhận lời gọi. Xác nhận bằng input của execution có đúng ID đó.

</details>

**2. Vì sao nên giữ input khi `Catch` chuyển sang bước xử lý tay?**

<details>
<summary>Đáp án</summary>

State xử lý tay cần biết lượt đăng ký nào bị lỗi và đã nhận dữ liệu gì. Dùng `ResultPath` chứa thêm lỗi để giữ các trường gốc, rồi lưu mã đăng ký cùng mã lỗi.

</details>

**3. Vì sao một lỗi quyền xuất hiện trong history dù EventBridge có quyền mở execution?**

<details>
<summary>Đáp án</summary>

Hai thao tác dùng hai role. Target role mở execution với `states:StartExecution`. Workflow dùng execution role để gọi `ssm:GetParameter`, nên đó là nơi cần kiểm khi history ghi lỗi đọc tham số.

</details>

**Ôn lại — Bài 20. Vì sao redrive ở tốc độ cao có thể làm việc mới chờ lâu hơn?**

<details>
<summary>Đáp án</summary>

Việc mới và việc phát lại cùng dùng công suất worker và các hệ thống phía sau. Giới hạn redrive theo phần công suất còn dư rồi kiểm tuổi message và tỷ lệ lỗi trong lúc chạy.

</details>

## 6. Đi sâu

- [[dva-d1-05-app-integration]] — Đọc khi cần đối chiếu bus và workflow với các kiểu tích hợp khác trong bài thi Developer Associate.
- [[13-decoupling]] — Đọc khi cân nhắc điểm đặt queue, bus và workflow trong một hệ thống có nhiều consumer.
- [[ds-20-saga]] — Đọc khi đã có thứ tự các bước nhưng cần định nghĩa cách bù trừ cho những bước đã commit.
- [[ds-21-idempotency]] — Đọc khi cùng một thao tác gặp retry từ cả client lẫn hệ thống điều phối.

→ **Bài 22 — API Gateway** — Quay về đường gọi đồng bộ để chọn hợp đồng HTTP và xác định nơi từ chối request đầu vào.
