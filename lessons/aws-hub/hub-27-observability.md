# Bài 27 — Observability cho một app

## 1. Tình huống

Trong đoạn ghi âm bàn giao ca bán vé hòa nhạc, người trực đọc sáu mã yêu cầu hỗ trợ rồi ngập ngừng khi đến hàng cảnh báo. Cả sáu khách đều đã chọn được ghế, rồi mất quyền giữ lúc bấm xác nhận trong năm phút mở bán thử. Đồ thị tổng vẫn báo 99,4% thao tác thành công, CPU ổn định và không có cảnh báo. Người hỗ trợ còn timestamp cùng hai mã request từ phiên bán đó. Sau khi đổi ca, người trực mới cần thấy gì để chọn giữa chờ thêm số liệu và mở sự cố ngay?

## ⏸ Dừng lại — đoán trước

Phép đo nào nên mở đầu cuộc điều tra?

- A. Đối chiếu tải database theo phút để khoanh thời điểm tài nguyên bắt đầu nghẽn.
- B. Hạ ngưỡng trên tỷ lệ chung để bắt thay đổi nhỏ hơn.
- C. Tách kết quả theo bước, giữ số lượt mỗi bước rồi tra hai mã request.

## 2. Cơ chế

### 2.1 Chọn chuỗi số đo theo việc người dùng cần làm

Chọn **C**. Tra hai mã request cho thấy thao tác `confirm` trả `HOLD_EXPIRED`. Dashboard gom `list` và `confirm` vào một tỷ lệ nên các lượt xem ghế thành công che độ tụt của bước xác nhận. Tách đồ thị theo thao tác và đặt volume cạnh tỷ lệ để thấy quy mô.

Một **metric** là chuỗi điểm đo theo thời gian. CloudWatch nhận diện chuỗi bằng namespace, tên metric và tập dimension, tức tên và giá trị dùng phân loại chuỗi. Hai giá trị `Operation=list` và `Operation=confirm` cho phép alarm gom các lượt cùng thao tác. Mã request nằm trong log vì mỗi mã dùng làm dimension sẽ tạo thêm một custom metric.

Khi tỷ lệ xác nhận, số lượt và lý do lỗi nằm cạnh nhau trên cùng cửa sổ, người trực đọc được cả mức độ lẫn quy mô. Tỷ lệ lỗi lấy `Sum` của `Failures` chia cho `Sum` của `Attempts` trên cùng Region, thao tác và period. Khi mẫu số bằng 0, để trống tỷ lệ để báo chưa có mẫu.

<svg viewBox="0 0 480 212" role="img" aria-labelledby="hub27a-t hub27a-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="hub27a-t">Sáu lượt lỗi trên hai mẫu số</title>
<desc id="hub27a-d">Hai thanh biểu diễn số lượt trong cùng năm phút, cùng thang số lượt. Sáu lượt lỗi chiếm sáu phần trăm trên 100 lượt xác nhận.</desc>
<g fill="currentColor" font-size="16"><text x="30" y="34">Toàn app</text><text x="450" y="34" text-anchor="end">994 / 1.000 thành công</text><text x="30" y="113">Chỉ confirm</text><text x="450" y="113" text-anchor="end">94 / 100 thành công</text><text x="30" y="172">0 lượt</text><text x="450" y="172" text-anchor="end">1.000 lượt</text></g>
<rect x="30" y="49" width="420" height="28" rx="2" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/>
<rect x="30" y="128" width="42" height="28" rx="2" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/>
<path d="M447.48 49v28M69.48 128v28" stroke="#e11d48" stroke-width="3"/>
<g fill="none" stroke="currentColor" opacity=".45"><path d="M30 157v5M450 157v5"/></g>
<path d="M121 194h16" stroke="#e11d48" stroke-width="3"/><text x="148" y="199" fill="currentColor" font-size="15">Sáu lượt hết hạn trong mỗi thanh</text>
</svg>

> **Nguồn.** CloudWatch lưu mỗi tổ hợp dimension như một metric riêng. Giá custom metric tính theo số metric và giờ có gửi dữ liệu. [CloudWatch concepts](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html) · [CloudWatch pricing](https://aws.amazon.com/cloudwatch/pricing/)

**Metric filter** so log mới với mẫu rồi gửi giá trị số vào CloudWatch Metrics. Lab đếm đúng hai trường `operation` và `outcome` trên log Standard. `defaultValue=0` ghi 0 khi phút đó có log nhưng không có dòng khớp. Khi cả phút không có log, filter bỏ trống. Filter chỉ xét log mới. AWS cho biết một sự kiện đôi lúc được chuyển tới metric hơn một lần, nên hãy đối chiếu mã request khi cần đếm chính xác. [Metric filters](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html)

### 2.2 Theo log tới một request, rồi đi dọc trace

Với đúng cửa sổ năm phút, tìm trong log kết thúc mỗi bước. Giữ `operation`, `outcome`, `request_id` và, nếu có, `trace_id`. Dùng JSON để Logs Insights nhận trường tự động. Dùng mã tham chiếu thay token giữ ghế.

```text
fields @timestamp, request_id, trace_id, outcome
| filter operation = "confirm" and outcome = "HOLD_EXPIRED"
| sort @timestamp desc
| limit 20
```

Bỏ điều kiện `outcome` để xem cả lượt thành công, hoặc nhóm bằng `stats count(*) as events by operation, outcome`. Chọn cửa sổ hẹp và đúng log group để giảm dữ liệu quét. Widget Logs Insights chạy query khi dashboard làm mới, nên dùng metric cho đồ thị thường trực. [Trường được phát hiện](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_AnalyzeLogData-discoverable-fields.html) · [Logs Insights QL](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html)

**Trace** ghép các chặng của một request. Nếu chặng giữ chỗ trả hết hạn sau 12 ms, giả thuyết xử lý chậm ở service đó yếu đi. So lúc hết hạn với thời điểm request tới chặng này. X-Ray nhóm các segment theo request và dùng sampling để chọn phần request được ghi. Ghép trace ID từ log khi có. Nếu thiếu trace, điều tra từ log và đếm bằng metric. [X-Ray concepts](https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html)

#### ⏸ Dừng lại — đoán trước

Đêm diễn tập đã bật alarm đếm hết hạn. Trong ba phút sau một lần restart, chart trống, và bộ gom log cũng báo không nhận được dòng nào. Người trực nên hiểu thế nào?

- A. Giữ nguyên alarm và dựa vào điểm đo gần nhất để quyết định trong lúc log chưa trở lại.
- B. Kiểm việc thu log hoặc tín hiệu sống độc lập trước. Với alarm đếm hết hạn, giữ ý nghĩa điểm thiếu riêng với phút đã đo được 0.
- C. Đặt cách xử lý điểm thiếu thành `breaching` cho alarm hết hạn, để chính alarm đó gọi người trực khi luồng log ngừng gửi.

### 2.3 Từ điểm vượt ngưỡng tới người trực

Chọn **B**. Một phút có log mà không thấy mẫu khớp khác với một phút không có log. **Alarm** đánh giá metric theo period và ngưỡng. Với 2 trên 3 kỳ, cho phép một kỳ không vượt ngưỡng. Khi thiếu điểm, CloudWatch có thể dùng điểm thật xa hơn trong phạm vi đánh giá. Lab chọn `missing` để biểu thị thiếu dữ liệu khi không còn điểm thật. Một alarm theo tín hiệu sống độc lập sẽ giúp người trực phân biệt mất log với việc số lượt xác nhận hết hạn tăng. [CloudWatch alarms](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Alarms.html) · [Missing data](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html)

Khi đổi trạng thái theo cấu hình, alarm gửi thông báo qua SNS như ở **Bài 20 — SQS và SNS**. Mô tả alarm nên dẫn tới dashboard, query và điều kiện chuyển cấp. Sau khi xác nhận email, bạn có thể đối chiếu lần publish trong history với tin đến hộp thư. Topic policy của lab chỉ cấp quyền publish cho đúng alarm. [CloudWatch — thông báo](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Notify_Users_Alarm_Changes.html) · [SNS — email](https://docs.aws.amazon.com/sns/latest/dg/sns-email-notifications.html)

<step-flow>
<svg viewBox="0 0 600 226" role="img" aria-labelledby="hub27b-t hub27b-d" style="width:100%;max-width:600px;height:auto;display:block;margin:1.25rem auto">
<title id="hub27b-t">Từ sự kiện đến người trực</title>
<desc id="hub27b-d">Một luồng đi qua CloudWatch Logs, metric, alarm, SNS và hộp thư. Dashboard đọc metric trực tiếp.</desc>
<defs><marker id="hub27b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><g fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub27b-arr)"><path d="M129 97H169"/><path d="M226 122v41"/></g><g fill="#3b82f6" fill-opacity=".15" stroke="currentColor"><rect x="18" y="75" width="110" height="45" rx="7"/><rect x="171" y="75" width="110" height="45" rx="7"/><rect x="171" y="164" width="110" height="42" rx="7"/></g><text x="149" y="69" text-anchor="middle" font-size="15" fill="currentColor">Filter</text><g fill="currentColor" font-size="16" text-anchor="middle"><text x="73" y="103">Log JSON</text><text x="226" y="103">Metric</text><text x="226" y="190">Dashboard</text></g></g>
<g data-step="2"><path d="M282 97h41" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub27b-arr)"/><rect x="324" y="75" width="110" height="45" rx="7" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="304" y="69" text-anchor="middle" font-size="15" fill="currentColor">Theo kỳ</text><g fill="currentColor" font-size="16" text-anchor="middle"><text x="379" y="103">Alarm</text></g></g>
<g data-step="3"><g fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub27b-arr)"><path d="M435 97h37"/><path d="M528 121v42"/></g><g fill="#10b981" fill-opacity=".15" stroke="currentColor"><rect x="473" y="75" width="110" height="45" rx="7"/><rect x="473" y="164" width="110" height="42" rx="7"/></g><text x="453" y="54" text-anchor="middle" font-size="15" fill="currentColor">Đổi trạng thái</text><g fill="currentColor" font-size="16" text-anchor="middle"><text x="528" y="103">SNS</text><text x="528" y="190">Hộp thư</text></g></g>
</svg>
<step-note data-step="1">Có log nhưng không khớp thì có thể ghi 0. Cả phút không có log thì thiếu điểm.</step-note>
<step-note data-step="2">Dashboard giúp người trực nhìn lịch sử. Alarm áp điều kiện trên cửa sổ đã cấu hình.</step-note>
<step-note data-step="3">Dùng history và hộp thư để kiểm hai chặng chuyển tin.</step-note>
</step-flow>

> **Suy luận.** Alarm `HOLD_EXPIRED` theo số đếm có ngưỡng gắn với quy mô mở bán trong lab. Với tải thay đổi, dùng thêm tỷ lệ thất bại của `confirm` và số mẫu tối thiểu, vì hai lần hết hạn trong ba lượt và trong một nghìn lượt có ý nghĩa khác nhau. Mỗi alarm cần nói rõ điều kiện nó đo để người trực mở đúng dashboard và không phải suy ngược từ tên metric.

## 3. Con số và một phép tính thử

Với period một phút và cửa sổ ngắn như ví dụ này, CloudWatch đánh giá alarm mỗi phút. Lấy năm bucket một phút vừa đóng ở đợt bán thử. Có 900 lượt `list` thành công và 100 lượt `confirm`, trong đó sáu lượt xác nhận hết hạn. Số lỗi `confirm` theo phút là `0, 2, 1, 3, 0`. So dashboard toàn app với alarm riêng đặt `Sum ≥ 2`, 2 trên 3, ở lúc đánh giá ba bucket kết thúc bằng phút thứ tư. Giả sử các điểm đã tới và đều đủ. [CloudWatch — đánh giá alarm](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarm-evaluation.html)

```text
Tỷ lệ thành công toàn app = (900 + 94) / (900 + 100) = 99,4%
Tỷ lệ thành công của confirm = 94 / 100 = 94%
Ba bucket tính ở phút thứ tư = [2, 1, 3]
Số bucket vượt hoặc bằng ngưỡng 2 = 2 → đủ điều kiện 2 trên 3
```

Khi đo độ trễ thông báo, lấy dấu thời gian lúc có lỗi, lúc alarm đổi trạng thái và lúc người trực nhận tin.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Lab 20–30 phút ở `us-east-1`. Giá tra 30/11/2026. Dự trù hai giờ cho dashboard và metric, một tháng cho alarm chuẩn và tối đa 0,001 GB log ingest hoặc quét. Tổng ước tính `(3 + 0,30) × 2 / 720 + 0,10 + 0,001 × (0,50 + 0,005) ≈ 0,11 USD` trước free tier, cộng phần lưu trữ log dưới một ngày. Một email SNS nằm trong hạn mức 1.000 thông báo/tháng khi còn hạn mức, hoặc tốn 0,00002 USD theo đơn giá gửi. [Giá CloudWatch](https://aws.amazon.com/cloudwatch/pricing/) · [Giá SNS](https://aws.amazon.com/sns/pricing/)

Dùng Bash, AWS CLI v2, `jq` và hộp thư bạn kiểm soát. Profile cần quyền quản lý tài nguyên lab và chạy query. Hai thao tác của app được mô phỏng bằng log.

### 4.1 Mở đường tới người trực

Chạy cùng phiên Bash và kiểm account trước khi tạo. Topic chỉ cho CloudWatch publish từ alarm lab. Mở thư xác nhận trong khi vòng chờ kiểm tra tối đa 24 lượt.

```bash
export AWS_PROFILE=sandbox
aws sts get-caller-identity
export AWS_REGION=us-east-1
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
NAME="hub27-ticket-$(date +%s)-$RANDOM"
aws logs create-log-group --log-group-name "$NAME" --log-group-class STANDARD
aws logs put-retention-policy --log-group-name "$NAME" --retention-in-days 1
aws logs create-log-stream --log-group-name "$NAME" --log-stream-name "$NAME"

TOPIC=$(aws sns create-topic --name "$NAME" --query TopicArn --output text)
ALARM_ARN="arn:aws:cloudwatch:$AWS_REGION:$ACCOUNT:alarm:$NAME"
POLICY=$(jq -cn --arg topic "$TOPIC" --arg alarm "$ALARM_ARN" --arg account "$ACCOUNT" '{
  Version:"2012-10-17",
  Statement:[
    {Effect:"Allow",Principal:{AWS:("arn:aws:iam::"+$account+":root")},
     Action:"sns:*",Resource:$topic},
    {Effect:"Allow",Principal:{Service:"cloudwatch.amazonaws.com"},
     Action:"sns:Publish",Resource:$topic,
     Condition:{ArnEquals:{"aws:SourceArn":$alarm},StringEquals:{"aws:SourceAccount":$account}}}
  ]
}')
aws sns set-topic-attributes --topic-arn "$TOPIC" \
  --attribute-name Policy --attribute-value "$POLICY"
read -r -p 'Email nhận cảnh báo lab: ' EMAIL
aws sns subscribe --topic-arn "$TOPIC" --protocol email --notification-endpoint "$EMAIL"
```

```bash
for try in $(seq 1 24); do
  SUB=$(aws sns list-subscriptions-by-topic --topic-arn "$TOPIC" \
    --query 'Subscriptions[0].SubscriptionArn' --output text) || break
  case "$SUB" in
    arn:aws:sns:*) break ;;
  esac
  sleep 10
done
case "$SUB" in
  arn:aws:sns:*) printf '%s\n' "$SUB" ;;
  *) printf '%s\n' 'Chưa xác nhận SNS. Chuyển xuống khối dọn.' >&2 ;;
esac
```

### 4.2 Tạo số đo rồi cố ý làm hết hạn

Gắn filter trước khi phát log. Dashboard vẽ số ca hết hạn từng phút. Alarm dùng ngưỡng hai trong một kỳ để bạn thấy chuyển trạng thái với một lô log, khác cửa sổ 2 trên 3 ở mục 3.

```bash
aws logs put-metric-filter --log-group-name "$NAME" --filter-name "$NAME" \
  --filter-pattern '{ $.operation = "confirm" && $.outcome = "HOLD_EXPIRED" }' \
  --metric-transformations "metricName=HoldExpired,metricNamespace=$NAME,metricValue=1,defaultValue=0"
DASH=$(jq -cn --arg ns "$NAME" --arg region "$AWS_REGION" '{
  start:"-PT1H",
  widgets:[{type:"metric",x:0,y:0,width:12,height:6,
    properties:{metrics:[ [$ns,"HoldExpired"] ],region:$region,
                stat:"Sum",period:60,title:"Expired seat holds per minute"}}]
}')
aws cloudwatch put-dashboard --dashboard-name "$NAME" --dashboard-body "$DASH"
aws cloudwatch put-metric-alarm --alarm-name "$NAME" --namespace "$NAME" \
  --metric-name HoldExpired --statistic Sum --period 60 --evaluation-periods 1 \
  --threshold 2 --comparison-operator GreaterThanOrEqualToThreshold \
  --treat-missing-data missing --alarm-actions "$TOPIC" \
  --alarm-description "Confirm expired: open dashboard $NAME; group recent confirm logs by outcome."
```

Phát lô khỏe trước, rồi đưa ba mã giữ ghế quá hạn vào lô thứ hai. Mỗi lô cách sang phút mới để điểm đo tách riêng. Nếu quá bốn phút chưa tới trạng thái đích, kiểm filter, Region và history.

```bash
START=$(date +%s)
emit_batch() {
  local stage="$1" expired="$2" now events
  now=$(date +%s)
  events=$(jq -cn --arg stage "$stage" --argjson t "$((now * 1000))" \
    --argjson expired "$expired" '[
      (range(1;61) | {request_id:($stage+"-list-"+tostring),operation:"list",outcome:"OK"}),
      {request_id:($stage+"-confirm-ok"),operation:"confirm",outcome:"OK"},
      (range(1;$expired+1) | {request_id:($stage+"-confirm-"+tostring),
        operation:"confirm",outcome:"HOLD_EXPIRED"})
    ] | map({timestamp:$t,message:tojson})')
  aws logs put-log-events --log-group-name "$NAME" --log-stream-name "$NAME" --log-events "$events" || return
  sleep "$((60 - now % 60))"
}
wait_alarm() {
  local expected="$1" state
  for try in $(seq 1 24); do
    state=$(aws cloudwatch describe-alarms --alarm-names "$NAME" \
      --query 'MetricAlarms[0].StateValue' --output text)
    if [ "$state" = "$expected" ]; then
      printf '%s\n' "$state"
      return 0
    fi
    sleep 10
  done
  printf 'Trạng thái cuối: %s\n' "$state" >&2
  return 1
}
emit_batch baseline 0 && wait_alarm OK && emit_batch incident 3 && wait_alarm ALARM
```

Đối chiếu thư với `Action` trong history và đỉnh trên dashboard `$NAME`. Query theo nhóm trước, rồi lọc ba request. History có thể đến sau lần đổi trạng thái.

```bash
aws cloudwatch describe-alarm-history --alarm-name "$NAME" --history-item-type Action \
  --query 'AlarmHistoryItems[].[Timestamp,HistorySummary]' --output table
QUERY=$(aws logs start-query --log-group-name "$NAME" --start-time "$START" \
  --end-time "$(date +%s)" --query-string 'stats count(*) as events by operation, outcome' \
  --query queryId --output text)
for try in $(seq 1 12); do
  RESULT=$(aws logs get-query-results --query-id "$QUERY" --output json)
  case $(printf '%s' "$RESULT" | jq -r .status) in
    Scheduled|Running) sleep 5 ;;
    *) break ;;
  esac
done
printf '%s' "$RESULT" | jq '{status, results, bytesScanned:.statistics.bytesScanned}'
```

Nếu hết vòng chờ mà query vẫn chạy, dừng bằng `aws logs stop-query --query-id "$QUERY"`. Chỉ chốt số đếm khi có `Complete`.

<details>
<summary>Mở sau khi đã tìm thao tác bị ảnh hưởng</summary>

Chọn `confirm` cùng `HOLD_EXPIRED` như query mục 2.2. Tập `incident` có 60 lượt xem tốt, một lần xác nhận tốt và ba lần xác nhận hết hạn. Trong riêng lô đó có `61/64 ≈ 95,3%` thành công tổng, trong khi chỉ `1/4 = 25%` xác nhận thành công. Mã request bắt đầu bằng `incident-confirm-` để phân biệt với lượt trước và lượt sau.

Phát lô có quyền giữ ghế còn hiệu lực rồi đợi alarm về `OK`. Trên dashboard, đỉnh của kỳ lỗi vẫn còn cạnh số đo sau khi sửa.

```bash
emit_batch repaired 0 && wait_alarm OK
```

</details>

SNS xóa mọi subscription khi xóa topic. Nếu dừng ở bước xác nhận email, chạy hai lệnh cuối. Sau khi xóa filter, metric hết điểm mới và lịch sử tự hết hạn. [CloudWatch concepts](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html) · [SNS DeleteTopic](https://docs.aws.amazon.com/sns/latest/api/API_DeleteTopic.html)

```bash
aws cloudwatch delete-alarms --alarm-names "$NAME"
aws cloudwatch delete-dashboards --dashboard-names "$NAME"
aws logs delete-metric-filter --log-group-name "$NAME" --filter-name "$NAME"
aws logs delete-log-group --log-group-name "$NAME"
aws sns delete-topic --topic-arn "$TOPIC"
```

## 5. Tự kiểm

**1. Vì sao tỷ lệ thành công chung 99,4% vẫn có thể đi cùng sự cố bán vé?**

<details>
<summary>Đáp án</summary>

Vì số lượt đọc danh sách chiếm phần lớn mẫu. Tách các lượt xác nhận để tính tỷ lệ 94% trên đúng thao tác khách cần hoàn thành.

</details>

**2. Vì sao `defaultValue=0` vẫn để lại đoạn trống?**

<details>
<summary>Đáp án</summary>

Filter chỉ phát giá trị mặc định khi kỳ có log đến mà không có dòng khớp. Đoạn trống có thể là app không nhận thao tác, hoặc lỗi trên đường thu thập. Tín hiệu sống độc lập giúp phân biệt hai trường hợp.

</details>

**3. Vì sao lấy số trace lỗi chia tổng trace chưa chắc ra tỷ lệ lỗi của `confirm`?**

<details>
<summary>Đáp án</summary>

Quy tắc sampling có thể giữ các lượt với xác suất khác nhau. Ghép trace theo từng request để tìm chặng bị lỗi. Tính tỷ lệ từ tập số đo `confirm` có phạm vi và mẫu số đã biết.

</details>

**Ôn lại — Bài 26. Vì sao cần giữ số lượt theo version khi đọc alarm trong một đợt canary?**

<details>
<summary>Đáp án</summary>

Bản cũ chiếm phần lớn lưu lượng và có thể che mức lỗi cao của bản mới trong metric tổng. Số lượt theo bản còn cho biết đã có đủ mẫu qua bản mới để quyết định chưa.

</details>

## 6. Đi sâu

- [[dva-d4-01-observability]] — Đọc khi muốn phát metric trực tiếp từ app và cần chọn giữa Embedded Metric Format, PutMetricData và filter.
- [[dva-d4-02-xray]] — Đọc khi đã có trace ID và cần tìm thành phần lỗi trên service graph hoặc trong trace X-Ray.
- [[sre-02-observability]] — Đọc khi phải chọn percentile độ trễ và ngân sách dimension cho một nhóm service.
- [[sre-03-alerting-oncall]] — Đọc khi cần quyết định tín hiệu nào phải gọi người trực và thiết kế runbook cùng đường chuyển cấp.

→ **Bài 28 — Điều tra bằng CloudTrail** — Khi telemetry của app chỉ ra đúng thời điểm nhưng cần biết ai đã đổi tài nguyên, chuyển sang dấu vết API của AWS.
