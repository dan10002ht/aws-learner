# Bài 12 — EC2 thực chiến

## 1. Tình huống

“Máy thay thế đã lên, nhưng worker chưa nhận việc”, người bàn giao nhắn sau khi pipeline dựng lại `billing-preview`. Máy dùng bản Amazon Linux đã duyệt và bắt buộc IMDSv2. EC2 báo `running`, song qua ba lượt kiểm tra vẫn chưa có file mà bootstrap phải ghi. Một đồng nghiệp đề nghị reboot để chạy lại user data, trong khi security group đang giữ nguyên cấu hình không mở SSH. Bạn sẽ vào đâu để xem dòng cuối cùng của bootstrap?

## ⏸ Dừng lại — đoán trước

- A. Reboot máy, vì user data luôn chạy lại khi hệ điều hành khởi động.
- B. Vào Session Manager, đọc log cloud-init và thử lại lời gọi metadata từ ngay trên máy.
- C. Mở TCP 22 cho mạng văn phòng vì chỉ SSH mới vào được máy.
- D. Cấp thêm quyền S3 cho instance role vì đây là worker xử lý báo cáo.

## 2. Cơ chế

### 2.1 Tách bản dựng máy khỏi những việc diễn ra sau khi boot

Chọn **B**. Vào máy qua Session Manager rồi tìm lệnh cuối cùng bootstrap thực hiện. EC2 kiểm tra hạ tầng và khả năng liên lạc với hệ điều hành. Để biết worker dùng được, kiểm chính file mà bootstrap ghi sau khi lấy instance ID.

Khi gọi `RunInstances`, **AMI** (Amazon Machine Image) cung cấp hệ điều hành, các gói đã đóng sẵn và ánh xạ đĩa ban đầu. Chọn instance type cùng kiến trúc với AMI. Hai lần dựng bằng tên trỏ tới bản mới nhất có thể cho nền khác nhau, nên khi tái hiện lỗi hãy dùng `ImageId` của máy lỗi trong đúng Region.

**User data** là dữ liệu gửi cùng cấu hình lúc launch. Trên Amazon Linux 2023, cloud-init chạy script dưới quyền root, mặc định ở lần boot đầu. Các giá trị riêng theo máy như instance ID phù hợp với bước này. Nếu script tải gói mới nhất mỗi lần dựng, thay đổi ở kho gói vẫn có thể làm bootstrap lỗi dù AMI đã ghim.

> **Nguồn.** AMI ràng buộc theo Region và kiến trúc. AWS mô tả user data shell script chạy dưới root, theo mặc định ở lần khởi động đầu, và hướng dẫn xem `/var/log/cloud-init-output.log` để tìm output. [AMI](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html) · [User data](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/user-data.html)

<svg viewBox="0 0 480 191" role="img" aria-labelledby="hub12a-t hub12a-d" style="width:100%;max-width:550px;height:auto;display:block;margin:1.25rem auto">
<title id="hub12a-t">Hai mốc quan sát của một lần dựng EC2</title>
<desc id="hub12a-d">EC2 báo chạy sau khi dựng từ AMI. Cloud-init chạy bên trong máy và dừng ở lời gọi metadata nên mốc worker sẵn sàng không đạt.</desc>
<defs><marker id="hub12a-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<rect x="158" y="15" width="301" height="157" rx="12" fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"/>
<text x="174" y="40" fill="currentColor" font-size="16">EC2 · running</text>
<rect x="18" y="53" width="89" height="53" rx="9" fill="#8b5cf6" fill-opacity=".14" stroke="#8b5cf6"/>
<text x="62" y="85" text-anchor="middle" fill="currentColor" font-size="16">AMI</text>
<g stroke="currentColor" stroke-width="2" marker-end="url(#hub12a-arrow)"><path d="M107 80H171"/><path d="M258 80H283"/></g>
<rect x="178" y="58" width="80" height="44" rx="7" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<text x="218" y="85" text-anchor="middle" fill="currentColor" font-size="14">cloud-init</text>
<rect x="290" y="58" width="100" height="44" rx="7" fill="#f43f5e" fill-opacity=".14" stroke="#f43f5e"/>
<text x="340" y="85" text-anchor="middle" fill="currentColor" font-size="14">IMDS · 401</text>
<path d="M340 102V122" stroke="currentColor" stroke-dasharray="4 4" stroke-width="2"/>
<rect x="248" y="125" width="184" height="33" rx="7" fill="none" stroke="currentColor" stroke-dasharray="4 4"/>
<text x="340" y="147" text-anchor="middle" fill="currentColor" font-size="14">worker-ready chưa có</text>
</svg>

Đọc `cloud-init status --long` và log của lần launch. Script bật `set -e` sẽ dừng nếu lệnh lấy metadata qua `curl --fail` nhận 401, nên không đến lệnh ghi file. Reboot vẫn giữ log và theo mặc định không chạy lại script. Thử riêng lời gọi bị lỗi rồi kiểm bản sửa trên instance mới để xác nhận cả đường dựng.

### 2.2 Metadata, role của máy và đường vào Session Manager

**IMDS** là dịch vụ HTTP chỉ tới được từ instance qua địa chỉ link-local `169.254.169.254`. Nó cung cấp các thông tin gắn với máy như instance ID, và là nơi SDK có thể lấy credential tạm của role do bạn gắn. `HttpTokens=required` bắt buộc sử dụng IMDSv2. Luồng v2 lấy token bằng `PUT /latest/api/token`, rồi gửi token đó trong header của lệnh `GET`. Với endpoint đã bật và chế độ required, GET không token hợp lệ nhận 401. Chỉ cần đọc instance ID để phân biệt lỗi giao thức với lỗi quyền gọi API AWS. Không cần lấy hay in credential của role.

<step-flow>
<svg viewBox="0 0 480 232" role="img" aria-labelledby="hub12b-t hub12b-d" style="width:100%;max-width:550px;height:auto;display:block;margin:1.25rem auto">
<title id="hub12b-t">Tra instance ID qua IMDSv2</title>
<desc id="hub12b-d">Script lấy token bằng PUT và dùng lại nó ở yêu cầu GET lấy instance ID.</desc>
<defs><marker id="hub12b-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<g data-step="1">
<rect x="24" y="10" width="132" height="31" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/>
<rect x="321" y="10" width="132" height="31" rx="7" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<g fill="currentColor" text-anchor="middle" font-size="15"><text x="90" y="31">Bootstrap</text><text x="387" y="31">IMDSv2</text><text x="239" y="63">PUT /latest/api/token</text></g>
<path d="M90 41V218M387 41V218" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="4 4"/>
<path d="M90 73H382" stroke="currentColor" stroke-width="2" marker-end="url(#hub12b-arrow)"/>
</g>
<g data-step="2">
<text x="239" y="108" fill="currentColor" text-anchor="middle" font-size="15">Token có thời hạn</text>
<path d="M387 119H95" stroke="currentColor" stroke-width="2" marker-end="url(#hub12b-arrow)"/>
</g>
<g data-step="3">
<g fill="currentColor" text-anchor="middle" font-size="15"><text x="239" y="153">GET instance-id kèm token</text><text x="239" y="196">Instance ID</text></g>
<g stroke="currentColor" stroke-width="2" marker-end="url(#hub12b-arrow)"><path d="M90 163H382"/><path d="M387 206H95"/></g>
</g>
</svg>
<step-note data-step="1">Script xin một token riêng cho instance. Nó chỉ cần token còn hạn đến hết lượt bootstrap này.</step-note>
<step-note data-step="2">Giữ token trong biến cục bộ và kiểm tra lệnh PUT thành công trước khi dùng token ở bước GET.</step-note>
<step-note data-step="3">Đọc được ID xác nhận hai bước HTTP hoạt động. Quyền đọc hay ghi các dịch vụ AWS vẫn do IAM quyết định ở lần gọi API tương ứng.</step-note>
</step-flow>

**Instance profile** đưa IAM role lên EC2. Trust cho `ec2.amazonaws.com` đảm nhiệm role, còn policy cấp quyền cho tiến trình dùng credential của role đó. Với CLI, tạo role và profile riêng rồi gắn role vào profile. Truyền tên profile cho EC2 và cấp `iam:PassRole` cho người tạo máy. Xem Bài 3 nếu SDK lấy credential từ biến môi trường trước metadata.

#### ⏸ Dừng lại — đoán trước

Bạn có `ssm:StartSession`, máy báo `running`, nhưng mở phiên gặp `TargetNotConnected`. Kiểm gì trước?

- A. Inbound TCP 443 từ máy người trực.
- B. Trạng thái kết nối của SSM Agent.
- C. Quyền S3 của worker.

Chọn **B**. SSM Agent chủ động kết nối HTTPS đến Systems Manager. Kiểm agent có chạy, instance role có quyền và đường DNS, HTTPS có tới endpoint không. Với private subnet, xem interface endpoint hoặc đường egress trong **Bài 10 — Nối riêng tư**.

> **Nguồn.** AWS ghi nhận kết nối của Session Manager qua agent và yêu cầu đường HTTPS đi ra cổng 443. AMI chuẩn Amazon Linux 2023 có sẵn SSM Agent. [Session Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html) · [Kết nối Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html) · [AMI có sẵn SSM Agent](https://docs.aws.amazon.com/systems-manager/latest/userguide/ami-preinstalled-agent.html)

`ssm describe-instance-information` cho biết agent đã đăng ký và `Online` chưa. Khi agent đã online mà `StartSession` bị `AccessDenied`, kiểm quyền của người mở phiên theo **Bài 7 — Debug AccessDenied**. Agent và người mở phiên dùng hai danh tính riêng.

### 2.3 File còn nằm trên đĩa của máy nào?

**EBS** là đĩa block gắn với EC2 trong cùng Availability Zone. Máy trong lab có root volume chứa hệ điều hành, log cloud-init và file đánh dấu. Stop rồi start lại máy EBS-backed giữ root volume, nên bạn vẫn đọc được log của lần bootstrap đầu tiên. Terminate tuân theo cờ `DeleteOnTermination` cho mỗi đĩa. Cờ bật thì volume bị xoá cùng instance. Cờ tắt thì volume có vòng đời riêng và tiếp tục tính tiền theo cấu hình provisioned cho tới khi xoá.

> **Suy luận.** File `worker-ready` xác nhận bootstrap của một máy. Khi dựng máy mới, đợi nó tự ghi marker. Giữ log cùng instance ID nếu cần đối chiếu sau terminate. [Vòng đời EBS volume](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes.html) · [Giữ volume khi terminate](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/preserving-volumes-on-termination.html)

## 3. Con số và một phép tính thử

Ca mở bài gọi GET kiểu v1 nên thiếu token ngay từ đầu. Xét một biến thể sau khi đã chuyển sang v2: bootstrap lấy token TTL 60 giây rồi giữ lại qua một bước khởi tạo dài. IMDSv2 cho TTL từ 1 đến 21.600 giây, tính từ lúc cấp token.

```text
Lấy token tại t = 0, TTL = 60 giây.
GET đầu tại t = 8, thời gian còn lại = 60 − 8 = 52 giây.
GET sau tại t = 8 + 70 = 78, đã quá hạn 78 − 60 = 18 giây.
```

> **Nguồn.** Khoảng TTL và hành vi khi thiếu token hợp lệ đến từ tài liệu IMDSv2. Các mốc 8 và 70 giây là thời gian giả định của script. Trong lab, lấy token ngay trước GET để TTL chỉ cần phủ một cặp lời gọi. [Tài liệu IMDSv2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn** trước khi làm lab. Ở `us-east-1`, dành 1 giờ để dự trù `t3.micro` Linux 0,0104 USD + một IPv4 công cộng 0,005 USD + 8 GiB gp3 × 0,08 USD/GiB-tháng ÷ 720 giờ ≈ 0,0163 USD trước thuế và ưu đãi. Phép tính lấy tháng 30 ngày để dự trù, chỉ xét tài nguyên dưới đây và cấu hình gp3 cơ bản. Session Manager cho EC2 không có phụ phí riêng. Giá tra ngày 30/11/2026. [T3](https://aws.amazon.com/ec2/instance-types/t3/) · [EBS](https://aws.amazon.com/ebs/pricing/) · [IPv4](https://aws.amazon.com/vpc/pricing/) · [Systems Manager](https://aws.amazon.com/systems-manager/pricing/)

Dành 20–30 phút với Bash, AWS CLI v2 và Session Manager plugin. Profile sandbox cần quyền quản lý VPC, EC2 và IAM của lab, đọc public parameter SSM, `iam:PassRole` và mở phiên. Giữ shell local đến lúc dọn.

### 4.1 Dựng đúng máy có bootstrap lỗi

Đổi `sandbox` thành profile của bạn và kiểm account qua STS. Agent đi qua internet gateway, còn security group giữ inbound trống.

```bash
export AWS_PROFILE=sandbox AWS_REGION=us-east-1
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
aws sts get-caller-identity
```

Sau khi xác nhận account sandbox, chạy khối tạo mạng và máy.

```bash
LAB="hub12-$(date -u +%H%M%S)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub12-XXXXXXXX")
VPC=$(aws ec2 create-vpc --cidr-block 10.12.0.0/24 \
  --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=$LAB}]" \
  --query Vpc.VpcId --output text)
aws ec2 wait vpc-available --vpc-ids "$VPC"
SUB=$(aws ec2 create-subnet --vpc-id "$VPC" --cidr-block 10.12.0.0/26 \
  --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=$LAB}]" \
  --query Subnet.SubnetId --output text)
aws ec2 wait subnet-available --subnet-ids "$SUB"
IGW=$(aws ec2 create-internet-gateway \
  --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=$LAB}]" \
  --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --internet-gateway-id "$IGW" --vpc-id "$VPC"
RT=$(aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC" \
  Name=association.main,Values=true --query 'RouteTables[0].RouteTableId' --output text)
aws ec2 create-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW"
AMI=$(aws ssm get-parameter \
  --name /aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64 \
  --query Parameter.Value --output text)
ROOT=$(aws ec2 describe-images --image-ids "$AMI" \
  --query 'Images[0].RootDeviceName' --output text)
SG=$(aws ec2 create-security-group --group-name "$LAB" \
  --description "Session Manager only" --vpc-id "$VPC" \
  --query GroupId --output text)

POLICY=arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore
aws iam create-role --role-name "$LAB" --assume-role-policy-document \
  '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam wait role-exists --role-name "$LAB"
aws iam attach-role-policy --role-name "$LAB" --policy-arn "$POLICY"
aws iam create-instance-profile --instance-profile-name "$LAB"
aws iam wait instance-profile-exists --instance-profile-name "$LAB"
aws iam add-role-to-instance-profile --instance-profile-name "$LAB" --role-name "$LAB" && sleep 10

cat > "$WORK/bootstrap.sh" <<'SH'
#!/bin/bash
set -eu
printf 'worker bootstrap: reading instance ID\n'
id=$(curl -fsS --noproxy '*' --max-time 5 \
  http://169.254.169.254/latest/meta-data/instance-id)
printf '%s\n' "$id" > /var/tmp/worker-ready
SH

IID=$(aws ec2 run-instances --image-id "$AMI" --instance-type t3.micro \
  --credit-specification CpuCredits=standard --iam-instance-profile "Name=$LAB" \
  --metadata-options HttpEndpoint=enabled,HttpTokens=required,HttpPutResponseHopLimit=1 \
  --network-interfaces "DeviceIndex=0,AssociatePublicIpAddress=true,SubnetId=$SUB,Groups=$SG" \
  --block-device-mappings "DeviceName=$ROOT,Ebs={VolumeSize=8,VolumeType=gp3,DeleteOnTermination=true,Encrypted=true}" \
  --user-data "file://$WORK/bootstrap.sh" \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=$LAB}]" \
    "ResourceType=volume,Tags=[{Key=Name,Value=$LAB}]" \
  --query 'Instances[0].InstanceId' --output text)
aws ec2 wait instance-status-ok --instance-ids "$IID"
```

### 4.2 Đọc lỗi trong guest

Từ local, đọc metadata options và chờ SSM Agent lên `Online`. Nếu hết ba phút, kiểm profile và đường HTTPS trước khi mở phiên, hoặc chuyển tới bước dọn.

```bash
aws ec2 describe-instances --instance-ids "$IID" \
  --query 'Reservations[0].Instances[0].{State:State.Name,AMI:ImageId,Tokens:MetadataOptions.HttpTokens,Profile:IamInstanceProfile.Arn,Disks:BlockDeviceMappings}'
deadline=$((SECONDS + 180))
until [ "$(aws ssm describe-instance-information --filters "Key=InstanceIds,Values=$IID" \
  --query 'InstanceInformationList[0].PingStatus' --output text)" = Online ]; do
  (( SECONDS < deadline )) || break
  sleep 5
done
if (( SECONDS < deadline )); then
  aws ssm start-session --target "$IID"
else
  printf 'SSM Agent chưa online sau ba phút.\n' >&2
fi
```

Trong shell từ xa, kiểm trạng thái cloud-init và lấy phần log gần cuối. Dùng `curl -o /dev/null` để đo mã HTTP trong phép thử, chỉ đọc instance ID ở bước sửa. Tìm một dòng trong script khớp với lỗi trong log, rồi giải thích vì sao chỉ đổi policy IAM sẽ không đổi được mã trả về.

```bash
sudo cloud-init status --long
sudo tail -n 40 /var/log/cloud-init-output.log
test -s /var/tmp/worker-ready || printf 'worker-ready: no such file\n'
curl -sS --noproxy '*' --max-time 5 -o /dev/null -w '%{http_code}\n' \
  http://169.254.169.254/latest/meta-data/instance-id
```

### 4.3 Khôi phục file và kiểm lại đường dựng

<details>
<summary>Mở sau khi tìm được lời gọi trả 401</summary>

GET đầu tiên là kiểu v1. Giữ nguyên `HttpTokens=required` và tạo token trong phiên hiện tại. Chạy biến thể đã sửa của phần script viết marker. Hai lệnh đầu nằm trong chuỗi `&&` để chỉ ghi file khi PUT và GET đều thành công.

```bash
IMDS=http://169.254.169.254
token=$(curl -fsS --noproxy '*' --max-time 5 -X PUT "$IMDS/latest/api/token" \
  -H 'X-aws-ec2-metadata-token-ttl-seconds: 60') &&
id=$(curl -fsS --noproxy '*' --max-time 5 \
  -H "X-aws-ec2-metadata-token: $token" "$IMDS/latest/meta-data/instance-id") &&
printf '%s\n' "$id" | sudo tee /var/tmp/worker-ready
sudo cat /var/tmp/worker-ready
unset token
```

So ID trong marker với `IID` ở shell local. Log cloud-init vẫn giữ lỗi lúc boot vì bước trên là phép thử thủ công. Ở vòng phát hành thực tế, chuyển hai lời gọi đã sửa vào user data nguồn rồi dùng một instance mới để kiểm chính đường khởi tạo.

</details>

Gõ `exit` để đóng phiên. Từ shell local, terminate máy để xoá root volume theo cờ đã đặt, đợi máy dừng hẳn rồi xoá security group và IAM theo thứ tự phụ thuộc. Dòng đọc volume cuối dùng để kiểm tài nguyên mang tên lab đã biến mất.

```bash
aws ec2 terminate-instances --instance-ids "$IID"
aws ec2 wait instance-terminated --instance-ids "$IID"
aws ec2 delete-security-group --group-id "$SG"
aws ec2 describe-volumes --filters "Name=tag:Name,Values=$LAB" \
  --query 'Volumes[].{ID:VolumeId,State:State}'
aws iam remove-role-from-instance-profile --instance-profile-name "$LAB" --role-name "$LAB"
aws iam delete-instance-profile --instance-profile-name "$LAB"
aws iam detach-role-policy --role-name "$LAB" --policy-arn "$POLICY"
aws iam delete-role --role-name "$LAB"
aws ec2 delete-subnet --subnet-id "$SUB"
aws ec2 delete-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0
aws ec2 detach-internet-gateway --internet-gateway-id "$IGW" --vpc-id "$VPC"
aws ec2 delete-internet-gateway --internet-gateway-id "$IGW"
aws ec2 delete-vpc --vpc-id "$VPC"
rm -f "$WORK/bootstrap.sh"
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao status check EC2 xanh trong khi file của worker vẫn vắng?**

<details>
<summary>Đáp án</summary>

EC2 quan sát máy và khả năng liên lạc với hệ điều hành. File do cloud-init ghi sau lời gọi metadata thành công, nên cần xem log bootstrap hoặc tự kiểm file để xác nhận. Lỗi 401 làm script dừng trước lệnh ghi.

</details>

**2. Vì sao thêm inbound TCP 22 cũng không giải quyết được lỗi agent chưa online?**

<details>
<summary>Đáp án</summary>

Session Manager dựa vào kết nối HTTPS mà SSM Agent tạo đi ra. Xem agent có chạy, role đã gắn và endpoint có tới được không. Quyền mở phiên của người trực được kiểm riêng khi gọi `StartSession`.

</details>

**3. Vì sao terminate máy có thể xoá luôn log dù log nằm trên EBS?**

<details>
<summary>Đáp án</summary>

Cờ `DeleteOnTermination` quyết định vòng đời của volume gắn kèm trong lần terminate. Root volume ở lab bật cờ, nên muốn giữ bằng chứng cần lưu log trước khi dọn máy hoặc dùng quy trình giữ đĩa đã được cấu hình và kiểm soát.

</details>

**Ôn lại — Bài 6. Vì sao trust cho EC2 đảm nhiệm role rồi mà agent vẫn cần permission policy?**

<details>
<summary>Đáp án</summary>

Trust policy xác định ai được đảm nhiệm role. Permission policy xác định phiên role được gọi những action nào sau đó. Đọc hai policy ở đúng thời điểm lỗi để biết đang vướng bước lấy danh tính hay sử dụng danh tính.

</details>

## 6. Đi sâu

- [[04-ec2]] — Đọc khi cần chọn instance family và phương thức mua compute cho thời gian chạy đã đo được.
- [[12-storage-extended]] — Đọc khi một volume đã gắn thành công nhưng cần chọn loại storage theo mẫu đọc ghi của ứng dụng.
- [[ch3-01-iam-deep-dive]] — Đọc khi cần giải thích vì sao người triển khai bị từ chối lúc chuyển role cho dịch vụ.

→ **Bài 13 — ASG và ALB** — Dùng kiểm tra ở tầng ứng dụng để quyết định lúc nào một trong các máy vừa dựng được nhận request.
