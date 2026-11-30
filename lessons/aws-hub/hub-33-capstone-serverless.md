# Bài 33 — App serverless end-to-end

## 1. Tình huống

`sample-smoke: POST=202 arn=present; GET=404` là dòng duy nhất bị đánh trượt trong job kiểm bản dựng của hệ thống kiểm định kính. Job gửi mẫu M-014 ngay sau khi nhóm cập nhật lớp tiếp nhận và lưu ARN vào báo cáo. Nhánh lưu vết cũng chưa thấy dấu của mẫu, dù một mẫu đối chứng từ bản trước vẫn tra được. Bạn dùng ARN để chứng minh bước nào đã dừng?

## ⏸ Dừng lại — đoán trước

Bạn mở bằng chứng nào trước?

- A. Kiểm queue trước vì worker ghi dấu xác nhận.
- B. Mở execution theo mã trả về và tìm bước cuối còn bằng chứng.
- C. Đọc DynamoDB bằng cùng khóa để loại trừ độ trễ đọc trước.

## 2. Cơ chế

### 2.1 Nối ba bằng chứng qua một mã mẫu

Chọn **B**. ARN chỉ tới lần xử lý của M-014, còn số lượt nhận ở queue gộp cả các mẫu khác. History cho biết có cần mở queue hay không.

**Bài 22 — API Gateway** sở hữu chặng từ route đến Lambda. Gateway đợi phản hồi proxy từ handler theo kiểu gọi đồng bộ ở **Bài 15 — Lambda dưới nắp**. Chính handler chọn HTTP 202 sau khi `StartExecution` trả ARN. Bởi vậy bài kiểm POST chỉ xác nhận tiến trình đã được mở và mã theo dõi đã về tới client.

**Bài 21 — EventBridge và Step Functions** chỉ cách đọc history để xác định bước dừng. Mở sự kiện `ExecutionStarted` của ARN vừa nhận rồi so input với state `Check`. Ca này producer gửi `sample` nhưng Choice tìm `sampleId`, vì thế execution đi tới `BadInput` trước bước ghi. Điểm dừng ấy giải thích cả 404 lẫn việc chưa có dấu worker.

> **Nguồn.** `StartExecution` trả ARN và thời điểm bắt đầu. Đọc đầu vào và state theo đúng ARN. [StartExecution](https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartExecution.html) · [GetExecutionHistory](https://docs.aws.amazon.com/step-functions/latest/apireference/API_GetExecutionHistory.html)

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 510 298" role="img" aria-labelledby="hub33-path-t hub33-path-d" style="width:100%;max-width:510px;height:auto;display:block;margin:1.25rem auto">
<title id="hub33-path-t">Một mã mẫu qua hai đường xử lý</title>
<desc id="hub33-path-d">API mở execution. Workflow ghi ra bảng và phát SNS. SQS chuyển bản tin cho worker cập nhật cờ ở bảng.</desc>
<defs><marker id="hub33-path-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="currentColor"/></marker></defs>
<rect x="20" y="25" width="92" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="66.0" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Client</text>
<rect x="155" y="25" width="160" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="235.0" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Gateway + Lambda</text>
<rect x="356" y="25" width="136" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="424.0" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Step Functions</text>
<rect x="355" y="134" width="138" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/><text x="424.0" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">DynamoDB</text>
<rect x="159" y="134" width="120" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="219.0" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">SNS</text>
<rect x="20" y="134" width="91" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="65.5" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">SQS</text>
<rect x="20" y="238" width="148" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/><text x="94.0" y="262" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Lambda audit</text>
<g data-step="1"><path d="M112 44 H155" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M315 44 H356" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M155 64 V88 H66 V63" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="103" y="107" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">202 + ARN</text></g>
<g data-step="2"><path d="M424 63 V134" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="446" y="103" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Write</text><path d="M356 53 H322 V152 H279" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="282" y="112" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Publish</text></g>
<g data-step="3"><path d="M159 153 H111" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M66 172 V238" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M168 257 H424 V172" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="305" y="246" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">audited = true</text></g>
</svg>
<step-note data-step="1">Client giữ ARN sau khi Lambda mở lần chạy. Lúc này GET chưa có bảo đảm về dữ liệu.</step-note>
<step-note data-step="2">Ca thiếu field dừng trước cả hai mũi tên từ workflow. Cả hai xuất hiện sau khi input đúng.</step-note>
<step-note data-step="3">Cờ trong DynamoDB chứng minh Lambda ở nhánh SQS đã tác động lên mẫu.</step-note>
</step-flow>

#### ⏸ Dừng lại — đoán trước

Sau lượt sửa, workflow đã `SUCCEEDED` và GET trả 200 với `audited: false` qua vài lượt đọc. Bạn kiểm gì tiếp?

- A. Đối chiếu Publish trong execution rồi kiểm subscription và mapping của worker.
- B. Kiểm điều kiện ghi ở bước Write vì field `audited` vẫn chưa xuất hiện.
- C. Kiểm invocation và lỗi của Lambda worker trước, vì bản ghi đã tồn tại mà cờ vẫn thiếu.

### 2.2 Dò qua điểm giao việc

Chọn **A**. Theo đường đọc bằng khóa của **Bài 18 — DynamoDB theo access pattern**, GET 200 cho biết hàng M-014 đã tồn tại. Khi cờ còn là `false`, hàng có thể vừa được tạo mà bản tin vẫn đang đi qua nhánh lưu vết. Publish trong history cho biết lần phát thuộc execution nào.

Chặng SNS → SQS → Lambda thuộc **Bài 20 — SQS và SNS**. Workflow kết thúc sau khi Publish thành công, còn Lambda nhận bản tin từ queue và cập nhật `audited` sau đó. Nếu hết cửa sổ kiểm 90 giây mà cờ vẫn thiếu, giữ ARN lẫn mã mẫu để kiểm điểm giao và mapping. Metric tổng của Lambda chỉ hữu ích sau khi đã khoanh tới worker.

> **Nguồn.** Workflow gọi trực tiếp DynamoDB và SNS. Event source mapping giao bản tin SQS cho Lambda. [DynamoDB](https://docs.aws.amazon.com/step-functions/latest/dg/connect-ddb.html) · [SNS](https://docs.aws.amazon.com/step-functions/latest/dg/connect-sns.html) · [Lambda](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html)

### 2.3 Gắn bản sửa với lần phát hành

Áp dụng vòng đời stack của **Bài 23 — CloudFormation và CDK**, ta đưa field cần thử vào tham số `InputKey` rồi giữ nguyên template. Bản sửa đổi cấu hình Lambda trên cùng stack, nên URL và workflow vẫn dùng được để đối chứng. Trạng thái update thành công cho biết cấu hình đã được áp. Yêu cầu mới vẫn cần kiểm input và cờ trong bảng.

**Bài 25 — CI/CD không access key** sở hữu bước lấy quyền phát hành. Khi nối CI, job dùng role OIDC để thực hiện cùng thao tác update. Tách quyền đó khỏi profile chạy phép thử HTTP giúp bạn biết mình đang kiểm lỗi ở bước phát hành hay ở bước sử dụng ứng dụng. Lab dùng profile sandbox. Hình dưới mô tả đường CI tùy chọn.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 510 207" role="img" aria-labelledby="hub33-boundary-t hub33-boundary-d" style="width:100%;max-width:510px;height:auto;display:block;margin:1.25rem auto">
<title id="hub33-boundary-t">Biên thay đổi và nguồn kiểm</title>
<desc id="hub33-boundary-d">Pipeline chỉ thay tham số phía nhà phát hành. Kiểm kết quả ở HTTP, history và bảng từ đường người thử.</desc>
<defs><marker id="hub33-boundary-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="currentColor"/></marker></defs>
<rect x="14" y="20" width="120" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="74.0" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Job OIDC</text>
<rect x="193" y="20" width="125" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="255.5" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">CloudFormation</text>
<rect x="379" y="20" width="117" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="437.5" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">InputKey</text>
<path d="M134 39 H193" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<path d="M318 39 H379" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<path d="M438 58 V95" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<rect x="13" y="98" width="484" height="94" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<text x="27" y="125" text-anchor="start" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Đường người kiểm dùng sau khi update</text>
<path d="M77 157 H445" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<circle cx="86" cy="157" r="6" fill="#3b82f6"/>
<circle cx="251" cy="157" r="6" fill="#f59e0b"/>
<circle cx="418" cy="157" r="6" fill="#10b981"/>
<text x="86" y="180" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">HTTP</text>
<text x="251" y="180" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">History</text>
<text x="418" y="180" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">GET</text>
</svg>

## 3. Con số và một phép tính thử

Giá Step Functions Standard tại Bắc Virginia ngày 30/11/2026 là 0,025 USD/1.000 transition. Ca thành công qua bốn state, còn lỗi field qua hai state. Với 10.000 yêu cầu/ngày, trong đó 1.200 lỗi, tính trước ưu đãi.

```text
8.800 × 4 + 1.200 × 2 = 37.600 transition/ngày
37.600 × 0,025 / 1.000 = 0,94 USD/ngày
1.200 × 4 × 0,025 / 1.000 = 0,12 USD thêm để chạy lại sau khi sửa
```

> **Suy luận.** Số tiền 0,94 USD đã gồm đường lỗi, dù cả 1.200 POST đều trả 202. Chỉ số HTTP 5xx sẽ bỏ sót phần việc này. [Giá Step Functions](https://aws.amazon.com/step-functions/pricing/)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù tại `us-east-1`, giá tra 30/11/2026, trước ưu đãi. Với 30 HTTP call và Lambda x86 128 MiB tổng 30 giây, 20 lượt đọc và 10 lượt ghi DynamoDB, 2 request SNS, 1.200 request SQS và 10 transition, tính `(30 + 30×0,20 + 20×0,125 + 10×0,625 + 2×0,50 + 1.200×0,40)/10⁶ + 30×0,125×0,0000166667 + 10×0,025/1.000 ≈ 0,00084 USD`, cộng storage và truyền dữ liệu cỡ KB. Dọn trong một giờ. [API Gateway](https://aws.amazon.com/api-gateway/pricing/) · [Lambda](https://aws.amazon.com/lambda/pricing/) · [DynamoDB](https://aws.amazon.com/dynamodb/pricing/on-demand/) · [SNS](https://aws.amazon.com/sns/pricing/) · [SQS](https://aws.amazon.com/sqs/pricing/) · [Step Functions](https://aws.amazon.com/step-functions/pricing/)

Dùng Bash, AWS CLI v2, jq và curl có `--aws-sigv4`. Profile cần quyền dựng stack, `iam:PassRole`, đọc history và gọi API.

### 4.1 Dựng bản lệch field

```bash
export AWS_PROFILE=sandbox AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
aws sts get-caller-identity
STACK="hub33-$(date -u +%m%d%H%M)-$RANDOM"
WORK=$(mktemp -d /tmp/hub33-XXXXXX)
```

Lưu template ở `$WORK/app.yml`. Hai route yêu cầu IAM.

```yaml
Parameters:
  InputKey: {Type: String, AllowedValues: [sample, sampleId]}
Resources:
  Samples:
    Type: AWS::DynamoDB::Table
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{AttributeName: id, AttributeType: S}]
      KeySchema: [{AttributeName: id, KeyType: HASH}]
  Topic: {Type: AWS::SNS::Topic}
  Queue: {Type: AWS::SQS::Queue}
  QueuePolicy:
    Type: AWS::SQS::QueuePolicy
    Properties:
      Queues: [!Ref Queue]
      PolicyDocument:
        Statement:
          - Effect: Allow
            Principal: {Service: sns.amazonaws.com}
            Action: sqs:SendMessage
            Resource: !GetAtt Queue.Arn
            Condition: {ArnEquals: {'aws:SourceArn': !Ref Topic}}
  Subscription:
    Type: AWS::SNS::Subscription
    DependsOn: QueuePolicy
    Properties:
      Protocol: sqs
      TopicArn: !Ref Topic
      Endpoint: !GetAtt Queue.Arn
      RawMessageDelivery: true
  ApiRole:
    Type: AWS::IAM::Role
    Properties:
      RoleName: !Sub '${AWS::StackName}-api'
      AssumeRolePolicyDocument:
        Statement: [{Effect: Allow, Principal: {Service: lambda.amazonaws.com}, Action: 'sts:AssumeRole'}]
      Policies:
        - PolicyName: app
          PolicyDocument:
            Statement:
              - {Effect: Allow, Action: 'states:StartExecution', Resource: !Ref Flow}
              - {Effect: Allow, Action: 'dynamodb:GetItem', Resource: !GetAtt Samples.Arn}
  FlowRole:
    Type: AWS::IAM::Role
    Properties:
      RoleName: !Sub '${AWS::StackName}-flow'
      AssumeRolePolicyDocument:
        Statement: [{Effect: Allow, Principal: {Service: states.amazonaws.com}, Action: 'sts:AssumeRole'}]
      Policies:
        - PolicyName: app
          PolicyDocument:
            Statement:
              - {Effect: Allow, Action: 'dynamodb:PutItem', Resource: !GetAtt Samples.Arn}
              - {Effect: Allow, Action: 'sns:Publish', Resource: !Ref Topic}
  AuditRole:
    Type: AWS::IAM::Role
    Properties:
      RoleName: !Sub '${AWS::StackName}-audit'
      AssumeRolePolicyDocument:
        Statement: [{Effect: Allow, Principal: {Service: lambda.amazonaws.com}, Action: 'sts:AssumeRole'}]
      Policies:
        - PolicyName: app
          PolicyDocument:
            Statement:
              - Effect: Allow
                Action: [sqs:ReceiveMessage, sqs:DeleteMessage, sqs:GetQueueAttributes]
                Resource: !GetAtt Queue.Arn
              - {Effect: Allow, Action: 'dynamodb:UpdateItem', Resource: !GetAtt Samples.Arn}
  Flow:
    Type: AWS::StepFunctions::StateMachine
    Properties:
      RoleArn: !GetAtt FlowRole.Arn
      Definition:
        StartAt: Check
        States:
          Check:
            Type: Choice
            Choices: [{Variable: $.sampleId, IsPresent: true, Next: Write}]
            Default: BadInput
          BadInput: {Type: Fail, Error: MissingSampleId}
          Write:
            Type: Task
            Resource: arn:aws:states:::dynamodb:putItem
            Parameters:
              TableName: !Ref Samples
              Item: {id: {'S.$': $.sampleId}}
              ConditionExpression: attribute_not_exists(id)
            ResultPath: null
            Next: Publish
          Publish:
            Type: Task
            Resource: arn:aws:states:::sns:publish
            Parameters: {TopicArn: !Ref Topic, 'Message.$': $.sampleId}
            Next: Done
          Done: {Type: Succeed}
  Intake:
    Type: AWS::Lambda::Function
    Properties:
      FunctionName: !Sub '${AWS::StackName}-api'
      Role: !GetAtt ApiRole.Arn
      Runtime: python3.12
      Handler: index.main
      Environment: {Variables: {INPUT_KEY: !Ref InputKey, FLOW: !Ref Flow, TABLE: !Ref Samples}}
      Code:
        ZipFile: |
          import json, os, re, boto3
          states = boto3.client("stepfunctions")
          records = boto3.resource("dynamodb").Table(os.environ["TABLE"])
          def reply(status, body):
              return {"statusCode": status, "body": json.dumps(body)}
          def main(event, context):
              posting = event["routeKey"] == "POST /samples"
              try:
                  key = json.loads(event["body"])["sampleId"] if posting else event["pathParameters"]["id"]
                  if not isinstance(key, str) or not re.fullmatch(r"M-[0-9]{3}", key):
                      raise ValueError()
              except (ValueError, KeyError, TypeError):
                  return reply(400, {"message": "Invalid sample ID"})
              if posting:
                  result = states.start_execution(
                      stateMachineArn=os.environ["FLOW"],
                      input=json.dumps({os.environ["INPUT_KEY"]: key}))
                  return reply(202, {"executionArn": result["executionArn"]})
              item = records.get_item(Key={"id": key}, ConsistentRead=True).get("Item")
              return reply(200, {"sampleId": key, "audited": item.get("audited", False)}) if item else reply(404, {})
  Audit:
    Type: AWS::Lambda::Function
    Properties:
      Role: !GetAtt AuditRole.Arn
      Runtime: python3.12
      Handler: index.main
      Environment: {Variables: {TABLE: !Ref Samples}}
      Code:
        ZipFile: |
          import os, boto3
          records = boto3.resource("dynamodb").Table(os.environ["TABLE"])
          def main(event, context):
              for message in event["Records"]:
                  records.update_item(Key={"id": message["body"]},
                      UpdateExpression="SET audited = :yes",
                      ConditionExpression="attribute_exists(id)",
                      ExpressionAttributeValues={":yes": True})
  Mapping:
    Type: AWS::Lambda::EventSourceMapping
    Properties:
      EventSourceArn: !GetAtt Queue.Arn
      FunctionName: !Ref Audit
      BatchSize: 1
  Api:
    Type: AWS::ApiGatewayV2::Api
    Properties: {Name: !Ref 'AWS::StackName', ProtocolType: HTTP}
  Stage:
    Type: AWS::ApiGatewayV2::Stage
    Properties: {ApiId: !Ref Api, StageName: $default, AutoDeploy: true}
  Proxy:
    Type: AWS::ApiGatewayV2::Integration
    Properties:
      ApiId: !Ref Api
      IntegrationMethod: POST
      IntegrationType: AWS_PROXY
      IntegrationUri: !GetAtt Intake.Arn
      PayloadFormatVersion: '2.0'
  Post:
    Type: AWS::ApiGatewayV2::Route
    Properties:
      ApiId: !Ref Api
      RouteKey: POST /samples
      AuthorizationType: AWS_IAM
      Target: !Sub 'integrations/${Proxy}'
  Get:
    Type: AWS::ApiGatewayV2::Route
    Properties:
      ApiId: !Ref Api
      RouteKey: 'GET /samples/{id}'
      AuthorizationType: AWS_IAM
      Target: !Sub 'integrations/${Proxy}'
  Invoke:
    Type: AWS::Lambda::Permission
    Properties:
      Action: lambda:InvokeFunction
      FunctionName: !Ref Intake
      Principal: apigateway.amazonaws.com
      SourceArn: !Sub 'arn:aws:execute-api:${AWS::Region}:${AWS::AccountId}:${Api}/*/*/samples*'
Outputs:
  Url: {Value: !GetAtt Api.ApiEndpoint}
```

Đặt `InputKey=sample`, chờ stack và lấy URL.

```bash
aws cloudformation deploy --stack-name "$STACK" --template-file "$WORK/app.yml" \
  --capabilities CAPABILITY_NAMED_IAM --parameter-overrides InputKey=sample &&
for PART in api flow audit; do
  aws iam wait role-exists --role-name "$STACK-$PART" || break
done
sleep 10
URL=$(aws cloudformation describe-stacks --stack-name "$STACK" \
  --query 'Stacks[0].Outputs[0].OutputValue' --output text)
```

### 4.2 Lấy ARN và tìm điểm dừng

Tắt xtrace vì curl nhận thông tin ký từ stdin. Dự kiến thấy 403, 202 rồi 404.

```bash
call() {
  aws configure export-credentials --profile "$AWS_PROFILE" --format process |
    jq -r '"user = " + ((.AccessKeyId + ":" + .SecretAccessKey) | @json),
      (select(.SessionToken) | "header = " + (("x-amz-security-token: " + .SessionToken) | @json))' |
    curl -sS --aws-sigv4 "aws:amz:$AWS_REGION:execute-api" --config - "$@"
}
submit() {
  call -o "$WORK/post.json" -w '%{http_code}\n' "$URL/samples" \
    -H 'content-type: application/json' -d '{"sampleId":"M-014"}'
}
trace() {
  local arn=$1 phase
  for attempt in {1..20}; do
    phase=$(aws stepfunctions describe-execution --execution-arn "$arn" \
      --query status --output text) || return 1
    if [ "$phase" != RUNNING ]; then
      aws stepfunctions get-execution-history --execution-arn "$arn" \
        --query 'events[].{type:type,input:executionStartedEventDetails.input,state:stateEnteredEventDetails.name,error:executionFailedEventDetails.error}' \
        --output json
      return
    fi
    sleep 2
  done
  return 1
}
curl -sS -o /dev/null -w '%{http_code}\n' "$URL/samples/M-014"
submit
FAILED=$(jq -er .executionArn "$WORK/post.json")
trace "$FAILED"
call -w '\n%{http_code}\n' "$URL/samples/M-014"
```

So input trong history với `Check`.

### 4.3 Phát hành và kiểm hiệu ứng

<details>
<summary>Mở sau khi tìm thấy BadInput trong history</summary>

Đổi producer sang `sampleId` bằng profile sandbox. Nối CI theo Bài 25 là phần mở rộng tùy chọn.

```bash
aws cloudformation update-stack --stack-name "$STACK" --use-previous-template \
  --capabilities CAPABILITY_NAMED_IAM --parameters ParameterKey=InputKey,ParameterValue=sampleId &&
  aws cloudformation wait stack-update-complete --stack-name "$STACK"
```

</details>

Gửi lại một lần rồi chờ dấu worker.

```bash
submit
RUN=$(jq -er .executionArn "$WORK/post.json")
AUDITED=false
trace "$RUN" > "$WORK/history.json" &&
  jq -e 'any(.[]; .type == "ExecutionSucceeded")' "$WORK/history.json" &&
  for attempt in {1..30}; do
    AUDITED=$(call "$URL/samples/M-014" | jq -r '.sampleId == "M-014" and .audited == true')
    if [ "$AUDITED" = true ]; then break; fi
    sleep 3
  done && test "$AUDITED" = true
```

> **Chưa đo.** Mốc thành công là `ExecutionSucceeded` và `test` trả mã 0. Nếu hết lượt chờ, kiểm Publish, subscription và mapping. Lab giữ phạm vi quyền của hai Lambda gọn nên không cấp quyền ghi CloudWatch Logs. Để khoanh lỗi worker, xem metric Invocations và Errors theo Bài 27. Lab chưa chạy trên AWS thật.

### 4.4 Dọn

Đợi lượt thử kết thúc rồi dọn.

```bash
aws cloudformation delete-stack --stack-name "$STACK" &&
  aws cloudformation wait stack-delete-complete --stack-name "$STACK" &&
  rm -f -- "$WORK"/{app.yml,post.json,history.json} &&
  rmdir -- "$WORK"
```

## 5. Tự kiểm

**1. Vì sao 202 bỏ sót ca sai field?**

<details>
<summary>Đáp án</summary>

Handler chọn 202 ngay khi `StartExecution` trả ARN. Choice chỉ đọc field sau mốc đó, nên cả payload đúng lẫn payload lệch đều có thể qua cùng phép kiểm HTTP. Mở history của ARN mới để xem field nào được gửi và state nào chạy kế tiếp.
</details>

**2. Vì sao GET 200 chưa chứng minh worker nhận được việc?**

<details>
<summary>Đáp án</summary>

GET thành công vì hàng đã được workflow ghi trước Publish. Lambda ở nhánh SQS còn phải nhận bản tin rồi cập nhật chính hàng ấy. Tra `audited: true` theo mã mẫu giúp kiểm hiệu ứng của worker ngay cả khi workflow đã báo thành công từ trước.
</details>

**3. Vì sao giữ nguyên workflow ở lượt sửa?**

<details>
<summary>Đáp án</summary>

Choice thực thi hợp đồng của workflow. Giữ Choice và mã mẫu để lần thử chỉ đo một thay đổi ở producer. Sửa cả hai đầu sẽ làm mất đối chứng.
</details>

**Ôn lại — Bài 23. Vì sao cần chờ trạng thái stack sau UpdateStack?**

<details>
<summary>Đáp án</summary>

Phản hồi từ UpdateStack xác nhận yêu cầu cập nhật đã được nhận. Waiter cho biết có thể bắt đầu phép thử trên cấu hình mới hay cần mở stack events để tìm lỗi.
</details>

## 6. Đi sâu

- [[dva-d1-03-api-gateway]] — Đọc khi cần thêm route và chọn kiểu tích hợp cho client khác.
- [[dva-d1-05-app-integration]] — Đọc khi thêm đội nhận và cần chọn đường giao việc cho họ.
- [[dva-d3-01-packaging-iac]] — Đọc khi chuyển hàm inline sang gói phát hành kiểm được theo commit.

→ **Bài 34 — App container end-to-end** — Áp dụng cách kiểm theo từng mốc cho app có container, database và đường phát hành riêng.
