# Bài 14 — Container trên ECS Fargate

## 1. Tình huống

“Giữ bản cũ phục vụ qua ca sáng,” lead nhắn sau khi xem lịch sử deploy của `catalog-web`. Revision 8 dùng cùng image với revision 7 nhưng đổi tên nhóm log để tách hai đợt chạy. Đội cần hai task mới và cả hai đều vào `STOPPED` trước khi in dòng khởi động đầu tiên. Trong chi tiết của task mới, ECS ghi lỗi chuẩn bị driver ghi log, còn policy của task role vẫn có quyền ghi CloudWatch Logs. Vì sao quyền của ứng dụng nhìn có vẻ đúng mà container chưa vào được lệnh khởi động?

## ⏸ Dừng lại — đoán trước

Dấu vết nào nên theo trước?

- A. Đọc `stoppedReason`, xác định actor mở log stream rồi so ARN của stream với policy tương ứng.
- B. Tăng số task mong muốn từ hai lên bốn rồi đợi scheduler thử lại.
- C. Kiểm port mà ALB gọi vào trước khi xem log của lần khởi động.
- D. Thêm quyền đọc CloudWatch Logs vào task role để container in được dòng đầu tiên.

## 2. Cơ chế

### 2.1 Lần theo revision từ service tới task

Chọn **A**. Lỗi xuất hiện khi ECS chuẩn bị task. Trước khi sửa, lấy ARN của task vừa dừng và đọc `taskDefinitionArn` để chắc rằng bạn đang nhìn revision 8. Một service có thể còn task khỏe từ revision 7 trong lúc liên tục thử chạy revision mới. Log đọc nhầm từ task cũ làm bạn tưởng lỗi xảy ra sau khi ứng dụng đã chạy.

**Task definition** khai báo image, CPU, RAM, role và đích log. ECS đăng ký mỗi thay đổi thành một revision. **Task** là một lần chạy của revision, còn **service** duy trì số task mong muốn và thay task đã dừng. Lab dùng task chạy một lần để thấy rõ kết quả của từng lượt thử.

Fargate cấp CPU và bộ nhớ cho task, còn AWS quản lý máy chủ bên dưới. Mỗi task Fargate dùng chế độ mạng `awsvpc` và nhận giao diện mạng trong subnet như ở **Bài 9 — VPC từ số 0**. ECS đăng ký IP và cổng của task vào target group loại `ip`. Khi ECS thay task, client vẫn gọi cùng DNS của ALB. Với task đã chạy nhưng target chưa khỏe, xem health check và fail-open ở **Bài 13 — ASG và ALB**.

> **Nguồn.** Khi task dùng `awsvpc`, ECS dùng service-linked role để đăng ký IP vào target group. [ECS và ALB](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/alb.html)

<step-flow>
<svg viewBox="0 0 500 229" role="img" aria-labelledby="hub14-a-t hub14-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub14-a-t">Driver ghi log đứng trước lệnh của container</title>
<desc id="hub14-a-d">Task đi tới khâu chuẩn bị driver. Với sai ARN, task dừng trước lệnh container. Khi sửa ARN, task mới mở được stream và chạy lệnh.</desc>
<defs><marker id="hub14-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><rect x="18" y="22" width="132" height="50" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="84" y="52" text-anchor="middle">Task mới</text><rect x="188" y="22" width="152" height="50" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="264" y="52" text-anchor="middle">Driver awslogs</text><path d="M150 47 H182" stroke="currentColor" marker-end="url(#hub14-a-arr)"/></g>
<g data-step="2" data-until="2"><path d="M264 72 V119" stroke="currentColor" marker-end="url(#hub14-a-arr)"/><rect x="167" y="125" width="194" height="55" rx="8" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><text x="264" y="157" text-anchor="middle">Sai ARN → STOPPED</text></g>
<g data-step="3"><path d="M340 47 H368" stroke="currentColor" marker-end="url(#hub14-a-arr)"/><rect x="374" y="22" width="108" height="50" rx="8" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="428" y="52" text-anchor="middle">Container</text><path d="M264 72 V119" stroke="currentColor" marker-end="url(#hub14-a-arr)"/><rect x="167" y="125" width="194" height="55" rx="8" fill="#14b8a6" fill-opacity="0.15" stroke="currentColor"/><text x="264" y="157" text-anchor="middle">Đúng ARN → mở stream</text></g>
</svg>
<step-note data-step="1">Revision chỉ định driver, đích log và execution role cho task mới.</step-note>
<step-note data-step="2">Khi quyền mở stream bị từ chối, hãy tìm lý do dừng trong ECS vì container chưa chạy.</step-note>
<step-note data-step="3">Cập nhật đúng policy rồi tạo task khác cùng revision để thử lại đúng khâu khởi tạo.</step-note>
</step-flow>

### 2.2 Hai vai trò ở hai thời điểm khác nhau

Driver `awslogs` lấy đích từ `awslogs-group` và đặt tên stream theo prefix, tên container và ID task. Driver mở stream ở CloudWatch Logs trước khi bạn thấy stdout của app. **Execution role** cấp quyền cho agent ECS/Fargate ở bước này, cũng như khi kéo image riêng từ ECR hay lấy secret khai báo trong task definition. Nếu policy vẫn ghi ARN của nhóm cũ, Allow cho `logs:CreateLogStream` chưa bao phủ đích mới. Đối chiếu action và ARN như ở **Bài 7 — Debug AccessDenied**.

**Task role** cấp credential cho code trong container, chẳng hạn quyền đọc S3 qua SDK. Quyền ghi Logs trên task role trong ca mở bài chỉ áp dụng cho lời gọi do ứng dụng thực hiện.

#### ⏸ Dừng lại — đoán trước

Sau khi sửa ARN và thấy app in dòng khởi động, lượt đọc một object S3 bằng SDK trả `AccessDenied`. Bạn đã xác nhận đúng bucket và key. Kiểm đâu tiếp?

- A. Execution role vì role này vừa được sửa và đã giúp container chạy.
- B. Task role vì SDK của ứng dụng cần đọc object bằng credential của nó.
- C. Service-linked role vì service quản lý vòng đời task.

Chọn **B**. Đọc `taskRoleArn` trên revision thực tế rồi kiểm quyền trên ARN object. Xác nhận caller identity bằng credential mà ứng dụng dùng như ở **Bài 7 — Debug AccessDenied**.

> **Nguồn.** AWS cấp credential riêng cho agent và container. Managed policy của execution role cho phép mở stream và gửi event. [Execution role](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_execution_IAM_role.html) · [Task role](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html)

<svg viewBox="0 0 500 205" role="img" aria-labelledby="hub14-b-t hub14-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub14-b-t">Hai đường gọi API từ một task definition</title>
<desc id="hub14-b-d">Task definition tham chiếu execution role cấp quyền cho tác vụ nền ghi log, và task role cấp quyền cho SDK của ứng dụng đọc S3.</desc>
<defs><marker id="hub14-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="153" y="14" width="194" height="39" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="250" y="39" text-anchor="middle">Task definition</text>
<rect x="22" y="87" width="206" height="45" rx="9" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="272" y="87" width="206" height="45" rx="9" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<g stroke="currentColor" fill="none" marker-end="url(#hub14-b-arr)"><path d="M200 53 L128 83"/><path d="M300 53 L372 83"/><path d="M125 132 V162"/><path d="M375 132 V162"/></g>
<g text-anchor="middle"><text x="125" y="114">Execution role → driver</text><text x="375" y="114">Task role → SDK</text><text x="125" y="187">Ghi CloudWatch Logs</text><text x="375" y="187">Đọc object từ S3</text></g>
</svg>

### 2.3 Giữ số task phù hợp với tải

So `desiredCount` với `runningCount` để thấy khoảng cách giữa số task mong muốn và số đang chạy. Theo service events tới task dừng. Tăng desired count khi revision vẫn dùng ARN log cũ sẽ lặp lỗi khởi tạo.

ECS Service Auto Scaling dùng Application Auto Scaling để đổi desired count trong khoảng đặt trước. Target tracking giữ metric quanh mức mục tiêu, ví dụ CPU trung bình 60%. Nếu app chủ yếu chờ API khác, CPU thấp vẫn có thể đi cùng request chờ lâu. Khi đó cân nhắc request trên mỗi target hoặc metric biểu diễn lượng việc mỗi task phải gánh.

Cân nhắc EKS khi cần API Kubernetes, ví dụ để chạy operator trên nhiều cluster. Xem **Bài 34 — App container end-to-end** để ghép database và pipeline, và **Bài 26 — Chiến lược deploy** về rollout.

## 3. Con số và một phép tính thử

Fargate Linux/x86 ở Bắc Virginia tính từ lúc bắt đầu tải image tới khi task kết thúc, theo giây với tối thiểu một phút. Giá tra 30/11/2026 là 0,04048 USD/vCPU-giờ và 0,004445 USD/GB-giờ. ALB tính 0,0225 USD mỗi giờ hoặc phần giờ và 0,008 USD mỗi LCU-giờ theo mức sử dụng. IPv4 công cộng tính 0,005 USD/địa chỉ-giờ. [Fargate](https://aws.amazon.com/fargate/pricing/) · [ELB](https://aws.amazon.com/elasticloadbalancing/pricing/) · [VPC](https://aws.amazon.com/vpc/pricing/)

Lấy một service hai task, mỗi task 0,25 vCPU và 0,5 GB, chạy đủ 730 giờ. Dùng ALB công khai ở hai AZ, giả sử hai IPv4 cho ALB và hai task ở public subnet, mỗi task có một IPv4 để tải image và gửi log. Giả sử ALB dùng trung bình 0,1 LCU.

```text
Hai task = 2 × 730 × (0,25 × 0,04048 + 0,5 × 0,004445) = 18,02005 USD
ALB + LCU = 730 × (0,0225 + 0,1 × 0,008) = 17,009 USD
IPv4 của ALB và task = 4 × 730 × 0,005 = 14,60 USD
Cộng các khoản trên = 49,62905 USD
```

## 4. Làm tay

Bật budget alarm theo **Bài 2 — Dựng account an toàn**. Tại Bắc Virginia, dự trù 0,01 USD trước tín dụng. Cho hai lần chạy với tổng cộng 10 phút tài nguyên, một IPv4 trong một giờ và 0,001 USD dự phòng log, tính `(10 ÷ 60) × 0,0123425 + 1 × 0,005 + 0,001 ≈ 0,0081 USD`. Đơn giá tra ngày 30/11/2026. Lab chạy task một lần để tách lỗi khởi tạo log khỏi vòng thay task của service. [Fargate](https://aws.amazon.com/fargate/pricing/) · [VPC](https://aws.amazon.com/vpc/pricing/) · [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)

### 4.1 Tạo đường ra và chuẩn bị hai role

Dùng Bash, AWS CLI v2, `jq` và `openssl`. Đổi `sandbox` thành profile thử nghiệm và kiểm account trả về trước khi chạy khối tạo tài nguyên. Profile cần quyền tạo các tài nguyên dưới đây và `iam:PassRole` cho hai role lab.

```bash
export AWS_PROFILE=sandbox
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
aws sts get-caller-identity
```

Subnet có route IPv4 tới Internet Gateway như ở **Bài 9 — VPC từ số 0**. Task cần IPv4 công cộng để tải image và gửi log. Security group giữ mặc định không có luật inbound.

```bash
N="hub14-$(openssl rand -hex 4)"
WORK=$(mktemp -d "/tmp/$N.XXXXXX")
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
GROUP="/ecs/$N"
VPC=$(aws ec2 create-vpc --cidr-block 10.92.0.0/24 \
  --query Vpc.VpcId --output text)
aws ec2 wait vpc-available --vpc-ids "$VPC"
SUB=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.92.0.0/26 \
  --query Subnet.SubnetId --output text)
aws ec2 wait subnet-available --subnet-ids "$SUB"
IGW=$(aws ec2 create-internet-gateway \
  --query InternetGateway.InternetGatewayId --output text)
aws ec2 create-tags --resources "$VPC" "$SUB" "$IGW" --tags "Key=Name,Value=$N"
aws ec2 attach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"
RT=$(aws ec2 describe-route-tables \
  --filters "Name=vpc-id,Values=$VPC" Name=association.main,Values=true \
  --query 'RouteTables[0].RouteTableId' --output text)
aws ec2 create-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0 \
  --gateway-id "$IGW"
SG=$(aws ec2 create-security-group --vpc-id "$VPC" --group-name "$N" \
  --description "Fargate logging lab" --query GroupId --output text)
NET="awsvpcConfiguration={subnets=[$SUB],securityGroups=[$SG],assignPublicIp=ENABLED}"
```

Task role có quyền ghi đúng nhóm mới. Execution role dùng policy cũ, trỏ vào nhóm có hậu tố `-old`. Tạo trước nhóm mới để cô lập lỗi mở stream.

```bash
aws logs create-log-group --log-group-name "$GROUP"
aws logs put-retention-policy --log-group-name "$GROUP" --retention-in-days 1
jq -n '{Version:"2012-10-17",Statement:[{Effect:"Allow",
  Principal:{Service:"ecs-tasks.amazonaws.com"},Action:"sts:AssumeRole"}]}' > "$WORK/trust.json"
EXEC_ROLE=$(aws iam create-role --role-name "$N-exec" \
  --assume-role-policy-document "file://$WORK/trust.json" --query Role.Arn --output text)
TASK_ROLE=$(aws iam create-role --role-name "$N-task" \
  --assume-role-policy-document "file://$WORK/trust.json" --query Role.Arn --output text)
STREAM="arn:aws:logs:us-east-1:$ACCOUNT:log-group:$GROUP:log-stream:*"
OLD_STREAM="arn:aws:logs:us-east-1:$ACCOUNT:log-group:$GROUP-old:log-stream:*"
jq -n --arg arn "$STREAM" '{Version:"2012-10-17",Statement:[{
  Effect:"Allow",Resource:$arn,Action:["logs:CreateLogStream","logs:PutLogEvents"]
}]}' > "$WORK/logs.json"
jq --arg arn "$OLD_STREAM" '.Statement[0].Resource = $arn' \
  "$WORK/logs.json" > "$WORK/old.json"
aws iam put-role-policy --role-name "$N-task" --policy-name LabLogs \
  --policy-document "file://$WORK/logs.json"
aws iam put-role-policy --role-name "$N-exec" --policy-name LabLogs \
  --policy-document "file://$WORK/old.json"
aws iam wait role-exists --role-name "$N-exec"
aws iam wait role-exists --role-name "$N-task"
sleep 10
```

### 4.2 Lấy lý do dừng từ ECS

Container in `container-started` rồi kết thúc. Cả hai lần dùng cùng revision. [Amazon Linux 2023](https://docs.aws.amazon.com/linux/al2023/ug/base-container.html)

```bash
jq -n --arg n "$N" --arg group "$GROUP" --arg exec "$EXEC_ROLE" --arg task "$TASK_ROLE" '{
  family:$n, requiresCompatibilities:["FARGATE"], networkMode:"awsvpc",
  cpu:"256", memory:"512", executionRoleArn:$exec, taskRoleArn:$task,
  containerDefinitions:[{name:"web",image:"public.ecr.aws/amazonlinux/amazonlinux:2023",
    essential:true,command:["/bin/echo","container-started"],
    logConfiguration:{logDriver:"awslogs",options:{
      "awslogs-group":$group,"awslogs-region":"us-east-1",
      "awslogs-stream-prefix":"web","mode":"blocking"}}}]
}' > "$WORK/task.json"
TD=$(aws ecs register-task-definition --cli-input-json "file://$WORK/task.json" \
  --query taskDefinition.taskDefinitionArn --output text)
aws ecs create-cluster --cluster-name "$N" --query 'cluster.clusterName' --output text
aws ecs wait clusters-active --clusters "$N"
aws ecs run-task --cluster "$N" --task-definition "$TD" --launch-type FARGATE \
  --network-configuration "$NET" --output json > "$WORK/run.json"
BAD=$(jq -er '.tasks[0].taskArn' "$WORK/run.json")
```

Nếu có ARN, chờ task dừng. Nếu chưa có ARN, đọc `failures` trong `run.json`.

```bash
aws ecs wait tasks-stopped --cluster "$N" --tasks "$BAD"
aws ecs describe-tasks --cluster "$N" --tasks "$BAD" \
  --query 'tasks[].{revision:taskDefinitionArn,stop:stoppedReason,container:containers[0].reason,exit:containers[0].exitCode}'
aws ecs describe-task-definition --task-definition "$TD" \
  --query 'taskDefinition.{exec:executionRoleArn,app:taskRoleArn,logs:containerDefinitions[0].logConfiguration.options}'
aws iam get-role-policy --role-name "$N-exec" --policy-name LabLogs \
  --query PolicyDocument.Statement[0].Resource --output text
printf '%s\n' "$STREAM"
```

Tìm lỗi mở stream trong `stop` hoặc `container` rồi so hai ARN. Lỗi pull image hoặc kết nối CloudWatch thuộc đường mạng của lab, cần phân biệt trước khi kết luận.

> **Chưa đo.** Cần quan sát chi tiết lỗi và thời điểm log đến trên sandbox. [Lỗi khởi tạo ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/resource-initialization-error.html)

<details>
<summary>Sửa quyền của bên mở stream và kiểm dòng log</summary>

Chỉ đổi policy của execution role. Task cũ đã dừng nên chạy task mới cùng revision. Lần này `STOPPED` với exit code 0 và log mang ID mới xác nhận container đã in xong.

```bash
aws iam put-role-policy --role-name "$N-exec" --policy-name LabLogs \
  --policy-document "file://$WORK/logs.json"
sleep 10
GOOD=$(aws ecs run-task --cluster "$N" --task-definition "$TD" \
  --launch-type FARGATE --network-configuration "$NET" \
  --query 'tasks[0].taskArn' --output text)
aws ecs wait tasks-stopped --cluster "$N" --tasks "$GOOD"
aws ecs describe-tasks --cluster "$N" --tasks "$GOOD" \
  --query 'tasks[].{stop:stoppedReason,exit:containers[0].exitCode}'
LOG_STREAM="web/web/${GOOD##*/}"
for ((i=0; i<12; i++)); do
  LOG=$(aws logs filter-log-events --log-group-name "$GROUP" \
    --log-stream-names "$LOG_STREAM" --filter-pattern '"container-started"' \
    --query 'events[0].message' --output text)
  if [ "$LOG" = container-started ]; then printf '%s\n' "$LOG"; break; fi
  sleep 5
done
```

</details>

### 4.3 Dọn tài nguyên

Gỡ mạng sau khi ENI đã biến mất.

```bash
aws ecs delete-cluster --cluster "$N" --query 'cluster.status'
aws ecs deregister-task-definition --task-definition "$TD" --query 'taskDefinition.status'
aws ecs delete-task-definitions --task-definitions "$TD" --query 'taskDefinitions[].status'
aws logs delete-log-group --log-group-name "$GROUP"
for ROLE in "$N-exec" "$N-task"; do
  aws iam delete-role-policy --role-name "$ROLE" --policy-name LabLogs
  aws iam delete-role --role-name "$ROLE"
done
for ((i=0; i<24; i++)); do
  COUNT=$(aws ec2 describe-network-interfaces --filters "Name=subnet-id,Values=$SUB" \
    --query 'length(NetworkInterfaces)' --output text)
  [ "$COUNT" = 0 ] && break
  sleep 5
done
if [ "$COUNT" = 0 ]; then
  aws ec2 delete-security-group --group-id "$SG"
  aws ec2 delete-subnet --subnet-id "$SUB"
  aws ec2 delete-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0
  aws ec2 detach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"
  aws ec2 delete-internet-gateway --internet-gateway-id "$IGW"
  aws ec2 delete-vpc --vpc-id "$VPC"
else
  printf 'Subnet %s vẫn còn ENI. Giữ các biến để chạy lại phần dọn mạng.\n' "$SUB"
fi
rm "$WORK"/{trust,logs,old,task,run}.json
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao service vẫn có task đang chạy nhưng revision mới chưa triển khai được?**

<details>
<summary>Đáp án</summary>

Task đang chạy có thể thuộc revision trước. So revision trên task đang chạy với revision của task dừng rồi đọc `stoppedReason` của task mới. Với lỗi khởi tạo log, đối chiếu execution role và nhóm log của revision mới.

</details>

**2. Vì sao mã ứng dụng có quyền gọi S3 nhưng driver log vẫn thất bại khi tạo stream?**

<details>
<summary>Đáp án</summary>

SDK trong container nhận quyền qua task role. Driver ghi log dùng execution role và cần `logs:CreateLogStream` trên ARN stream của log group. Hai quyết định IAM diễn ra trên hai actor và hai tài nguyên.

</details>

**3. Vì sao tăng desired count chưa làm tăng ngay công suất qua ALB?**

<details>
<summary>Đáp án</summary>

Task mới cần hoàn thành khởi tạo trước khi nhận request. Nếu execution role của revision thiếu quyền mở stream, scheduler có thể thử tạo task khác và gặp cùng lỗi. Dùng một lượt chạy thành công của cùng revision để xác nhận bản sửa quyền.

</details>

**Ôn lại — Bài 13. Vì sao trạng thái máy của ASG chưa trả lời được request HTTP qua ALB có tới ứng dụng?**

<details>
<summary>Đáp án</summary>

Kiểm EC2 nói về tình trạng của instance, còn kiểm target của ALB thử đích theo port, path và matcher đã cấu hình. Instance chạy bình thường vẫn có thể chứa một app lắng nghe sai port hoặc trả mã khác matcher.

</details>

## 6. Đi sâu

- [[cap-03-deploy]] — Đọc khi cần thay image công khai bằng image ECR gắn commit SHA, phối hợp rollout với bước migrate database và CI.
- [[cn-01-why-orchestration]] — Đọc khi đang cân nhắc yêu cầu hệ sinh thái Kubernetes để hiểu chi phí vận hành đi kèm controller và desired state.
- [[cn-07-services]] — Đọc khi chuyển mô hình IP thay theo task sang IP thay theo Pod để phân biệt abstraction Service với điểm vào cloud load balancer.

→ **Bài 15 — Lambda dưới nắp** — Khi một công việc được gọi theo từng đợt thay vì giữ web server chạy, ta chuyển sang xem môi trường thực thi được cấp và tái sử dụng thế nào.
