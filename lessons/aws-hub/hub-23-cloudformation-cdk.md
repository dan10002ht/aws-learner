# Bài 23 — CloudFormation và CDK

## 1. Tình huống

`deploy-thumbnail: apply=failed stack=UPDATE_ROLLBACK_COMPLETE` là dòng cuối của job CI. Đợt phát hành định giảm tải cho dịch vụ tạo ảnh thu nhỏ và change set chỉ có một dòng `Modify` với `Replacement: False`. Thử lại một video mẫu, người trực thấy worker vẫn dùng cấu hình `normal`. Sự kiện của tài nguyên ghi `UPDATE_FAILED`. Vì sao một kế hoạch cập nhật tại chỗ lại kết thúc với cấu hình cũ?

## ⏸ Dừng lại — đoán trước

Bạn dùng bằng chứng nào để giải thích vì sao giá trị vẫn là normal?

- A. Tên commit đã lên, vì stack tự cập nhật ngay khi có commit mới.
- B. Dòng Replacement: False, vì nó bảo đảm cập nhật tại chỗ sẽ thành công.
- C. Sự kiện UPDATE_FAILED của tài nguyên, trạng thái rollback của stack và giá trị đọc trực tiếp từ Parameter Store.

## 2. Cơ chế

### 2.1 Đọc kế hoạch theo tài nguyên đang phục vụ

Chọn **C**. **Template** khai báo cấu hình mong muốn. **Stack** là nhóm tài nguyên CloudFormation quản lý từ template. Cùng một file có thể tạo hai stack sandbox và prod, mỗi stack có tài nguyên riêng. Khi xem một lần phát hành, lấy đúng stack, template và các tham số đã áp dụng.

Tài nguyên lưu chế độ tạo ảnh thu nhỏ là `AWS::SSM::Parameter`. `ThumbnailProfile` trong `Resources` là **logical ID**, khoá CloudFormation dùng qua các lần update. `/media/thumbnail-profile` là **physical ID**, tên mà worker đọc ở SSM. Đổi `Value` với cùng `ThumbnailProfile` cho phép cập nhật tại chỗ. Đổi `Name` cần replacement, nên phải tính lúc nào worker chuyển sang tên mới. [AWS — Thuộc tính AWS::SSM::Parameter](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-ssm-parameter.html)

**Change set** là kế hoạch cập nhật stack. Đọc Action, LogicalResourceId và, với dòng Modify, đối chiếu Replacement để biết tài nguyên vật lý có thể đổi hay không. [AWS — Change set](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html) · [AWS — Hành vi cập nhật](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-update-behaviors.html)

| Replacement | Ý nghĩa |
|---|---|
| False | Dự kiến sửa tài nguyên tại chỗ. |
| True | Sẽ thay tài nguyên, cần so lại ID đang được caller dùng. |
| Conditional | Việc thay hay giữ còn tùy giá trị được phân giải khi triển khai. |

> **Nguồn.** Change set cho xem thay đổi trước khi thi hành. AWS nêu rõ một change set được tạo thành công vẫn chưa bảo đảm update thành công. Quyền gọi dịch vụ, hạn mức và lỗi khi áp cấu hình có thể xuất hiện ở bước thực thi. [AWS — Change set và các giới hạn](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html)

**Synth** chạy chương trình CDK để sinh template CloudFormation cùng thông tin đóng gói. Duyệt template vì một construct có thể sinh nhiều tài nguyên. Lab dùng `CfnParameter` để sinh một tham số và chỉ đổi `Value` qua ba lượt synth. [AWS — cdk synth](https://docs.aws.amazon.com/cdk/v2/guide/ref-cli-cmd-synth.html)

CDK sinh logical ID từ đường dẫn construct. Đổi tên hoặc dời scope có thể tạo cặp `Add` và `Remove` dù tên vật lý giữ nguyên. Nếu trùng tên vật lý, thao tác thêm có thể lỗi. Sau khi refactor, so khoá `Resources`. Lab dùng `overrideLogicalId` để giữ ID cố định. Với stack đang chạy, so với ID trong template đã áp dụng trước khi đặt override. [AWS — Định danh trong CDK](https://docs.aws.amazon.com/cdk/v2/guide/identifiers.html)

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 490 210" role="img" aria-labelledby="hub23-ident-t hub23-ident-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub23-ident-t">Đổi logical ID thay đổi ánh xạ</title><desc id="hub23-ident-d">ID cũ ThumbnailProfile nối tới parameter đang tồn tại. ID mới RenderProfile đòi thêm tài nguyên trong khi cái tên vật lý vẫn trùng.</desc>
<defs><marker id="hub23-idarrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="16" font-weight="700"><text x="30" y="30">Logical ID</text><text x="299" y="30">Tên vật lý</text></g>
<rect x="28" y="49" width="148" height="45" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/>
<rect x="28" y="130" width="148" height="45" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/>
<rect x="293" y="49" width="182" height="45" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<path d="M176 72H292" stroke="currentColor" marker-end="url(#hub23-idarrow)"/>
<path d="M176 153H279V76" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 4" marker-end="url(#hub23-idarrow)"/>
<g fill="currentColor" text-anchor="middle" font-size="15"><text x="102" y="77">ThumbnailProfile</text><text x="102" y="158">RenderProfile</text><text x="384" y="77">/media/thumbnail-profile</text><text x="381" y="152">Add cùng tên</text><text x="381" y="173">có thể xung đột</text></g>
</svg>

### 2.2 Điều gì xảy ra khi thi hành thất bại

Khi thực thi, CloudFormation gửi bản cập nhật sang SSM. limited! hợp kiểu chuỗi của Value nhưng không khớp AllowedPattern, nên SSM từ chối lần ghi. Tra ResourceStatusReason của ThumbnailProfile để tìm lỗi. [AWS — Sự kiện stack](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/view-stack-events.html) · [AWS — PutParameter](https://docs.aws.amazon.com/systems-manager/latest/APIReference/API_PutParameter.html)

Với rollback mặc định, CloudFormation cố khôi phục cấu hình của lần trước. `UPDATE_ROLLBACK_COMPLETE` nghĩa là quá trình ấy đã kết thúc. Đọc lại Parameter Store để xác nhận worker thấy chế độ nào. Nếu một tác vụ đã gửi thông báo từ lúc nhìn thấy cấu hình tạm thời của đợt update, hiệu ứng ngoài stack ấy cần được kiểm riêng.

Nếu stack ở UPDATE_ROLLBACK_FAILED, đọc lỗi hoàn tác và khôi phục điều kiện còn thiếu trước khi gọi ContinueUpdateRollback. Nếu dùng ResourcesToSkip, đồng bộ lại tài nguyên đã bỏ qua trước lần cập nhật tiếp theo. [AWS — Tiếp tục rollback](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-continueupdaterollback.html)

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 510 246" role="img" aria-labelledby="hub23-roll-t hub23-roll-d" style="width:100%;max-width:510px;height:auto;display:block;margin:1.25rem auto">
<title id="hub23-roll-t">Phát hành lỗi và quay về trạng thái trước đó</title><desc id="hub23-roll-d">Dòng thời gian trên theo dõi stack và sự kiện tài nguyên. Dòng dưới theo dõi giá trị đã lưu ở Parameter Store, luôn là normal trong lượt này.</desc>
<defs><marker id="hub23-timearrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="currentColor"/></marker></defs>
<g fill="currentColor" font-size="16" font-weight="700"><text x="24" y="28">Stack và sự kiện tài nguyên</text><text x="24" y="152">Parameter Store</text></g>
<path d="M24 85H488 M24 190H488" stroke="currentColor" stroke-opacity=".48" marker-end="url(#hub23-timearrow)"/>
<path d="M82 49V220 M243 49V220 M419 49V220" stroke="currentColor" stroke-opacity=".23" stroke-dasharray="4 4"/>
<g data-step="1"><circle cx="82" cy="85" r="6" fill="#3b82f6"/><path d="M24 190H243" stroke="#10b981" stroke-width="3"/><text x="82" y="69" text-anchor="middle" font-size="15" fill="currentColor">Execute</text><text x="82" y="212" text-anchor="middle" font-size="16" fill="currentColor">normal</text></g>
<g data-step="2"><circle cx="243" cy="85" r="7" fill="#f43f5e"/><text x="243" y="69" text-anchor="middle" font-size="14" fill="currentColor">UPDATE_FAILED</text><path d="M243 92V162" stroke="#f43f5e" stroke-width="2" stroke-dasharray="3 5"/><path d="m237 165 12 12m0-12-12 12" stroke="#f43f5e" stroke-width="2"/><text x="256" y="168" font-size="15" fill="currentColor">limited!</text></g>
<g data-step="3"><circle cx="419" cy="85" r="6" fill="#10b981"/><path d="M243 190H475" stroke="#10b981" stroke-width="3"/><g text-anchor="middle" font-size="14" fill="currentColor"><text x="419" y="57">UPDATE_ROLLBACK</text><text x="419" y="74">_COMPLETE</text><text x="419" y="212" font-size="16">normal</text></g></g>
<text x="475" y="234" text-anchor="end" font-size="14" fill="currentColor">Thời gian</text>
</svg>
<step-note data-step="1">Change set đi vào thực thi. Trước lần ghi, worker còn đọc được <code>normal</code>.</step-note>
<step-note data-step="2">Parameter Store từ chối giá trị ngoài <code>AllowedPattern</code>, nên giá trị mới chưa được lưu.</step-note>
<step-note data-step="3">CloudFormation kết thúc rollback, worker vẫn đọc <code>normal</code>.</step-note>
</step-flow>

#### ⏸ Dừng lại — đoán trước

Sau khi sửa template và phát hành limited, ca trực sửa Parameter Store thành shadow bằng CLI để kiểm thử rồi quên đổi lại. Stack vẫn báo UPDATE_COMPLETE. Bạn cần thao tác nào để chỉ ra đúng field lệch trước lần phát hành tiếp?

- A. Chạy drift detection rồi đọc ExpectedValue và ActualValue của mục ThumbnailProfile.
- B. Xem lại change set đã chạy để suy ra giá trị hiện tại ở Parameter Store.
- C. Chờ stack đổi sang lỗi, vì một lần chỉnh bên ngoài sẽ tự đổi trạng thái lần update.

### 2.3 Phân biệt lượt deploy cuối và cấu hình đang chạy

Chọn **A**. **Drift** là chênh lệch giữa cấu hình thực tế và cấu hình stack kỳ vọng. `UPDATE_COMPLETE` ghi kết quả deploy, nên vẫn giữ nguyên sau lần sửa trực tiếp ở SSM. Khi dò drift, đọc `PropertyDifferences` để tìm thuộc tính lệch. Với `/Value`, kỳ vọng là `limited` còn giá trị thực là `shadow`. [AWS — Drift detection](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html)

Drift detection báo chênh lệch. Nếu thực tế sai, đưa tài nguyên về cấu hình được duyệt rồi kiểm lại. Nếu cần giữ cấu hình thực tế, ghi quyết định vào nguồn CDK và duyệt cách đồng bộ cho loại tài nguyên đó. `NOT_CHECKED` cho biết thiếu kết quả kiểm. `IN_SYNC` chỉ có giá trị trong phạm vi thuộc tính đã khai báo tường minh và được phép kiểm hỗ trợ. [AWS — Hỗ trợ drift theo loại tài nguyên](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/resource-import-supported-resources.html)

> **Suy luận.** Đọc template để biết định ghi gì, stack event để tìm lỗi thi hành và Parameter Store để biết worker hiện đọc gì. Nếu cấu hình đã lệch, xác nhận bản được duyệt trước khi sửa.

## 3. Con số và một phép tính thử

Giới hạn CloudFormation là 500 khai báo tài nguyên trong mục Resources của một template, tra 30/11/2026. Giả sử đội sinh hạ tầng cho các đối tác từ cùng một CDK construct. Sau khi synth một đối tác thử và đếm trên JSON, mỗi đối tác mang tới 21 resource. Stack còn 3 resource dùng chung. Tính xem lần thêm đối tác thứ 24 vượt giới hạn bao nhiêu.

```text
23 đối tác: 3 + 23 × 21 = 486 resource
24 đối tác: 3 + 24 × 21 = 507 resource
Khoảng trống ở bản 23 đối tác: 500 − 486 = 14 resource
Bản 24 đối tác vượt: 507 − 500 = 7 resource
```

> **Suy luận.** Đặt phép đếm trên file template đã synth, chẳng hạn jq '.Resources | length' stack.template.json. Số lần gọi constructor trong mã có thể nhỏ hơn số resource mà CloudFormation nhận. Khi cần tách stack, ưu tiên biên sở hữu và vòng đời để một lần cập nhật cho một nhóm đối tác có phạm vi rõ ràng. [AWS — Quota CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-limits.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Ước tính lab tại us-east-1 là 1 Standard parameter × 0 USD + quản lý 1 tài nguyên AWS native qua CloudFormation × 0 USD = 0 USD, với standard throughput của Parameter Store. Đơn giá tra 30/11/2026. Dùng Bash, AWS CLI v2, jq, Node.js 22 và npm. Profile sandbox cần quyền với CloudFormation và với SSM Parameter Store trong phạm vi tên lab. [AWS — Giá CloudFormation](https://aws.amazon.com/cloudformation/pricing/) · [AWS — Giá Systems Manager](https://aws.amazon.com/systems-manager/pricing/)

### 4.1 Sinh ba template và dựng bản đang hoạt động

Thay `sandbox` bằng profile lab và kiểm account ở STS. App synth không tra cứu AWS. Chạy các khối trong cùng Bash.

```bash
export AWS_PROFILE=sandbox
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=
aws sts get-caller-identity

STACK="hub23-thumb-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
WORK=$(mktemp -d "/tmp/hub23-XXXXXXXX")
PARAM="/$STACK/thumbnail-profile"
export PARAM
(
  cd "$WORK" &&
  npm init -y >/dev/null &&
  npm install --save-exact aws-cdk@2.1149.0 aws-cdk-lib@2.278.0 constructs@10.8.1
)
```

App sinh ba template có cùng tên parameter, logical ID và biểu thức hợp lệ. Đọc `Value` trong JSON để xác nhận khác biệt trước khi tạo stack.

```bash
cat > "$WORK/app.cjs" <<'JS'
const { App, BootstraplessSynthesizer, Stack } = require('aws-cdk-lib')
const { CfnParameter } = require('aws-cdk-lib/aws-ssm')

const app = new App({ analyticsReporting: false })
const stack = new Stack(app, 'ThumbnailConfig', { synthesizer: new BootstraplessSynthesizer() })
const mode = new CfnParameter(stack, 'Mode', {
  name: process.env.PARAM,
  type: 'String',
  tier: 'Standard',
  value: process.env.MODE,
  allowedPattern: '^(normal|limited|shadow)$',
})
mode.overrideLogicalId('ThumbnailProfile')
app.synth()
JS

(
  cd "$WORK" &&
  MODE=normal npx --no-install cdk synth ThumbnailConfig --app 'node app.cjs' --output base >/dev/null &&
  MODE='limited!' npx --no-install cdk synth ThumbnailConfig --app 'node app.cjs' --output broken >/dev/null &&
  MODE=limited npx --no-install cdk synth ThumbnailConfig --app 'node app.cjs' --output fixed >/dev/null
)
for variant in base broken fixed; do
  jq '.Resources.ThumbnailProfile.Properties | {Name, Value, AllowedPattern}' \
    "$WORK/$variant/ThumbnailConfig.template.json"
done
```

Dựng stack bằng template `base`. Khi waiter hoàn tất, đọc lại tham số để xác nhận giá trị `normal`.

```bash
aws cloudformation create-stack --stack-name "$STACK" \
  --template-body "file://$WORK/base/ThumbnailConfig.template.json"
aws cloudformation wait stack-create-complete --stack-name "$STACK"
aws ssm get-parameter --name "$PARAM" --query Parameter.Value --output text
```

### 4.2 Duyệt bản lỗi rồi lần theo sự kiện

Tạo change set cho `broken` và đọc `Status`, `Action` và `Replacement` trước khi thực thi. Nếu waiter dừng với lỗi, xem `StatusReason` để biết lần cập nhật bị chặn ở đâu.

```bash
BAD="$STACK-bad"
aws cloudformation create-change-set --stack-name "$STACK" \
  --change-set-name "$BAD" --change-set-type UPDATE \
  --template-body "file://$WORK/broken/ThumbnailConfig.template.json"
aws cloudformation wait change-set-create-complete --stack-name "$STACK" \
  --change-set-name "$BAD"
aws cloudformation describe-change-set --stack-name "$STACK" --change-set-name "$BAD" \
  --query '{Status:Status,Reason:StatusReason,Changes:Changes[].ResourceChange.{Action:Action,LogicalId:LogicalResourceId,Replacement:Replacement}}'
```

Khi change set đạt `CREATE_COMPLETE`, thi hành rồi đọc sự kiện của `ThumbnailProfile`. Trước khi mở lời giải, so giá trị trong `broken` với biểu thức `AllowedPattern`.

```bash
aws cloudformation execute-change-set --stack-name "$STACK" --change-set-name "$BAD"
aws cloudformation wait stack-rollback-complete --stack-name "$STACK"
aws cloudformation describe-stacks --stack-name "$STACK" \
  --query 'Stacks[0].StackStatus' --output text
aws cloudformation describe-stack-events --stack-name "$STACK" \
  --query "StackEvents[?LogicalResourceId=='ThumbnailProfile'].[Timestamp,ResourceStatus,ResourceStatusReason]" \
  --output table
aws ssm get-parameter --name "$PARAM" --query Parameter.Value --output text
```

### 4.3 Sửa, rồi phân biệt với drift

<details>
<summary>Mở sau khi đã so giá trị với biểu thức cho phép</summary>

Bỏ dấu chấm than ở Value. Giữ AllowedPattern và đường dẫn Parameter Store như cũ. Template fixed đã có đúng một thay đổi đó so với broken. Dùng change set mới, kiểm lại trước khi thi hành rồi xác nhận worker sẽ thấy limited bằng get-parameter.

```bash
GOOD="$STACK-fix"
aws cloudformation create-change-set --stack-name "$STACK" \
  --change-set-name "$GOOD" --change-set-type UPDATE \
  --template-body "file://$WORK/fixed/ThumbnailConfig.template.json"
aws cloudformation wait change-set-create-complete --stack-name "$STACK" \
  --change-set-name "$GOOD"
aws cloudformation describe-change-set --stack-name "$STACK" --change-set-name "$GOOD" \
  --query 'Changes[].ResourceChange.{Action:Action,LogicalId:LogicalResourceId,Replacement:Replacement}'
aws cloudformation execute-change-set --stack-name "$STACK" --change-set-name "$GOOD"
aws cloudformation wait stack-update-complete --stack-name "$STACK"
aws ssm get-parameter --name "$PARAM" --query Parameter.Value --output text
```

</details>

Sửa trực tiếp parameter lab thành `shadow` rồi dò drift trên `ThumbnailProfile`. Sau đó khôi phục `limited` và so kết quả của hai lượt kiểm.

```bash
aws ssm put-parameter --name "$PARAM" --type String --value shadow --overwrite
aws cloudformation detect-stack-resource-drift --stack-name "$STACK" \
  --logical-resource-id ThumbnailProfile \
  --query 'StackResourceDrift.{Status:StackResourceDriftStatus,Diff:PropertyDifferences}'

aws ssm put-parameter --name "$PARAM" --type String --value limited --overwrite
aws cloudformation detect-stack-resource-drift --stack-name "$STACK" \
  --logical-resource-id ThumbnailProfile \
  --query 'StackResourceDrift.{Status:StackResourceDriftStatus,Diff:PropertyDifferences}'
```

> **Chưa đo.** Lab kỳ vọng lượt ghi limited! làm ThumbnailProfile lỗi lúc áp, rollback giữ normal, rồi lượt sửa đưa giá trị lên limited. Kiểm drift cho shadow dự kiến thấy giá trị thực lệch ở /Value, sau khi khôi phục báo IN_SYNC. Đối chiếu khi bạn chạy lab.

### 4.4 Dọn tài nguyên

Xoá stack và chờ CloudFormation dọn parameter. Gọi `get-parameter` để kiểm lần cuối, kết quả dự kiến là `ParameterNotFound`. Sau đó dọn thư mục tạm.

```bash
aws cloudformation delete-stack --stack-name "$STACK"
aws cloudformation wait stack-delete-complete --stack-name "$STACK"
aws ssm get-parameter --name "$PARAM" --query Parameter.Name --output text
rm -r -- "${WORK:?}"
```

## 5. Tự kiểm

**1. Vì sao thay tên construct CDK có thể dẫn tới Add và Remove dù Name của SSM parameter giữ nguyên?**

<details>
<summary>Đáp án</summary>

Đường dẫn construct góp phần tạo logical ID trong template. Nếu mã sinh hai ID khác nhau qua hai bản, CloudFormation nhận chúng là hai mục. So khoá trong Resources của template cũ và mới để biết thay đổi tên trong mã đã đi tới đâu.

</details>

**2. Vì sao người duyệt nhìn Replacement False vẫn cần tìm lỗi ở stack event sau lần thực thi?**

<details>
<summary>Đáp án</summary>

Replacement False mô tả kế hoạch giữ cùng tài nguyên vật lý. Khi apply, dịch vụ đích đánh giá dữ liệu và quyền thực tế. Event của ThumbnailProfile chỉ ra lỗi xuất hiện ở thao tác ghi nào và status của stack cho biết quá trình rollback đã đi tới đâu.

</details>

**3. Vì sao UPDATE_COMPLETE vẫn đi cùng giá trị shadow dù template ghi limited?**

<details>
<summary>Đáp án</summary>

Trạng thái đó thuộc lần cập nhật stack gần nhất. Lần ghi trực tiếp qua SSM không cập nhật template. Kiểm drift trên ThumbnailProfile để thấy thuộc tính kỳ vọng và thuộc tính đang chạy.

</details>

**Ôn lại — Bài 22. Vì sao cùng endpoint trả 200 qua curl mà giao diện cần kiểm riêng lượt OPTIONS?**

<details>
<summary>Đáp án</summary>

Trình duyệt quyết định có gửi POST sau khi kiểm origin, method và header trong preflight. curl gửi POST trực tiếp theo lệnh nên lượt ấy chủ yếu xác nhận route và integration.

</details>

## 6. Đi sâu

- [[13-deploy-iac]] — Đọc khi cần đặt CloudFormation và CDK cạnh CLI hay SDK để chọn công cụ phù hợp cho thay đổi lặp lại.
- [[dva-d3-01-packaging-iac]] — Đọc khi đóng gói ứng dụng Lambda để hiểu template sinh từ SAM hoặc CDK và quan hệ với artifact.
- [[dva-d3-02-cicd]] — Đọc khi cần đặt bước duyệt change set vào pipeline trước khi cấp quyền thực thi.

→ **Bài 24 — Terraform trên AWS** — Đối chiếu preview của CloudFormation với plan của Terraform, rồi xem Terraform nhận diện và khoá state thế nào.
