# Bài 9 — VPC từ số 0

## 1. Tình huống

Lúc 09:17, worker `invoice-dispatch` bắt đầu báo `connect timeout` khi gọi API nội bộ tại `10.40.16.10:8080`. Cùng phiên bản worker từ subnet cũ vẫn gọi được, còn từ subnet mới thì cả ba lượt thử đều hết hạn sau 2 giây. Người trực thấy bảng route đã có tuyến `local` cho toàn dải VPC và security group của API đã mở TCP 8080 cho worker. Trong thay đổi sáng nay còn có một network ACL được gắn vào subnet mới, với rule đi ra đích 8080. Nếu gói đi có đường và được phép, chiều nào của kết nối cần kiểm tiếp?

## ⏸ Dừng lại — đoán trước

Bạn tìm bằng chứng gì trước khi thay đổi cấu hình?

- A. Kiểm route mặc định ra Internet của cả hai subnet.
- B. Kiểm rule đi vào subnet worker cho gói TCP trả về cổng nguồn của worker.
- C. Xin địa chỉ IPv4 công cộng cho API để worker gọi lại.
- D. Mở inbound TCP 8080 trên chính security group của worker.

## 2. Cơ chế

### 2.1 Chia dải địa chỉ theo thứ cần nối và sức chứa cần giữ

Chọn **B**. Worker mở kết nối từ một cổng nguồn tạm, ví dụ 49152, tới cổng đích 8080. Gói trả lời đi từ 8080 về 49152. Khi mạng có rule ở từng chiều, một ACL cho phép request đi tới 8080 chưa nói gì về gói quay về 49152.

**VPC** là mạng riêng trong một Region. Một **subnet** lấy một dải địa chỉ con của VPC và nằm trong đúng một AZ đã gặp ở **Bài 1 — AWS là một đống API**. IPv4 CIDR `10.40.0.0/16` giữ cố định 16 bit đầu. CIDR subnet `10.40.16.0/24` giữ cố định 24 bit, vì vậy phạm vi hẹp hơn và nằm trọn trong VPC. Hai subnet trong một VPC cần các dải riêng không chồng lấn.

Đội dành `10.40.0.0/16` cho prod và `10.41.0.0/16` cho stg sau khi đối chiếu dải đã cấp cho các mạng sẽ nối. Trong prod, tầng public dùng `10.40.0.0/24` ở AZ A và `10.40.1.0/24` ở AZ B. Tầng ứng dụng dùng `10.40.16.0/24` và `10.40.17.0/24` theo cùng thứ tự. Các dải trống dành cho subnet bổ sung.

Tính IP lúc thay phiên bản vì interface cũ và mới có thể cùng tồn tại. Khi kiểm trước rollout, lấy `AvailableIpAddressCount` ở đúng subnet vì IP trống ở AZ khác không giải quyết được subnet đang cạn.

> **Nguồn.** AWS mô tả ràng buộc CIDR IPv4, dải subnet không chồng nhau và năm địa chỉ AWS giữ trong mỗi subnet IPv4 thông thường. [Subnet sizing](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html)

### 2.2 Tìm bảng route đang có hiệu lực rồi đọc đích gói

**Route table** của subnet chọn chặng tiếp theo theo địa chỉ đích. Subnet chưa gán riêng dùng bảng main của VPC. Nếu đích `10.40.16.10` khớp cả tuyến `10.40.0.0/16 → local` và `0.0.0.0/0`, tuyến `/16` thắng vì cụ thể hơn. Xác nhận association của subnet trước khi đọc bảng.

**Internet gateway (IGW)** là cổng kết nối VPC với Internet. Subnet có route trực tiếp ra IGW là public subnet. Để EC2 ra Internet qua đó bằng IPv4, máy cũng cần IPv4 công cộng hoặc Elastic IP và rule phù hợp. Với subnet private, route mặc định có thể trỏ tới **public NAT gateway theo AZ** ở public subnet. NAT và IGW đưa lưu lượng ra bằng Elastic IP của NAT. Đường này phục vụ phiên khởi tạo từ private và gói trả lời thuộc phiên đó.

<step-flow>
<svg viewBox="0 0 500 375" role="img" aria-labelledby="hub09-a-t hub09-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub09-a-t">Đường IPv4 từ subnet private</title>
<desc id="hub09-a-d">Một đích nội bộ được định tuyến qua local. Đích Internet đi qua NAT public và IGW.</desc>
<defs><marker id="hub09-a-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker></defs>
<rect x="12" y="63" width="476" height="290" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<text x="250" y="86" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">VPC prod · 10.40.0.0/16</text>
<rect x="27" y="108" width="205" height="230" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<rect x="267" y="108" width="205" height="230" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="130" y="132" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Private subnet AZ A</text>
<text x="370" y="132" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Public subnet AZ A</text>
<text x="130" y="150" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">10.40.16.0/24</text>
<text x="370" y="150" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">10.40.0.0/24</text>
<rect x="70" y="259" width="120" height="42" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="130" y="285" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Worker</text>
<rect x="307" y="259" width="125" height="42" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="369.5" y="285" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">10.40.0.10</text>
<rect x="307" y="171" width="125" height="42" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="369.5" y="197" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Public NAT</text>
<rect x="207" y="20" width="86" height="37" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="250" y="43.5" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Internet</text>
<rect x="407" y="22" width="74" height="35" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="444" y="44.5" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">IGW</text>
<g data-step="1">
<path d="M191 280 H306" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub09-a-arrow)"/>
<text x="248" y="270" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">local</text>
</g>
<g data-step="2">
<path d="M130 258 V192 H306" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub09-a-arrow)"/>
<text x="217" y="181" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">0.0.0.0/0</text>
</g>
<g data-step="3">
<path d="M433 192 H462 V58" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub09-a-arrow)"/>
<path d="M407 39 H294" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub09-a-arrow)"/>
</g>
</svg>
<step-note data-step="1">Đích 10.40.0.10 khớp tuyến local. Hai địa chỉ vẫn ở trong VPC.</step-note>
<step-note data-step="2">Nếu đích là IPv4 Internet, bảng private dùng tuyến mặc định tới NAT public.</step-note>
<step-note data-step="3">Bảng public chuyển lưu lượng của NAT sang IGW. Đích Internet thấy địa chỉ Elastic IP.</step-note>
</step-flow>

> **Nguồn.** AWS chọn route theo tiền tố khớp dài nhất. Tài liệu IGW mô tả yêu cầu public IPv4 của EC2, còn tài liệu NAT mô tả cách đặt public NAT gateway và đường qua IGW. [Route tables](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-route-tables.html) · [Internet gateways](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html) · [NAT gateways](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html)

#### ⏸ Dừng lại — đoán trước

Thay lời gọi thành TCP `10.40.0.10:8080` từ cùng worker. Subnet worker có cả `10.40.0.0/16 → local` và `0.0.0.0/0 → NAT`. Tuyến nào được chọn?

- A. Qua NAT vì địa chỉ đích thuộc public subnet.
- B. Qua `local` vì IP đích khớp với cả hai và `/16` cụ thể hơn.
- C. Qua IGW do API đang nằm trong subnet có route trực tiếp tới IGW.

Chọn **B**. IP đích nằm trong VPC nên gói vẫn đi theo local. **Bài 10 — Nối riêng tư** tiếp tục với endpoint và route sang mạng khác.

### 2.3 Tách kiểm cấu hình khỏi quan sát lượt gọi

**Security group (SG)** lọc lưu lượng của interface tài nguyên. SG có tính **stateful**, tức theo dõi kết nối để cho phép lưu lượng trả lời của kết nối đã được phép. Trong ví dụ, SG của API cho TCP 8080 từ SG của worker và SG worker cho phép mở kết nối đi. Gói phản hồi của kết nối đó không cần thêm rule inbound cho 49152 ở SG worker. Gán tham chiếu SG nguồn giúp biểu đạt nhóm máy được gọi thay cho việc cập nhật từng IP khi thay instance.

**Network ACL (NACL)** áp ở subnet và có tính **stateless**, tức đánh giá mỗi chiều riêng. Nó xét các rule theo số tăng dần và dừng ở rule đầu tiên khớp. Với worker và API ở hai subnet, xét outbound của worker và inbound của API theo cổng đích 8080, sau đó outbound của API và inbound của worker theo cổng đích 49152 của ví dụ. Khi vận hành thật, lấy dải cổng tạm của client hoặc nguồn trên đường mạng làm đầu vào. Mở đúng một cổng từ một lượt quan sát chỉ đủ cho lượt kết nối có cổng đó.

<svg viewBox="0 0 500 210" role="img" aria-labelledby="hub09-b-t hub09-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub09-b-t">Cổng đích đổi giữa hai chiều TCP</title>
<desc id="hub09-b-d">Request từ worker 49152 đến API 8080, phản hồi từ API 8080 đến worker 49152. Mỗi NACL ở ranh giới subnet.</desc>
<defs><marker id="hub09-b-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker></defs>
<rect x="10" y="15" width="156" height="180" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<rect x="334" y="15" width="156" height="180" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/>
<text x="88" y="39" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Subnet worker</text>
<text x="412" y="39" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Subnet API</text>
<rect x="21" y="83" width="125" height="45" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="83.5" y="110.5" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Worker · 49152</text>
<rect x="354" y="83" width="125" height="45" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="416.5" y="110.5" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">API · 8080</text>
<path d="M147 95 H353" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub09-b-arrow)"/>
<path d="M354 117 H147" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub09-b-arrow)"/>
<text x="250" y="84" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Đích 8080</text>
<text x="250" y="144" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Đích 49152</text>
<text x="86" y="168" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">SG worker bên trong</text>
<text x="413" y="168" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">SG API bên trong</text>
<text x="86" y="187" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">NACL ở viền subnet</text>
<text x="413" y="187" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">NACL ở viền subnet</text>
</svg>

> **Nguồn.** AWS ghi security group có trạng thái kết nối và network ACL không theo dõi trạng thái. AWS cũng mô tả thứ tự rule NACL và cách chọn dải cổng tạm theo loại client. [Security groups](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html) · [Network ACLs](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html)

Khi timeout, ghi UTC, ENI, IP hai đầu, giao thức và cổng. **VPC Flow Logs** tổng hợp lưu lượng quan sát ở ENI. Đối chiếu `action` theo tuple, rồi đổi IP và cổng để tìm chiều về. `REJECT` chỉ báo gói bị chặn. `ACCEPT` cũng chưa chứng minh có phản hồi HTTP. Nếu log rỗng, kiểm ENI, độ trễ giao log, `NODATA` và `SKIPDATA`.

**Reachability Analyzer** xét cấu hình đường AWS theo nguồn, đích, giao thức và cổng. Nó tìm thành phần chặn mà không gửi gói. Khi nghi chiều về, đọc phần trả lời của cùng path vì đảo hai đầu sẽ hỏi về một phiên mới. Nếu probe vẫn timeout, kiểm tuple, listener và firewall máy.

> **Suy luận.** Trong ca mở bài, `REJECT` của gói chiều về ở ENI worker và kết quả phân tích chỉ vào ACL subnet worker giúp khoanh đúng chặng. Phản hồi HTTP sau sửa xác nhận kết nối thật. [Flow log records](https://docs.aws.amazon.com/vpc/latest/userguide/flow-log-records.html) · [Reachability Analyzer](https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html)

## 3. Con số và một phép tính thử

Một subnet IPv4 thông thường mất 5 địa chỉ cho AWS, gồm 4 địa chỉ đầu và địa chỉ cuối. Giả sử một AZ phải chứa 72 interface workload, thêm 48 interface khi bản cũ và bản mới cùng tồn tại và giữ 12 địa chỉ cho các interface khác. So hai cách chia subnet, với giả định mỗi interface cần một địa chỉ IPv4.

```text
Nhu cầu lúc rollout = 72 + 48 + 12 = 132 địa chỉ
/25: 2^(32 − 25) − 5 = 123 địa chỉ, thiếu 132 − 123 = 9
/24: 2^(32 − 24) − 5 = 251 địa chỉ, còn 251 − 132 = 119
```

Ngày thường dùng 84 địa chỉ, nên `/25` còn 39 chỗ để cấp trong đợt cần 48 interface mới. Có thể giảm số interface đổi cùng lúc hoặc chọn subnet lớn hơn. [Địa chỉ AWS dành riêng](https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Chuẩn bị Bash và AWS CLI v2. Ở `us-east-1`, ước tính **0,223 USD** nếu hai EC2 Linux `t3.micro` on-demand và hai ổ gp3 8 GB dùng 1 giờ, chạy đúng hai lượt Reachability Analyzer và gửi 1 MB log tới CloudWatch Logs. Không dùng NAT, public IPv4 hoặc SSH. Giá tra **30/11/2026**, chưa trừ tín dụng. Giá giả định chế độ CPU Standard.

```text
EC2: 2 × 1 giờ × 0,0104 = 0,0208 USD
EBS: 2 × 8 GB × 0,08 × 1/720 tháng = 0,00178 USD
Reachability Analyzer: 2 × 0,10 = 0,20 USD
Logs: 0,001 GB × (0,50 nạp + 0,03 lưu cả tháng) = 0,00053 USD
Tổng xấp xỉ 0,223 USD
```

[EC2 T3](https://aws.amazon.com/ec2/instance-types/t3/) · [EBS](https://aws.amazon.com/ebs/pricing/) · [VPC và Reachability Analyzer](https://aws.amazon.com/vpc/pricing/) · [CloudWatch Logs](https://aws.amazon.com/cloudwatch/pricing/)

### 4.1 Dựng VPC và hai đầu TCP

Trong console sandbox ở `us-east-1`, dùng **Create VPC → VPC only** với IPv4 `10.40.0.0/16`, rồi tạo hai subnet `10.40.18.0/24` (client) và `10.40.16.0/24` (server) cùng một AZ. Đặt tên theo `$LAB-<vai trò>`. Giữ biến trong cùng một Bash. Giữ route local, default NACL và tắt public IP. Cả hai subnet cô lập với Internet.

```bash
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
aws_sandbox() { aws --profile sandbox --region us-east-1 "$@"; }
LAB="hub09-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
printf '%s\n' "$LAB"
```

Tạo hai SG tên `$LAB-client` và `$LAB-server`. SG client dùng outbound mặc định. SG server cho inbound TCP 8080 từ **ID SG client**. Tạo instance `$LAB-server` AL2023 x86_64 `t3.micro` với SG server, private IP `10.40.16.10`, public IP tắt, key pair bỏ qua, CPU credits Standard và root volume gp3 8 GB bật **Delete on termination**. Trong **Advanced details → User data** điền đoạn Bash dưới đây. Web server dùng Python có sẵn trong AL2023, bind trên IPv4 để client ở subnet khác tới được. [Python trên AL2023](https://docs.aws.amazon.com/linux/al2023/ug/python.html) · [EC2 user data](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html)

```bash
#!/bin/bash
mkdir -p /var/tmp/hub09
printf 'hub09 ok\n' > /var/tmp/hub09/index.html
nohup python3 -m http.server 8080 --bind 0.0.0.0 \
  --directory /var/tmp/hub09 </dev/null >/var/tmp/hub09/server.log 2>&1 &
```

Tạo instance `$LAB-client` ở subnet client với cấu hình compute và đĩa như server, SG client và IP `10.40.18.10`. User data ghi probe vào console khoảng 30 phút.

```bash
#!/bin/bash
for ((i=0; i<80; i++)); do
  date -u +%FT%TZ
  if ! curl --fail --silent --show-error --connect-timeout 2 --max-time 3 \
    http://10.40.16.10:8080/; then
    printf 'hub09 probe failed\n'
  fi
  sleep 20
done >/dev/console 2>&1
```

Lấy ID instance theo tên lab và giữ VPC, subnet, ENI của client.

```bash
instance_id() {
  aws_sandbox ec2 describe-instances --filters "Name=tag:Name,Values=$LAB-$1" \
    --query 'Reservations[0].Instances[0].InstanceId' --output text
}
CLIENT=$(instance_id client)
SERVER=$(instance_id server)
read -r VPC SUBNET ENI < <(aws_sandbox ec2 describe-instances --instance-ids "$CLIENT" \
  --query 'Reservations[0].Instances[0].[VpcId,SubnetId,NetworkInterfaces[0].NetworkInterfaceId]' \
  --output text)
aws_sandbox ec2 get-console-output --instance-id "$CLIENT" --latest --query Output --output text
```

Tìm dòng `hub09 ok` đầu tiên. Tạo log group tên `$LAB-flow` rồi tạo flow log **All** trên ENI client tới group đó, định dạng mặc định và khoảng tổng hợp 1 phút. Dùng role giao log sandbox có sẵn và quyền pass-role. Chờ một bản ghi `ACCEPT` có IP nguồn `10.40.16.10`, cổng nguồn 8080 và IP đích `10.40.18.10`. [Flow Logs tới CloudWatch](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-cwl-create-flow-log.html) · [EC2 GetConsoleOutput](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_GetConsoleOutput.html)

### 4.2 Chặn chiều trả lời ở ACL của subnet client

Tạo custom NACL có rule chiều ra tới TCP 8080. Rule chiều vào cũng chỉ cho cổng đích 8080, như cách cấu hình nhầm khi sao chép cổng dịch vụ cho cả hai chiều. Lưu ACL và association mặc định để phục hồi khi dọn.

```bash
read -r OLD_ACL OLD_ASSOC < <(aws_sandbox ec2 describe-network-acls \
  --filters "Name=association.subnet-id,Values=$SUBNET" \
  --query "NetworkAcls[0].[NetworkAclId,(Associations[?SubnetId=='$SUBNET'].NetworkAclAssociationId | [0])]" \
  --output text)
ACL=$(aws_sandbox ec2 create-network-acl --vpc-id "$VPC" \
  --tag-specifications "ResourceType=network-acl,Tags=[{Key=Name,Value=$LAB-acl}]" \
  --query NetworkAcl.NetworkAclId --output text)
aws_sandbox ec2 create-network-acl-entry --network-acl-id "$ACL" --rule-number 100 \
  --egress --protocol 6 --rule-action allow --cidr-block 10.40.16.10/32 --port-range From=8080,To=8080
aws_sandbox ec2 create-network-acl-entry --network-acl-id "$ACL" --rule-number 100 \
  --ingress --protocol 6 --rule-action allow --cidr-block 10.40.16.10/32 --port-range From=8080,To=8080
ASSOC=$(aws_sandbox ec2 replace-network-acl-association --association-id "$OLD_ASSOC" \
  --network-acl-id "$ACL" --query NewAssociationId --output text)
date -u +%FT%TZ
```

Đợi probe báo timeout. Trên ENI client, tìm `ACCEPT` cho lượt đi tới cổng 8080 và `REJECT` cho lượt về từ cổng 8080 tới cổng tạm của client. Tạo path Reachability Analyzer tên `$LAB-path` từ client tới server, TCP đích 8080. Chạy một phân tích rồi xem phần giải thích ở chiều về. Dựa vào tuple để tìm cổng ACL đang so. [Ví dụ Flow Logs khi NACL chặn gói trả lời](https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs-records-examples.html)

### 4.3 Khôi phục chiều về rồi dọn

<details>
<summary>Mở sau khi đã tìm được cổng đích của gói trả lời</summary>

Thêm inbound rule cho dải cổng tạm, giới hạn nguồn ở server lab.

```bash
aws_sandbox ec2 create-network-acl-entry --network-acl-id "$ACL" --rule-number 110 \
  --ingress --protocol 6 --rule-action allow --cidr-block 10.40.16.10/32 --port-range From=1024,To=65535
```

Chạy lại path. Đối chiếu `hub09 ok` mới với bản ghi `ACCEPT` chiều về tới cổng tạm. Cả route và SG giữ nguyên nên lần sửa chỉ đổi quyết định ở chiều vào NACL.

</details>

Dọn bằng Bash, kể cả khi bỏ qua lời giải. Giữ role giao log có sẵn.

```bash
FLOW=$(aws_sandbox ec2 describe-flow-logs --filter "Name=log-group-name,Values=$LAB-flow" \
  --query 'FlowLogs[0].FlowLogId' --output text)
PATH_ID=$(aws_sandbox ec2 describe-network-insights-paths \
  --filters "Name=source,Values=$CLIENT" "Name=destination,Values=$SERVER" \
  --query 'NetworkInsightsPaths[0].NetworkInsightsPathId' --output text)
for analysis in $(aws_sandbox ec2 describe-network-insights-analyses \
  --network-insights-path-id "$PATH_ID" \
  --query 'NetworkInsightsAnalyses[].NetworkInsightsAnalysisId' --output text); do
  aws_sandbox ec2 delete-network-insights-analysis --network-insights-analysis-id "$analysis"
done
aws_sandbox ec2 delete-network-insights-path --network-insights-path-id "$PATH_ID"
aws_sandbox ec2 delete-flow-logs --flow-log-ids "$FLOW"
aws_sandbox logs delete-log-group --log-group-name "$LAB-flow"
aws_sandbox ec2 replace-network-acl-association --association-id "$ASSOC" --network-acl-id "$OLD_ACL"
aws_sandbox ec2 delete-network-acl --network-acl-id "$ACL"
aws_sandbox ec2 terminate-instances --instance-ids "$CLIENT" "$SERVER"
aws_sandbox ec2 wait instance-terminated --instance-ids "$CLIENT" "$SERVER"
SERVER_SG=$(aws_sandbox ec2 describe-security-groups --filters "Name=vpc-id,Values=$VPC" \
  "Name=group-name,Values=$LAB-server" --query 'SecurityGroups[0].GroupId' --output text)
CLIENT_SG=$(aws_sandbox ec2 describe-security-groups --filters "Name=vpc-id,Values=$VPC" \
  "Name=group-name,Values=$LAB-client" --query 'SecurityGroups[0].GroupId' --output text)
aws_sandbox ec2 delete-security-group --group-id "$SERVER_SG"
aws_sandbox ec2 delete-security-group --group-id "$CLIENT_SG"
for subnet in $(aws_sandbox ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC" \
  --query 'Subnets[].SubnetId' --output text); do
  aws_sandbox ec2 delete-subnet --subnet-id "$subnet"
done
aws_sandbox ec2 delete-vpc --vpc-id "$VPC"
```

> **Chưa đo.** Ghi giờ đổi ACL, giờ probe và ID analysis để đối chiếu log. Độ trễ chưa đo.

## 5. Tự kiểm

**1. Vì sao một subnet đủ IP hôm nay vẫn có thể làm rollout dừng giữa chừng?**

<details>
<summary>Đáp án</summary>

Trong lúc thay phiên bản, interface cũ và mới có thể tồn tại cùng lúc. Phải cộng cả hai và các IP khác đang sử dụng trong chính subnet đó. Với ví dụ ở mục 3, subnet /25 chỉ có 123 địa chỉ cấp được, nên không thể chứa 132 địa chỉ lúc cao điểm.

</details>

**2. Vì sao request đi tới 8080 qua được mà NACL vẫn làm kết nối timeout?**

<details>
<summary>Đáp án</summary>

NACL xét từng chiều riêng. Gói trả lời có cổng đích là cổng nguồn tạm của client, ví dụ 49152. Rule outbound phía client dành cho đích 8080 không cho phép gói trả lời đi vào subnet client. Cần kiểm rule ở đúng chiều và cả ACL của subnet đích nếu ở hai subnet.

</details>

**3. Vì sao Reachability Analyzer báo có đường mà bạn vẫn cần lấy một phản hồi HTTP?**

<details>
<summary>Đáp án</summary>

Reachability Analyzer phân tích cấu hình của đường AWS. Phản hồi HTTP từ đúng client xác nhận probe tới được tiến trình và nhận dữ liệu trả về. Flow Logs hỗ trợ đối chiếu tuple và thời gian của lần thử.

</details>

**Ôn lại — Bài 8. Vì sao Deny trong SCP của account sở hữu bucket chưa chắc chặn một role đối tác đọc trực tiếp?**

<details>
<summary>Đáp án</summary>

SCP xét theo account của principal đã ký lời gọi. Với truy cập trực tiếp của role đối tác, xem bucket policy và RCP hỗ trợ tài nguyên để tìm giới hạn ở phía bucket. Nếu đối tác assume role trong account bucket trước khi đọc, lúc đó cây SCP của role mới đi vào đánh giá.

</details>

## 6. Đi sâu

- [[06-vpc]] — Đọc khi cần tra các nhóm thành phần mạng trước khi ghép VPC với hệ thống lớn hơn.
- [[16-networking]] — Đọc khi một đường đi đã băng qua VPC khác hoặc cần chọn cách kết nối tới mạng tại chỗ.
- [[net-06-routing-forwarding]] — Đọc khi muốn làm lại phép chọn đích khớp dài nhất trên router Linux.
- [[net-07-nat-conntrack]] — Đọc khi cần thấy NAT lưu tuple của từng kết nối và tìm gói trả lời bằng trạng thái.
- [[net-29-debug-khoanh-vung]] — Đọc khi đã có đường trong AWS và cần lần tiếp từ DNS tới socket và ứng dụng.

→ **Bài 10 — Nối riêng tư** — Từ route trong một VPC, tìm cách tới dịch vụ AWS và các VPC khác qua đường riêng.
