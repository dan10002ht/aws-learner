# Bài 8 — Nhiều account: Organizations, SCP

## 1. Tình huống

Điểm khôi phục prod cho đợt nâng cấp tối nay đã biến mất khỏi danh sách snapshot. Manifest lúc 16:42 ghi job `prune-snapshots` xoá 18 bản, trong đó 17 bản thuộc dev. Hai môi trường dùng chung account và bản prod mang đúng tiền tố mà job nhận là dev. Role của job có quyền xoá mọi snapshot trong account, nên AWS xử lý cả 18 yêu cầu. Khi dời prod sang account riêng, cần đặt quyền ở đâu để bộ lọc sai không làm mất điểm khôi phục lần nữa?

## ⏸ Dừng lại — đoán trước

Bạn chọn cấu hình nào cho lần chuyển môi trường?

- A. Tách dev và prod thành hai account rồi đưa cùng quyền quản trị prod cho mọi người đang có quyền dev.
- B. Tách account, giữ job dev ở dev và dùng SCP tại OU Prod để chặn `ec2:DeleteSnapshot` với mọi principal trong phạm vi SCP trừ role backup.
- C. Tạo OU tên Prod, giữ cả hai bộ snapshot trong account cũ và sửa tên role của job.
- D. Giữ một account, thêm `Deny` vào role của job rồi cho chính job quyền sửa policy của role.

## 2. Cơ chế

### 2.1 Đặt ranh giới ở account, gom account theo luật chung

Chọn **B**. Việc đầu tiên của đợt chuyển là xác định danh tính nào sẽ sở hữu mỗi lượt deploy, backup và dọn dữ liệu. Tạo role dọn snapshot ở dev, chuyển workload prod và dữ liệu prod sang account prod, rồi cấp phiên prod qua đường riêng. Job tiếp tục gửi danh sách ID cũ thì cần xử lý lỗi từng ID, nhưng phiên trong dev không mặc nhiên có quyền sang prod. Với thao tác phải đi qua role ở account đích, người vận hành cần kiểm cả quyền gọi và trust policy của role đích theo **Bài 6 — Role và STS**.

Nếu CI từng được phép assume cả role dev lẫn prod, tách pipeline và thu hẹp trust của role prod để lỗi chọn biến môi trường không còn đưa job qua ranh giới. SCP tại OU Prod xử lý tình huống khác: một phiên đã ở trong prod mà IAM cấp quyền xoá quá rộng. Đặt Deny `ec2:DeleteSnapshot` với ngoại lệ theo ARN role backup qua `aws:PrincipalArn`. Role backup vẫn cần Allow trên snapshot được phép dọn. Nhờ đó, ngay cả khi một phiên vận hành prod được cấp nhầm quyền xoá, SCP vẫn chặn phiên đó. [AWS — aws:PrincipalArn](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html#condition-keys-principalarn)

**AWS Organizations** gom các account vào một cây và quản lý hóa đơn chung. **Management account** là account điều hành organization và trả hóa đơn hợp nhất. Đặt workload vào **member account** để người giữ quyền triển khai ứng dụng chỉ cần truy cập account của môi trường. Chi phí vẫn phân tích theo account, nhờ đó có thể trả lời dev đã dùng bao nhiêu dù cùng một nơi thanh toán.

Trong cây đó, **root của organization** là nút gốc có thể chứa account hoặc các **OU**. Một OU là nhóm account hoặc nhóm OU con để áp một tập chính sách chung. Root user lại là danh tính gốc trong từng AWS account. Khi xem thao tác gắn policy, ID bắt đầu `r-` chỉ nút root của cây. Khi xem ai ký request, tìm ARN danh tính và account ID. Hai màn hình đó trả lời hai câu hỏi khác nhau.

<svg viewBox="0 0 500 270" role="img" aria-labelledby="hub08-a-t hub08-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub08-a-t">Cây account theo môi trường</title>
<desc id="hub08-a-d">Root có management account và hai OU NonProd, Prod. Stg có thêm OU riêng.</desc>
<path d="M250 58 V73 H83 V92 M250 73 V92 M250 73 H418 V92" fill="none" stroke="currentColor" stroke-width="1.5"/>
<path d="M250 132 V153 H175 V175 M250 153 H314 V175 M314 215 V227 M418 132 V175" fill="none" stroke="currentColor" stroke-width="1.5"/>
<rect x="196" y="18" width="108" height="40" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="250" y="43" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Org root</text>
<rect x="12" y="92" width="142" height="40" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="83" y="117" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Management</text>
<rect x="192" y="92" width="116" height="40" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="250" y="117" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">OU NonProd</text>
<rect x="367" y="92" width="102" height="40" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="418" y="117" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">OU Prod</text>
<rect x="123" y="175" width="104" height="40" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="175" y="200" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Dev account</text>
<rect x="268" y="175" width="92" height="40" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="200" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">OU Stg</text>
<rect x="262" y="227" width="104" height="36" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="314" y="250" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Stg account</text>
<rect x="367" y="175" width="102" height="40" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/><text x="418" y="200" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Prod account</text>
</svg>

Giả sử staging cần tập quyền thử nghiệm sát prod, nhưng có chu kỳ làm mới dữ liệu riêng. Đặt stg và dev dưới OU NonProd để kế thừa các luật chung, sau đó giữ stg ở OU con khi có luật riêng cần gắn. Nếu stg cần theo hầu hết giới hạn của prod, cân nhắc để hai OU stg và prod cùng nằm dưới một OU có tập kiểm soát chung. Quyết định dựa vào chính sách sẽ kế thừa, vì sơ đồ tên đội thay đổi theo tổ chức còn luồng deploy vẫn cần kiểm soát theo môi trường.

| Nơi đặt | Ai hay dùng | Phạm vi cần giữ |
|---|---|---|
| Management account | Nhóm quản trị organization và billing | Quản lý cây và tài khoản thanh toán, giữ quyền đăng nhập hẹp |
| Dev | Dev và pipeline dev | Dữ liệu thử, hạ tầng có thể dựng lại |
| Stg | Pipeline stg và người kiểm bản phát hành | Kiểm bản phát hành với cấu hình gần prod, quyền đích tách khỏi dev |
| Prod | Pipeline prod và nhóm trực | Dữ liệu thật, quyền thao tác do quy trình vận hành cấp |

> **Nguồn.** AWS mô tả account, management account, root và OU trong cùng một mô hình. SCP và RCP cần organization ở chế độ all features. [Khái niệm Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_getting-started_concepts.html) · [Hoá đơn hợp nhất](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/consolidated-billing.html)

### 2.2 Lần theo hai phía của request

**Service control policy (SCP)** giới hạn quyền mà principal trong member account có thể dùng. Khi debug, viết đường từ root qua các OU đến *account của principal đang gọi*. Trong mô hình giữ `FullAWSAccess` và thêm các Deny chọn lọc, chỉ cần một Deny khớp ở bất kỳ chặng nào thì request bị từ chối. Trong mô hình giới hạn bằng danh sách Allow, cần có ít nhất một Allow bao phủ action ở từng cấp trên đường đó. Cấp lá không bù lại được một Allow vắng ở cấp cha. Bên trong phạm vi còn lại, AWS vẫn xét quyền của request theo IAM.

SCP áp cả với root user của member account và principal trong member account được chỉ định làm delegated administrator. Principal của management account và service-linked role nằm ngoài phạm vi kiểm soát SCP. Việc giữ workload ở member account giúp các giới hạn này tác động vào các phiên vận hành hằng ngày. Nếu người quản trị từ management account assume role vào member account, các lời gọi sau dùng phiên role của member account, nên lần theo cây của account chứa role.

**Resource control policy (RCP)** giới hạn quyền truy cập tài nguyên thuộc member account đối với những dịch vụ AWS hỗ trợ RCP. Hãy viết đường thứ hai từ root đến *account sở hữu tài nguyên* rồi kiểm các Deny khớp ở đó. Khi bật loại policy này, Organizations tự gắn `RCPFullAWSAccess` và không cho gỡ policy mặc định đó. Vì thế trong bài này ta xét RCP dưới dạng thêm Deny theo mục tiêu cụ thể. S3 là một ví dụ hỗ trợ RCP. Tài nguyên thuộc management account nằm ngoài phạm vi kiểm soát đó.

#### ⏸ Dừng lại — đoán trước

Một role đối tác ngoài organization đọc được object trong bucket prod vì hai phía đã cấp đúng quyền. Bạn thêm Deny `s3:GetObject` vào SCP của OU Prod. Không đổi bucket policy hay điều kiện khác. Điều gì xảy ra?

- A. Đối tác mất quyền đọc vì bucket nằm trong OU Prod.
- B. Lượt đọc trực tiếp vẫn có thể thành công vì role đối tác ở ngoài phạm vi SCP đó.
- C. Bucket ngừng phục vụ mọi lượt đọc, kể cả khi chuyển sang account khác.

Chọn **B**. Với lượt gọi trực tiếp, chủ bucket dùng policy trên bucket để quy định ai được đọc, và quản trị organization có thể giới hạn phía tài nguyên bằng RCP hỗ trợ S3. Nếu đối tác thực hiện giao dịch bằng cách assume role prod trước, principal của lượt `GetObject` đã đổi sang phiên trong prod. Lúc đó SCP của prod đi vào lần đánh giá. Trước khi sửa policy hãy lấy ARN của chính lượt `GetObject`, vì log của lần assume role trả lời về một thao tác khác.

<svg viewBox="0 0 500 178" role="img" aria-labelledby="hub08-b-t hub08-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub08-b-t">Hai phía của cùng lượt đọc</title>
<desc id="hub08-b-d">SCP xét phía role gọi. RCP xét phía bucket nhận yêu cầu.</desc>
<defs><marker id="hub08-b-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="currentColor"/></marker></defs>
<rect x="12" y="14" width="165" height="149" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="323" y="14" width="165" height="149" rx="7" fill="#f43f5e" fill-opacity="0.15" stroke="currentColor"/>
<text x="94" y="40" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Account gọi</text>
<text x="405" y="40" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Account sở hữu</text>
<rect x="30" y="60" width="128" height="42" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="94" y="86" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Role đang gọi</text>
<rect x="342" y="60" width="128" height="42" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><text x="406" y="86" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">Bucket prod</text>
<path d="M159 82 H341" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub08-b-arrow)"/>
<text x="250" y="70" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">GetObject</text>
<path d="M94 125 V103" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub08-b-arrow)"/>
<path d="M406 125 V103" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub08-b-arrow)"/>
<text x="94" y="146" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">SCP của phía gọi</text>
<text x="406" y="146" text-anchor="middle" font-size="14" font-family="sans-serif" fill="currentColor">RCP của phía đích</text>
</svg>

> **Nguồn.** AWS mô tả SCP là giới hạn trên principal và RCP là giới hạn trên tài nguyên. Để chẩn đoán lỗi cần kiểm đúng nhánh của từng phía, kể cả khi cả hai nhánh cùng đi qua root của một organization. [SCP](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) · [Đánh giá SCP](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html) · [RCP](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html)

Giả sử role prod cần đọc từ bucket của đối tác và log ghi rõ `explicit deny in a service control policy`. Tra các policy gắn trực tiếp ở account prod, rồi các OU cha và root. Ghi lại statement khớp action, ARN tài nguyên và thuộc tính request. Lặp thao tác bằng đúng phiên ở sandbox sau khi chỉnh chính sách. **Bài 7 — Debug AccessDenied** có quy trình chốt principal, action và ARN trước khi đổi quyền.

> **Suy luận.** Khi chuyển một account giữa hai OU, cây chính sách của principal và của tài nguyên trong account đều có thể đổi. Hãy ghi lại đường cũ và đường mới, rồi thử cả một thao tác phải qua và một thao tác phải bị chặn bằng đúng phiên. Việc đăng nhập được vào console chỉ xác nhận phiên đã được cấp.

### 2.3 Cho cùng một người các phiên khác nhau theo account

Dùng permission set đã gặp ở **Bài 2 — Dựng account an toàn** để lập ma trận **group, account, permission set**. Một người thuộc nhóm Dev có thể nhận mẫu DeployDev tại dev và mẫu ReadMetrics tại stg. Nếu cần xem prod trong ca trực, nhóm OnCall được thêm một assignment riêng với quyền xem cần thiết ở prod. Mỗi ô của bảng phân quyền phải nói rõ account và thao tác.

Khi vào access portal, người dùng chọn account và permission set để nhận phiên. Với CLI, profile SSO cũng chọn account và role cho phiên đó. Ví dụ tên profile `prod-observer` giúp người sử dụng đọc lệnh, nhưng giá trị account ID và ARN từ STS mới xác nhận đích. Một permission set tái sử dụng ở ba account tạo quyền tương ứng ở cả ba nơi đã gán. Trước khi sửa mẫu đang dùng chung, liệt kê các account đã provision rồi cân nhắc tách mẫu khi chỉ muốn đổi một môi trường.

> **Nguồn.** Khi gán quyền account, Identity Center tạo role tương ứng trong account và gắn policy của permission set lên role. AWS khuyến nghị gán quyền theo group để quản lý quyền theo tư cách thành viên. [Permission sets](https://docs.aws.amazon.com/singlesignon/latest/userguide/permissionsetsconcept.html) · [Gán quyền vào AWS account](https://docs.aws.amazon.com/singlesignon/latest/userguide/assignusers.html)

## 3. Con số và một phép tính thử

Đội có 2 account prod, 2 account stg và 4 account dev. Cả 8 cần một SCP nền. Giữ OU Workloads làm cha chung, sau đó gắn SCP bảo vệ snapshot ở OU Prod để chỉ hai account prod kế thừa. So số attachment cần quản lý cho cùng phạm vi, với giả định mỗi account đều ở nhánh đã định.

```text
Gắn trực tiếp: 8 attachment cho SCP nền + 2 attachment cho SCP prod = 10
Gắn theo OU: 1 attachment ở Workloads + 1 ở Prod = 2
Số attachment giảm: 10 − 2 = 8
```

> **Suy luận.** Khi tạo account prod thứ ba, đặt đúng OU để kế thừa cả hai policy. Vẫn kiểm request thử sau khi chuyển vì đường policy theo account có thể đổi. Thiết kế này dùng hai cấp OU, nằm trong giới hạn **5 cấp dưới root** AWS công bố ngày **30/11/2026**. [Quotas của AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_reference_limits.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Chuẩn bị Bash, AWS CLI v2 và `jq`. Dự trù **0,00025 USD** cho một giờ ở `us-east-1`, dự trù hai snapshot chứa đủ 1 GB mỗi bản. Organizations không tính thêm phí. Giá tra **30/11/2026**. [Giá EBS](https://aws.amazon.com/ebs/pricing/) · [Giá Organizations](https://aws.amazon.com/organizations/faqs/)

```text
(1 GB × 0,08 USD/GB-tháng + 2 × 1 GB × 0,05 USD/GB-tháng) / 720 = 0,00025 USD
```

### 4.1 Tạo điểm khôi phục thử

Dùng organization thử đã bật all features và SCP. Profile `org-admin` ở management account có quyền quản lý SCP. Profile `sandbox` ở member dành riêng cho lab có quyền tạo, gắn tag, đọc và xoá volume và snapshot. Phiên này đóng vai job đã nhận được quyền xoá trong account đích, như lúc job cũ và điểm khôi phục prod ở chung account. Xác nhận `MEMBER` là account thử và khác account quản trị trước khi chạy khối tạo tài nguyên.

```bash
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
org() { aws --profile org-admin --region us-east-1 "$@"; }
member() { aws --profile sandbox --region us-east-1 "$@"; }
org sts get-caller-identity --query '[Account,Arn]' --output text
member sts get-caller-identity --query '[Account,Arn]' --output text
MEMBER=$(member sts get-caller-identity --query Account --output text)
```

Giữ các biến trong cùng một Bash. Tạo volume trống 1 GB và một snapshot không dùng cho AMI. Cho job xoá đúng snapshot lab để tái hiện việc mất điểm khôi phục. Tạo lại snapshot từ cùng volume cho lượt có SCP.

```bash
NAME="hub08-prune-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub08-XXXXXX")
AZ=$(member ec2 describe-availability-zones --filters Name=state,Values=available \
  --query 'AvailabilityZones[0].ZoneName' --output text)
VOLUME=$(member ec2 create-volume --availability-zone "$AZ" --size 1 --volume-type gp3 \
  --tag-specifications "ResourceType=volume,Tags=[{Key=Name,Value=$NAME}]" \
  --query VolumeId --output text)
member ec2 wait volume-available --volume-ids "$VOLUME"
snapshot() {
  member ec2 create-snapshot --volume-id "$VOLUME" \
    --tag-specifications "ResourceType=snapshot,Tags=[{Key=Name,Value=$NAME}]" \
    --query SnapshotId --output text
}
FIRST=$(snapshot)
member ec2 wait snapshot-completed --snapshot-ids "$FIRST" &&
  member ec2 delete-snapshot --snapshot-id "$FIRST" &&
  SNAP=$(snapshot) &&
  member ec2 wait snapshot-completed --snapshot-ids "$SNAP"
```

Xác nhận `$FIRST` biến mất và `$SNAP` đã hoàn tất trước khi đi tiếp. [EC2 DeleteSnapshot](https://docs.aws.amazon.com/cli/latest/reference/ec2/delete-snapshot.html)

### 4.2 Đặt hàng rào rồi thử lại job

Tạo SCP chỉ Deny `ec2:DeleteSnapshot`. Mô phỏng hàng rào của OU Prod bằng attachment trực tiếp vào member lab để thay đổi chỉ chạm một account. Giữ nguyên các SCP hiện có. Trong thiết kế prod đã nêu ở mục 2, ngoại lệ dành cho role backup. Ở đây chỉ thử nhánh job bị chặn.

```bash
jq -n '{
  Version:"2012-10-17",
  Statement:[{Effect:"Deny",Action:"ec2:DeleteSnapshot",Resource:"*"}]
}' > "$WORK/deny.json"
POLICY=$(org organizations create-policy --name "$NAME" \
  --description 'Temporary sandbox snapshot guard' --type SERVICE_CONTROL_POLICY \
  --content "file://$WORK/deny.json" --query Policy.PolicySummary.Id --output text)
org organizations attach-policy --policy-id "$POLICY" --target-id "$MEMBER"
```

Thử `member ec2 delete-snapshot --snapshot-id "$SNAP" --dry-run`. Khi nhận `UnauthorizedOperation`, bỏ `--dry-run` để chạy lượt xoá thật. API vẫn từ chối và snapshot còn nguyên. Dùng `list-policies-for-target` với target là `$MEMBER` và filter `SERVICE_CONTROL_POLICY`, rồi `describe-policy` với ID vừa tìm. Đối chiếu đúng statement với action và ARN phiên đã ghi. Nếu lượt đầu còn `DryRunOperation`, xác nhận attachment đã có rồi thử lại sau khi thay đổi lan tới EC2.

### 4.3 Xác nhận tác động và dọn

<details>
<summary>Mở sau khi đã chỉ được statement ghi Deny</summary>

Gỡ chính SCP lab rồi lặp lại phép thử. Khi `DryRunOperation` trở lại, bạn đã cô lập tác động của SCP vì cả role và snapshot đều giữ nguyên.

```bash
org organizations detach-policy --policy-id "$POLICY" --target-id "$MEMBER"
member ec2 delete-snapshot --snapshot-id "$SNAP" --dry-run
```

</details>

Khối dọn cũng kiểm attachment để chạy được khi bạn bỏ qua lời giải. Nếu lần xoá snapshot còn bị từ chối ngay sau khi gỡ SCP, đợi thay đổi có hiệu lực rồi chạy lại từ lệnh xoá snapshot.

```bash
TARGET=$(org organizations list-targets-for-policy --policy-id "$POLICY" \
  --query "Targets[?TargetId=='$MEMBER'].TargetId | [0]" --output text)
if [ "$TARGET" = "$MEMBER" ]; then
  org organizations detach-policy --policy-id "$POLICY" --target-id "$MEMBER"
fi
member ec2 delete-snapshot --snapshot-id "$SNAP" &&
  org organizations delete-policy --policy-id "$POLICY" &&
  member ec2 delete-volume --volume-id "$VOLUME" &&
  rm -f "$WORK/deny.json" && rmdir "$WORK"
```

> **Chưa đo.** Ghi account, ARN phiên, ID policy và kết quả xoá trước và sau khi gắn SCP. Thời gian lan truyền của policy chưa được đo.

## 5. Tự kiểm

**1. Vì sao đổi tên snapshot prod sang một tiền tố khác chỉ xử lý được một phần sự cố?**

<details>
<summary>Đáp án</summary>

Tiền tố giúp bộ lọc chọn danh sách đúng, nhưng role trong cùng account vẫn có thể xoá snapshot mà policy bao phủ. Tách prod và giữ role dev chỉ có đường xác thực vào dev làm sai sót ở bộ lọc mất đường tới môi trường thật. Vẫn cần kiểm các trust policy và pipeline từng được cấp quyền qua cả hai account.

</details>

**2. Vì sao Deny trong SCP của prod vẫn để role đối tác gọi trực tiếp vào bucket prod khi bucket policy cho phép?**

<details>
<summary>Đáp án</summary>

SCP đó giới hạn principal theo account chứa role đang ký. Phiên đối tác trực tiếp nằm ngoài nhánh prod. Kiểm mọi quyền cấp trên bucket và RCP áp dụng cho tài nguyên nếu cần đặt giới hạn ở phía prod. Nếu đối tác assume role prod thì lại đang dùng principal của prod ở lượt đọc sau đó.

</details>

**3. Vì sao portal hiện Prod/ReadMetrics mà người trực vẫn nhận AccessDenied khi gọi một API đọc?**

<details>
<summary>Đáp án</summary>

Assignment giải thích vì sao họ nhận được phiên. Từng lời gọi còn cần Allow đúng action và resource, đồng thời đi qua các lớp giới hạn áp dụng. Lấy ARN phiên, action và resource rồi kiểm policy của role và các SCP trên đường tới account prod.

</details>

**Ôn lại — Bài 7. Vì sao nhìn ARN bucket đúng tên chưa đủ để kết luận role đã có quyền `s3:GetObject`?**

<details>
<summary>Đáp án</summary>

Action này đọc object, nên Allow cần chỉ đúng ARN object hoặc phạm vi key bao phủ nó. Hãy so với ARN đích trong log và dùng STS để xác nhận phiên đã gửi yêu cầu.

</details>

## 6. Đi sâu

- [[ch3-05-multi-account-governance]] — Đọc khi cần tự động dựng thêm account và chọn phạm vi quản trị theo dịch vụ.
- [[ch3-01-iam-deep-dive]] — Đọc khi pipeline dùng role liên account để tách đường lấy phiên khỏi quyền của phiên.
- [[10-iam-advanced]] — Đọc khi một thao tác có quyền cấp qua resource policy bên cạnh identity policy và cần lần theo từng phía.
- [[ch3-04-detective-controls]] — Đọc khi cần nối thay đổi policy với sự kiện quản trị và phân quyền xem log điều tra.

→ **Bài 9 — VPC từ số 0** — Sau khi chọn account cho từng môi trường, chia dải IP và lần theo tuyến đi của một kết nối.
