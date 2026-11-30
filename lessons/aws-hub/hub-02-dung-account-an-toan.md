# Bài 2 — Dựng account an toàn

## 1. Tình huống

Email dự báo chi AWS vượt 40 USD trong tháng tới hộp thư của người vừa nghỉ phép. Khi thư được chuyển tiếp, đội trực tìm thấy một máy ở Virginia dù quy trình chỉ cho phép tạo EC2 tại Oregon. Job CI đã gọi `RunInstances` với Region Virginia, và điều kiện Deny viết ngược nên lại cho phép nơi cần chặn. Người trực thấy lần tạo máy trong Event history nhưng không tìm được nơi lưu log dài hạn, còn đường vào Console hằng ngày vẫn dựa vào root. Bạn sẽ bàn giao quyền truy cập, cảnh báo và dấu vết thế nào để ca sau tự kiểm được cả lần lọt này?

## ⏸ Dừng lại — đoán trước

Bạn chọn cách bàn giao nào để người kế tiếp có thể kiểm tra độc lập?

- A. Cất root sau MFA, thử đăng nhập bằng danh tính cá nhân qua IAM Identity Center, rồi chốt người nhận cảnh báo, nguồn audit và phạm vi Region.
- B. Chia mật khẩu root và thiết bị MFA cho hai người để ai cũng mở được mọi trang.
- C. Tạo một budget rồi đợi AWS tự dừng máy khi chạm 40 USD.
- D. Đổi Region mặc định trong Console và dùng đó làm rào chặn cho CLI.

## 2. Cơ chế

### 2.1 Giữ root để khôi phục, cấp phiên cho công việc hằng ngày

Chọn **A**. Khi cả đội dựa vào root, một phiên hằng ngày dùng cùng danh tính với người giữ quyền khôi phục account. Chủ account cần giữ hộp thư root và đặt MFA để một mật khẩu bị lộ chưa đủ để đăng nhập. Hãy kiểm mục Security credentials khi bàn giao. Nếu phát hiện access key cũ của root, xác định workload nào đang dùng nó và chuyển workload sang danh tính riêng trước khi thu hồi key.

Đội trực vào bằng danh tính cá nhân qua **IAM Identity Center**. Bạn gán nhóm trực và một **permission set**, tức bộ quyền họ cần, vào account đích. Identity Center quản lý role tương ứng để mỗi người lấy phiên từ access portal. Trước khi kết thúc bàn giao, nhờ người trực vào đúng account và thử một thao tác đã được cấp, chẳng hạn liệt kê EC2. Phép thử này kiểm được quyền ở account đích sau khi portal đã xác thực danh tính.

Nếu đang bắt đầu từ account độc lập, tạo AWS Organizations từ account đó sẽ biến nó thành management account. Khi cần organization instance, bật nó tại management account và dùng member account cho workload. Nếu công ty đã có instance dùng chung, xin cấp quyền vào sandbox trên instance đó. **Bài 8 — Nhiều account: Organizations, SCP** giải thích cách tách account quản trị và account chạy app.

> **Nguồn.** AWS khuyến nghị MFA và tránh access key cho root. Quyền đăng nhập AWS account qua permission set dùng organization instance của IAM Identity Center. [IAM — bảo vệ root](https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html) · [Tạo AWS Organizations](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_org_create.html) · [Identity Center — loại instance](https://docs.aws.amazon.com/singlesignon/latest/userguide/identity-center-instances.html) · [Gán quyền vào AWS account](https://docs.aws.amazon.com/singlesignon/latest/userguide/assignusers.html)

<svg viewBox="0 0 500 349" role="img" aria-labelledby="hub02-a-t hub02-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub02-a-t">Hai lối vào AWS account khi bàn giao</title>
<desc id="hub02-a-d">Lối bootstrap đi qua root và MFA. Lối hằng ngày đi qua access portal và permission set để vào account đích bằng phiên role. Hai lối kết thúc cùng account.</desc>
<defs><marker id="hub02-a-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" fill-opacity="0.15"><rect x="30" y="24" width="174" height="45" rx="8" fill="#f59e0b"/><rect x="278" y="24" width="192" height="45" rx="8" fill="#3b82f6"/><rect x="30" y="111" width="174" height="55" rx="8" fill="#f59e0b"/><rect x="278" y="111" width="192" height="55" rx="8" fill="#3b82f6"/><rect x="65" y="260" width="370" height="65" rx="9" fill="#10b981"/></g>
<g stroke="currentColor" fill="none" marker-end="url(#hub02-a-arrow)"><path d="M117 69 V103"/><path d="M374 69 V103"/><path d="M117 166 V252"/><path d="M374 166 V252"/></g>
<g text-anchor="middle"><text x="117" y="52">Chủ account</text><text x="374" y="52">Người vận hành</text><text x="117" y="144">Root + MFA</text><text x="374" y="136">Access portal</text><text x="374" y="155">Permission set</text><text x="250" y="298">AWS account đích</text></g>
<text x="130" y="220">Bootstrap</text><text x="288" y="220">Phiên role</text>
</svg>

### 2.2 Chốt đường báo chi phí và đường tìm dấu vết

Trong email mở bài, tín hiệu là **forecast**, nghĩa là dự báo cuối tháng đã vượt mức đặt trước. Đội cũng cần cảnh báo **actual** khi chi phí ghi nhận đạt ngưỡng. Với budget 40 USD, đặt actual ở 75% để người trực xem trước khi chạm trần và forecast ở 100% để bắt xu hướng vượt trần. Sau đó nhờ kíp trực kiểm hộp thư được cấu hình trong budget. Ba **alternate contacts** dành cho Billing, Operations và Security thuộc hồ sơ account, nên đội vẫn cần đặt người nhận trên chính cảnh báo muốn bàn giao. Người trực dùng thư để quyết định kiểm và dừng workload. [Account Management — alternate contacts](https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-update-contact-alternate.html)

**Cost Anomaly Detection** giúp đội tìm một mức tăng khác với mẫu chi tiêu đã quan sát. Một khoản có thể tăng bất ngờ khi tổng tháng còn dưới ngưỡng budget, còn chi đều qua nhiều ngày có thể vượt budget mà ít biến động. Sau khi kiểm Cost Explorer và cấu hình sẵn có, dùng bảng để chọn thành phần cần kiểm.

| Mục cấu hình | Khi cần dùng |
|---|---|
| Identity Center · Organization instance | Gán quyền vào AWS account qua portal. |
| Identity Center · Account instance | Gán ứng dụng được AWS hỗ trợ trong account, không cấp quyền vào AWS account qua permission set. |
| Cost Anomaly Detection · Monitor | Chọn phạm vi xem biến động, chẳng hạn theo từng dịch vụ AWS. |
| Cost Anomaly Detection · Subscription | Chọn nơi nhận, tần suất và ngưỡng tác động để gửi cảnh báo từ monitor. |

> **Nguồn.** AWS Budgets thường cập nhật cách nhau 8–12 giờ. Cost Anomaly Detection dùng dữ liệu Cost Explorer và có thể trễ tới 24 giờ kể từ lúc phát sinh usage. [AWS Budgets — cách hoạt động](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) · [Cost Anomaly Detection](https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html)

Khi cảnh báo dẫn đội trực tới chiếc máy ở Virginia, CloudTrail Event history giúp tìm `RunInstances` tại Region đó. Từ `eventTime` và `userIdentity`, người trực đối chiếu lần tạo máy với phiên CI. Muốn giữ bản ghi lâu theo thời gian đội quy định, cấu hình **trail** đa Region giao management events đọc và ghi từ các Region đã bật về một bucket S3. Một bản ghi trong lịch sử xác nhận sự kiện có thể tra cứu, còn file ở đích mới xác nhận tuyến giao log của trail đã hoạt động.

<svg viewBox="0 0 500 301" role="img" aria-labelledby="hub02-b-t hub02-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub02-b-t">Hai dòng bằng chứng sau một thao tác tạo máy</title>
<desc id="hub02-b-d">Nhánh trái đi từ thao tác qua management event đến S3. Nhánh phải đi từ sử dụng phát sinh đến cảnh báo chi phí. Người trực đối chiếu hai dòng khi điều tra.</desc>
<defs><marker id="hub02-b-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" fill-opacity="0.15"><rect x="145" y="16" width="210" height="40" rx="8" fill="#3b82f6"/><rect x="20" y="107" width="211" height="44" rx="8" fill="#10b981"/><rect x="269" y="107" width="211" height="44" rx="8" fill="#f59e0b"/><rect x="20" y="201" width="211" height="44" rx="8" fill="#10b981"/><rect x="269" y="201" width="211" height="44" rx="8" fill="#f59e0b"/></g>
<g stroke="currentColor" fill="none" marker-end="url(#hub02-b-arrow)"><path d="M250 56 V79 H125 V101"/><path d="M250 56 V79 H375 V101"/><path d="M125 151 V194"/><path d="M375 151 V194"/></g>
<g text-anchor="middle"><text x="250" y="42">Tạo máy</text><text x="125" y="134">Management event</text><text x="375" y="134">Sử dụng phát sinh</text><text x="125" y="228">Trail giao log vào S3</text><text x="375" y="228">Cảnh báo chi phí</text><text x="250" y="281">Đối chiếu thời điểm và tài nguyên khi điều tra</text></g>
</svg>

> **Nguồn.** Event history cho phép xem 90 ngày management events. Trail có cấu hình loại event và đích giao log. Đọc **Bài 28 — Điều tra bằng CloudTrail** khi cần truy vết từng lần truy cập dữ liệu hoặc tra một sự kiện cũ trong kho log. [CloudTrail — trails](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-trails.html) · [Giá và phạm vi Event history](https://aws.amazon.com/cloudtrail/pricing/)

#### ⏸ Dừng lại — đoán trước

Đội chỉ cho phép workload EC2 ở Oregon. Một người đổi Region mặc định trong CLI sang Oregon, nhưng quy trình CI tự truyền `--region us-east-1`. Cơ chế nào có thể chặn lời gọi ngoài phạm vi của role CI?

- A. Một điều kiện trên quyền của role hoặc một SCP phù hợp với member account.
- B. Nút chọn Region của Console, vì nó áp dụng chung cho account.
- C. Đợi budget alert rồi suy ra API đã bị từ chối.

### 2.3 Đặt rào Region vào phép kiểm quyền

Chọn **A**. Nút chọn Region quyết định nơi Console gửi một số request. AWS chỉ có cơ sở từ chối khi phần đánh giá quyền của chính lời gọi gặp giới hạn phù hợp. `aws:RequestedRegion` là thuộc tính của request thể hiện Region của endpoint được gọi. Trong một policy hẹp cho EC2, bạn có thể dùng Deny khi giá trị đó khác `us-west-2`. Với một role đang có quyền ở cả hai Region, phép thử hay là giữ nguyên action và principal, chỉ đổi Region gọi như đã làm ở **Bài 1 — AWS là một đống API**. Đợt thử dưới đây dùng simulator để bạn thấy kết quả đổi trước khi cân nhắc áp policy thật.

Service control policy (SCP) dùng để đặt rào cho member account. **Bài 8 — Nhiều account: Organizations, SCP** hướng dẫn phạm vi áp dụng và cách thử ngoại lệ trước khi triển khai rộng.

> **Nguồn.** `aws:RequestedRegion` kiểm Region của endpoint. IAM dùng endpoint toàn cục, còn một số dịch vụ có API mang tác động qua nhiều Region, nên cần kiểm từng operation trước khi mở rộng Deny. [IAM — aws:RequestedRegion](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html#condition-keys-requestedregion)

## 3. Con số và một phép tính thử

Lấy mức cập nhật Budgets thường cách nhau **8–12 giờ** trong tài liệu AWS, đối chiếu ngày 30/11/2026. Giả sử lần cập nhật trước diễn ra lúc 09:00 và ghi nhận 29 USD. Từ lúc đó workload phát sinh thêm 1,50 USD mỗi giờ. Budget 40 USD có ngưỡng actual 75%, bằng 30 USD. Ta tính mức chi trong mô hình tại hai đầu khoảng chờ cập nhật. Đây là giả định về tốc độ sử dụng, để bạn tự kiểm tác động của độ trễ.

```text
40 USD × 0,75 = 30 USD
(30 USD − 29 USD) ÷ 1,50 USD/giờ = 40 phút để chạm ngưỡng
29 USD + 8 giờ × 1,50 USD/giờ = 41 USD
29 USD + 12 giờ × 1,50 USD/giờ = 47 USD
```

> **Suy luận.** Trong mô hình, workload chạm ngưỡng lúc 09:40 và có thể đã dùng 41–47 USD tại hai mốc tính thử. Khoảng đó minh hoạ chi phí có thể tích luỹ trước khi đội thấy cảnh báo, với giả định usage đã vào dữ liệu ở lần cập nhật kế tiếp. Khi trực sự cố, kiểm trạng thái workload ngay sau khi xử lý, rồi xem số liệu billing ở lần cập nhật sau. [AWS Budgets — độ trễ dữ liệu](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)

## 4. Làm tay

Bước 4.1 dựng budget trước khi tạo trail. Gửi budget notification và giao bản sao management events đầu tiên có phí dịch vụ 0 USD theo giá tra ngày 30/11/2026. [Giá AWS Budgets](https://aws.amazon.com/aws-cost-management/aws-budgets/pricing/) · [Giá CloudTrail](https://aws.amazon.com/cloudtrail/pricing/)

> **Chưa đo.** Giả sử trail chỉ chạy một giờ rồi dọn, phát sinh 100 PUT/LIST và giữ 0,01 GB trong S3 Standard tại Virginia trong giờ đó. Hai khoản ước tính **0,00050 USD**, chưa tính request đọc và thuế. [Giá S3](https://aws.amazon.com/s3/pricing/) · [Bảng giá S3 tại Virginia](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonS3/current/us-east-1/index.json)

```text
100 ÷ 1.000 × 0,005 USD = 0,0005 USD cho request
0,01 GB × 0,023 USD/GB-tháng × 1/720 tháng ≈ 0,00000032 USD lưu trữ
```

Dành 20–30 phút thao tác, chưa tính chờ nhận thư mời hoặc file CloudTrail. Dùng Bash, AWS CLI v2 và `jq`. Profile sandbox cần quyền xem Billing, quản lý budget, CloudTrail và bucket lab, cùng `iam:SimulateCustomPolicy`. Kiểm account ID trước mỗi bước ghi. Tạo hậu tố một lần rồi dùng tiếp trong các tên trên Console. Nếu đã có trail ghi management events, dùng trail đó kiểm giao log để tránh bản sao tính phí.

### 4.1 Kiểm đường vào, bật cảnh báo

Nhờ chủ sandbox kiểm root MFA và lưu đích nhận ở **Account → Alternate contacts**. Nếu phải tạo Organizations từ account độc lập, account đó thành management account. Dùng member account làm sandbox (xem **Bài 8**). Tại organization instance, dùng **AWS accounts** để gán nhóm và permission set. Nếu cần, bật multi-account permissions trong Settings. Dùng cửa sổ riêng, vào đúng account bằng phiên vận hành và kiểm một thao tác được giao. Role quản trị Billing cần quyền tương ứng và thiết lập IAM access to Billing ở account. [Gán quyền qua Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/assignusers.html) · [Billing — cấp quyền truy cập](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/control-access-billing.html)

```bash
PROFILE=sandbox
SUFFIX="$(date -u +%y%m%d%H%M)-$RANDOM"
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
aws_lab() { aws --profile "$PROFILE" --region us-east-1 "$@"; }
ACCOUNT=$(aws_lab sts get-caller-identity --query Account --output text)
BUDGET="hub02-budget-$SUFFIX"
TRAIL="hub02-trail-$SUFFIX"
BUCKET="hub02-${ACCOUNT:?Chưa xác định account}-$SUFFIX"
printf 'Account: %s\nBudget: %s\nTrail: %s\nBucket: %s\n' \
  "$ACCOUNT" "$BUDGET" "$TRAIL" "$BUCKET"
```

Trong **Billing and Cost Management → Budgets**, tạo monthly cost budget theo tên đã in và mức 40 USD hoặc mức đội thống nhất. Đặt actual 75% và forecast 100% tới hộp thư có kíp trực, rồi mở chi tiết để kiểm đúng hai điều kiện và người nhận. Ở **Cost Anomaly Detection**, kiểm monitor và subscription hiện có theo bảng mục 2.2. Kiểm cấu hình đã lưu vì email phụ thuộc dữ liệu chi phí thật. [Thiết lập Cost Anomaly Detection](https://docs.aws.amazon.com/cost-management/latest/userguide/settingup-ad.html)

### 4.2 Ghi dấu vết bằng trail

Trong CloudTrail tại `us-east-1`, tạo trail với tên đã in nếu sandbox chưa có trail management events. Để Console tạo bucket đích mới với đúng tên đã in và áp bucket policy ghi log. Dùng mã hoá mặc định của S3 thay cho SSE-KMS. Trail từ Console tự phủ các Region đã bật, nên để kiểm đường audit lúc bàn giao chỉ cần management events Read và Write cùng log file validation. Để data events, Insights và CloudWatch Logs ở trạng thái tắt. [CloudTrail — tạo trail trên Console](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-create-a-trail-using-the-console-first-time.html)

Mở Event history ở home Region và tìm `CreateTrail` theo tên mới. Nếu dùng trail có sẵn, ưu tiên sự kiện `RunInstances` ở Region của máy, hoặc chọn một management event gần đây. Đối chiếu thời gian và danh tính để tập lại cách người trực tìm phiên CI trong tình huống. Sau đó kiểm trail đang ghi và chờ file tới prefix `AWSLogs/<account-id>/CloudTrail/` trong bucket. Hai dấu vết xác nhận riêng khả năng tra sự kiện và khả năng giao file.

### 4.3 Làm hỏng điều kiện chặn rồi sửa

Tái hiện lỗi trong tình huống bằng cách mô phỏng quyền gọi `ec2:RunInstances`. Bản đầu vô tình Deny khi Region **bằng** Oregon, để lọt Virginia. Đưa từng Region vào IAM simulator để so hai quyết định quyền mà không tạo máy hay đổi policy thật.

```bash
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub02-XXXXXXXX")
jq -n '{
  Version:"2012-10-17",
  Statement:[
    {Effect:"Allow",Action:"ec2:RunInstances",Resource:"*"},
    {Effect:"Deny",Action:"ec2:RunInstances",Resource:"*",
     Condition:{StringEquals:{"aws:RequestedRegion":"us-west-2"}}}
  ]
}' > "$WORK/broken.json"

judge() {
  for region in us-west-2 us-east-1; do
    printf '%s ' "$region"
    aws_lab iam simulate-custom-policy \
      --policy-input-list "file://$1" \
      --action-names ec2:RunInstances \
      --context-entries "ContextKeyName=aws:RequestedRegion,ContextKeyType=string,ContextKeyValues=$region" \
      --query 'EvaluationResults[0].EvalDecision' --output text
  done
}
judge "$WORK/broken.json"
```

So Region được phép với yêu cầu. Theo ngược từ `explicitDeny` tới điều kiện đã khớp. Hai kết quả đi thành cặp giúp bạn bắt được cả trường hợp khoá nhầm Region cần dùng và trường hợp bỏ lọt Region định cấm. [AWS CLI — simulate-custom-policy](https://docs.aws.amazon.com/cli/latest/reference/iam/simulate-custom-policy.html)

<details>
<summary>Mở sau khi đã giải thích cặp kết quả đầu</summary>

Statement Deny cần khớp với Region khác Oregon. Đổi toán tử sang `StringNotEquals`, giữ nguyên giá trị Region và chạy lại cả cặp. Lần này Oregon dự kiến `allowed` còn Virginia `explicitDeny`.

```bash
jq '.Statement[1].Condition = {
  StringNotEquals: {"aws:RequestedRegion":"us-west-2"}
}' "$WORK/broken.json" > "$WORK/fixed.json"
judge "$WORK/fixed.json"
```

Simulator chỉ đánh giá policy và context bạn cung cấp. Một lần triển khai thực tế còn phải kiểm role, các policy khác và thao tác khôi phục. Kết quả chỉ phản ánh điều kiện Region của mô hình, không phải phép thử toàn bộ quyền hay các tài nguyên phụ thuộc của một lần tạo EC2.

</details>

### 4.4 Dọn phần thử nghiệm

Chạy nhóm lệnh đầu nếu đã tạo trail và bucket tạm ở bước 4.2. So lại tên với Console trước khi xoá. Dừng ghi trước khi xoá trail, sau đó xoá các object và bucket lab. Chỉ dùng `--force` với bucket lab chưa bật versioning. [Dừng ghi CloudTrail](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/stop-logging.html) · [Xoá trail](https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/delete-trail.html) · [Xoá bucket](https://docs.aws.amazon.com/cli/latest/reference/s3/rb.html)

```bash
aws_lab cloudtrail stop-logging --name "${TRAIL:?}" &&
  aws_lab cloudtrail delete-trail --name "$TRAIL" &&
  aws_lab s3 rb "s3://${BUCKET:?}" --force
```

Nếu đã có budget vận hành, xoá budget tạm. Giữ budget duy nhất cùng cấu hình truy cập đã bàn giao nếu sandbox sẽ được dùng tiếp. [Xoá budget](https://docs.aws.amazon.com/cli/latest/reference/budgets/delete-budget.html)

```bash
aws_lab budgets delete-budget --account-id "${ACCOUNT:?}" --budget-name "${BUDGET:?}"
```

Dọn các file policy cục bộ sau phép thử.

```bash
rm -f "${WORK:?}"/{broken,fixed}.json
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao đội cần thử vào AWS account qua portal trước khi đóng phiên bootstrap?**

<details>
<summary>Đáp án</summary>

Portal xác nhận danh tính đã đăng nhập. Việc mở đúng account và thử một thao tác được giao xác nhận luôn assignment và permission set cho công việc thật. Khi đó đội có một lối vào hằng ngày đã kiểm, còn root được giữ cho các thao tác cần đến nó và khôi phục.

</details>

**2. Vì sao đội giữ cả budget và anomaly alert khi đã chọn được hộp thư trực?**

<details>
<summary>Đáp án</summary>

Budget so chi thực tế hoặc dự báo với mức đội chọn. Anomaly detection tìm khoản tăng khác lịch sử và phát thông báo theo subscription. Một khoản có thể vượt mức chấp nhận do cộng dồn đều, còn một khoản đột ngột có thể đáng xử lý trước khi tổng tháng tới ngưỡng.

</details>

**3. Vì sao thấy sự kiện trong Event history vẫn cần kiểm bucket khi bàn giao trail?**

<details>
<summary>Đáp án</summary>

Event history xác nhận AWS có sự kiện trong phạm vi xem của nó. Trail có khâu giao log riêng. Trạng thái ghi log và file tại bucket đích xác nhận cấu hình lưu bằng chứng đã hoạt động đến bước lưu trữ.

</details>

**Ôn lại — Bài 1. Vì sao cùng lệnh EC2 có thể đi đến một Region khác khi đổi một tham số?**

<details>
<summary>Đáp án</summary>

Trong cấu hình tiêu chuẩn, Region là đầu vào để CLI chọn endpoint và phạm vi ký. Chạy lại với Region mới khiến request được dựng và ký cho nơi mới. Việc request ở đó có được phép hay không còn do policy của chính lời gọi quyết định.

</details>

## 6. Đi sâu

- [[03-iam]] — Đọc khi cần phân biệt IAM user, role và phiên tạm sau khi vừa kiểm access portal.
- [[08-billing]] — Đọc khi muốn mở Cost Explorer sau alert và khoanh khoản chi theo dịch vụ.
- [[ch3-04-detective-controls]] — Đọc khi cần thiết kế lưu log dài hạn hoặc chọn thêm data events.
- [[ch3-05-multi-account-governance]] — Đọc khi đã có nhiều account và cần kiểm nơi Organizations áp giới hạn.

→ **Bài 3 — CLI, SDK và credential chain** — Dùng danh tính hằng ngày vừa kiểm để lần từ profile đến credential thật mà một request sử dụng.
