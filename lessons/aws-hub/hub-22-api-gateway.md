# Bài 22 — API Gateway

## 1. Tình huống

Bản thử nghiệm của trang lập báo giá qua đủ 24 lượt smoke test từ terminal, rồi nút xem trước ngừng hoạt động ngay khi đội giao diện gắn mã theo dõi cho từng lượt bấm. Tab Network hiện một dòng OPTIONS cho /preview, nhưng sau đó chẳng có dòng POST mà đội backend đang tìm. Cùng URI ấy, curl gửi JSON kèm X-Request-Id vẫn nhận 200 và nội dung báo giá mẫu. Bản phát hành ở gateway chỉ cho phép Content-Type trong cấu hình CORS, còn từ bản mới trình duyệt xin phép gửi cả X-Request-Id. Vì sao phía trình duyệt dừng dù cả endpoint lẫn hàm đều trả kết quả khi thử trực tiếp?

## ⏸ Dừng lại — đoán trước

Với hai lần thử trên, bạn sẽ tìm bằng chứng đầu tiên ở đâu?

- A. Đối chiếu invocation của Lambda theo thời điểm bấm nút rồi tìm lỗi trong hàm.
- B. So hai header preflight giữa request và response, rồi xem trình duyệt có thực sự phát POST không.
- C. Đổi payload version của Lambda vì curl và trình duyệt dùng hai bộ serializer khác nhau.

## 2. Cơ chế

### 2.1 Trình duyệt hỏi trước khi gửi

Chọn **B**. Trang và API khác **origin**, tức khác scheme, host hoặc port. Với JSON và header tự đặt, trình duyệt gửi **preflight** qua OPTIONS để xin phép gửi POST. Lượt hỏi gửi origin, method và danh sách tên header `content-type,x-request-id`. [WHATWG — CORS-preflight request](https://fetch.spec.whatwg.org/#cors-preflight-request)

CORS cho trình duyệt biết khi nào trang được gọi API ở origin khác. Với preflight, trình duyệt kiểm phản hồi có cho phép origin, method và tên các header đã xin hay không. Trong ca này phản hồi không cấp quyền gửi X-Request-Id, nên trình duyệt dừng trước POST. curl gửi POST trực tiếp và vẫn nhận được fixture.

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 490 218" role="img" aria-labelledby="hub22-pre-t hub22-pre-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub22-pre-t">Trình duyệt dừng ở preflight</title><desc id="hub22-pre-d">Trục dọc là thời gian. OPTIONS đi từ trình duyệt tới gateway và quay về. Lambda không nhận POST.</desc>
<defs><marker id="hub22-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle" font-size="16" font-weight="700" fill="currentColor"><text x="80" y="27">Trình duyệt</text><text x="247" y="27">HTTP API</text><text x="413" y="27">Lambda</text></g>
<path d="M80 38V199 M247 38V199 M413 38V199" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="4 5"/>
<g data-step="1"><path d="M80 75H247" stroke="#3b82f6" stroke-width="2.5" marker-end="url(#hub22-arrow)"/><text x="163" y="65" text-anchor="middle" font-size="15" fill="currentColor">OPTIONS</text></g>
<g data-step="2"><path d="M247 122H80" stroke="#10b981" stroke-width="2.5" marker-end="url(#hub22-arrow)"/><text x="164" y="112" text-anchor="middle" font-size="14" fill="currentColor">Thiếu quyền gửi header</text></g>
<g data-step="3"><circle cx="80" cy="163" r="12" fill="#f43f5e" fill-opacity=".15" stroke="#f43f5e"/><path d="m76 159 8 8m0-8-8 8" stroke="currentColor"/><path d="M93 163H247" stroke="#f43f5e" stroke-dasharray="3 5"/><text x="174" y="187" text-anchor="middle" font-size="15" fill="currentColor">POST chưa được gửi</text></g>
</svg>
<step-note data-step="1">Origin, method và tên các header dự định gửi đi cùng lượt hỏi.</step-note>
<step-note data-step="2">Gateway dùng cấu hình của API để trả lời, nên Lambda chưa nhận được sự kiện.</step-note>
<step-note data-step="3">Thiếu quyền gửi <code>x-request-id</code>, trình duyệt dừng ngay sau OPTIONS.</step-note>
</step-flow>

> **Nguồn.** Với HTTP API đã cấu hình CORS, API Gateway tự trả lời preflight và gắn header CORS đã cấu hình vào phản hồi integration. Gateway bỏ qua header CORS mà backend trả về khi tính năng này đang bật. [AWS — CORS cho HTTP API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-cors.html)

Với REST API dùng Lambda proxy, bố trí phản hồi `OPTIONS` và để backend trả CORS trên phản hồi của method thật. Kiểm riêng lỗi sinh ngay tại gateway vì chúng không đi qua Lambda. [AWS — CORS cho REST API](https://docs.aws.amazon.com/apigateway/latest/developerguide/how-to-cors.html)

#### ⏸ Dừng lại — đoán trước

Một tester bên ngoài trình duyệt gửi POST có X-Request-Id và nhận được fixture. Đội muốn chỉ caller có quyền mới gọi được API, nhưng vẫn giữ CORS hẹp cho trang thử. Bạn đặt kiểm tra ở đâu?

- A. Yêu cầu bearer token trên cả OPTIONS và POST để kiểm quyền trước mọi lời gọi.
- B. Để Lambda tự kiểm bearer token ở POST, rồi dùng token hợp lệ làm quyền đọc mọi báo giá qua route.
- C. Để preflight chạy với CORS, xác thực caller ở route POST và kiểm quyền trên từng báo giá trong backend.

### 2.2 Từ route tới Lambda: ba chỗ có thể dừng

Chọn **C**. Trình duyệt gửi preflight trước khi gửi bearer token ở POST. Gateway có thể kiểm token ở POST, rồi Lambda kiểm báo giá đó có thuộc phạm vi của chủ thể hay không. **Route** ghép method và path. **Stage** là nơi phục vụ một bản triển khai. Lab dùng stage $default với auto-deploy nên URL chỉ cần ghép API endpoint với /preview. [AWS — Stages của HTTP API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-stages.html)

**Authorizer** kiểm caller có quyền vào route. Với HTTP API, JWT authorizer kiểm token do issuer đã cấu hình cấp và có thể yêu cầu scope như `quote:preview`. [AWS — JWT authorizer](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html)

Nếu cấu hình authorizer trên route `$default`, nó có thể bắt cả lượt `OPTIONS`. AWS hướng dẫn thêm `OPTIONS /{proxy+}` không yêu cầu xác thực và gắn integration để route này ưu tiên hơn `$default`. Kiểm riêng `/` nếu ứng dụng dùng path gốc. [AWS — CORS với route mặc định](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-cors.html)

Qua cửa route, **integration** chọn backend để gọi. Với Lambda proxy 2.0, gateway đóng gói request thành event và gọi hàm đồng bộ. Lab kiểm method ở `requestContext.http.method` rồi trả statusCode và body dạng chuỗi. [AWS — Lambda proxy cho HTTP API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html)

Một quyền cho gateway gọi Lambda và một quyền cho Lambda gọi dịch vụ khác. Lab cấp `lambda:InvokeFunction` trong resource policy của hàm, với `SourceArn` giới hạn API, stage và route. Khi hàm đã chạy rồi báo thiếu quyền đọc kho dữ liệu, xem execution role như **Bài 7 — Debug AccessDenied**. [AWS — API Gateway gọi Lambda](https://docs.aws.amazon.com/lambda/latest/dg/services-apigateway.html)

### 2.3 Chọn loại API theo yêu cầu và đặt giới hạn

Chọn API theo cách xác thực caller và tính năng cần ở gateway. Cả hai loại hỗ trợ IAM, JWT và Lambda authorizer. [AWS — So sánh HTTP API và REST API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html)

| Loại API | Xác thực token | Tính năng cần cân nhắc |
|---|---|---|
| HTTP API | JWT authorizer tích hợp | CORS cấu hình ở gateway |
| REST API | JWT authorizer hoặc Cognito user pool | Usage plan theo API key, request validation, cache |

**Throttling** giới hạn nhịp nhận request. Rate là nhịp bổ sung token, burst là sức chứa của token bucket. Khi cạn token, gateway có thể trả 429 trước khi gọi Lambda. Ở us-east-1, quota mặc định dùng chung theo account và Region là 10.000 request/giây với burst tối đa 5.000 request, tra ngày 30/11/2026. Stage hoặc route còn có giới hạn riêng. [AWS — Quota API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/limits.html) · [AWS — Throttling cho HTTP API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html)

**Usage plan** gắn stage với API key để REST API đo và điều tiết mức dùng theo từng khách tích hợp. API key nhận diện mức dùng, còn cơ chế xác thực quyết định quyền gọi. Quota đếm lượt theo kỳ và throttling giới hạn nhịp. Cả hai đều best-effort, nên hợp đồng cần chặn đúng ngưỡng phải có bộ đếm riêng. [AWS — Usage plan và API key](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-api-usage-plans.html)

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 490 198" role="img" aria-labelledby="hub22-bucket-t hub22-bucket-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub22-bucket-t">Hai API cùng tiêu ngân sách tốc độ</title><desc id="hub22-bucket-d">Hai luồng request nhập vào một token bucket chung theo account và Region. Route giới hạn thêm ở lớp sau.</desc>
<defs><marker id="hub22-limit-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"><rect x="19" y="35" width="90" height="38" rx="9"/><rect x="19" y="124" width="90" height="38" rx="9"/></g>
<rect x="167" y="46" width="150" height="108" rx="11" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<rect x="382" y="80" width="91" height="39" rx="9" fill="#8b5cf6" fill-opacity=".15" stroke="#8b5cf6"/>
<path d="M109 54 H139 V83 H167 M109 143 H139 V116 H167 M317 100 H382" fill="none" stroke="currentColor" marker-end="url(#hub22-limit-arrow)"/>
<g fill="currentColor" text-anchor="middle" font-size="15"><text x="64" y="59">API A</text><text x="64" y="148">API B</text><text x="242" y="74" font-weight="700">Account + Region</text><text x="242" y="137">Token bucket</text><text x="427" y="104">Route</text></g>
<g fill="#10b981"><circle cx="211" cy="101" r="7"/><circle cx="232" cy="101" r="7"/><circle cx="253" cy="101" r="7"/><circle cx="274" cy="101" r="7" fill-opacity=".2" stroke="#10b981"/></g>
</svg>

## 3. Con số và một phép tính thử

Trang giá công khai của API Gateway cho ví dụ US East, đơn giá bậc đầu là 1,00 USD/triệu lượt cho HTTP API và 3,50 USD/triệu lượt cho REST API Regional, tra 30/11/2026. Giả sử trong một tháng gateway tính phí 2.000.000 lượt POST và 500.000 lượt OPTIONS. Trong ví dụ mỗi request đủ nhỏ để tính một lượt. Tách tiền request tại gateway, rồi dự toán Lambda, dữ liệu ra và log theo workload của đội.

```text
Tổng lượt tại gateway = 2.000.000 + 500.000 = 2.500.000
HTTP API = 2,5 × 1,00 = 2,50 USD
REST API = 2,5 × 3,50 = 8,75 USD
Chênh lệch tiền request = 8,75 − 2,50 = 6,25 USD/tháng
```

> **Suy luận.** Dùng số lượt gateway ghi nhận để dự toán phí ở gateway, kể cả OPTIONS trong giả định này. Dùng số invocation riêng cho Lambda. Trong cấu hình HTTP API của bài, gateway tự đáp preflight còn POST mới cần tính toán ở hàm. Số preflight thực tế còn tùy client và cache preflight. [AWS — Giá API Gateway](https://aws.amazon.com/api-gateway/pricing/)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Để dự trù, lấy 20 request nhỏ tính phí tại gateway, 20 lượt Lambda x86 128 MiB và giả định mỗi lượt tính 100 ms. Tiền request và compute trước tín dụng ở us-east-1 là 20 × 0,000001 + 20 × 0,0000002 + 20 × 0,125 × 0,1 × 0,0000166667 ≈ 0,00002817 USD, cộng dữ liệu truyền ra nếu tính phí. Lab giữ response nhỏ, tắt access logs và role hàm không có quyền ghi CloudWatch Logs. Giá tra 30/11/2026. [AWS — Giá API Gateway](https://aws.amazon.com/api-gateway/pricing/) · [AWS — Giá Lambda](https://aws.amazon.com/lambda/pricing/)

Dùng Bash, AWS CLI v2, `jq`, `curl` và `zip`. Profile cần quyền quản lý IAM role, Lambda và HTTP API, gồm `iam:PassRole` cho role lab. Route mở tạm và chỉ trả fixture cố định. Giữ URL trong terminal và dọn tài nguyên ngay sau khi kiểm.

### 4.1 Dựng đúng phiên bản đã bỏ sót header

Thay `sandbox` bằng profile lab. Xoá credential xuất sẵn trong shell để profile quyết định danh tính như **Bài 3 — CLI, SDK và credential chain**. Dừng nếu account STS khác dự kiến. Lambda Python trả fixture chỉ khi nhận đúng method theo schema 2.0 để lượt POST xác nhận luôn đường integration.

```bash
export AWS_PROFILE=sandbox
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=
aws sts get-caller-identity

NAME="hub22-preview-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
WORK=$(mktemp -d "/tmp/hub22-XXXXXXXX")
ORIGIN=https://preview.example.com
printf '%s\n' '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}' > "$WORK/trust.json"
ROLE=$(aws iam create-role --role-name "$NAME" \
  --assume-role-policy-document "file://$WORK/trust.json" \
  --query Role.Arn --output text)
aws iam wait role-exists --role-name "$NAME"
sleep 10

printf '%s\n' \
  'import json' \
  'def handler(event, context):' \
  '    if event["requestContext"]["http"]["method"] != "POST":' \
  '        return {"statusCode": 405, "body": ""}' \
  '    return {"statusCode": 200, "headers": {"content-type": "application/json"},' \
  '            "body": json.dumps({"preview": "sample", "amount": 12})}' \
  > "$WORK/preview.py"
(cd "$WORK" && zip -q function.zip preview.py)
FUNCTION=$(aws lambda create-function --function-name "$NAME" \
  --runtime python3.13 --handler preview.handler --role "$ROLE" \
  --zip-file "fileb://$WORK/function.zip" --memory-size 128 --timeout 1 \
  --query FunctionArn --output text)
aws lambda wait function-active-v2 --function-name "$NAME"
```

Tạo HTTP API từ đầu để có đúng một route được phép gọi hàm. Cấu hình chỉ cho content-type qua. Tạo stage sau cùng để deployment đầu chứa đủ route và integration. Giữ dấu nháy đơn quanh $default vì đây là tên stage, còn trong ARN ghép chuỗi phải thoát dấu đô la của Bash.

```bash
jq -n --arg origin "$ORIGIN" \
  '{AllowOrigins:[$origin],AllowMethods:["POST"],AllowHeaders:["content-type"]}' \
  > "$WORK/cors.json"

aws apigatewayv2 create-api --name "$NAME" --protocol-type HTTP \
  --cors-configuration "file://$WORK/cors.json" > "$WORK/api.json"
API=$(jq -r .ApiId "$WORK/api.json")
URL=$(jq -r .ApiEndpoint "$WORK/api.json")
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)

aws lambda add-permission --function-name "$NAME" --statement-id "$NAME" \
  --action lambda:InvokeFunction --principal apigateway.amazonaws.com \
  --source-arn "arn:aws:execute-api:$AWS_REGION:$ACCOUNT:$API/\$default/POST/preview"

INTEGRATION=$(aws apigatewayv2 create-integration --api-id "$API" \
  --integration-type AWS_PROXY --integration-uri "$FUNCTION" \
  --payload-format-version 2.0 --query IntegrationId --output text)

aws apigatewayv2 create-route --api-id "$API" \
  --route-key 'POST /preview' --target "integrations/$INTEGRATION"
aws apigatewayv2 create-stage --api-id "$API" \
  --stage-name '$default' --auto-deploy
```

Chờ có ID deployment ở trạng thái `DEPLOYED` trước khi gọi `curl`. Vòng chờ tối đa 12 lượt.

```bash
wait_deployment() {
  local id status
  for ((attempt=1; attempt<=12; attempt++)); do
    id=$(aws apigatewayv2 get-stage --api-id "$API" --stage-name '$default' \
      --query DeploymentId --output text) || return 1
    if [ -n "$id" ] && [ "$id" != None ] && [ "$id" != "$1" ]; then
      status=$(aws apigatewayv2 get-deployment --api-id "$API" \
        --deployment-id "$id" --query DeploymentStatus --output text) || return 1
      case "$status" in
        DEPLOYED) printf '%s\n' "$id"; return 0 ;;
        FAILED) printf 'Deployment %s thất bại\n' "$id" >&2; return 1 ;;
      esac
    fi
    sleep 5
  done
  return 1
}

BASE_DEPLOYMENT=$(wait_deployment None) || printf 'Chưa có deployment sẵn sàng\n' >&2
```

### 4.2 So với yêu cầu của trình duyệt

Chạy `OPTIONS` giống browser rồi gửi `POST` trực tiếp. Đối chiếu origin, method và hai tên header với các trường `access-control-allow-*`. Sau đó tự giải thích vì sao curl vẫn nhận fixture.

```bash
curl --max-time 10 -sS -i -X OPTIONS "$URL/preview" \
  -H "Origin: $ORIGIN" \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,x-request-id'

curl --max-time 10 -sS -i "$URL/preview" \
  -H "Origin: $ORIGIN" \
  -H 'Content-Type: application/json' \
  -H "X-Request-Id: $NAME" \
  --data '{}'
```

### 4.3 Sửa danh sách rồi kiểm lại

<details>
<summary>Mở sau khi đã chỉ ra header bị thiếu</summary>

Thêm `x-request-id` tại gateway rồi chạy lại hai lệnh `curl` trên cùng URL. Kiểm allow-headers trong `OPTIONS` và allow-origin trong `POST`.

```bash
jq '.AllowHeaders += ["x-request-id"]' "$WORK/cors.json" \
  > "$WORK/cors-fixed.json"
aws apigatewayv2 update-api --api-id "$API" \
  --cors-configuration "file://$WORK/cors-fixed.json"
wait_deployment "$BASE_DEPLOYMENT"
```

</details>

> **Chưa đo.** Trước khi sửa, kiểm phản hồi OPTIONS có thiếu quyền gửi x-request-id hay không, kể cả trường hợp gateway không trả allow-headers. Sau khi sửa, kiểm origin, method và cả hai header được cho phép. Chạy POST riêng để kiểm fixture và origin ở phản hồi thật.

### 4.4 Dọn tài nguyên

Xoá API cùng route, stage và integration để đóng URL trước. Gỡ permission đã gắn cho API, rồi xoá hàm, role và các file tạo trong lab.

```bash
aws apigatewayv2 delete-api --api-id "$API"
aws lambda remove-permission --function-name "$NAME" --statement-id "$NAME"
aws lambda delete-function --function-name "$NAME"
aws iam delete-role --role-name "$NAME"
rm -f "$WORK"/{trust.json,preview.py,function.zip,cors.json,cors-fixed.json,api.json}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao OPTIONS có phản hồi và POST qua curl trả 200 mà giao diện vẫn báo lỗi?**

<details>
<summary>Đáp án</summary>

Browser kiểm danh sách được phép trong preflight trước khi gửi POST. Nếu x-request-id có trong danh sách xin phép và thiếu trong danh sách cho phép, browser dừng ở đó. curl thực hiện hai lời gọi theo lệnh người dùng và vẫn hiện body của POST.

</details>

**2. Vì sao JWT đủ scope vẫn chưa đủ để đọc mọi báo giá qua route đã bảo vệ?**

<details>
<summary>Đáp án</summary>

Gateway cho token có scope phù hợp qua route. Backend phải kiểm báo giá được yêu cầu thuộc về chủ thể hay phạm vi dữ liệu mà chủ thể được đọc. Cùng một route phục vụ nhiều đối tượng, nên thiếu kiểm tra quyền trên bản ghi tạo ra khoảng trống dù chữ ký token hợp lệ.

</details>

**3. Vì sao usage plan đặt quota 100.000 lượt chưa đủ để bảo đảm chặn ở lượt 100.001?**

<details>
<summary>Đáp án</summary>

Quota của usage plan được thực thi theo best-effort nên số lượt có thể vượt mốc. Một giới hạn hợp đồng cần bộ đếm và quyết định chấp nhận dựa trên danh tính caller cùng quy tắc xử lý lượt gửi lại.

</details>

**Ôn lại — Bài 21. Vì sao PutEvents trả EventId nhưng người trực vẫn phải tìm execution để xác nhận sự kiện đã tới Step Functions?**

<details>
<summary>Đáp án</summary>

EventId xác nhận EventBridge đã nhận entry. Event còn phải khớp rule và được giao tới target. Tìm execution có cùng EventId trong input để xác nhận Step Functions đã nhận, rồi đọc history nếu execution thất bại.

</details>

## 6. Đi sâu

- [[dva-d1-03-api-gateway]] — Đọc khi cần mapping template, validation hoặc WebSocket để chọn đúng loại integration và API.
- [[dva-d1-02-lambda]] — Đọc khi gateway đã gọi được hàm nhưng lỗi nằm ở timeout, concurrency hoặc hành vi invoke.
- [[be-10-api-gateway-lb]] — Đọc khi cần chọn chỗ đặt auth và rate limit giữa lớp gateway và các backend phía sau.

→ **Bài 23 — CloudFormation và CDK** — Khi route chạy đúng, đưa cấu hình đã thử vào template để lần phát hành kế tiếp có bản thay đổi kiểm được.
