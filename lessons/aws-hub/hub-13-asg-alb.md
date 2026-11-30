# Bài 13 — ASG và ALB

## 1. Tình huống

Đội `quote-preview` đổi đường dẫn probe trước đợt phát hành. Trang `/` vẫn trả 200 qua ALB. Target duy nhất báo `Target.ResponseCodeMismatch`, còn EC2 và ASG đều báo máy khoẻ. Người trực định khởi động lại app. Vì sao trang vẫn chạy khi số đích khoẻ đã về 0?

## ⏸ Dừng lại — đoán trước

- A. Tăng desired capacity lên hai để máy bổ sung làm bộ đếm trở lại bình thường.
- B. So path và mã HTTP của probe với route ứng dụng, rồi kiểm nhóm đang dùng tín hiệu sức khoẻ nào để thay máy.
- C. Đổi health check sang kiểm TCP 80 của EC2 vì status check đang xanh.
- D. Kết luận cảnh báo sai vì `/` vẫn trả 200 qua load balancer.

## 2. Cơ chế

### 2.1 Đọc ba trạng thái của cùng một máy

Chọn **B**. Request vào **Application Load Balancer** (ALB) qua **listener**, tức cổng và giao thức dành cho client. Rule ở đó chuyển request tới một **target group**, nơi các đích dùng chung thiết lập kiểm tra sức khoẻ. Probe gọi path cấu hình riêng, nên `Target.ResponseCodeMismatch` có thể là 404 khi route chưa tồn tại. Với `Target.Timeout`, kiểm đường tới cổng và thời gian xử lý.

**Auto Scaling group** (ASG) mặc định dùng EC2 health check để thay máy lỗi. Bật thêm ELB health check thì ALB báo unhealthy cũng dẫn đến thay máy. Grace period trì hoãn quyết định của ASG khi máy mới boot. Trong lúc đó ALB vẫn tự probe.

> **Nguồn.** Probe ALB và tín hiệu dùng để thay máy được cấu hình riêng. [Health checks của target group](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html) · [Health checks của ASG](https://docs.aws.amazon.com/autoscaling/ec2/userguide/health-checks-overview.html)

<svg viewBox="0 0 486 243" role="img" aria-labelledby="hub13a-t hub13a-d" style="width:100%;max-width:580px;height:auto;display:block;margin:1.25rem auto">
<title id="hub13a-t">Đường HTTP và đường đánh giá sức khoẻ</title>
<desc id="hub13a-d">Client đi qua ALB tới ứng dụng. ALB kiểm đường dẫn riêng, còn ASG theo dõi EC2 và có thể bật thêm tín hiệu từ ALB.</desc>
<defs><marker id="hub13a-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<rect x="15" y="46" width="78" height="44" rx="7" fill="#8b5cf6" fill-opacity=".14" stroke="#8b5cf6"/>
<rect x="181" y="46" width="106" height="44" rx="7" fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"/>
<rect x="384" y="46" width="88" height="141" rx="7" fill="#10b981" fill-opacity=".14" stroke="#10b981"/>
<rect x="181" y="150" width="106" height="44" rx="7" fill="#f59e0b" fill-opacity=".14" stroke="#f59e0b"/>
<g fill="currentColor" font-size="15" text-anchor="middle"><text x="54" y="74">Client</text><text x="234" y="74">ALB</text><text x="428" y="74">HTTP app</text><text x="428" y="176">EC2</text><text x="234" y="179">ASG</text></g>
<g stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#hub13a-arrow)"><path d="M93 68H175"/><path d="M287 68H379"/><path d="M287 86L379 114" stroke="#f43f5e"/><path d="M384 170H293"/><path d="M234 90V144" stroke-dasharray="4 4"/></g>
<g fill="currentColor" font-size="14"><text x="116" y="59">GET /</text><text x="308" y="60">GET /</text><text x="301" y="126">GET /ready</text><text x="297" y="162">EC2 status</text><text x="17" y="122">ELB health nếu bật</text></g>
<path d="M154 118H225" stroke="currentColor" stroke-width="1" stroke-dasharray="4 4"/>
</svg>

Khi toàn bộ target đã đăng ký đều unhealthy, ALB **fail open** và vẫn gửi request tới chúng. Vì chỉ probe hỏi sai path, `/` còn trả 200. Thêm máy cùng phiên bản vẫn có lỗi 404 ở probe.

### 2.2 Quy mô nhóm và phiên bản máy là hai thay đổi riêng

**Launch template** lưu cấu hình máy từ **Bài 12 — EC2 thực chiến**. Ghim phiên bản để đối chiếu khi có lỗi. `MinSize` và `MaxSize` giới hạn `DesiredCapacity`. Thay máy lỗi giữ desired, còn scale out nâng desired, nên khi thấy máy mới hãy xem `describe-scaling-activities`.

**Target tracking** điều chỉnh desired để đưa metric về mức đã đặt. Với cùng 600 request/phút, `ALBRequestCountPerTarget` giảm từ 300 xuống 200 khi có thêm target thứ ba. Tổng request vẫn là 600. Warmup giúp ASG đợi máy mới ổn định trước khi tính tải của nó.

#### ⏸ Dừng lại — đoán trước

ASG có hai máy v1. Đội trỏ launch template sang v2 rồi scale out thêm một máy. Kết quả nào đúng?

- A. Cả ba máy cùng chuyển sang v2.
- B. Chỉ máy mới là v2.
- C. Máy mới dùng v1 tới khi ALB drain xong.

Chọn **B**. Máy cũ giữ cấu hình lúc launch. Dùng **instance refresh** với phiên bản đích để thay dần đội máy.

> **Nguồn.** Khi refresh, minimum và maximum healthy percentage điều khiển dung lượng giữ lại và cấp thêm. [Launch template](https://docs.aws.amazon.com/autoscaling/ec2/userguide/launch-templates.html) · [Instance refresh](https://docs.aws.amazon.com/autoscaling/ec2/userguide/instance-refresh-overview.html) · [Target tracking](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html)

### 2.3 Rút target khỏi đường đi trước khi tắt máy

Khi thay máy hay scale in, ASG rút target. ALB dừng gửi request mới và cho request đang chạy thời gian hoàn thành trong **deregistration delay**. Target cũ hiện `draining`.

<step-flow>
<svg viewBox="0 0 482 240" role="img" aria-labelledby="hub13b-t hub13b-d" style="width:100%;max-width:570px;height:auto;display:block;margin:1.25rem auto">
<title id="hub13b-t">Đường request trong lần thay máy</title>
<desc id="hub13b-d">Máy mới đạt healthy rồi nhận request. Máy cũ ngừng nhận request mới và hoàn thành request cũ trước khi bị rút.</desc>
<defs><marker id="hub13b-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g data-step="1">
<rect x="16" y="85" width="91" height="56" rx="8" fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"/>
<text x="61" y="119" fill="currentColor" text-anchor="middle" font-size="16">ALB</text>
</g>
<g data-step="1" data-until="3">
<rect x="339" y="30" width="124" height="54" rx="8" fill="#f59e0b" fill-opacity=".14" stroke="#f59e0b"/>
<text x="401" y="53" fill="currentColor" text-anchor="middle" font-size="15">Máy v1</text>
</g>
<g data-step="1" data-until="2">
<path d="M107 104L335 57" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub13b-arrow)"/>
<text x="281" y="55" fill="currentColor" text-anchor="end" font-size="14">Request mới</text>
</g>
<g data-step="2">
<rect x="339" y="153" width="124" height="54" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<text x="401" y="177" fill="currentColor" text-anchor="middle" font-size="15">Máy v2</text>
<text x="401" y="196" fill="currentColor" text-anchor="middle" font-size="14">healthy</text>
</g>
<g data-step="2">
<path d="M107 123L335 178" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub13b-arrow)"/>
<text x="166" y="166" fill="currentColor" font-size="14">Request mới</text>
</g>
<g data-step="3" data-until="3">
<path d="M339 57L111 104" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#hub13b-arrow)"/>
<text x="282" y="55" fill="currentColor" text-anchor="end" font-size="14">Phản hồi đang chờ</text>
<text x="401" y="72" fill="currentColor" text-anchor="middle" font-size="14">draining</text>
</g>
<g data-step="4">
<text x="401" y="55" fill="currentColor" text-anchor="middle" font-size="15">v1 đã rút</text>
</g>
</svg>
<step-note data-step="1">Với mức giữ 100% dung lượng, máy cũ tiếp tục phục vụ khi ASG bắt đầu đợt thay.</step-note>
<step-note data-step="2">Máy mới đã vượt qua probe. Trong khoảng hai máy cùng healthy, ALB có thể gửi request mới tới cả hai.</step-note>
<step-note data-step="3">Sau khi v1 bắt đầu deregister, request mới chỉ tới v2. v1 còn cơ hội hoàn thành request đang xử lý.</step-note>
<step-note data-step="4">Dung lượng trở lại mức desired khi ASG kết thúc thay máy. Tiến trình trên máy cũ cần sống đủ lâu để tận dụng thời gian drain.</step-note>
</step-flow>

Delay mặc định là 300 giây. Khi hết request, ALB có thể hoàn thành sớm dù còn hiển thị `draining`. Đóng kết nối giữa chừng có thể trả 5xx. [Deregistration delay](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-target-group-attributes.html#deregistration-delay)

## 3. Con số và một phép tính thử

Với target kiểu instance, ALB mặc định probe mỗi 30 giây và cần hai lỗi liên tiếp. Giả sử vừa có một probe thành công thì path đổi sang route sai. Bỏ qua thời gian phản hồi, cần đợi hai chu kỳ ở node đó.

```text
Mặc định: 2 × 30 = 60 giây.
Cấu hình lab: 2 × 10 = 20 giây.
```

> **Suy luận.** Nếu probe đầu tới ngay sau khi sửa path thì mốc sẽ sớm hơn một chu kỳ. Dùng target state và reason code để xác nhận, vì mỗi node ALB tự probe. [Health check](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù 1 giờ ở `us-east-1` cho hai `t3.micro`, hai root gp3 8 GiB, một ALB với hai IPv4 và 1 LCU: 2 × 0,0104 + 16 × 0,08 ÷ 720 + 0,0225 + 1 × 0,008 + 2 × 0,005 ≈ 0,0631 USD trước thuế, ưu đãi và data transfer. EC2 dùng IP riêng, tháng quy đổi 720 giờ. Giá tra 30/11/2026. [T3](https://aws.amazon.com/ec2/instance-types/t3/) · [EBS](https://aws.amazon.com/ebs/pricing/) · [ELB](https://aws.amazon.com/elasticloadbalancing/pricing/) · [IPv4](https://aws.amazon.com/vpc/pricing/)

Dành 20–30 phút với Bash, AWS CLI v2, `jq`, `curl` và `base64`. Sandbox cần quyền dựng VPC, EC2, ASG và ALB, đọc public parameter và tạo service-linked role khi dùng lần đầu.

### 4.1 Dựng một target qua ALB

Đổi `sandbox` thành profile của bạn và kiểm account qua STS.

```bash
export AWS_PROFILE=sandbox AWS_REGION=us-east-1 AWS_DEFAULT_OUTPUT=text
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
aws sts get-caller-identity
```

Hai subnet ở hai AZ. ALB chỉ nhận HTTP từ IPv4 của bạn. Origin Python trên AL2023 trả version ở `/` và 200 ở `/ready`.

```bash
LAB="hub13-$(date -u +%H%M%S)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub13-XXXXXXXX")
MYIP=$(curl -4fsS https://checkip.amazonaws.com)
VPC=$(aws ec2 create-vpc --cidr-block 10.13.0.0/24 \
  --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=$LAB}]" \
  --query Vpc.VpcId)
aws ec2 wait vpc-available --vpc-ids "$VPC"
read -r AZ_A AZ_B < <(aws ec2 describe-availability-zones \
  --filters Name=zone-type,Values=availability-zone Name=state,Values=available \
  --query 'AvailabilityZones[:2].ZoneName')
SUB_A=$(aws ec2 create-subnet --vpc-id "$VPC" --availability-zone "$AZ_A" \
  --cidr-block 10.13.0.0/26 --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=$LAB-a}]" \
  --query Subnet.SubnetId)
SUB_B=$(aws ec2 create-subnet --vpc-id "$VPC" --availability-zone "$AZ_B" \
  --cidr-block 10.13.0.64/26 --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=$LAB-b}]" \
  --query Subnet.SubnetId)
aws ec2 wait subnet-available --subnet-ids "$SUB_A" "$SUB_B"
IGW=$(aws ec2 create-internet-gateway \
  --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=$LAB}]" \
  --query InternetGateway.InternetGatewayId)
aws ec2 attach-internet-gateway --internet-gateway-id "$IGW" --vpc-id "$VPC"
RT=$(aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC" \
  Name=association.main,Values=true --query 'RouteTables[0].RouteTableId')
aws ec2 create-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW"
AMI=$(aws ssm get-parameter \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --query Parameter.Value)
ROOT=$(aws ec2 describe-images --image-ids "$AMI" \
  --query 'Images[0].RootDeviceName')

EDGE=$(aws ec2 create-security-group --group-name "$LAB-edge" \
  --description "Lab listener" --vpc-id "$VPC" --query GroupId)
APP=$(aws ec2 create-security-group --group-name "$LAB-app" \
  --description "Lab target" --vpc-id "$VPC" --query GroupId)
aws ec2 authorize-security-group-ingress --group-id "$EDGE" --protocol tcp \
  --port 80 --cidr "$MYIP/32"
aws ec2 authorize-security-group-ingress --group-id "$APP" \
  --ip-permissions "IpProtocol=tcp,FromPort=80,ToPort=80,UserIdGroupPairs=[{GroupId=$EDGE}]"

cat > "$WORK/app.sh" <<'SH'
#!/bin/bash
set -eu
install -d -m 0755 /opt/quote-preview
printf 'v1 %s\n' "$(hostname)" > /opt/quote-preview/index.html
printf 'ready\n' > /opt/quote-preview/ready
cat > /etc/systemd/system/quote-preview.service <<'UNIT'
[Unit]
Description=Quote preview lab
[Service]
ExecStart=/usr/bin/python3 -m http.server 80 --directory /opt/quote-preview
Restart=on-failure
[Install]
WantedBy=multi-user.target
UNIT
systemctl enable --now quote-preview.service
SH

jq -n --arg ami "$AMI" --arg root "$ROOT" --arg sg "$APP" --arg lab "$LAB" \
  --arg data "$(base64 < "$WORK/app.sh" | tr -d '\n')" '{
    ImageId:$ami, InstanceType:"t3.micro", UserData:$data,
    CreditSpecification:{CpuCredits:"standard"},
    MetadataOptions:{HttpEndpoint:"enabled",HttpTokens:"required"},
    NetworkInterfaces:[{DeviceIndex:0,AssociatePublicIpAddress:false,DeleteOnTermination:true,Groups:[$sg]}],
    BlockDeviceMappings:[{DeviceName:$root,Ebs:{VolumeSize:8,VolumeType:"gp3",
      Encrypted:true,DeleteOnTermination:true}}],
    TagSpecifications:[{ResourceType:"volume",Tags:[{Key:"Name",Value:$lab}]}]
  }' > "$WORK/template.json"
LT=$(aws ec2 create-launch-template --launch-template-name "$LAB" \
  --launch-template-data "file://$WORK/template.json" \
  --query LaunchTemplate.LaunchTemplateId)
```

Gắn ASG dùng EC2 health check vào target group.

```bash
TG=$(aws elbv2 create-target-group --name "$LAB" --protocol HTTP --port 80 \
  --vpc-id "$VPC" --health-check-path /ready --health-check-interval-seconds 10 \
  --healthy-threshold-count 2 \
  --query 'TargetGroups[0].TargetGroupArn')
aws elbv2 modify-target-group-attributes --target-group-arn "$TG" \
  --attributes Key=deregistration_delay.timeout_seconds,Value=20
read -r ALB DNS < <(aws elbv2 create-load-balancer --name "$LAB" --type application \
  --scheme internet-facing --subnets "$SUB_A" "$SUB_B" --security-groups "$EDGE" \
  --query 'LoadBalancers[0].[LoadBalancerArn,DNSName]')
aws elbv2 wait load-balancer-available --load-balancer-arns "$ALB"
aws elbv2 create-listener --load-balancer-arn "$ALB" --protocol HTTP \
  --port 80 --default-actions "Type=forward,TargetGroupArn=$TG"
aws autoscaling create-auto-scaling-group --auto-scaling-group-name "$LAB" \
  --launch-template "LaunchTemplateId=$LT,Version=1" --vpc-zone-identifier "$SUB_A,$SUB_B" \
  --target-group-arns "$TG" --min-size 1 --desired-capacity 1 --max-size 2 \
  --health-check-grace-period 60 \
  --tags "ResourceId=$LAB,ResourceType=auto-scaling-group,Key=Name,Value=$LAB,PropagateAtLaunch=true"
deadline=$((SECONDS + 180))
until IID=$(aws autoscaling describe-auto-scaling-groups --auto-scaling-group-names "$LAB" \
  --query 'AutoScalingGroups[0].Instances[0].InstanceId') &&
  [ "${IID:0:2}" = i- ]; do
  (( SECONDS < deadline )) || break
  sleep 5
done
if [ "${IID:0:2}" = i- ]; then
  aws elbv2 wait target-in-service --target-group-arn "$TG" --targets "Id=$IID" &&
    curl -4fsS --max-time 5 "http://$DNS/"
else
  printf 'ASG chưa cấp máy sau ba phút. Xem scaling activities hoặc dọn lab.\n' >&2
fi
```

### 4.2 Cố ý làm cho probe và client đọc hai route khác nhau

Đổi path, đợi unhealthy rồi đối chiếu reason với trạng thái ASG.

```bash
aws elbv2 modify-target-group --target-group-arn "$TG" --health-check-path /ready-v2
deadline=$((SECONDS + 120))
until [ "$(aws elbv2 describe-target-health --target-group-arn "$TG" \
  --targets "Id=$IID" --query 'TargetHealthDescriptions[0].TargetHealth.State')" = unhealthy ]; do
  (( SECONDS < deadline )) || break
  sleep 5
done
aws elbv2 describe-target-health --target-group-arn "$TG" \
  --query 'TargetHealthDescriptions[].{ID:Target.Id,State:TargetHealth.State,Reason:TargetHealth.Reason}' --output table
aws autoscaling describe-auto-scaling-instances --instance-ids "$IID" \
  --query 'AutoScalingInstances[].{ID:InstanceId,Health:HealthStatus,State:LifecycleState}'
curl -4sS --max-time 5 -w 'HTTP %{http_code}\n' "http://$DNS/"
```

<details>
<summary>Mở khi target unhealthy</summary>

Probe hỏi `/ready-v2` trong khi v1 chỉ có `/ready`. Đưa path về `/ready`, giữ matcher 200 và kiểm ID không đổi.

```bash
aws elbv2 modify-target-group --target-group-arn "$TG" --health-check-path /ready
aws elbv2 wait target-in-service --target-group-arn "$TG" --targets "Id=$IID"
curl -4fsS --max-time 5 "http://$DNS/"
```

</details>

### 4.3 Phát hành v2 và quan sát lần rút v1

Giữ `/ready`, bật ELB health check rồi refresh với dải 100–200% để dựng v2 trước. Lặp ba lệnh cuối đến `Successful`.

```bash
sed 's/v1 %s/v2 %s/' "$WORK/app.sh" > "$WORK/app-v2.sh"
jq -n --arg data "$(base64 < "$WORK/app-v2.sh" | tr -d '\n')" \
  '{UserData:$data}' > "$WORK/version.json"
V2=$(aws ec2 create-launch-template-version --launch-template-id "$LT" \
  --source-version 1 --launch-template-data "file://$WORK/version.json" \
  --query 'LaunchTemplateVersion.VersionNumber')
aws autoscaling update-auto-scaling-group --auto-scaling-group-name "$LAB" \
  --health-check-type ELB
aws autoscaling start-instance-refresh --auto-scaling-group-name "$LAB" \
  --desired-configuration "LaunchTemplate={LaunchTemplateId=$LT,Version=$V2}" \
  --preferences MinHealthyPercentage=100,MaxHealthyPercentage=200,InstanceWarmup=30
aws autoscaling describe-instance-refreshes --auto-scaling-group-name "$LAB" \
  --query 'InstanceRefreshes[0].{Status:Status,Done:PercentageComplete,Reason:StatusReason}'
aws elbv2 describe-target-health --target-group-arn "$TG" \
  --query 'TargetHealthDescriptions[].{ID:Target.Id,State:TargetHealth.State}'
curl -4fsS --max-time 5 "http://$DNS/"
```

Dọn khi refresh kết thúc. Nếu dừng giữa chừng, huỷ refresh rồi đợi. Xoá SG app trước vì rule tham chiếu SG ALB. Giữ service-linked role dùng chung.

```bash
aws autoscaling delete-auto-scaling-group --auto-scaling-group-name "$LAB" --force-delete
aws autoscaling wait group-not-exists --auto-scaling-group-names "$LAB"
aws elbv2 delete-load-balancer --load-balancer-arn "$ALB"
aws elbv2 wait load-balancers-deleted --load-balancer-arns "$ALB"
aws elbv2 delete-target-group --target-group-arn "$TG"
aws ec2 delete-launch-template --launch-template-id "$LT"
aws ec2 wait instance-terminated --filters "Name=tag:Name,Values=$LAB"
aws ec2 delete-security-group --group-id "$APP"
deadline=$((SECONDS + 120))
until aws ec2 delete-security-group --group-id "$EDGE"; do
  (( SECONDS < deadline )) || break
  sleep 5
done
if (( SECONDS < deadline )); then
  aws ec2 delete-subnet --subnet-id "$SUB_A" &&
    aws ec2 delete-subnet --subnet-id "$SUB_B" &&
    aws ec2 detach-internet-gateway --internet-gateway-id "$IGW" --vpc-id "$VPC" &&
    aws ec2 delete-internet-gateway --internet-gateway-id "$IGW" &&
    aws ec2 delete-vpc --vpc-id "$VPC"
else
  printf "Chưa xoá được SG ALB. Kiểm ENI trước khi dọn tiếp.\n" >&2
fi
rm -f "$WORK"/{app.sh,app-v2.sh,template.json,version.json}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao target unhealthy mà client vẫn nhận 200 trong lab?**

<details>
<summary>Đáp án</summary>

Probe nhận 404. ALB fail open nên `/` vẫn trả 200.

</details>

**2. Vì sao tăng desired lên hai với template v1 vẫn có thể giữ HealthyHostCount ở 0?**

<details>
<summary>Đáp án</summary>

Máy mới dùng cùng template nên cũng thiếu route mà probe hỏi.

</details>

**3. Vì sao tăng warmup lên 90 giây chưa chắc cứu được request đang chạy khi máy bị rút?**

<details>
<summary>Đáp án</summary>

Warmup dành cho máy mới. Request trên máy cũ dùng thời gian deregistration delay và cần tiến trình tiếp tục chạy.

</details>

**Ôn lại — Bài 12. Vì sao EC2 báo running chưa chứng minh được route `/ready` đã có?**

<details>
<summary>Đáp án</summary>

User data còn phải tạo file và bật service. Nó có thể dừng ở giữa dù EC2 báo running.

</details>

## 6. Đi sâu

- [[12-asg-elb]] — Đọc khi cần chọn ALB hay NLB và phân tích cross-zone khi target lệch giữa các AZ.
- [[16-networking]] — Đọc khi timeout vẫn xảy ra sau khi mở đúng cổng để lần theo đường mạng của target.
- [[18-dr-ha]] — Đọc khi cần tính phần năng lực phải còn lại sau khi mất một AZ.

→ **Bài 14 — Container trên ECS Fargate** — Đổi đối tượng được đăng ký và thay thế từ instance sang task, rồi kiểm lại đường ALB và quyền của workload.
