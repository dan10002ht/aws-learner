# Bài 5 — IAM đánh giá policy thế nào

## 1. Tình huống

Lúc 09:40, một nhóm vừa chuyển job `MetricsReader` sang role dành riêng cho tác vụ đọc báo cáo. Job đọc được `daily/sales.csv` nhưng nhận 403 khi mở `daily/refunds.csv` trong cùng bucket, dù role có Allow cho `daily/*`. Người sửa thấy permissions boundary của role chỉ cho đọc `sales.csv`, rồi để ý bucket policy cũng có một Allow trên `refunds.csv` trỏ tới ARN của role này. Cả hai file dùng cùng kiểu mã hoá và được đọc bằng cùng credential. Thêm một Allow nữa vào role có thay đổi được kết quả không, và tại sao tên ghi ở `Principal` của bucket policy lại quan trọng?

## ⏸ Dừng lại — đoán trước

Giả sử cùng account, không có explicit Deny, session policy hay giới hạn Organizations chặn lần đọc. Với đúng các policy trên, điều gì xảy ra nếu thêm Allow riêng cho `refunds.csv` vào role?

- A. Đọc được, vì một statement trỏ đúng file thắng statement có wildcard.
- B. Vẫn bị từ chối, vì cả đường qua role lẫn Allow của bucket cấp cho ARN role đều chịu boundary.
- C. Đọc được, vì AWS đọc bucket policy sau cùng nên kết quả ở đó thay thế boundary.
- D. Vẫn bị từ chối, vì S3 bắt buộc cấp `s3:ListBucket` trước mọi lần `GetObject`.

## 2. Cơ chế

### 2.1 Xác định statement nào khớp trước khi cộng quyền

Chọn **B**. Allow mới trỏ chính xác hơn nhưng vẫn cấp qua role có cùng boundary, tức chính sách đặt giới hạn quyền lên role.

Lấy đúng lần gọi của phiên `MetricsReader` trên ARN đầy đủ của `daily/refunds.csv`. Khi so từng statement, ngoài action và ARN, đọc cả **request context**, tức các thuộc tính được AWS ghi nhận ở lần gọi đó, như tag của người gọi. Một Allow trên đúng file vẫn hụt nếu `Condition` trượt. Bảng dưới đây giúp tìm statement ở nơi có thể cấp quyền cho request ấy.

| Loại policy | Mở ở đâu | Cách đọc |
|---|---|---|
| Identity policy | User, group hoặc role | Xét quyền của danh tính mang policy. Statement không có `Principal`. |
| Resource policy | Tài nguyên như bucket S3 | Đọc `Principal` để biết ai được phép hoặc bị cấm trên tài nguyên. |

Xét một statement mẫu cho role đọc báo cáo. Đây là identity policy, nên `aws:PrincipalTag/team` nói về người gọi, còn tên object nằm riêng ở `Resource`.

```json
{
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::reports-demo/daily/*",
  "Condition": {
    "StringEquals": {"aws:PrincipalTag/team": "finance"}
  }
}
```

Cùng một action và key, phiên mang tag `team=finance` khớp, phiên mang `team=ops` trượt. Nếu request không có tag đó thì `StringEquals` cũng trượt. Thay bằng `StringEqualsIfExists` làm điều kiện trả về đúng cả khi key vắng mặt, nên một phiên không có tag có thể khớp Allow. Ngược lại, với `StringNotEquals` thông thường, key vắng mặt làm phép so sánh phủ định đúng. Trên một statement Deny, khác biệt đó đủ để chặn thêm cả phiên thiếu tag. Dùng `Null` khi điều muốn kiểm trực tiếp là key có mặt hay không.

> **Nguồn.** AWS mô tả điều kiện dương với key vắng mặt, điều kiện phủ định và các toán tử `IfExists`, `Null`. Tag của principal là thuộc tính của danh tính đang gọi, kể cả role và phiên dùng session tags, nên sửa tag trên object sẽ không đổi `aws:PrincipalTag/team`. [Toán tử Condition](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_condition_operators.html) · [Global condition keys](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html#condition-keys-principaltag)

### 2.2 Một lệnh cấm khớp kết thúc quyết định

AWS từ chối ngầm (**implicit deny**) khi không có đường cấp quyền hiệu lực, chẳng hạn Allow sai ARN hoặc bị boundary giới hạn. Với **explicit deny**, một statement `Effect: Deny` đã khớp request, nên dù tìm được Allow ở nơi khác thì kết quả vẫn là từ chối.

Khi rà một request, dùng thứ tự trong tài liệu AWS để biết bước nào có thể kết thúc việc đánh giá. Sau mặc định deny, AWS kiểm explicit Deny trong các policy áp dụng. Tiếp đó là RCP, giới hạn Organizations áp lên tài nguyên, rồi SCP, giới hạn Organizations áp lên principal, ở nơi mỗi loại áp dụng. Qua hai lớp đó, xem AWS có đường cấp hợp lệ qua resource policy hay qua identity policy và các giới hạn tương ứng hay không. Thứ tự dòng trong tài liệu không đổi kết quả. Tổ chức account và phạm vi của RCP/SCP nằm ở **Bài 8 — Nhiều account: Organizations, SCP**.

Trên đường identity, lấy các cặp action và ARN role đã Allow, rồi lấy phần chung với boundary và **session policy** nếu có. Session policy đặt giới hạn riêng cho phiên nhận nó. Cả hai giới hạn chỉ giữ lại phần role đã cấp. Nếu lúc mở phiên không truyền session policy, bỏ lớp ấy khỏi phép tính.

Giả sử role cho đọc ba file `sales.csv`, `refunds.csv`, `draft.csv`. Boundary giữ hai file đầu, bỏ `draft.csv`. Phiên được yêu cầu chỉ để đọc hoàn tiền, nên session policy cho đúng `refunds.csv`. Theo đường identity, phiên đó chỉ đọc được một file. Bây giờ thêm một explicit Deny thật sự khớp trên lần đọc hoàn tiền. Ba Allow cùng khớp ở ba cột vẫn để lại kết quả Deny. Hình giữ vị trí từng file để cho thấy đường cấp mất ở đâu.

<step-flow>
<svg viewBox="0 0 500 290" role="img" aria-labelledby="hub05-a-t hub05-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub05-a-t">Phép giao quyền qua role cho ba file</title>
<desc id="hub05-a-d">Ba đường đi từ identity Allow. Boundary chặn draft, session policy chặn sales, explicit Deny loại refunds dù đường cấp ban đầu đầy đủ.</desc>
<g text-anchor="middle"><text x="207" y="28">sales.csv</text><text x="328" y="28">refunds.csv</text><text x="444" y="28">draft.csv</text></g>
<g><text x="16" y="78">Identity Allow</text><text x="16" y="134">Boundary</text><text x="16" y="190">Session policy</text><text x="16" y="246">Explicit Deny</text></g>
<g stroke="currentColor" stroke-opacity="0.25"><path d="M144 74 H480 M144 130 H480 M144 186 H480 M144 242 H480"/><path d="M207 42 V260 M328 42 V260 M444 42 V260" stroke-dasharray="3 5"/></g>
<g data-step="1" stroke="#10b981" stroke-width="5"><path d="M207 50 V74 M328 50 V74 M444 50 V74"/></g>
<g data-step="2" stroke="#10b981" stroke-width="5"><path d="M207 74 V130 M328 74 V130"/></g>
<g data-step="2" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b" stroke-width="2"><circle cx="444" cy="130" r="11"/><path d="M438 130 H450"/></g>
<g data-step="3" stroke="#10b981" stroke-width="5"><path d="M328 130 V186"/></g>
<g data-step="3" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b" stroke-width="2"><circle cx="207" cy="186" r="11"/><path d="M201 186 H213"/></g>
<g data-step="3" data-until="3" stroke="#10b981" stroke-width="5"><path d="M328 186 V260"/></g>
<g data-step="4" stroke="#f43f5e" stroke-width="5"><path d="M328 186 V229 M315 242 H341"/></g>
</svg>
<step-note data-step="1">Cả ba file khớp một Allow trên role. Các đường xanh mới biểu diễn ứng viên từ identity policy.</step-note>
<step-note data-step="2">Boundary thiếu Allow cho <code>draft.csv</code>, nên đứt đường cấp cho file đó.</step-note>
<step-note data-step="3">May đo phiên riêng cho hoàn tiền giữ đường cấp duy nhất trên <code>refunds.csv</code>.</step-note>
<step-note data-step="4">Thêm một Deny khớp làm đường cuối cùng mất hiệu lực. Đây là các lần thay policy giả định, còn trong một đánh giá AWS kiểm Deny trước.</step-note>
</step-flow>

> **Nguồn.** Trình tự đánh giá của AWS đặt explicit Deny trước RCP và SCP, rồi xét quyền từ resource và identity. Tài liệu về boundary mô tả phép giao trên đường identity, còn API STS mô tả việc session policy chỉ thu hẹp quyền của phiên. [Trình tự đánh giá](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html) · [Permissions boundaries](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html) · [AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

#### ⏸ Dừng lại — đoán trước

Quay lại ca 09:40, vẫn cùng account và không có lệnh cấm khớp. Nếu bucket policy cấp riêng `refunds.csv` cho đúng ARN của **phiên** đang chạy thay cho ARN của role thì bạn dự đoán gì?

- A. Vẫn bị chặn tự động vì boundary luôn áp giống nhau đối với mọi cách ghi `Principal`.
- B. Quyền cấp trực tiếp cho phiên có thể cho đọc, dù boundary không có Allow tương ứng.
- C. Hai ARN có thể dùng thay thế cho nhau vì phiên kế thừa tên role.

### 2.3 Địa chỉ nhận quyền làm đổi đường đánh giá

Chọn **B**. Hai ARN nói về hai đối tượng. `arn:aws:iam::111122223333:role/MetricsReader` định danh role. `arn:aws:sts::111122223333:assumed-role/MetricsReader/export-0940` định danh role session có tên `export-0940`. Một policy trên tài nguyên có thể ghi chính ARN của role hoặc ghi đúng ARN session, tuỳ loại resource và principal mà dịch vụ hỗ trợ.

Trong cùng account, nếu bucket cấp cho ARN role, chỉ thiếu Allow ở **identity policy** của role chưa chắc chặn được request, vì bucket đã tự cấp. Nhưng implicit deny ở **boundary** hay **session policy** vẫn giới hạn lần cấp đó. Nếu bucket cấp cho chính ARN session, quyền được trao trực tiếp cho người đang ký request. Implicit deny ở identity policy, boundary hay session policy không cắt đường cấp trực tiếp ấy. Explicit Deny áp dụng vẫn thắng cả hai. Vì vậy, cách viết `Principal` là phần cần review khi dùng boundary để giới hạn quyền của một đội.

<svg viewBox="0 0 500 224" role="img" aria-labelledby="hub05-b-t hub05-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub05-b-t">Hai đường từ bucket policy tới cùng phiên</title>
<desc id="hub05-b-d">Đường cấp qua ARN role đi qua giới hạn boundary hoặc session policy. Đường cấp trực tiếp cho ARN session đi vòng qua giới hạn ngầm của các policy đó. Một explicit Deny áp dụng có thể chặn cả hai đường.</desc>
<defs><marker id="hub05-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="12" y="65" width="108" height="86" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/>
<rect x="398" y="65" width="90" height="86" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/>
<rect x="224" y="34" width="148" height="55" rx="8" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/>
<g stroke="currentColor" fill="none" marker-end="url(#hub05-b-arr)"><path d="M120 85 H149 V61 H218"/><path d="M372 61 H384 V85 H392"/><path d="M120 130 H149 V171 H383 V130 H392"/></g>
<g text-anchor="middle"><text x="66" y="104">Bucket</text><text x="66" y="125">policy</text><text x="443" y="114">Phiên</text><text x="298" y="57">Boundary /</text><text x="298" y="77">session policy</text><text x="174" y="44">ARN role</text><text x="258" y="156">ARN session</text><text x="250" y="210">Cả hai vẫn chịu explicit Deny áp dụng</text></g>
</svg>

Phép so sánh trên dành cho cùng account và cấp trực tiếp trong trường `Principal`. Với IAM user dùng chính IAM user ARN trong cùng account, quyền cấp thẳng trên tài nguyên cũng không bị thiếu Allow ở identity policy hay boundary chặn. Riêng mẫu `Principal: "*"` lọc bằng `aws:PrincipalArn` có quy tắc khác, xem tài liệu AWS bên dưới. Một số tài nguyên có yêu cầu riêng, chẳng hạn trust policy của role và KMS key policy cần Allow tường minh theo mô hình của chúng. Với truy cập trực tiếp qua hai account, phải xét cả phía danh tính và phía tài nguyên. **Bài 6 — Role và STS** sẽ đổi góc nhìn sang lần gọi xin phiên ở account đích.

> **Suy luận.** Nếu đội muốn mở quyền đọc hoàn tiền cho mọi phiên của job, họ có thể sửa boundary vì Allow của role đã bao phủ file. Cấp riêng cho session sẽ tạo một đường khác cần theo dõi. [AWS — resource policy theo loại principal](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html)

## 3. Con số và một phép tính thử

API `AssumeRole` nhận session policy dạng JSON inline và ARN của managed session policy, các policy được IAM lưu để tham chiếu bằng ARN. Theo tài liệu tra ngày 30/11/2026, tổng văn bản gửi cho hai dạng đó bị giới hạn **2.048 ký tự**. STS còn có một giới hạn riêng sau khi nén policy, ARN và session tags. `PackedPolicySize` báo tỷ lệ dùng giới hạn đóng gói.

Giả sử job đã có 1.830 ký tự JSON inline và định thêm các ARN có tổng độ dài 260 ký tự.

```text
1.830 + 260 = 2.090 ký tự
2.090 − 2.048 = 42 ký tự vượt giới hạn
2.048 − 260 = 1.788 ký tự còn dành được cho JSON inline
```

> **Suy luận.** Với nguyên các ARN, bản inline phải giảm ít nhất 42 ký tự. Nếu bỏ 50 ký tự khoảng trắng ngoài giá trị chuỗi, tổng còn 2.040, dư 8 ký tự ở giới hạn văn bản. Kết quả đó chưa xác nhận payload đóng gói vừa giới hạn riêng. [AWS — AssumeRole, Policy và PackedPolicySize](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dựng lại hai file và lần từ chối của `MetricsReader` trên S3 Standard ở Ohio. Dự kiến dưới **0,0001 USD** nếu dọn trong một giờ. Dự toán dùng giá PUT cho cả 14 request S3, kể cả lệnh xoá, cộng dưới 1 KiB lưu trữ quy đổi theo 720 giờ/tháng. IAM và STS thêm 0 USD. Giá tra ngày 30/11/2026. [Giá S3](https://aws.amazon.com/s3/pricing/) · [Chi phí IAM và STS](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)

```text
Request ≤ 14 × 0,005 / 1.000 = 0,00007 USD
Lưu trữ < 0,023 × (1 / 1.048.576) × (1 / 720) USD
```

### 4.1 Dựng hai object và bộ policy của ca mở bài

Dùng Bash, AWS CLI v2 và `jq` trong một shell riêng. Thay tên profile sandbox trong hàm, rồi xác nhận danh tính hiển thị thuộc account thử nghiệm. Profile cần quản lý bucket và hai object lab, tạo và dọn role, boundary và inline policy, đọc metadata của role vận hành, và xin phiên của role lab.

```bash
set +x
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
admin() { aws --profile sandbox --region us-east-2 "$@"; }
admin sts get-caller-identity
```

Với phiên role, tra lại tên role ở IAM để lấy ARN có đủ path của Identity Center. Với IAM user, dùng ARN từ STS.

```bash
CALLER=$(admin sts get-caller-identity --query Arn --output text)
ACCOUNT=$(cut -d: -f5 <<< "$CALLER")
case "$CALLER" in
  arn:aws:sts::*:assumed-role/*)
    SOURCE_ROLE=$(cut -d/ -f2 <<< "$CALLER")
    OPERATOR_ARN=$(admin iam get-role --role-name "$SOURCE_ROLE" --query Role.Arn --output text)
    ;;
  arn:aws:iam::*:user/*) OPERATOR_ARN=$CALLER ;;
  *) unset OPERATOR_ARN ;;
esac
SUFFIX="$(date -u +%Y%m%d%H%M%S)-$RANDOM"
BUCKET="hub05-$ACCOUNT-$SUFFIX"
ROLE="hub05-metrics-$SUFFIX"
ROLE_ARN="arn:aws:iam::${ACCOUNT:?}:role/$ROLE"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub05-XXXXXXXX")

jq -n --arg p "${OPERATOR_ARN:?Cần profile IAM user hoặc role}" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Principal:{AWS:$p},Action:"sts:AssumeRole"}]
}' > "$WORK/trust.json"
jq -n --arg r "arn:aws:s3:::$BUCKET/daily/*" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Action:"s3:GetObject",Resource:$r}]
}' > "$WORK/identity.json"
jq --arg r "arn:aws:s3:::$BUCKET/daily/sales.csv" \
  '.Statement[0].Resource=$r' "$WORK/identity.json" > "$WORK/boundary.json"

LIMIT=$(admin iam create-policy --policy-name "hub05-limit-$SUFFIX" \
  --policy-document "file://$WORK/boundary.json" --query Policy.Arn --output text)
admin iam create-role --role-name "$ROLE" --permissions-boundary "${LIMIT:?}" \
  --assume-role-policy-document "file://$WORK/trust.json" &&
  admin iam put-role-policy --role-name "$ROLE" --policy-name ReadDaily \
    --policy-document "file://$WORK/identity.json"
```

Hai file dùng SSE-S3. Nếu S3 báo `Invalid principal` ngay sau khi tạo role, đợi IAM đồng bộ rồi gắn lại bucket policy.

```bash
admin s3api create-bucket --bucket "$BUCKET" \
  --create-bucket-configuration LocationConstraint=us-east-2
printf 'id\n1\n' > "$WORK/sample.csv"
for key in sales refunds; do
  admin s3api put-object --bucket "$BUCKET" --key "daily/$key.csv" \
    --body "$WORK/sample.csv" --server-side-encryption AES256
done
jq -n --arg p "$ROLE_ARN" --arg r "arn:aws:s3:::$BUCKET/daily/refunds.csv" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Principal:{AWS:$p},Action:"s3:GetObject",Resource:$r}]
}' > "$WORK/bucket-role.json"
admin s3api put-bucket-policy --bucket "$BUCKET" --policy "file://$WORK/bucket-role.json"
```

### 4.2 Tái hiện sự khác biệt khi đọc hai file

Xin phiên 900 giây và kiểm ARN phiên trước khi đọc. Credential tạm chỉ đi vào môi trường của lệnh đọc. Nếu phiên hết hạn, chạy lại khối xin phiên.

```bash
unset LAB_KEY LAB_SECRET LAB_TOKEN
read -r LAB_KEY LAB_SECRET LAB_TOKEN < <(
  admin sts assume-role --role-arn "$ROLE_ARN" --role-session-name hub05-check \
    --duration-seconds 900 \
    --query 'Credentials.[AccessKeyId,SecretAccessKey,SessionToken]' --output text
)
as_reader() {
  AWS_ACCESS_KEY_ID="${LAB_KEY:?}" AWS_SECRET_ACCESS_KEY="${LAB_SECRET:?}" \
    AWS_SESSION_TOKEN="${LAB_TOKEN:?}" AWS_SECURITY_TOKEN="${LAB_TOKEN:?}" \
    aws --region us-east-2 "$@"
}
SESSION_ARN=$(as_reader sts get-caller-identity --query Arn --output text)
printf '%s\n' "$SESSION_ARN"
for key in sales refunds; do
  as_reader s3api get-object --bucket "$BUCKET" --key "daily/$key.csv" \
    "$WORK/read-$key.csv" --query ContentLength --output text
done
```

Dự kiến `sales.csv` tải được còn `refunds.csv` trả AccessDenied. So `identity.json`, `boundary.json` và `bucket-role.json` để dự đoán vì sao cả hai Allow chưa đủ và chọn một trường để thử đổi đường cấp.

### 4.3 Đổi địa chỉ cấp quyền và dọn

<details>
<summary>Mở sau khi dự đoán tác dụng của việc đổi Principal</summary>

Thử đúng ARN của phiên trong `Principal` trên file hoàn tiền, giữ nguyên các policy khác. Lần đọc dự kiến thành công vì bucket cấp trực tiếp cho phiên, nên phần thiếu Allow ở boundary không cắt đường cấp này. Khôi phục bucket policy ngay sau thử nghiệm và đọc lại để thấy 403 quay lại. Muốn cấp quyền lâu dài theo role thì sửa boundary.

```bash
jq --arg p "${SESSION_ARN:?}" '.Statement[0].Principal.AWS=$p' \
  "$WORK/bucket-role.json" > "$WORK/bucket-session.json"
admin s3api put-bucket-policy --bucket "$BUCKET" --policy "file://$WORK/bucket-session.json" &&
  as_reader s3api get-object --bucket "$BUCKET" --key daily/refunds.csv "$WORK/read-refunds.csv"
admin s3api put-bucket-policy --bucket "$BUCKET" --policy "file://$WORK/bucket-role.json" &&
  as_reader s3api get-object --bucket "$BUCKET" --key daily/refunds.csv "$WORK/read-refunds.csv"
```

</details>

Xoá policy bucket và object trước bucket. Gỡ inline policy và boundary trước role và managed policy.

```bash
admin s3api delete-bucket-policy --bucket "$BUCKET"
admin s3api delete-object --bucket "$BUCKET" --key daily/sales.csv
admin s3api delete-object --bucket "$BUCKET" --key daily/refunds.csv
admin s3api delete-bucket --bucket "$BUCKET"
admin iam delete-role-policy --role-name "$ROLE" --policy-name ReadDaily
admin iam delete-role-permissions-boundary --role-name "$ROLE"
admin iam delete-role --role-name "$ROLE"
admin iam delete-policy --policy-arn "$LIMIT"
unset LAB_KEY LAB_SECRET LAB_TOKEN
rm -f -- "${WORK:?}"/{trust,identity,boundary,bucket-role,bucket-session}.json \
  "$WORK"/{sample,read-sales,read-refunds}.csv
rmdir -- "$WORK"
```

> **Chưa đo.** Bash và các tài liệu JSON được kiểm ngoại tuyến. Trên sandbox, ghi lại kết quả của `refunds.csv` khi đổi Principal sang ARN phiên và khi khôi phục ARN role.

## 5. Tự kiểm

**1. Vì sao thêm Allow đúng ARN object vào vai trò vẫn chưa sửa được lần đọc hoàn tiền ban đầu?**

<details>
<summary>Đáp án</summary>

Allow mới nằm trên đường cấp qua identity. Boundary lọc object đó. Bucket policy có một đường cấp khác, nhưng đường ấy chỉ đến ARN role nên cũng chịu boundary.

</details>

**2. Vì sao đổi `StringEquals` thành `StringEqualsIfExists` có thể thêm người đọc dù danh sách giá trị không đổi?**

<details>
<summary>Đáp án</summary>

Request có tag sai vẫn trượt. Request thiếu tag lại bắt đầu qua điều kiện, vì hậu tố `IfExists` dùng phép so sánh khi key có mặt.

</details>

**3. Vì sao một phiên bị boundary từ chối ngầm vẫn có thể đọc trong cùng account?**

<details>
<summary>Đáp án</summary>

Resource policy có thể cấp trực tiếp cho ARN session, một đường mà implicit deny của boundary không cắt. Điều này giả định dịch vụ hỗ trợ cách cấp đó và mọi lớp còn áp dụng đều cho qua, đặc biệt là không có explicit Deny khớp.

</details>

**Ôn lại — Bài 4. Vì sao muốn ước tính tiền khi tăng số lần đọc trên cùng một lượng dữ liệu, bạn cần biết cả đơn giá theo request lẫn đơn giá theo GB?**

<details>
<summary>Đáp án</summary>

Tổng GB cố định chỉ giữ nguyên phần tính theo GB. Nếu chia dữ liệu thành nhiều lần gọi hơn, thành phần tính theo số request có thể tăng.

</details>

## 6. Đi sâu

- [[03-iam]] — Đọc nếu còn lẫn policy gắn lên role với policy của nhóm người dùng, để chọn đúng nơi tìm quyền.
- [[10-iam-advanced]] — Đọc khi đội nền tảng muốn giao quyền tạo role cho đội ứng dụng và cần thiết kế boundary đi cùng quyền uỷ quyền.
- [[ch3-01-iam-deep-dive]] — Đọc khi muốn đặt cùng một request vào các mô hình federation và cross-account để xem principal đổi ở bước nào.

→ **Bài 6 — Role và STS** — Giữ hai ARN vừa gặp để theo dõi lúc caller xin phiên và lúc phiên ký lời gọi kế tiếp.
