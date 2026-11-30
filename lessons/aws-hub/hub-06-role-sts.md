# Bài 6 — Role và STS

## 1. Tình huống

“Kiểm giúp lần đối soát thử, job chưa vào được bước đọc,” một đồng nghiệp nhắn khi chạy `ReconcilePreview` trong sandbox. Bản chạy trước mở phiên role `LedgerReader` cùng account rồi dùng `iam:GetRole` để đọc metadata của role trước khi đối soát. Đội dữ liệu vừa thêm điều kiện kiểm `ExternalId` vào trust, còn permission policy của role vẫn cấp `iam:GetRole` trên đúng ARN. Bản chạy mới dừng ngay ở `AssumeRole`, nơi câu lệnh của job vẫn chưa truyền ID. Nó đang thiếu quyền đọc hay còn chưa có danh tính dùng để đọc?

## ⏸ Dừng lại — đoán trước

Giả sử phía caller vẫn cho phép gọi `sts:AssumeRole` vào role đích. Điểm nào giải thích sự thay đổi?

- A. Lần xin phiên không thoả điều kiện trust của role đích nên STS chưa cấp credential.
- B. Lần đọc metadata bị quyền của role đích chặn nên STS trả lỗi thay cho IAM.
- C. STS cần kiểm quyền `iam:GetRole` của phiên trước khi cấp token.
- D. Sửa permission policy của `LedgerReader` để thêm `sts:AssumeRole` sẽ cho phép caller mở phiên này.

## 2. Cơ chế

### 2.1 Hai lần gọi dùng hai danh tính

Chọn **A**. Ở lần gọi đầu, job ký request bằng credential hiện có của nó. Nó gửi ARN của `LedgerReader`, tên phiên và các tham số cần thiết tới AWS Security Token Service (**STS**). **Assume role** là xin một phiên mang danh tính role. Khi thành công, STS trả access key ID, secret access key, session token và thời điểm hết hạn `Expiration`. Ứng dụng dùng đủ ba phần credential để ký lần gọi AWS kế tiếp. Lần đọc metadata thuộc về phiên vừa mở, nên quyền đọc của role đích có tác dụng ở bước sau.

**Trust policy** là resource policy trên chính role, giải thích ai được mở phiên và trong điều kiện nào. Trong ca này, nó nói về `sts:AssumeRole`. **Permission policy** của role giải thích phiên đã mở được làm gì, ví dụ `iam:GetRole` trên đúng ARN của role. Cùng một người có thể được một role tin cậy mà phiên của họ chỉ làm được một việc. Dù quyền đọc đã được cấu hình đúng, job vẫn có thể dừng ở bước xin phiên nếu trust vừa đổi. Để chọn đúng tài liệu cần xem, hãy hỏi lỗi thuộc action của STS hay action của dịch vụ đích.

Nếu chuyển báo cáo sang S3 ở account dữ liệu và xin role tại đó, lần gọi STS trở thành một request qua biên. Phía account công cụ phải cấp identity Allow cho `sts:AssumeRole` trên đúng ARN role đích và các giới hạn đang áp cũng phải cho qua. Phía account dữ liệu phải có trust Allow cho caller đó, với điều kiện khớp. Sau khi đổi sang credential STS, nếu job gọi tài nguyên của account dữ liệu thì principal thực hiện lần gọi đó là role session ở account dữ liệu. Quyền của caller ban đầu không được cộng vào quyền của phiên. Nếu job còn cần gọi tài nguyên riêng ở account công cụ, nó giữ hai nguồn credential và chọn theo từng client hoặc từng lần gọi.

<step-flow>
<svg viewBox="0 0 500 301" role="img" aria-labelledby="hub06-a-t hub06-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub06-a-t">Xin phiên xuyên account rồi đọc trong account đích</title>
<desc id="hub06-a-d">Một sequence giữa job, STS và S3. Job dùng credential nguồn xin phiên với cả quyền phía gọi và trust phía đích. STS trả credential phiên. Job ký GetObject bằng danh tính ở account đích.</desc>
<defs><marker id="hub06-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="10" y="12" width="135" height="53" rx="8" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/>
<rect x="194" y="12" width="122" height="53" rx="8" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/>
<rect x="356" y="12" width="134" height="53" rx="8" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/>
<g text-anchor="middle"><text x="78" y="35">Job</text><text x="78" y="55">Account công cụ</text><text x="255" y="44">STS</text><text x="423" y="35">S3</text><text x="423" y="55">Account dữ liệu</text></g>
<path d="M78 65 V280 M255 65 V280 M423 65 V280" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="5 5"/>
<g data-step="1"><path d="M78 110 H250" fill="none" stroke="currentColor" marker-end="url(#hub06-a-arr)"/><text x="160" y="99" text-anchor="middle">AssumeRole</text><text x="270" y="115">Kiểm hai phía</text></g>
<g data-step="2"><path d="M255 177 H83" fill="none" stroke="currentColor" marker-end="url(#hub06-a-arr)"/><text x="169" y="164" text-anchor="middle">Credential phiên</text></g>
<g data-step="3"><path d="M78 244 H418" fill="none" stroke="currentColor" marker-end="url(#hub06-a-arr)"/><text x="251" y="231" text-anchor="middle">GetObject bằng phiên đích</text></g>
</svg>
<step-note data-step="1">Role ARN được gửi trong request STS. Chữ ký vẫn là của credential nguồn nên AWS kiểm quyền phía gọi và trust của role đích.</step-note>
<step-note data-step="2">Ứng dụng nhận một bộ credential có hạn dùng. Có thể giữ lại credential nguồn cho những việc khác.</step-note>
<step-note data-step="3">Lần đọc diễn ra với principal của account dữ liệu, nên phép kiểm quyền này dùng policy áp lên phiên mới và object đích.</step-note>
</step-flow>

Trong cùng account, trust cấp trực tiếp cho một principal có thể cho principal đó quyền xin phiên nếu các giới hạn áp dụng đều cho qua. Nếu trust giao cho account, ví dụ ghi `arn:aws:iam::111122223333:root` trong `Principal`, ARN đó trao quyền uỷ quyền cho account chứ không giới hạn ở user root. Khi đó phía quản trị identity vẫn phải chỉ ra caller nào được dùng `sts:AssumeRole`. Với tích hợp của một partner, ưu tiên ghi chính role đã thỏa thuận thay vì giao cả account rồi dựa vào việc bên kia tự thu hẹp.

> **Nguồn.** AWS mô tả vật liệu credential trả từ STS, hai lần đánh giá khi khác account và khác biệt giữa tin cậy một account với chỉ định principal. [AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html) · [Đánh giá cross-account](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic-cross-account.html) · [Principal trong IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_principal.html)

### 2.2 External ID buộc tích hợp giữ đúng ngữ cảnh khách hàng

Giả sử nhà cung cấp đối soát có một role chạy worker phục vụ cả công ty A lẫn công ty B. Mỗi khách tạo role đích tin cậy cùng role worker đó. Chỉ kiểm caller thì account A biết request đến từ nhà cung cấp nhưng chưa có cách biết nhà cung cấp đang làm việc cho khách nào. Đây là bài toán **confused deputy**, trong đó một dịch vụ được uỷ quyền cần giữ đúng ngữ cảnh khi hành động thay nhiều bên.

Mỗi tích hợp ghép danh tính khách đã xác thực ở phía nhà cung cấp với role ARN của khách đó và external ID riêng. Account A ghi giá trị dành cho A vào `Condition.StringEquals["sts:ExternalId"]` trong trust. Khi nhận yêu cầu của B, worker lấy cấu hình đã gắn với B và gửi ID của B. Dù một cấu hình nhầm trỏ sang role ARN của A, lần xin phiên đó bị chặn do ID không khớp. Nếu worker lấy luôn external ID từ đầu vào tùy ý của người gọi, họ có thể yêu cầu worker gửi cặp ARN và ID của tích hợp khác. Khi đó policy đích chỉ đối chiếu được giá trị nhận vào, còn ràng buộc với khách đã xác thực đã mất ở phía worker.

External ID là điều kiện bổ sung. AWS vẫn kiểm principal và quyền xin phiên. AWS cũng nói rõ external ID không phải secret, vì người có quyền xem role có thể đọc nó trong trust. Điều cần giữ là tính duy nhất giữa khách hàng và tính toàn vẹn của ánh xạ ở phía dịch vụ. Để kiểm cấu hình, dùng cùng caller, ARN role và thời hạn phiên, rồi gọi một lần với ID đúng và một lần thiếu hoặc sai ID. Hai kết quả khác nhau chỉ ra condition có tác dụng.

> **Suy luận.** Tổ hợp sai giữa ARN của A và ID của B thất bại với `StringEquals` đã mô tả. Nếu ID được chọn từ ngữ cảnh yêu cầu chưa xác thực, kết quả thử thiếu ID chưa chứng minh worker ràng buộc đúng từng khách hàng. [AWS — external ID cho bên thứ ba](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html)

#### ⏸ Dừng lại — đoán trước

Một job GitHub Actions trên nhánh `main` đã làm việc với trust giới hạn theo nhánh. Đội phát hành thêm `environment: prod` cho job và thấy STS từ chối dù repo, nhánh và role ARN đều giữ nguyên. Nên kiểm giả thuyết nào trước?

- A. Job dùng environment nên subject mặc định của token đã đổi, làm điều kiện trust theo nhánh trượt.
- B. Job cần thêm `s3:GetObject` vào permission policy để token dùng được.
- C. `id-token: write` cho phép ghi lên AWS nên không cần điều kiện subject nữa.

### 2.3 GitHub Actions đổi token đã ký lấy một phiên

Chọn **A**. Với **OIDC**, GitHub là bên phát hành token có chữ ký để xác nhận danh tính của workflow. Account AWS đăng ký issuer `https://token.actions.githubusercontent.com` làm nhà cung cấp danh tính. Thay vì ký lần xin phiên bằng AWS credential sẵn có, job đưa token vào `sts:AssumeRoleWithWebIdentity`. Trust dùng `Principal.Federated` trỏ OIDC provider. AWS xác minh token và đối chiếu các thuộc tính được dùng trong điều kiện của role, chẳng hạn `aud` (bên nhận dự kiến) và `sub` (chủ thể được xác nhận).

Ví dụ dưới đây dùng account và repo minh hoạ. Với dạng subject theo tên, ví dụ giới hạn repo và nhánh `main` cho job chạy từ nhánh, ngoài ngữ cảnh pull request và environment. Đây là trust policy trên role đích. Quyền đọc hay ghi của credential cuối cùng nằm ở permission policy riêng.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {
      "Federated": "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com"
    },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
        "token.actions.githubusercontent.com:sub": "repo:example-team/ledger:ref:refs/heads/main"
      }
    }
  }]
}
```

Job đặt `id-token: write` dưới `permissions` để GitHub cho phép xin token. Quyền làm việc với tài nguyên AWS vẫn do policy của phiên quyết định. Khi dùng action AWS chính thức ở partition thương mại, job xin token với audience `sts.amazonaws.com` để khớp điều kiện `aud` ở trên. Repo tạo sau 15/07/2026 hoặc đã bật immutable subject dùng dạng có ID của chủ repo và repo. Mẫu trust phải khớp đúng dạng repo dùng. Khi job dùng environment `prod`, subject dạng theo tên có dạng `repo:example-team/ledger:environment:prod`. Bản trust theo nhánh ở trên sẽ không khớp chuỗi đó. Nếu chọn trust theo environment, dùng các quy tắc bảo vệ environment để kiểm nhánh và quyền phê duyệt ở GitHub. **Bài 25 — CI/CD không access key** sẽ dựng workflow và quyền deploy, còn ở đây chỉ cần biết token nào mở được phiên.

> **Nguồn.** GitHub mô tả hai dạng subject, cấu hình `id-token` và audience của action AWS. AWS yêu cầu trust cho GitHub có điều kiện `sub`, với giá trị không chỉ gồm wildcard và không null. [GitHub — cấu hình OIDC với AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) · [AWS — cấu hình role cho GitHub OIDC](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html)

## 3. Con số và một phép tính thử

Theo tài liệu STS tra 30/11/2026, `AssumeRole` có thời lượng yêu cầu tối thiểu **900 giây**, mặc định **3.600 giây** nếu bỏ tham số `DurationSeconds`. Mức tối đa cấu hình trên role nằm trong khoảng **1–12 giờ**. Khi dùng một phiên role để gọi `AssumeRole` sang role khác, AWS gọi đó là **role chaining**. Lời gọi qua CLI hoặc API theo kiểu này yêu cầu trên **3.600 giây** sẽ lỗi, kể cả khi role đích có mức tối đa cao hơn.

Giả sử worker gọi role B bằng phiên role A. Role B đặt trần 4 giờ, toàn bộ job dự kiến 2 giờ 20 phút, và thiết kế dự kiến thay phiên sau mỗi 50 phút để chừa 10 phút. Coi lần cấp đầu ở phút 0 và bỏ qua thời gian cấp phiên trong phép tính kế hoạch.

```text
4 × 3.600 = 14.400 giây (trần cấu hình trên role B)
min(14.400, 3.600) = 3.600 giây cho một lần AssumeRole theo chuỗi
2 × 60 + 20 = 140 phút chạy
ceil(140 / 50) = 3 lần cấp tại phút 0, 50, 100
100 + 60 − 140 = 20 phút trước khi phiên cuối hết hạn
```

<svg viewBox="0 0 500 208" role="img" aria-labelledby="hub06-b-t hub06-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub06-b-t">Ba cửa sổ credential phủ job 140 phút</title>
<desc id="hub06-b-d">Phiên một từ phút 0 tới 60, phiên hai từ 50 tới 110 và phiên ba từ 100 tới 160. Hai phần chồng 10 phút cho phép đổi phiên trước khi cũ hết. Job kết thúc ở phút 140, trong cửa sổ cuối.</desc>
<path d="M96 176 H464 M96 172 V181 M211 172 V181 M326 172 V181 M418 172 V181 M464 172 V181" fill="none" stroke="currentColor"/>
<g text-anchor="middle"><text x="96" y="199">0</text><text x="211" y="199">50</text><text x="326" y="199">100</text><text x="418" y="199">140</text><text x="464" y="199">160</text></g>
<text x="30" y="198">Phút</text>
<g><text x="30" y="48">Phiên 1</text><text x="30" y="93">Phiên 2</text><text x="30" y="138">Phiên 3</text></g>
<g stroke-width="2" fill-opacity="0.15"><rect x="96" y="28" width="138" height="27" rx="6" fill="#3b82f6" stroke="#3b82f6"/><rect x="211" y="73" width="138" height="27" rx="6" fill="#8b5cf6" stroke="#8b5cf6"/><rect x="326" y="118" width="138" height="27" rx="6" fill="#10b981" stroke="#10b981"/></g>
<path d="M418 32 V172" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 4"/>
<text x="418" y="21" text-anchor="middle">Job xong</text>
</svg>

> **Suy luận.** Ứng dụng phải có credential nguồn còn hợp lệ tại mỗi lần xin lại. Ba phiên ở hình là ba lần xin role B bằng nguồn A, không phải lấy credential B sắp hết để tự gia hạn. Hãy đọc `Expiration` thực tế thay vì tính từ giờ bắt đầu job. Nếu giữ bộ credential cũ trong client mà không có nguồn có thể làm mới, lần gọi sau hạn sẽ thất bại. [AWS — thời hạn phiên AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Chi phí dự kiến **0 USD** = 0 USD cho role, inline policy và các API IAM/STS + 0 USD cho tài nguyên dịch vụ khác. Tra ngày 30/11/2026. Dùng một sandbox để tái hiện đúng chỗ job dừng. [Chi phí IAM và STS](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)

### 4.1 Dựng bản cấu hình còn đọc được như trước

Dùng Bash, AWS CLI v2 và `jq` trong một shell. Chọn profile IAM user hoặc role trong account sandbox thương mại. Profile cần quyền quản lý role và inline policy lab, quyền đọc IAM role nếu chính nó là phiên role, và các lớp giới hạn hiện hành phải cho phép xin phiên role lab. Xác nhận danh tính trước khi tạo tài nguyên.

```bash
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER="" AWS_DEFAULT_REGION=us-east-1
PROFILE=sandbox
aws --profile "$PROFILE" sts get-caller-identity
```

Lấy ARN của caller và đổi ARN phiên thành IAM role ARN có đủ path. Với IAM user, dùng nguyên ARN. Tạo trust ban đầu chỉ kiểm principal. Permission policy sẽ giữ nguyên qua mọi lần thử, để việc thêm điều kiện trust là thay đổi duy nhất ở AWS.

```bash
CALLER=$(aws --profile "$PROFILE" sts get-caller-identity --query Arn --output text)
ACCOUNT=$(cut -d: -f5 <<< "$CALLER")
case "$CALLER" in
  arn:aws:sts::*:assumed-role/*)
    SOURCE_ROLE=$(cut -d/ -f2 <<< "$CALLER")
    OPERATOR_ARN=$(aws --profile "$PROFILE" iam get-role --role-name "$SOURCE_ROLE" \
      --query Role.Arn --output text)
    ;;
  arn:aws:iam::*:user/*) OPERATOR_ARN=$CALLER ;;
  *) unset OPERATOR_ARN ;;
esac
SUFFIX="$(date -u +%Y%m%d%H%M%S)-$RANDOM"
ROLE="hub06-ledger-$SUFFIX"
ROLE_ARN="arn:aws:iam::${ACCOUNT:?}:role/$ROLE"
EXTERNAL_ID="hub06-client-$SUFFIX"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub06-XXXXXXXX")

jq -n --arg p "${OPERATOR_ARN:?Cần profile IAM user hoặc role}" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Principal:{AWS:$p},Action:"sts:AssumeRole"}]
}' > "$WORK/trust.json"
jq -n --arg r "$ROLE_ARN" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Action:"iam:GetRole",Resource:$r}]
}' > "$WORK/permissions.json"
aws --profile "$PROFILE" iam create-role --role-name "$ROLE" \
  --assume-role-policy-document "file://$WORK/trust.json" &&
  aws --profile "$PROFILE" iam put-role-policy --role-name "$ROLE" --policy-name ReadRole \
    --policy-document "file://$WORK/permissions.json"
```

Role mặc định tối đa một giờ. Lần đầu xin 900 giây và chỉ in ARN, hạn dùng. Nếu trust vừa tạo chưa có hiệu lực, thử lại trước khi sang bước sau.

```bash
aws --profile "$PROFILE" sts assume-role --role-arn "$ROLE_ARN" \
  --role-session-name hub06-check --duration-seconds 900 \
  --query '{Arn:AssumedRoleUser.Arn,Expiration:Credentials.Expiration}' --output json
```

### 4.2 Thêm điều kiện và chạy lại câu lệnh của job

Thêm ID vào trust, chờ policy có hiệu lực rồi chạy lại câu lệnh cũ.

```bash
jq --arg id "$EXTERNAL_ID" \
  '.Statement[0].Condition.StringEquals["sts:ExternalId"]=$id' \
  "$WORK/trust.json" > "$WORK/with-external-id.json"
aws --profile "$PROFILE" iam update-assume-role-policy --role-name "$ROLE" \
  --policy-document "file://$WORK/with-external-id.json"
aws --profile "$PROFILE" sts assume-role --role-arn "$ROLE_ARN" \
  --role-session-name hub06-check --duration-seconds 900 \
  --query AssumedRoleUser.Arn --output text
```

Khi đã thấy STS từ chối, dùng `aws --profile "$PROFILE" iam get-role --role-name "$ROLE" --query Role.AssumeRolePolicyDocument` để xem trust đang áp dụng. So với lời gọi cũ và tự tìm tham số cần bổ sung. Quyền đọc metadata vẫn nằm nguyên trong inline policy, nhưng chưa có credential của role đích để dùng quyền đó.

### 4.3 Sửa tham số rồi thử giới hạn thời hạn

<details>
<summary>Mở sau khi tìm được điều kiện đã làm AssumeRole đổi kết quả</summary>

Thêm đúng ID để nhận lại ARN và hạn dùng. Sau đó chỉ đổi thời hạn sang 7.200 giây.

```bash
aws --profile "$PROFILE" sts assume-role --role-arn "$ROLE_ARN" \
  --role-session-name hub06-check --external-id "$EXTERNAL_ID" --duration-seconds 900 \
  --query '{Arn:AssumedRoleUser.Arn,Expiration:Credentials.Expiration}' --output json
aws --profile "$PROFILE" sts assume-role --role-arn "$ROLE_ARN" \
  --role-session-name hub06-check --external-id "$EXTERNAL_ID" --duration-seconds 7200 \
  --query AssumedRoleUser.Arn --output text
```

7.200 giây vượt trần mặc định 3.600 giây. Nếu caller đang dùng phiên role thì cả giới hạn role chaining cũng áp dụng. Lần lỗi này chưa phân biệt được hai giới hạn trùng nhau. [IAM CreateRole](https://docs.aws.amazon.com/IAM/latest/APIReference/API_CreateRole.html) · [STS AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html)

</details>

Dùng profile nguồn để xoá inline policy trước rồi xoá role. Lệnh dọn áp dụng với cả trust ban đầu và trust đã sửa.

```bash
aws --profile "$PROFILE" iam delete-role-policy --role-name "$ROLE" --policy-name ReadRole
aws --profile "$PROFILE" iam delete-role --role-name "$ROLE"
rm -f -- "${WORK:?}"/{trust,with-external-id,permissions}.json
rmdir -- "$WORK"
```

> **Chưa đo.** Lab đã được rà ngoại tuyến. Trong sandbox, đối chiếu lần trước và sau khi thêm điều kiện trust, rồi giữ ID đúng để so hai thời hạn.

## 5. Tự kiểm

**1. Vì sao trust ở account dữ liệu đã nêu caller mà lần xin role khác account vẫn có thể lỗi?**

<details>
<summary>Đáp án</summary>

Trust chỉ giải quyết phía đích. Phía nguồn vẫn cần Allow `sts:AssumeRole` lên role đích, và request phải qua các giới hạn áp dụng. Kiểm cả giá trị điều kiện trust trong request thực sự đã gửi.

</details>

**2. Vì sao nhà cung cấp cần external ID riêng cho mỗi khách dù mọi khách tin cùng một caller?**

<details>
<summary>Đáp án</summary>

Principal chỉ xác nhận nhà cung cấp nào gọi. ID riêng cho phép trust đối chiếu lần gọi với tích hợp của khách. Khi worker lấy ID cho đúng khách đã xác thực, ARN nhầm sang role của khách khác sẽ không đi kèm ID mà role đó yêu cầu.

</details>

**3. Vì sao tăng trần trên role đích lên 4 giờ vẫn không cho phép role chaining yêu cầu 2 giờ?**

<details>
<summary>Đáp án</summary>

STS áp giới hạn riêng một giờ cho `AssumeRole` theo chuỗi qua CLI hoặc API. Role B cho phép tối đa 4 giờ ở cấu hình, nhưng lần gọi bằng phiên A vẫn phải yêu cầu không quá 3.600 giây.

</details>

**Ôn lại — Bài 5. Vì sao truyền session policy có Allow cho `iam:ListRoleTags` vẫn chưa mở quyền đó cho role lab?**

<details>
<summary>Đáp án</summary>

Trong lab, quyền gọi IAM đến từ identity policy của role. Session policy lấy phần chung với quyền đã cấp, và identity policy lab chỉ cấp GetRole. Không có đường cấp cho ListRoleTags để giữ lại.

</details>

## 6. Đi sâu

- [[ch3-01-iam-deep-dive]] — Đọc khi chọn giữa Identity Center, SAML và OIDC để biết cách mỗi hệ thống đưa danh tính vào AWS.
- [[10-iam-advanced]] — Đọc khi chọn giữa cấp qua resource policy và đổi principal bằng AssumeRole cho tích hợp hai account.
- [[devops-01-cicd]] — Đọc trước khi gắn vai trò deploy vào pipeline nhiều môi trường để đặt đúng bước cần lấy credential.
- [[ch3-04-detective-controls]] — Đọc khi cần nối dấu vết tạo phiên với thao tác do phiên thực hiện.

→ **Bài 7 — Debug AccessDenied** — Dùng ARN phiên vừa nhận và action bị chặn để bắt đầu lần điều tra.
