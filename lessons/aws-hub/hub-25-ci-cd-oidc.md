# Bài 25 — CI/CD không access key

## 1. Tình huống

Lịch sử deploy ghi lượt kiểm staging số 417 đã thành công từ nhánh `feature/new-parser`. Lượt chạy chỉ đọc cờ `/survey/stg/check`, nhưng quy định của đội dành staging cho mã đã vào nhánh mặc định. Mở AWS CloudTrail, người trực thấy đúng role staging và tên phiên mang số 417. Role chỉ được đọc một tham số, còn workflow trên nhánh thử nghiệm vẫn nhận được phiên. Phải đặt rào ở đâu để nhánh mặc định tiếp tục chạy mà nhánh feature dừng trước khi lấy credential?

## ⏸ Dừng lại — đoán trước

Bạn chọn thay đổi nào?

- A. Giữ quyền đọc hẹp, giới hạn nhánh ở GitHub environment và chỉ cho role tin job thuộc environment đó.
- B. Giảm tuổi phiên STS xuống 900 giây để nhánh feature hết thời gian trước khi gọi AWS.
- C. Giữ trust của role và thêm một lệnh kiểm tên nhánh vào cuối job, sau khi đọc tham số.

## 2. Cơ chế

### 2.1 Khoanh đường vào phiên trước khi khoanh quyền của phiên

Chọn **A**. Cách GitHub đổi danh tính công việc lấy phiên STS và điều kiện trust đã có ở **Bài 6 — Role và STS**.

Trust `repo:…:*` phủ mọi ngữ cảnh trong repo. Role chỉ cấp đọc đúng ARN staging, nhưng job ngoài nhánh dự kiến vẫn nhận được phiên. Tách điều kiện nhận phiên khỏi phạm vi thao tác để kiểm đúng nơi.

Đặt chính sách nhánh của environment staging chỉ nhận nhánh mặc định. GitHub kiểm điều kiện này khi job tham chiếu environment, trước khi đưa job lên runner. Sau đó đổi trust của role để nó chỉ nhận subject đầy đủ của đúng repo và environment. Hai cấu hình bổ sung cho nhau. Nếu job feature giữ `environment: staging`, GitHub chặn nó. Nếu job bỏ environment để tránh rule, subject mới của job không khớp trust AWS. Role policy tiếp tục giới hạn thao tác trên đúng tài nguyên staging.

<step-flow>
<svg viewBox="0 0 500 256" role="img" aria-labelledby="hub25-a-t hub25-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub25-a-t">Hai nhánh trước và sau khi siết đường vào role</title>
<desc id="hub25-a-d">Khi chưa có chính sách nhánh, cả hai nhánh qua environment tới role. Sau khi siết, chỉ nhánh mặc định qua hai lớp kiểm tra.</desc>
<defs><marker id="hub25-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><rect x="15" y="24" width="120" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="15" y="157" width="120" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="currentColor"/><rect x="184" y="82" width="133" height="64" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><rect x="375" y="82" width="110" height="64" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><text x="75" y="52" text-anchor="middle">Nhánh mặc định</text><text x="75" y="185" text-anchor="middle">Feature</text><text x="250" y="107" text-anchor="middle">Environment</text><text x="430" y="107" text-anchor="middle">Role staging</text><path d="M135 47 H157 V105 H178" fill="none" stroke="currentColor" marker-end="url(#hub25-a-arr)"/><path d="M317 113 H369" fill="none" stroke="currentColor" marker-end="url(#hub25-a-arr)"/></g>
<g data-step="1" data-until="1"><path d="M135 180 H157 V132 H178" fill="none" stroke="currentColor" marker-end="url(#hub25-a-arr)"/><text x="250" y="130" text-anchor="middle">Mọi nhánh</text><text x="430" y="130" text-anchor="middle">Cả repo</text></g>
<g data-step="2"><path d="M135 180 H179" stroke="currentColor" stroke-dasharray="4 3"/><path d="M173 173 L187 187 M173 187 L187 173" stroke="currentColor" stroke-width="2"/><text x="263" y="186" text-anchor="middle">GitHub chặn feature</text><text x="250" y="130" text-anchor="middle">Chỉ nhánh chính</text><text x="430" y="130" text-anchor="middle">Đúng env</text></g>
</svg>
<step-note data-step="1">Trust ban đầu nhận toàn repo. Feature tới role qua cùng đường với nhánh mặc định.</step-note>
<step-note data-step="2">Rule nhánh chặn feature trước runner. Trust khớp environment đóng thêm đường xin phiên từ job bỏ environment.</step-note>
</step-flow>

> **Nguồn.** GitHub cho giới hạn nhánh hoặc tag dùng environment và kiểm các rule trước khi gửi job đến runner. AWS IAM cho so khớp subject của GitHub khi quyết định cấp phiên. [GitHub — deployment environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) · [IAM — OIDC role](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html)

Job có thể tự kiểm ref để tránh xếp lịch nhầm, nhưng người sửa workflow cũng sửa được biểu thức đó. Giữ rule nhánh ngoài YAML và bảo vệ nhánh mặc định. Khi repo có nhiều workflow, rà cả những job khác có thể chọn cùng environment.

#### ⏸ Dừng lại — đoán trước

Nhóm chỉ thêm rule cho environment staging, còn trust role vẫn nhận mọi subject trong repo. Một workflow trên feature bỏ dòng `environment` rồi xin đúng role staging. Cửa nào còn mở?

- A. AWS có thể cấp phiên vì subject ngoài environment vẫn khớp trust cũ.
- B. GitHub chặn vì mọi workflow trong repo tự động đi qua environment staging.
- C. SSM từ chối dựa trên ref của job dù AWS đã trả phiên role.

Chọn **A**. Rule của environment được dùng khi job chọn environment đó. Sau khi giới hạn trust về đúng subject staging, job bỏ environment sẽ tới bước trao đổi token nhưng không nhận được role staging. Nếu giữ environment và chạy từ feature, job bị chặn ở GitHub trước đó. Hai lỗi ở hai chỗ khác nhau. Hãy tìm xem job đã có runner hay chưa trước khi mở policy IAM.

### 2.2 Tách role theo môi trường và phạm vi ghi

Cấp role riêng cho job staging và production. Mỗi role tin đúng environment và giới hạn ARN ở account đích. Khi tách account theo **Bài 8 — Nhiều account: Organizations, SCP**, kiểm danh tính STS trước bước ghi. Biến `TARGET=production` trong job staging không đổi quyền của phiên.

Job lab chỉ đọc một tham số, nên policy chỉ cần `ssm:GetParameter` trên đúng ARN. Job ghi cần action riêng. Với Terraform, xét quyền state và lockfile như **Bài 24 — Terraform trên AWS** rồi cấp quyền provider để sửa tài nguyên cho job apply.

<svg viewBox="0 0 500 204" role="img" aria-labelledby="hub25-b-t hub25-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub25-b-t">Quyền role staging và role production theo tài nguyên</title>
<desc id="hub25-b-d">Mỗi môi trường gắn một role và scope AWS riêng. Phiên staging chỉ tới tài nguyên staging.</desc>
<defs><marker id="hub25-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<rect x="18" y="24" width="115" height="54" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="193" y="24" width="116" height="54" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="369" y="24" width="113" height="54" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/>
<rect x="18" y="126" width="115" height="54" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="193" y="126" width="116" height="54" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="369" y="126" width="113" height="54" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="75" y="56" text-anchor="middle">Job staging</text><text x="250" y="56" text-anchor="middle">Role staging</text><text x="425" y="56" text-anchor="middle">ARN staging</text>
<text x="75" y="158" text-anchor="middle">Job production</text><text x="250" y="158" text-anchor="middle">Role production</text><text x="425" y="158" text-anchor="middle">ARN production</text>
<path d="M133 51 H187" fill="none" stroke="currentColor" marker-end="url(#hub25-b-arr)"/><path d="M309 51 H363" fill="none" stroke="currentColor" marker-end="url(#hub25-b-arr)"/><path d="M133 153 H187" fill="none" stroke="currentColor" marker-end="url(#hub25-b-arr)"/><path d="M309 153 H363" fill="none" stroke="currentColor" marker-end="url(#hub25-b-arr)"/>
<path d="M276 78 L334 123" stroke="currentColor" stroke-dasharray="4 3"/><path d="M333 117 L343 127 M333 127 L343 117" stroke="currentColor" stroke-width="2"/>
<text x="401" y="100" text-anchor="middle">Ngoài phạm vi</text>
</svg>

> **Suy luận.** Phê duyệt ở GitHub chọn khi nào một job đủ điều kiện chạy. Giới hạn của AWS chọn tài nguyên và thao tác mà phiên đó thực hiện được sau khi đã chạy. Giữ hai bước độc lập để một rule nhánh đặt sai vẫn không mở quyền production qua role staging.

Với production có người duyệt, kiểm loại repo và gói GitHub. Tính năng **Required reviewers** dành cho repo công khai trên Free, Pro hoặc Team. Nếu cần quy tắc này trên repo private/internal thì dùng GitHub Enterprise theo tài liệu; deployment branch policy là cấu hình riêng. Đặt yêu cầu duyệt ngoài YAML để một lượt thay đổi workflow không tự bỏ được bước duyệt. [GitHub — quản lý environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)

### 2.3 Đọc bằng chứng ở đúng nơi

Đối chiếu feature bị chặn ở GitHub với nhánh mặc định vẫn nhận đúng ARN phiên. Nếu job đã tới AWS mà bị từ chối, xác định nó dừng ở bước STS hay thao tác tài nguyên như **Bài 7 — Debug AccessDenied**.

## 3. Con số và một phép tính thử

STS cho yêu cầu phiên từ 900 giây đến mức tối đa của role. Lab xin 900 giây vì chỉ có bước đọc. Giả sử pipeline khác lấy phiên ngay trước khi bắt đầu xuất 9 lô, mỗi lô mất 110 giây. Request ghi bản tổng kết chạy sau lô cuối. Nhóm còn dành biên một phút cho lệch thời gian giữa các lượt. Tính xem credential có đi đến được request cuối không và cửa sổ tối thiểu cần cấp là bao nhiêu.

```text
9 × 110 giây = 990 giây từ lúc STS cấp phiên đến request cuối
990 − 900 = 90 giây sau lúc credential hết hạn
990 + 60 = 1.050 giây cửa sổ cần nếu vẫn lấy phiên trước lô đầu
```

> **Suy luận.** Với lịch trên, request cuối dùng phiên cũ đã hết hạn. Nếu các lô chỉ chuẩn bị dữ liệu cục bộ, lấy phiên ngay trước tác vụ AWS sẽ giữ tuổi phiên 900 giây mà vẫn đủ. Nếu mỗi lô cần gọi AWS, chọn thời hạn từ số đo hoặc chia thành job xin phiên riêng, trong cùng phạm vi role. [AWS STS — thời hạn phiên web identity](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRoleWithWebIdentity.html) · [AWS IAM — dùng credential tạm](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Ước tính AWS 0 USD với một role và IAM OIDC provider × 0 USD, một tham số Standard ở throughput mặc định × 0 USD và ba lượt đọc tối đa × 0 USD. Repo công khai mới dùng runner Linux chuẩn của GitHub, nên ba lượt chạy ước tính 0 USD. Giá tra 30/11/2026. [Giá IAM](https://aws.amazon.com/iam/faqs/) · [Giá Systems Manager](https://aws.amazon.com/systems-manager/pricing/) · [Giá GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

### 4.1 Dựng role staging và một nhánh feature

Dùng Bash, AWS CLI v2, Git, GitHub CLI `gh` đã đăng nhập và `jq`. Tạo repo cá nhân công khai mới trên GitHub.com có README, bật Actions, dùng subject mặc định như **Bài 6 — Role và STS**. Clone và đứng ở nhánh mặc định. Dùng sandbox AWS với quyền quản lý role, provider và tham số lab. Repo chỉ chứa workflow và dữ liệu giả vì log công khai. Dùng shell sạch theo **Bài 3 — CLI, SDK và credential chain** và dừng nếu STS in account khác sandbox.

```bash
export AWS_PROFILE=sandbox AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
aws sts get-caller-identity
```

Tạo environment chưa có rule nhánh để dựng ca lỗi. Dùng provider sẵn có nếu nó có audience STS, hoặc tạo mới khi sandbox chưa đăng ký provider GitHub.

```bash
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
META=$(gh api "repos/$REPO")
BRANCH=$(jq -er .default_branch <<< "$META")
NAMESPACE=$(jq -er '"repo:\(.owner.login)@\(.owner.id)/\(.name)@\(.id)"' <<< "$META")
SUFFIX="$(date -u +%Y%m%d%H%M%S)-$RANDOM"
FEATURE="hub25-feature-$SUFFIX"
ROLE="hub25-reader-$SUFFIX"
ENV_NAME="hub25-stg-$SUFFIX"
PARAM="/hub25-$SUFFIX/stg/check"
OIDC=token.actions.githubusercontent.com
PROVIDER_ARN="arn:aws:iam::$ACCOUNT:oidc-provider/$OIDC"
ROLE_ARN="arn:aws:iam::$ACCOUNT:role/$ROLE"
WF="hub25-$SUFFIX.yml"
WORK=$(mktemp -d /tmp/hub25-XXXXXX)

printf '{}\n' | gh api -X PUT "repos/$REPO/environments/$ENV_NAME" --input - --silent
PROVIDERS=$(aws iam list-open-id-connect-providers \
  --query 'OpenIDConnectProviderList[].Arn' --output json)
CREATED_PROVIDER=false
if jq -e --arg arn "$PROVIDER_ARN" 'index($arn) == null' <<< "$PROVIDERS" >/dev/null; then
  aws iam create-open-id-connect-provider --url "https://$OIDC" \
    --client-id-list sts.amazonaws.com && CREATED_PROVIDER=true
fi
aws iam get-open-id-connect-provider --open-id-connect-provider-arn "$PROVIDER_ARN" \
  --query 'ClientIDList' --output json | jq -e 'index("sts.amazonaws.com") != null'
```

Chỉ đi tiếp khi lượt kiểm audience trả `true`. Điều kiện cố ý rộng dưới đây vẫn ràng buộc repo lab. Policy quyền đọc giữ nguyên qua cả ba lượt chạy để bạn thấy trust và rule nhánh tác động ở đâu.

```bash
jq -n --arg arn "$PROVIDER_ARN" --arg sub "$NAMESPACE:*" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow", Principal:{Federated:$arn},
    Action:"sts:AssumeRoleWithWebIdentity",
    Condition:{
      StringEquals:{"token.actions.githubusercontent.com:aud":"sts.amazonaws.com"},
      StringLike:{"token.actions.githubusercontent.com:sub":$sub}
    }}]
}' > "$WORK/trust.json"

jq -n --arg arn "arn:aws:ssm:$AWS_REGION:$ACCOUNT:parameter$PARAM" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Action:"ssm:GetParameter",Resource:$arn}]
}' > "$WORK/read.json"

aws ssm put-parameter --name "$PARAM" --type String --tier Standard --value ready &&
  aws iam create-role --role-name "$ROLE" \
    --assume-role-policy-document "file://$WORK/trust.json" &&
  aws iam wait role-exists --role-name "$ROLE" &&
  aws iam put-role-policy --role-name "$ROLE" --policy-name ReadCheck \
    --policy-document "file://$WORK/read.json" &&
  sleep 10

gh variable set HUB25_ACCOUNT --env "$ENV_NAME" --body "$ACCOUNT" &&
  gh variable set HUB25_ROLE --env "$ENV_NAME" --body "$ROLE_ARN" &&
  gh variable set HUB25_PARAM --env "$ENV_NAME" --body "$PARAM"
```

### 4.2 Chứng minh nhánh feature nhận được phiên

Sinh workflow từ shell. File có mặt trên nhánh mặc định để GitHub nhận dispatch, còn `--ref` chọn commit của nhánh feature cho lượt thử. Action ghim tại commit của tag v6.3.1. [GitHub — workflow dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) · [GitHub — tag của action](https://github.com/aws-actions/configure-aws-credentials/releases/tag/v6.3.1)

```bash
mkdir -p .github/workflows
cat > ".github/workflows/$WF" <<EOF
name: Hub25 staging check
on: workflow_dispatch

jobs:
  read-check:
    runs-on: ubuntu-latest
    environment: $ENV_NAME
    permissions:
      id-token: write
    steps:
      - name: Get staging session
        uses: aws-actions/configure-aws-credentials@45666896f5d8e0f10ae255413f3a4cdd03bdc8f5
        with:
          aws-region: us-east-1
          role-to-assume: \${{ vars.HUB25_ROLE }}
          allowed-account-ids: \${{ vars.HUB25_ACCOUNT }}
          role-duration-seconds: 900
          role-session-name: hub25-\${{ github.run_id }}-\${{ github.run_attempt }}
      - name: Read sandbox parameter
        env:
          PARAM: \${{ vars.HUB25_PARAM }}
        run: |
          aws sts get-caller-identity
          aws ssm get-parameter --name "\$PARAM" --query Parameter.Value --output text
EOF

git add -- ".github/workflows/$WF" &&
  git commit -m 'Add hub25 staging check' &&
  git branch "$FEATURE" &&
  git push origin "$BRANCH" "$FEATURE"
```

Chờ GitHub nhận workflow rồi dispatch. Trong danh sách lượt chạy, lấy ID của lượt mới từ feature. Dùng `gh run watch <ID>` để đợi và `gh run view <ID> --log` để đọc kết quả.

```bash
for attempt in {1..12}; do
  if gh workflow view "$WF" >/dev/null 2>&1; then break; fi
  sleep 5
done
gh workflow run "$WF" --ref "$FEATURE"
gh run list --workflow "$WF" --branch "$FEATURE"
```

Lượt đầu dự kiến in ARN phiên role staging và `ready`. Kiểm trust để chỉ ra điều kiện cho nhánh này vào. Chọn hai thay đổi sao cho job gắn environment phải đi qua rule nhánh và job bỏ environment mất đường vào role.

<details>
<summary>Lời giải sau khi thấy feature lấy được phiên</summary>

Bật chính sách nhánh, thêm nhánh mặc định theo loại Branch và dừng nếu API báo lỗi. Sau đó đặt trust khớp chính xác subject của environment này. Giữ nguyên audience và ARN provider.

```bash
printf '%s\n' '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' |
  gh api -X PUT "repos/$REPO/environments/$ENV_NAME" --input - --silent &&
  gh api -X POST "repos/$REPO/environments/$ENV_NAME/deployment-branch-policies" \
    -f "name=$BRANCH" -f type=branch --silent

jq --arg sub "$NAMESPACE:environment:$ENV_NAME" '
  .Statement[0].Condition |=
  (.StringEquals["token.actions.githubusercontent.com:sub"] = $sub | del(.StringLike))
' "$WORK/trust.json" > "$WORK/fixed.json"

aws iam update-assume-role-policy --role-name "$ROLE" \
  --policy-document "file://$WORK/fixed.json" &&
  sleep 10
```

</details>

Dispatch lại feature bằng cùng workflow và chạy thêm nhánh mặc định làm đối chứng. Tìm hai lượt mới theo cột nhánh, dùng `gh run view <ID>` để xem lỗi deployment của feature và `--log` để xem phiên của nhánh được phép.

```bash
gh workflow run "$WF" --ref "$FEATURE" &&
  gh workflow run "$WF" --ref "$BRANCH"
gh run list --workflow "$WF" --limit 6
```

> **Chưa đo.** Lượt feature thứ hai dự kiến bị chặn ở GitHub và không có bước nhận phiên STS. Nhánh mặc định phải vẫn in ARN role và đọc được `ready`. Lab chưa chạy trên hai dịch vụ thật.

### 4.3 Dọn lab

Đợi các lượt chạy kết thúc rồi gỡ quyền đọc, role, tham số và cấu hình GitHub. Provider chỉ xoá khi bài đã tạo nó trong sandbox riêng.

```bash
aws iam delete-role-policy --role-name "$ROLE" --policy-name ReadCheck &&
  aws iam delete-role --role-name "$ROLE" &&
  aws ssm delete-parameter --name "$PARAM" &&
  if [ "$CREATED_PROVIDER" = true ]; then
    aws iam delete-open-id-connect-provider --open-id-connect-provider-arn "$PROVIDER_ARN"
  fi

git rm -- ".github/workflows/$WF" &&
  git commit -m 'Remove hub25 staging check' &&
  git push origin "$BRANCH" &&
  git push origin --delete "$FEATURE" &&
  git branch -d "$FEATURE" &&
  gh api -X DELETE "repos/$REPO/environments/$ENV_NAME" --silent &&
  rm -f -- "$WORK/trust.json" "$WORK/read.json" "$WORK/fixed.json" &&
  rmdir -- "$WORK"
```

Repo tạo riêng cho bài có thể xoá bằng `gh repo delete "$REPO" --yes` sau khi kiểm đúng tên và có scope `delete_repo`. [GitHub CLI — gh repo delete](https://cli.github.com/manual/gh_repo_delete)

## 5. Tự kiểm

**1. Vì sao một role chỉ cấp đọc một tham số vẫn là cấu hình lỗi trong ca mở bài?**

<details>
<summary>Đáp án</summary>

Policy giữ phạm vi đọc hẹp nhưng trust đã cấp phiên cho nhánh ngoài quy định. Bạn phải sửa đường nhận phiên và giữ quyền của phiên đúng tài nguyên.

</details>

**2. Vì sao cần giới hạn subject ở AWS sau khi GitHub đã chặn deployment từ feature?**

<details>
<summary>Đáp án</summary>

Rule nhánh chỉ kiểm job chọn environment. Nếu bỏ environment, job có thể vào runner, nhưng sẽ không lấy được phiên role khi trust chỉ nhận subject của environment đó.

</details>

**3. Vì sao job đối chứng từ nhánh mặc định phải chạy sau khi siết quyền?**

<details>
<summary>Đáp án</summary>

Một lượt feature thất bại vẫn phù hợp với cấu hình chặn cả repo. Lượt nhánh mặc định xác nhận rule GitHub, trust AWS và quyền đọc vẫn nối được đúng đường phát hành.

</details>

**Ôn lại — Bài 24. Vì sao job Terraform lập plan vẫn cần quyền xoá một object S3?**

<details>
<summary>Đáp án</summary>

Khi bật khoá S3, backend cần xoá đúng `.tflock` để nhả khoá sau plan. State nằm ở key khác và vẫn được giữ cho lần sau.

</details>

## 6. Đi sâu

- [[devops-01-cicd]] — Đọc khi tổ chức các stage và muốn đưa cùng một artifact đã kiểm từ staging sang production.
- [[ch3-01-iam-deep-dive]] — Đọc khi phải rà cả quyền nhận phiên lẫn những policy giới hạn thao tác của phiên.
- [[ch3-04-detective-controls]] — Đọc khi cần lần ngược từ hành động AWS về phiên role và lượt chạy.

→ **Bài 26 — Chiến lược deploy** — Khi pipeline đã nhận đúng role theo môi trường, chọn cách đưa bản phát hành vào phục vụ và thu hồi khi có lỗi.
