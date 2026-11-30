# Bài 10 — Nối riêng tư

## 1. Tình huống

Phí xử lý dữ liệu của NAT tăng thêm 27 USD sau khi nhóm chuyển job `catalog-import` sang subnet mới. Job vẫn tải đủ 600 GB từ bucket S3 cùng Region, và phần tiền giờ của NAT không đổi. Cả hai subnet private đều có đường ra NAT cho các lượt gọi bên ngoài AWS. Gateway endpoint S3 vẫn hiện `Available`. Vậy vì sao cùng một job đọc S3 lại bắt đầu phát sinh tiền NAT?

## ⏸ Dừng lại — đoán trước

Bạn kiểm gì trước?

- A. Tăng số lần thử lại của SDK để đợi endpoint đồng bộ.
- B. Tìm route tới S3 trong bảng đang có hiệu lực với subnet mới, rồi đối chiếu bảng đó với danh sách bảng gắn vào endpoint.
- C. Mở inbound TCP 443 trên security group của worker để đón phản hồi về.
- D. Cấp thêm quyền đọc S3 cho role vì endpoint đang `Available`.

## 2. Cơ chế

### 2.1 Cùng một tên S3, mỗi subnet chọn đường theo bảng của mình

Chọn **B**. Áp dụng quy tắc route khớp dài nhất ở Bài 9. AWS duy trì **prefix list**, danh sách dải IP của S3 trong Region, và tự thêm route từ prefix list tới **gateway endpoint** ở từng bảng đã chọn. Tên S3 giữ nguyên và đường qua endpoint không cần NAT.

Bảng cũ có đích `pl-...` và target `vpce-...`. Subnet mới dùng bảng riêng, còn endpoint chỉ gắn với bảng cũ. Thiếu route prefix list, IP S3 khớp tuyến mặc định tới NAT nên job vẫn đọc được và NAT tính phí xử lý. Nếu bảng mới cũng thiếu tuyến mặc định thì đích S3 ngoài CIDR của VPC sẽ hết đường.

<step-flow>
<svg viewBox="0 0 500 375" role="img" aria-labelledby="hub10-r-t hub10-r-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub10-r-t">Một endpoint, hai bảng route</title>
<desc id="hub10-r-d">Cùng đích S3, subnet cũ có route prefix list. Subnet mới đi qua NAT cho đến khi gắn bảng của nó vào endpoint.</desc>
<defs><marker id="hub10-r-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8 Z" fill="currentColor"/></marker></defs>
<rect x="22" y="28" width="174" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="109" y="57" text-anchor="middle">Subnet cũ</text><rect x="304" y="28" width="174" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="391" y="57" text-anchor="middle">Subnet mới</text><rect x="22" y="113" width="174" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="109" y="142" text-anchor="middle">Bảng cũ · pl-s3</text><rect x="304" y="113" width="174" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="391" y="142" text-anchor="middle">Bảng mới</text><rect x="152" y="222" width="196" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="250" y="251" text-anchor="middle">Gateway endpoint</text><rect x="152" y="309" width="196" height="46" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="250" y="338" text-anchor="middle">S3 cùng Region</text>
<path d="M109 75 V111" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/><path d="M391 75 V111" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/>
<g data-step="1"><path d="M109 160 V195 H210 V220" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/><path d="M250 269 V307" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/></g>
<g data-step="2" data-until="2"><rect x="377" y="222" width="100" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><path d="M427 269 V331 H350" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/><path d="M391 160 V220" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/><text x="427" y="251" text-anchor="middle">NAT</text></g>
<g data-step="3"><path d="M391 160 V195 H289 V220" fill="none" stroke="currentColor" marker-end="url(#hub10-r-a)"/><text x="350" y="188" text-anchor="end">pl-s3</text></g>
</svg>
<step-note data-step="1">Địa chỉ S3 khớp prefix list nên bảng cũ dẫn gói về gateway endpoint.</step-note>
<step-note data-step="2">Bảng mới thiếu prefix list nên tuyến mặc định đưa lưu lượng S3 qua NAT.</step-note>
<step-note data-step="3">Gắn bảng mới vào endpoint để AWS thêm route. Tên dịch vụ và object được giữ nguyên.</step-note>
</step-flow>

> **Nguồn.** Gateway endpoint phục vụ S3 và DynamoDB. AWS thêm route vào bảng đã chọn. Tuyến prefix list thắng tuyến mặc định cho lưu lượng cùng Region, còn tuyến cụ thể hơn thắng tuyến endpoint. Tài liệu S3 cũng nêu kết nối TCP đang mở có thể bị ngắt khi đổi đường. [Gateway endpoints](https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html) · [Gateway endpoint cho Amazon S3](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html)

Một **interface endpoint** tạo interface mạng có IP riêng trong mỗi AZ đã chọn. Với Secrets Manager, bật **private DNS** để tên dịch vụ theo Region trả IP riêng trong VPC. SG của endpoint cần cho phép worker mở TCP 443. Khi khoanh lỗi, tra DNS ngay tại worker rồi kiểm 443 tới IP vừa nhận. Gateway endpoint không có SG riêng. Để giới hạn đích đi ra từ worker, SG của worker có thể tham chiếu prefix list S3.

> **Nguồn.** Tài liệu PrivateLink mô tả interface mạng ở subnet được chọn, SG điều khiển truy cập từ VPC, cùng private hosted zone do AWS tạo để ánh xạ tên dịch vụ khi bật private DNS. [Tạo interface endpoint](https://docs.aws.amazon.com/vpc/latest/privatelink/create-interface-endpoint.html) · [DNS và truy cập dịch vụ](https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html)

#### ⏸ Dừng lại — đoán trước

Sau khi chuyển sang endpoint, worker nhận HTTP 403 từ S3. Trước đó cùng role và object đọc được qua NAT. Bạn mở cấu hình nào?

- A. Endpoint policy và các điều kiện trên bucket policy liên quan đến đường qua endpoint.
- B. Bảng route để thêm một tuyến mặc định ra Internet trước khi xét lỗi 403.
- C. Cổng inbound 443 của worker để trả lời request tải file.

### 2.2 Đường đi mở rồi mới đọc lớp quyền

Chọn **A**. S3 đã trả 403 nên đường mạng đã thông cho lời gọi này. **Endpoint policy** giới hạn principal, action và tài nguyên đi qua endpoint. Bản mặc định cho phép truy cập đầy đủ qua endpoint, còn quyền đọc vẫn do IAM và bucket policy quyết định theo Bài 5. Nếu giới hạn theo role trên gateway endpoint, đặt `Principal` là `"*"` và lọc bằng `aws:PrincipalArn`.

Bucket policy còn có thể dùng `aws:SourceVpce` để giới hạn theo ID endpoint. Khi thay endpoint, một Deny viết theo ID cũ có thể chặn đường mới dù endpoint policy cho phép.

> **Nguồn.** AWS mô tả endpoint policy là lớp quyền riêng và nêu cách giới hạn principal cho gateway endpoint. Tài liệu S3 mô tả giới hạn truy cập theo `aws:SourceVpce`. [VPC endpoint policies](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-access.html) · [S3 gateway endpoints](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html)

### 2.3 Nối đến một dịch vụ hay nối giữa các mạng

Để gọi API có IP riêng trong VPC B từ VPC A, **VPC peering** nối trực tiếp hai VPC có CIDR tách biệt. A cần route tới dải của B và B cần route về A. Nếu B cũng nối với C, A vẫn không tới C qua B. A cũng không dùng nhờ gateway endpoint S3 ở B. Khi sáu VPC cần mọi cặp giao tiếp trực tiếp, đội mạng quản lý `6 × 5 / 2 = 15` peering.

<svg viewBox="0 0 500 287" role="img" aria-labelledby="hub10-h-t hub10-h-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub10-h-t">Một đường ngang và một điểm chuyển tiếp chung</title>
<desc id="hub10-h-d">Peering A–B và B–C không tạo đường A–C. Khi nối qua Transit Gateway, các attachment hội tụ tại hub và có thể định tuyến qua hub.</desc>
<defs><marker id="hub10-h-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8 Z" fill="currentColor"/></marker></defs>
<text x="125" y="31" text-anchor="middle">Peering</text><text x="375" y="31" text-anchor="middle">Transit Gateway</text><path d="M250 20 V285" stroke="currentColor" opacity="0.3"/>
<rect x="16" y="54" width="62" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="47" y="83" text-anchor="middle">A</text><rect x="171" y="54" width="62" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="202" y="83" text-anchor="middle">B</text><rect x="171" y="209" width="62" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="202" y="238" text-anchor="middle">C</text><path d="M79 77 H170" fill="none" stroke="currentColor" /><path d="M202 101 V208" fill="none" stroke="currentColor" />
<path d="M48 103 L171 228" stroke="#f43f5e" stroke-dasharray="4 4"/><path d="M102 158 L118 174 M118 158 L102 174" stroke="#f43f5e" stroke-width="2"/>
<rect x="268" y="54" width="62" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="299" y="83" text-anchor="middle">A</text><rect x="422" y="54" width="62" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="453" y="83" text-anchor="middle">B</text><rect x="344" y="209" width="62" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="375" y="238" text-anchor="middle">C</text><rect x="326" y="130" width="98" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="375" y="159" text-anchor="middle">TGW</text>
<path d="M299 102 V153 H324" fill="none" stroke="currentColor" /><path d="M453 102 V153 H426" fill="none" stroke="currentColor" /><path d="M375 177 V208" fill="none" stroke="currentColor" />
</svg>

**Transit Gateway** (TGW) đưa các VPC về một nút chuyển tiếp, mỗi VPC nối qua một attachment. VPC A vẫn cần route tới TGW. Bảng route gắn với attachment mà gói đi vào TGW quyết định attachment đi ra. Đường về cũng cần route tương ứng. Khi cần chia môi trường, dùng bảng riêng cho từng nhóm.

> **Suy luận.** Với sáu VPC, TGW cần sáu attachment thay cho 15 peering. Tính thêm phí attachment và dữ liệu khi chọn TGW. Nếu chỉ cần dùng một API do đội khác công bố, xem mẫu PrivateLink trong [[16-networking]]. [Giới hạn peering](https://docs.aws.amazon.com/vpc/latest/peering/invalid-peering-configurations.html) · [AWS Transit Gateway](https://docs.aws.amazon.com/vpc/latest/tgw/tgw-transit-gateways.html)

## 3. Con số và một phép tính thử

Ví dụ giá AWS ở Ohio là 0,045 USD/giờ NAT theo AZ và 0,045 USD/GB xử lý (tra 30/11/2026). Giả sử NAT cùng AZ chạy 730 giờ, xử lý 600 GB S3 cùng Region và 40 GB cho đối tác. Số GB tính cả hai chiều như Bài 4. Chuyển S3 sang gateway endpoint miễn phí và giữ NAT cho đối tác. [Giá Amazon VPC](https://aws.amazon.com/vpc/pricing/) · [Giá AWS PrivateLink](https://aws.amazon.com/privatelink/pricing/)

```text
Trước = 730 × 0,045 + (600 + 40) × 0,045 = 61,65 USD
Sau   = 730 × 0,045 + 40 × 0,045         = 34,65 USD
Chênh = 600 × 0,045                     = 27,00 USD/tháng
```

Khoản chênh chỉ tính phần xử lý của NAT. Nhóm vẫn trả tiền giờ vì còn giữ NAT, cùng các dòng IPv4 công cộng, egress và phí sử dụng S3 nếu có.

Tách riêng một workload đẩy 600 GB log lên CloudWatch Logs qua NAT. Với hai AZ, giá ví dụ 0,01 USD/giờ mỗi interface và 0,01 USD/GB bậc đầu, interface endpoint Logs tốn `2 × 730 × 0,01 + 600 × 0,01 = 20,60 USD`. Khoản NAT xử lý tránh được là 27,00 USD, chênh 6,40 USD trước phí truyền dữ liệu khác. Phí ingest log vẫn giữ nguyên. [CloudWatch Logs qua interface endpoint](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/cloudwatch-logs-and-interface-VPC.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dùng Bash, AWS CLI v2, curl và awk tại `us-east-1`. Nếu dùng trong một giờ, NAT theo AZ và một IPv4 công cộng tốn khoảng `0,045 + 0,005 = 0,05 USD`. Máy `t3.micro` và ổ gp3 8 GB cộng `0,0104 + 8 × 0,08 / 720 ≈ 0,0113 USD`. Với probe nhỏ và gateway endpoint miễn phí, dự trù dưới 0,07 USD. NAT tính tròn giờ, nên dọn ngay sau lab. Giá tra 30/11/2026. [Giá VPC](https://aws.amazon.com/vpc/pricing/) · [EC2 T3](https://aws.amazon.com/ec2/instance-types/t3/) · [Giá EBS](https://aws.amazon.com/ebs/pricing/) · [Giá S3](https://aws.amazon.com/s3/pricing/)

### 4.1 Để subnet worker rơi vào tuyến mặc định

Dùng profile sandbox có quyền quản lý EC2, S3 và đọc public parameter SSM. Dừng nếu STS trả account khác dự kiến. NAT và worker ở cùng AZ, còn endpoint ban đầu chỉ gắn bảng mô phỏng đường cũ.

```bash
export AWS_PROFILE=sandbox AWS_DEFAULT_REGION=us-east-1 AWS_REGION=us-east-1
aws sts get-caller-identity
export AWS_PAGER="" AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
LAB="hub10-$(date -u +%s)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub10-XXXXXX")
TAG="ResourceType=vpc,Tags=[{Key=Name,Value=$LAB}]"
VPC=$(aws ec2 create-vpc --cidr-block 10.80.0.0/16 \
  --tag-specifications "$TAG" --query Vpc.VpcId --output text)
aws ec2 wait vpc-available --vpc-ids "$VPC"
SUBNET=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.80.10.0/24 \
  --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=$LAB-new}]" \
  --query Subnet.SubnetId --output text)
AZ=$(aws ec2 describe-subnets --subnet-ids "$SUBNET" --query 'Subnets[0].AvailabilityZone' --output text)
PUBLIC=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.80.20.0/24 \
  --availability-zone "$AZ" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=$LAB-public}]" \
  --query Subnet.SubnetId --output text)
MAIN=$(aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC" "Name=association.main,Values=true" \
  --query 'RouteTables[0].RouteTableId' --output text)
IGW=$(aws ec2 create-internet-gateway --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=$LAB}]" \
  --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"
aws ec2 create-route --route-table-id "$MAIN" --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW"
EIP=$(aws ec2 allocate-address --domain vpc --tag-specifications "ResourceType=elastic-ip,Tags=[{Key=Name,Value=$LAB}]" \
  --query AllocationId --output text)
NAT=$(aws ec2 create-nat-gateway --subnet-id "$PUBLIC" --allocation-id "$EIP" \
  --tag-specifications "ResourceType=natgateway,Tags=[{Key=Name,Value=$LAB}]" \
  --query NatGateway.NatGatewayId --output text)
aws ec2 wait nat-gateway-available --nat-gateway-ids "$NAT"
OLD=$(aws ec2 create-route-table --vpc-id "$VPC" \
  --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=$LAB-old}]" \
  --query RouteTable.RouteTableId --output text)
NEW=$(aws ec2 create-route-table --vpc-id "$VPC" \
  --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=$LAB-new}]" \
  --query RouteTable.RouteTableId --output text)
aws ec2 create-route --route-table-id "$NEW" --destination-cidr-block 0.0.0.0/0 --nat-gateway-id "$NAT"
ASSOC=$(aws ec2 associate-route-table --subnet-id "$SUBNET" \
  --route-table-id "$NEW" --query AssociationId --output text)
VPCE=$(aws ec2 create-vpc-endpoint --vpc-id "$VPC" --vpc-endpoint-type Gateway \
  --service-name com.amazonaws.us-east-1.s3 --route-table-ids "$OLD" \
  --tag-specifications "ResourceType=vpc-endpoint,Tags=[{Key=Name,Value=$LAB}]" \
  --query VpcEndpoint.VpcEndpointId --output text)
```

### 4.2 Đọc dấu vết từ trong subnet

Probe tới object riêng tư qua HTTPS. HTTP 403 từ S3 chứng minh đường mạng hoạt động, còn chữ ký của worker nằm ngoài phép thử. User data ghi vào console EC2 để máy thử không cần SSH hay IAM role.

```bash
BUCKET="$LAB-$ACCOUNT"
aws s3api create-bucket --bucket "$BUCKET"
printf '{"ready":true}\n' > "$WORK/manifest.json"
aws s3api put-object --bucket "$BUCKET" --key manifest.json \
  --body "$WORK/manifest.json"
AMI=$(aws ssm get-parameter \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --query Parameter.Value --output text)
cat > "$WORK/probe.sh" <<EOF
#!/bin/bash
for attempt in \$(seq 1 60); do
  http=\$(curl -s -o /dev/null --connect-timeout 3 --max-time 5 \\
    -w '%{http_code}' "https://$BUCKET.s3.us-east-1.amazonaws.com/manifest.json")
  code=\$?
  printf 'hub10-probe %s curl=%s http=%s\\n' "\$(date -u +%s)" "\$code" "\$http" > /dev/console
  sleep 10
done
EOF
INSTANCE=$(aws ec2 run-instances --image-id "$AMI" --instance-type t3.micro \
  --subnet-id "$SUBNET" --no-associate-public-ip-address --credit-specification CpuCredits=standard \
  --metadata-options HttpTokens=required --user-data "file://$WORK/probe.sh" \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$LAB}]" \
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-running --instance-ids "$INSTANCE"
```

Tìm tuyến thắng trong bảng gắn với subnet. Vòng chờ lấy một phản hồi S3 từ console rồi dừng sau tối đa hai phút.

```bash
aws ec2 describe-vpc-endpoints --vpc-endpoint-ids "$VPCE" \
  --query 'VpcEndpoints[0].{State:State,Tables:RouteTableIds}'
aws ec2 describe-route-tables --route-table-ids "$OLD" "$NEW" \
  --query 'RouteTables[].{Table:RouteTableId,Routes:Routes,Assoc:Associations[].SubnetId}'
probe_after() {
  local since=$1 deadline=$((SECONDS + 120))
  until aws ec2 get-console-output --instance-id "$INSTANCE" --latest --query Output --output text |
    awk -v since="$since" '/hub10-probe/ && $2 >= since && /curl=0 http=403/ {line=$0} END {if (line) print line; else exit 1}'
  do
    [ "$SECONDS" -lt "$deadline" ] || return 1
    sleep 5
  done
}
probe_after 0
```

Bảng `new` có tuyến mặc định tới NAT và chưa có prefix list. Vì vậy lượt HTTPS thành công về mặt kết nối nhưng vẫn đi qua NAT.

### 4.3 Gắn bảng đúng và đọc lại

<details>
<summary>Mở sau khi đã đối chiếu hai bảng</summary>

Thêm bảng `new` vào endpoint. Kiểm tuyến S3 mới, rồi bỏ tuyến NAT trong subnet riêng của lab để chứng minh đường tới S3 vẫn hoạt động.

```bash
aws ec2 modify-vpc-endpoint --vpc-endpoint-id "$VPCE" --add-route-table-ids "$NEW"
aws ec2 describe-route-tables --route-table-ids "$NEW" --query 'RouteTables[0].Routes'
aws ec2 delete-route --route-table-id "$NEW" --destination-cidr-block 0.0.0.0/0
probe_after "$(($(date -u +%s) + 6))"
```

Lượt 403 mới xác nhận đường S3 qua endpoint vẫn hoạt động khi subnet không còn tuyến NAT. Trong ca thật, giữ tuyến mặc định cho các đích ngoài S3.

</details>

Dừng máy trước khi dọn subnet. Chờ NAT xoá xong mới thả Elastic IP.

```bash
aws ec2 terminate-instances --instance-ids "$INSTANCE"
aws ec2 wait instance-terminated --instance-ids "$INSTANCE"
aws ec2 delete-nat-gateway --nat-gateway-id "$NAT"
aws ec2 wait nat-gateway-deleted --nat-gateway-ids "$NAT"
aws ec2 release-address --allocation-id "$EIP"
aws ec2 delete-vpc-endpoints --vpc-endpoint-ids "$VPCE"
aws ec2 disassociate-route-table --association-id "$ASSOC"
aws ec2 delete-route-table --route-table-id "$NEW"
aws ec2 delete-route-table --route-table-id "$OLD"
aws ec2 delete-subnet --subnet-id "$SUBNET"
aws ec2 delete-subnet --subnet-id "$PUBLIC"
aws ec2 delete-route --route-table-id "$MAIN" --destination-cidr-block 0.0.0.0/0
aws ec2 detach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"
aws ec2 delete-internet-gateway --internet-gateway-id "$IGW"
aws ec2 delete-vpc --vpc-id "$VPC"
aws s3api delete-object --bucket "$BUCKET" --key manifest.json
aws s3api delete-bucket --bucket "$BUCKET"
rm -f "$WORK"/{probe.sh,manifest.json}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao cùng tên S3, một subnet có thể đi NAT trong khi subnet kia qua gateway endpoint?**

<details>
<summary>Đáp án</summary>

Bảng gắn endpoint có prefix list khớp IP S3 cùng Region. Bảng còn lại dùng tuyến mặc định tới NAT. Vì vậy cần kiểm bảng thực sự gắn với từng subnet.

</details>

**2. Vì sao vẫn thấy 403 sau khi đường qua endpoint đã hoạt động?**

<details>
<summary>Đáp án</summary>

Đường mạng đã thông, nhưng S3 còn xét quyền. Chẳng hạn bucket vẫn đòi ID endpoint cũ. Giữ nguyên phiên và action rồi so ARN cùng điều kiện.

</details>

**3. Vì sao nối B với cả A và C không làm B thành nút chuyển tiếp qua peering?**

<details>
<summary>Đáp án</summary>

Peering chỉ phục vụ từng cặp. Nối A với C trực tiếp hoặc cấu hình đường hai chiều qua TGW.

</details>

**Ôn lại — Bài 9. Vì sao bảng main có tuyến đúng mà subnet vẫn timeout?**

<details>
<summary>Đáp án</summary>

Subnet dùng bảng đã được association riêng. Chỉ khi không có association riêng thì main có hiệu lực. Đọc tuyến trong bảng thực tế rồi kiểm đích và đường về.

</details>

## 6. Đi sâu

- [[16-networking]] — Đọc khi cần thiết kế kết nối nhiều mạng, chia bảng TGW hoặc so PrivateLink với đường lai về tại chỗ.
- [[19-cost-optimization]] — Đọc khi đã có số GB xử lý và cần tách các dòng truyền dữ liệu trong dự toán tổng thể.
- [[net-06-routing-forwarding]] — Đọc khi cần tự làm phép chọn tuyến theo prefix và khoanh lỗi từ địa chỉ đích.
- [[10-iam-advanced]] — Đọc khi role và bucket thuộc hai account và cần lần lại đường cấp quyền bên gọi lẫn bên giữ tài nguyên.

→ **Bài 11 — DNS và edge** — Từ đường riêng của worker, chuyển sang đường người dùng đi vào một dịch vụ edge đứng trước bucket.
