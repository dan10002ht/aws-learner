# Bài 7 — Debug AccessDenied

## 1. Tình huống

Hai giờ sáng, job xuất báo cáo dừng ở bước tải `daily/ready.csv` từ S3. Log của worker `ReportReader` còn request ID, ARN `arn:aws:s3:::reports-demo/daily/ready.csv` và dòng `because no identity-based policy allows the s3:GetObject action`. Người trực mở policy của role, thấy ngay một dòng Allow cho `s3:GetObject`. Trường `Resource` ghi `arn:aws:s3:::reports-demo`, đúng tên bucket mà job đang đọc. Vậy AWS đang thiếu quyền ở đâu?

## ⏸ Dừng lại — đoán trước

Bạn chọn phép thử đầu tiên nào?

- A. Chạy `get-caller-identity` bằng đúng credential của worker, rồi đối chiếu action và ARN trong lỗi với policy của principal đó.
- B. Thêm `s3:ListBucket` cho role vì file nằm trong bucket.
- C. Thêm `s3:GetObject` với `Resource: "*"` vào role vừa mở trên console.
- D. Đợi IAM đồng bộ rồi thử lại, dù chưa biết worker đang dùng role nào.

## 2. Cơ chế

### 2.1 Chốt ai gọi, gọi gì, gọi vào đâu

Chọn **A**. Hỏi STS, dịch vụ quản lý credential tạm thời, xem danh tính nào ký request. AWS gọi danh tính đó là **principal**. Dùng đúng credential của worker, kể cả khi ứng dụng tự truyền vào SDK. Terminal của bạn có thể dùng phiên khác dù trùng tên profile.

```bash
aws sts get-caller-identity --query '{Account:Account,Arn:Arn}' --output json
```

```text
# Minh hoạ cấu trúc — giá trị là ví dụ, chưa chạy thật
{
  "Account": "111122223333",
  "Arn": "arn:aws:sts::111122223333:assumed-role/ReportReader/export-042"
}
```

ARN là tên định danh của AWS. Đoạn `assumed-role/ReportReader/export-042` chỉ một **role session**, tức một lần dùng role bằng credential tạm thời. Mở policy của `ReportReader` trong account `111122223333`. Khi tìm log, giữ tên phiên và giờ UTC vì tên có thể được dùng lại. Nếu STS trả role cũ hay account khác, lần lại nguồn credential của worker trước.

Ghi thêm UTC, action, ARN đích, Region hoặc endpoint và request ID. Một lệnh copy có thể đọc từ một bucket rồi ghi sang bucket khác, nên hãy lấy đúng action bị chặn. Khi thử bản sửa, giữ nguyên phiên, endpoint và ARN để biết kết quả đổi vì đâu.

Worker đã đúng role, nhưng `s3:GetObject` đọc **object**, tức dữ liệu dưới một key, còn `arn:aws:s3:::reports-demo` chỉ định danh bucket. Với Allow, AWS so cả action, resource và điều kiện. Dùng ARN đến `ready.csv` để cấp quyền đọc riêng file, hoặc `arn:aws:s3:::reports-demo/daily/*` cho cả nhóm key bắt đầu bằng `daily/`. Quyền `s3:ListBucket` phục vụ một lời gọi khác, trên bucket.

> **Nguồn.** AWS phân biệt ARN của bucket và ARN của object khi ánh xạ action S3. STS `GetCallerIdentity` trả lại danh tính của credential dùng để gọi, kể cả khi có policy từ chối action này. [S3 policy actions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-with-s3-policy-actions.html) · [GetCallerIdentity](https://docs.aws.amazon.com/STS/latest/APIReference/API_GetCallerIdentity.html)

<step-flow>
<svg viewBox="0 0 500 310" role="img" aria-labelledby="hub07-a-t hub07-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub07-a-t">Một request GetObject và hai phạm vi resource</title>
<desc id="hub07-a-d">Role đưa cùng một request tới cùng object. Statement đầu chỉ phủ bucket và không khớp object. Statement sửa phủ các object dưới daily và khớp key đang đọc.</desc>
<defs><marker id="hub07-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><rect x="36" y="20" width="428" height="48" rx="9" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><text x="250" y="50" text-anchor="middle">ReportReader · s3:GetObject</text><rect x="36" y="105" width="428" height="183" rx="12" fill="none" stroke="currentColor"/><text x="58" y="134">Bucket reports-demo</text><path d="M57 151 H443" stroke="currentColor" stroke-opacity="0.4"/><text x="58" y="182">Object dưới daily/</text><rect x="86" y="216" width="350" height="46" rx="7" fill="none" stroke="currentColor"/><text x="261" y="245" text-anchor="middle">daily/ready.csv</text><path d="M408 68 V208" fill="none" stroke="currentColor" marker-end="url(#hub07-a-arr)"/></g>
<g data-step="2" data-until="2"><rect x="50" y="113" width="242" height="31" rx="4" fill="#f43f5e" fill-opacity="0.15" stroke="#f43f5e"/><path d="M280 145 V191" stroke="#f43f5e" stroke-dasharray="4 4"/><path d="M272 195 L288 211 M288 195 L272 211" stroke="currentColor" stroke-width="2"/><text x="100" y="205">ARN chỉ phủ bucket</text></g>
<g data-step="3"><rect x="50" y="157" width="400" height="118" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="125" y="205">ARN phủ daily/*</text></g>
</svg>
<step-note data-step="1">Mũi tên giữ nguyên qua các bước vì worker vẫn yêu cầu chính object này.</step-note>
<step-note data-step="2">Statement ban đầu có đúng action. Phạm vi resource dừng ở bucket nên AWS không tìm thấy Allow cho object.</step-note>
<step-note data-step="3">Mở phạm vi tới các object dưới <code>daily/</code> làm statement khớp. Quyết định cuối của AWS còn phụ thuộc các policy áp dụng khác.</step-note>
</step-flow>

### 2.2 Đọc tiếp dòng lỗi để biết nên mở policy nào

Đọc phần sau action. `because no identity-based policy allows` là **implicit deny**: AWS thiếu Allow khớp trong policy của danh tính. Ca mở bài cho thấy vì sao nhìn thấy chữ Allow vẫn chưa đủ. `with an explicit deny in a service control policy` là **explicit deny**: đã có Deny khớp trong SCP, chính sách Organizations giới hạn phía gọi. Lấy ARN policy từ lỗi khi có, rồi tìm statement và điều kiện đã khớp. Thêm Allow vào role vẫn để nguyên Deny đó.

> **Nguồn.** Ca mở bài dùng role thay cho user trong ví dụ AWS. Lỗi chi tiết S3 chỉ nêu một lớp ngay cả khi nhiều lớp cùng chặn. [S3 — ví dụ thiếu Allow](https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html#access-denied-identity-policy-examples-implicit) · [S3 — lỗi 403](https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html) · [IAM — lỗi AccessDenied](https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot_access-denied.html)

Khi lỗi chỉ có 403, lấy thứ tự IAM làm điểm xuất phát: explicit Deny, RCP, SCP, policy tài nguyên rồi quyền qua danh tính. Nếu khác account, hỏi chủ bucket về bucket policy và RCP, tức giới hạn Organizations áp lên tài nguyên, rồi hỏi phía gọi về SCP và quyền của role. Quyền qua role còn chịu giới hạn gắn lên role (permissions boundary) và giới hạn gửi khi tạo phiên (session policy). **Bài 5 — IAM đánh giá policy thế nào** giải thích cả trường hợp cấp thẳng cho session. Xem **Bài 6 — Role & STS** để lần lại lúc tạo phiên. [AWS — logic đánh giá quyền IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html)

Nếu lỗi đi theo đường mạng, kiểm VPC endpoint mà request đã qua. Endpoint policy có thể chặn và S3 chỉ trả lỗi chung. Bucket policy cũng có thể đòi một ID endpoint khác qua `aws:SourceVpce`. Đây là **condition key**, tức tên thuộc tính request mà policy so sánh. Kiểm cả khi thuộc tính vắng mặt. Chẳng hạn, `Bool` và `BoolIfExists` xử lý khác nhau khi phiên thiếu `aws:MultiFactorAuthPresent` (dấu vết xác thực MFA). [AWS — condition keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html)

#### ⏸ Dừng lại — đoán trước

Role đã đọc được object dùng SSE-S3. Cùng role và đường mạng, một object khác cùng prefix dùng SSE-KMS lại báo 403. Simulator cho phép `s3:GetObject` trên ARN của object thứ hai. Bạn kiểm bước nào tiếp?

- A. Tìm key dùng để mã hoá object rồi kiểm `kms:Decrypt` với key đó.
- B. Cấp thêm `s3:ListBucket`.
- C. Kết luận IAM vừa đổi và chỉ cần đợi.

Chọn **A**. Object SSE-S3 dùng khoá S3 quản lý, còn SSE-KMS đưa thêm AWS Key Management Service vào lần đọc. Với key do khách hàng quản lý, tìm đúng key ARN rồi kiểm `kms:Decrypt`. Xem chính sách trên key cấp quyền trực tiếp hay cho phép dùng IAM để cấp, và xem cả **grant** nếu key có bản cấp quyền riêng. Kết quả simulator ở trên chỉ trả lời cho lần kiểm `s3:GetObject`.

> **Suy luận.** Đổi object giúp bạn ưu tiên kiểm KMS, nhưng cũng làm ARN đích thay đổi. Muốn kết luận KMS chặn, cần chỉ được quyết định quyền trên đúng key giải thích lần từ chối đó. [S3 — quyền khi mã hoá](https://docs.aws.amazon.com/AmazonS3/latest/userguide/troubleshoot-403-errors.html#troubleshoot-403-encryption-requirements) · [KMS — key policies](https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html)

<svg viewBox="0 0 500 359" role="img" aria-labelledby="hub07-b-t hub07-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub07-b-t">Cây chọn phép kiểm tiếp theo từ một lỗi AccessDenied</title>
<desc id="hub07-b-d">Chốt danh tính trước. Nếu danh tính sai, sửa nguồn credential. Nếu đúng, thông báo có lớp thì kiểm lớp đó. Nếu lỗi chung, dùng bằng chứng từ service và đường gọi để chọn lớp.</desc>
<defs><marker id="hub07-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g fill="none" stroke="currentColor" marker-end="url(#hub07-b-arr)"><path d="M150 76 V121"/><path d="M260 48 H311"/><path d="M150 182 V227"/><path d="M260 152 H311"/><path d="M150 283 V308"/></g>
<g stroke="currentColor"><rect x="40" y="19" width="220" height="57" rx="10" fill="#3b82f6" fill-opacity="0.15"/><rect x="315" y="19" width="169" height="57" rx="10" fill="#f59e0b" fill-opacity="0.15"/><rect x="40" y="125" width="220" height="57" rx="10" fill="#3b82f6" fill-opacity="0.15"/><rect x="315" y="123" width="169" height="61" rx="10" fill="#10b981" fill-opacity="0.15"/><rect x="40" y="231" width="220" height="52" rx="10" fill="#8b5cf6" fill-opacity="0.15"/><rect x="40" y="312" width="444" height="34" rx="10" fill="#14b8a6" fill-opacity="0.15"/></g>
<g text-anchor="middle"><text x="150" y="53">Đúng principal?</text><text x="282" y="39">Sai</text><text x="399" y="53">Nguồn credential</text><text x="150" y="158">Lỗi nêu lớp policy?</text><text x="282" y="143">Có</text><text x="399" y="148">Đối chiếu statement</text><text x="399" y="170">của lớp được nêu</text><text x="150" y="263">Ghép log và đường gọi</text><text x="262" y="334">Kiểm lớp nghi vấn bằng phép thử giữ nguyên request</text></g>
<text x="160" y="104">Đúng</text><text x="160" y="211">Lỗi chung</text>
</svg>

### 2.3 Dùng công cụ theo bằng chứng đang thiếu

Một số thao tác trả **encoded authorization message**, tức chuỗi mã hoá về quyết định quyền. Dùng quyền `sts:DecodeAuthorizationMessage` để đọc và đối chiếu principal, action và resource. Request ID dùng để tìm log. [AWS — DecodeAuthorizationMessage](https://docs.aws.amazon.com/STS/latest/APIReference/API_DecodeAuthorizationMessage.html)

```bash
aws sts decode-authorization-message --encoded-message "$ENCODED_MESSAGE" \
  --query DecodedMessage --output text | jq .
```

Muốn biết ai đã gọi, lọc Event history ở Region liên quan theo `Event name` hoặc `Username`. Ghép `requestID`, `eventName` và `requestParameters`, rồi đọc `userIdentity.arn` hoặc `userIdentity.sessionContext.sessionIssuer.arn` để chốt phiên hoặc role. Xem `errorCode` và `errorMessage` nếu được ghi. Event history có **management event** như lần sửa policy. Còn `GetObject` là **data event**, tức thao tác trên dữ liệu, nên phải tìm ở nguồn CloudTrail đã bật ghi loại event đó cho bucket.

Để kiểm phạm vi của Allow, cho IAM Policy Simulator chạy hai bản policy với cùng action, ARN và context. Kết quả chỉ phản ánh đầu vào mô phỏng. Nó xét SCP có condition, bỏ qua RCP và có thể khác lần gọi qua endpoint policy, nên thử lại trên sandbox. Còn nếu chỉ cần tìm lỗi trong bản JSON, dùng **policy validation** của IAM Access Analyzer. [AWS — IAM Policy Simulator](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_testing-policies.html) · [AWS — Policy validation](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-policy-validation.html)

Khi 403 đến sát lúc sửa, ghi giờ đổi rồi thử lại cùng request. IAM có **eventual consistency**, tức bản sửa cần thời gian để hiện ở mọi endpoint. Nếu lời gọi bắt đầu thành công mà bạn chưa đổi gì thêm, bản cập nhật có thể vừa lan tới nơi đánh giá. Nếu lỗi lặp lại, đối chiếu statement và context. [AWS — IAM eventual consistency](https://docs.aws.amazon.com/IAM/latest/UserGuide/troubleshoot.html#troubleshoot_general_eventual-consistency)

> **Chưa đo.** Dành 1 phút chốt request, 2 phút kiểm lớp có dấu hiệu và 2 phút tìm bằng chứng còn thiếu. Nếu hết 5 phút mà chỉ có lỗi chung, ghi lớp nghi nhất và cần xem thêm gì để xác nhận.

## 3. Con số và một phép tính thử

CloudTrail thường giao **log file của trail tới S3** trung bình khoảng 5 phút sau API call. Event history giữ **90 ngày** sự kiện quản lý theo Region. Giả sử lỗi xảy ra lúc 10:00 UTC. Đến 10:03, bạn vẫn chưa thấy file log.

```text
10:00 + 5 phút = 10:05
10:05 − 10:03 = 2 phút tới mốc tham chiếu
```

> **Suy luận.** Chưa thấy file lúc 10:03 vẫn phù hợp với số trung bình. Khi đến 10:05 mà file chưa tới, hãy nhớ đó là mốc tham chiếu. Nếu trail chưa ghi data event cho bucket từ đầu, đợi thêm cũng không thấy lần `GetObject`. [CloudTrail — giao log file](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/get-and-view-cloudtrail-log-files.html) · [Event history](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html) · [Data events](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn** trước khi làm lab.

Dành 20–30 phút, dùng Bash, AWS CLI v2 và `jq`. Chọn sandbox có free plan hoặc đủ tín dụng S3 để thực trả 0 USD. Profile cần quyền quản lý tài nguyên lab, gọi STS, mô phỏng và xem Event history. [Giá Amazon S3](https://aws.amazon.com/s3/pricing/) · [Giá AWS CloudTrail](https://aws.amazon.com/cloudtrail/pricing/)

### 4.1 Tạo role và ghi một file

Thay `sandbox` bằng profile của bạn và kiểm account trước khi tạo tài nguyên. Điền IAM ARN của user hoặc role vận hành, gồm cả path, vào `OPERATOR_ARN`. ARN này vào trust policy để chỉ danh tính đó được lấy phiên role lab. Profile cũng cần quyền `sts:AssumeRole`.

```bash
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
aws_lab() { aws --profile sandbox --region us-east-1 "$@"; }
aws_lab sts get-caller-identity
ACCOUNT=$(aws_lab sts get-caller-identity --query Account --output text)
OPERATOR_ARN='arn:aws:iam::111122223333:role/path/SandboxOperator'
SUFFIX="$(date -u +%Y%m%d%H%M%S)-$RANDOM"
ROLE="hub07-reader-$SUFFIX"
BUCKET="hub07-$ACCOUNT-$SUFFIX"
KEY=daily/ready.txt
BUCKET_ARN="arn:aws:s3:::$BUCKET"
OBJECT_ARN="$BUCKET_ARN/$KEY"
WORK=$(mktemp -d)

jq -n --arg arn "$OPERATOR_ARN" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow", Principal:{AWS:$arn}, Action:"sts:AssumeRole"}]
}' > "$WORK/trust.json"
aws_lab iam create-role --role-name "$ROLE" \
  --assume-role-policy-document "file://$WORK/trust.json" &&
  aws_lab s3api create-bucket --bucket "$BUCKET" &&
  printf 'ready\n' > "$WORK/source.txt" &&
  aws_lab s3api put-object --bucket "$BUCKET" --key "$KEY" \
    --body "$WORK/source.txt" --server-side-encryption AES256
```

Lần ghi thành công xác nhận file đã tồn tại. Dùng SSE-S3 để phép thử chỉ xét quyền S3.

### 4.2 Đọc bằng role có policy sai

Sau khi gắn policy, xin phiên của role lab. `aws_reader` dùng credential phiên đó cho từng lệnh, còn `aws_lab` dùng profile sandbox để quản lý tài nguyên.

```bash
jq -n --arg r "$BUCKET_ARN" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow", Action:"s3:GetObject", Resource:$r}]
}' > "$WORK/broken.json"
aws_lab iam put-role-policy --role-name "$ROLE" --policy-name ReadReport \
  --policy-document "file://$WORK/broken.json"

unset LAB_KEY LAB_SECRET LAB_TOKEN
read -r LAB_KEY LAB_SECRET LAB_TOKEN < <(
  aws_lab sts assume-role --role-arn "arn:aws:iam::$ACCOUNT:role/$ROLE" \
    --role-session-name hub07-check --duration-seconds 900 \
    --query 'Credentials.[AccessKeyId,SecretAccessKey,SessionToken]' --output text
)
aws_reader() {
  AWS_ACCESS_KEY_ID="${LAB_KEY:?}" AWS_SECRET_ACCESS_KEY="${LAB_SECRET:?}" \
    AWS_SESSION_TOKEN="${LAB_TOKEN:?}" aws --region us-east-1 "$@"
}
aws_reader sts get-caller-identity &&
  aws_reader s3api get-object --bucket "$BUCKET" --key "$KEY" "$WORK/result.txt"
```

STS phải cho thấy `assumed-role/<tên role lab>/hub07-check`, rồi S3 từ chối lượt đọc. Nếu chưa lấy được phiên, kiểm trust và principal trước khi tiếp tục. Khi đã thấy 403, lấy ARN của file đang đọc so với `Resource` trong `broken.json` rồi tự chỉ ra trường cần sửa.

### 4.3 Đổi ARN và kiểm lại

<details>
<summary>Mở sau khi đã đối chiếu action và ARN</summary>

Giữ nguyên action và chỉ thay `Resource` bằng ARN của riêng file. Trong mô phỏng, cùng một ARN object sẽ rơi ngoài phạm vi bản đầu và nằm trong phạm vi bản sửa.

```bash
jq --arg r "$OBJECT_ARN" '.Statement[0].Resource = $r' \
  "$WORK/broken.json" > "$WORK/fixed.json"
for doc in broken fixed; do
  aws_lab iam simulate-custom-policy \
    --policy-input-list "file://$WORK/$doc.json" \
    --action-names s3:GetObject --resource-arns "$OBJECT_ARN" \
    --query 'EvaluationResults[0].EvalDecision' --output text
done
```

```text
# Minh hoạ cấu trúc — giá trị là ví dụ, chưa chạy thật
implicitDeny
allowed
```

</details>

Gắn bản sửa rồi đọc bằng phiên cũ. `cmp` kiểm nội dung đã tải. Nếu còn 403, cho IAM thời gian cập nhật rồi thử lại cùng request.

```bash
aws_lab iam put-role-policy --role-name "$ROLE" --policy-name ReadReport \
  --policy-document "file://$WORK/fixed.json" &&
  aws_reader s3api get-object --bucket "$BUCKET" --key "$KEY" "$WORK/result.txt" &&
  cmp "$WORK/source.txt" "$WORK/result.txt" && printf 'Nội dung khớp\n'
```

Trong Event history ở `us-east-1`, lọc `PutRolePolicy` rồi mở sự kiện có `requestParameters.roleName` là role lab. `userIdentity.arn` và `eventTime` cho biết ai sửa và lúc nào. `GetObject` vắng vì là data event.

Kiểm tên bucket và role trước khi dọn. Xoá object trước bucket, gỡ policy trước role, rồi bỏ credential tạm khỏi Bash.

```bash
printf '%s\n' "$BUCKET" "$ROLE"
aws_lab s3api delete-object --bucket "$BUCKET" --key "$KEY"
aws_lab s3api delete-bucket --bucket "$BUCKET"
aws_lab iam delete-role-policy --role-name "$ROLE" --policy-name ReadReport
aws_lab iam delete-role --role-name "$ROLE"
unset LAB_KEY LAB_SECRET LAB_TOKEN
rm -f "$WORK"/{source.txt,result.txt,trust.json,broken.json,fixed.json}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao thấy đúng `Action: s3:GetObject` trong role vẫn chưa đủ để loại lớp identity policy?**

<details>
<summary>Đáp án</summary>

Vì `GetObject` nhắm vào một object, Allow trên ARN bucket `arn:aws:s3:::reports-demo` chưa bao phủ key. Sau khi xác nhận đúng role, đối chiếu ARN object với `Resource` rồi xem các điều kiện có khớp request không.

</details>

**2. Vì sao sửa IAM policy chưa giúp gì nếu lỗi nêu explicit deny trong SCP?**

<details>
<summary>Đáp án</summary>

Vì dòng Deny đã khớp, thêm Allow vào role vẫn dẫn tới cùng kết quả. Hãy xem điều kiện nào trong SCP đã khớp với request của principal. Sau khi chủ policy chỉnh phạm vi, chạy lại đúng lời gọi để xem AWS còn từ chối ở đâu.

</details>

**3. Vì sao simulator báo `allowed` và Event history rỗng mà lần đọc SSE-KMS vẫn có thể thất bại?**

<details>
<summary>Đáp án</summary>

Simulator chỉ xét action S3 bạn đưa vào, nên vẫn cần kiểm quyền giải mã trên đúng key. Event history rỗng vì lần đọc object là data event. Hãy tìm sự kiện đó ở nguồn đã bật ghi data event và đối chiếu sự kiện KMS nếu có.

</details>

**Ôn lại — Bài 5. Vì sao permissions boundary có Allow cho `s3:GetObject` mà một role vẫn có thể thiếu quyền đọc?**

<details>
<summary>Đáp án</summary>

Boundary chỉ đặt giới hạn cho đường cấp quyền qua danh tính, vì vậy role vẫn cần một Allow khớp trong policy của nó. Nếu quyền đến từ policy trên tài nguyên, hãy xem AWS đánh giá thế nào với ARN được cấp quyền.

</details>

## 6. Đi sâu

- [[03-iam]] — Đọc khi còn lẫn IAM user, IAM role và credential tạm thời để nhận diện ARN từ dấu vết sự cố.
- [[ch3-01-iam-deep-dive]] — Đọc khi lỗi xảy ra ngay ở `AssumeRole` để tách trust policy khỏi quyền sử dụng sau khi có phiên.
- [[ch3-04-detective-controls]] — Đọc khi Event history thiếu mảnh bằng chứng cần tìm để chọn nguồn CloudTrail phù hợp.
- [[10-iam-advanced]] — Đọc khi cần lần theo quyền giữa hai account hoặc kiểm boundary của role do một đội khác cấp.

→ **Bài 8 — Nhiều account: Organizations, SCP** — Khi thông báo chỉ tới SCP, theo cấu trúc Organizations để tìm policy đang áp ở cấp nào.
