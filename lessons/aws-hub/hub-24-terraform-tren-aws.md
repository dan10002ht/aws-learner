# Bài 24 — Terraform trên AWS

## 1. Tình huống

Chín phút âm thanh bị chép phụ đề hai lần trong buổi chạy thử. Lượt dựng kéo dài 80 giây, nên đội vận hành đã đặt thời gian ẩn tin nhắn của queue `subtitle-jobs` thành 120 giây trên Console trước khi bàn giao sang Terraform. Bản chạy kế tiếp ổn, nhưng plan đầu tiên sau import hiện `~ visibility_timeout_seconds = 120 -> 30`. Người duyệt xác nhận địa chỉ trong state đã trỏ đúng queue. Tại sao lần bàn giao vẫn chuẩn bị hoàn tác thiết lập vừa sửa?

## ⏸ Dừng lại — đoán trước

Bạn sẽ kiểm gì trước khi phê duyệt?

- A. Đối chiếu giá trị cấu hình với giá trị AWS đang giữ, rồi quyết định mục tiêu của lượt bàn giao.
- B. Tăng thời gian chờ state lock vì dấu `~` cho thấy phiên import chưa kết thúc.
- C. Import lại cùng queue dưới một địa chỉ thứ hai để Terraform giữ cả hai giá trị.

## 2. Cơ chế

### 2.1 Import nối địa chỉ trong code với tài nguyên đang chạy

Chọn **A**. Trong ca này, state giữ ánh xạ từ địa chỉ `aws_sqs_queue.jobs` sang URL của queue. HCL giữ giá trị bạn muốn AWS áp dụng. Khi lập plan, Terraform đọc thuộc tính hiện tại qua provider rồi so với cấu hình. Import gắn queue đúng địa chỉ, nên lượt plan tiếp theo so 120 đang chạy với 30 trong cấu hình và đề nghị đưa về 30.

`terraform import ADDRESS ID` cần resource block cho địa chỉ đích. AWS provider nhận URL của queue làm ID. CLI import ghi ánh xạ vào state đang mở, còn bạn vẫn phải viết các thuộc tính mong muốn trong HCL. Với `import` block, bạn có thể đưa cả việc nhập và diff đi qua review trước apply.

> **Nguồn.** Terraform CLI yêu cầu resource block. AWS provider dùng URL khi import queue và mặc định đặt `visibility_timeout_seconds` là 30. [Terraform import](https://developer.hashicorp.com/terraform/cli/import/usage) · [AWS provider — SQS queue](https://github.com/hashicorp/terraform-provider-aws/blob/v6.0.0/website/docs/r/sqs_queue.html.markdown)

<step-flow>
<svg viewBox="0 0 500 235" role="img" aria-labelledby="hub24-a-t hub24-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub24-a-t">Import giữ nguyên giá trị đang chạy</title>
<desc id="hub24-a-d">Import nối địa chỉ HCL với queue SQS qua state. Kết quả plan chỉ hết diff sau khi cấu hình và AWS có cùng giá trị.</desc>
<defs><marker id="hub24-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><rect x="15" y="24" width="143" height="90" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="342" y="24" width="143" height="90" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/><rect x="181" y="152" width="138" height="62" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="currentColor"/><text x="87" y="55" text-anchor="middle">HCL</text><text x="414" y="55" text-anchor="middle">Queue SQS</text><text x="414" y="88" text-anchor="middle">120 giây</text><text x="250" y="178" text-anchor="middle">State</text></g>
<g data-step="1" data-until="2"><text x="87" y="88" text-anchor="middle">30 giây</text></g>
<g data-step="1" data-until="1"><text x="250" y="199" text-anchor="middle">Chưa có ánh xạ</text></g>
<g data-step="2"><path d="M87 114 V181 H175" fill="none" stroke="currentColor" marker-end="url(#hub24-a-arr)"/><path d="M319 181 H414 V120" fill="none" stroke="currentColor" marker-end="url(#hub24-a-arr)"/><text x="250" y="199" text-anchor="middle">Ánh xạ theo URL</text></g>
<g data-step="2" data-until="2"><text x="250" y="88" text-anchor="middle">Plan đề nghị sửa</text></g>
<g data-step="3"><text x="87" y="88" text-anchor="middle">120 giây</text><text x="250" y="88" text-anchor="middle">Plan khớp giá trị</text></g>
</svg>
<step-note data-step="1">HCL yêu cầu <code>30 giây</code> trước lúc resource có địa chỉ quản lý.</step-note>
<step-note data-step="2">Import bổ sung ánh xạ. Queue vẫn giữ <code>120 giây</code> vì import không sửa thuộc tính.</step-note>
<step-note data-step="3">Chỉ HCL đổi. Khi lập plan mới, giá trị mong muốn khớp giá trị đang lưu.</step-note>
</step-flow>

Đội giữ 120 giây trong HCL để lần bàn giao không thay đổi thời hạn ẩn tin nhắn. Nếu áp dụng 30 giây, tin nhắn chưa được xoá có thể được nhận lại trong khi lượt dựng 80 giây còn chạy. **Bài 20 — SQS và SNS** giải thích chuyện gì xảy ra sau khi tin nhắn hiện lại.

Dấu `~` báo cập nhật tại chỗ. Dấu `-/+` báo xoá rồi tạo lại, còn `+/-` báo tạo trước rồi mới xoá. Khi plan cho thấy thay thế, đọc thuộc tính kích hoạt thao tác đó và xác định khoảng nào consumer có thể mất queue hoặc URL cũ. Tổng số thay đổi ở cuối plan không thể hiện thứ tự.

> **Suy luận.** Một lượt nhận bàn giao mà mục tiêu là giữ hành vi hiện tại nên kết thúc với một plan thông thường không còn thay đổi tài nguyên. Kết quả này chỉ có nghĩa trong đúng cấu hình, account, Region và state mà lượt kiểm đã dùng. [Terraform plan](https://developer.hashicorp.com/terraform/cli/commands/plan)

### 2.2 State trên S3 và phạm vi của một lần khoá

State remote là state được giữ ở nơi cả đội truy cập theo quyền, thay vì file chỉ có trên laptop của người vừa apply. Với backend S3, chọn bucket và key cụ thể. Ví dụ, hai root cùng một Region có thể trỏ lần lượt đến `workloads/catalog/dev/terraform.tfstate` và `workloads/catalog/stg/terraform.tfstate`. Bật `use_lockfile = true` để Terraform dùng lockfile S3 tại key state nối thêm `.tflock`. Backend phải nhận khoá trước khi tiến hành thao tác cần khoá. Khi khoá đang thuộc lượt chạy khác, hãy xem người giữ và trạng thái job đó, rồi dùng thời gian chờ hữu hạn nếu job vẫn làm việc.

Hai runner cùng ra quyết định từ một snapshot cũ có thể ghi đè ánh xạ của nhau. Lockfile buộc các lượt dùng chung key và cùng bật khoá đi lần lượt. Một lần ghi từ Console hoặc root dùng key riêng vẫn thay đổi được queue vì AWS nhận request đó ngoài lượt khoá này.

<svg viewBox="0 0 500 210" role="img" aria-labelledby="hub24-b-t hub24-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="15" fill="currentColor">
<title id="hub24-b-t">Hai lockfile trên trục thời gian</title>
<desc id="hub24-b-d">Hai runner dev giữ cùng lockfile lần lượt. Runner staging giữ lockfile khác và có thể chạy chồng thời gian.</desc>
<defs><marker id="hub24-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<path d="M126 36 H480" fill="none" stroke="currentColor" marker-end="url(#hub24-b-arr)"/><text x="159" y="25" text-anchor="middle">Thời gian</text>
<path d="M147 48 V195 M303 48 V195 M455 48 V195" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="4 5"/>
<text x="63" y="87" text-anchor="middle">Key dev</text><text x="63" y="163" text-anchor="middle">Key stg</text>
<path d="M126 100 H480 M126 176 H480" stroke="currentColor" stroke-opacity="0.35"/>
<rect x="147" y="67" width="143" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="303" y="67" width="152" height="38" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="currentColor"/><rect x="221" y="143" width="151" height="38" rx="7" fill="#10b981" fill-opacity="0.15" stroke="currentColor"/>
<text x="218" y="91" text-anchor="middle">Runner A giữ khoá</text><text x="379" y="91" text-anchor="middle">Runner B giữ khoá</text><text x="297" y="168" text-anchor="middle">Runner C giữ khoá</text>
<path d="M221 111 V123 H290" fill="none" stroke="currentColor" marker-end="url(#hub24-b-arr)"/><text x="350" y="127" text-anchor="middle">B chờ A nhả</text>
</svg>

> **Nguồn.** HashiCorp mô tả khoá S3 qua `use_lockfile`, đánh dấu khoá DynamoDB cũ là deprecated và tách quyền cần cho object state khỏi quyền cho lockfile. [Terraform — S3 backend](https://developer.hashicorp.com/terraform/language/backend/s3) · [Terraform — state locking](https://developer.hashicorp.com/terraform/language/state/locking)

Cấp role backend quyền list prefix phù hợp, đọc và ghi đúng object state, rồi đọc, ghi và xoá đúng object lock. `s3:DeleteObject` trên lockfile phục vụ bước nhả khoá. Backend không cần quyền xóa object state chỉ vì pipeline cần xóa lock. Tách quyền này khỏi quyền tạo, sửa hoặc xoá tài nguyên do provider dùng. Một root có thể dùng hai role, hoặc dùng một role với hai nhóm statement dễ rà. Nếu backend trả 403 khi nhả khoá, hãy kiểm quyền trên ARN có đuôi `.tflock` và phiên thực hiện request trước khi thử thay state.

Bật versioning để có phiên bản state trước đó khi cần điều tra hoặc khôi phục, như cơ chế ở **Bài 16 — S3 thực chiến**. Khôi phục state là một ca đối soát: dừng writer, giữ bản mới để so sánh, xem lượt nào đã gọi AWS thành công, rồi mới chọn phiên bản. Nếu một lần apply đã tạo thêm tài nguyên trước khi ghi state thất bại, chỉ phục hồi bản cũ sẽ để tài nguyên đã tạo nằm ngoài ánh xạ. Tương tự, chỉ dùng `force-unlock` sau khi xác minh lượt giữ khoá của chính mình đã dừng và thao tác nhả khoá tự động thất bại. Gỡ khoá khi writer còn chạy cho phép hai lượt tiếp tục từ giả định khác nhau.

#### ⏸ Dừng lại — đoán trước

Một người đặt tên hai CLI workspace là `dev` và `prod` trong cùng backend, nhưng runner vẫn dùng cùng role có quyền AWS trên cả hai môi trường. Phần nào đã được tách?

- A. Cả state lẫn quyền AWS đã được ràng buộc theo tên workspace.
- B. State được tách theo workspace. Quyền AWS vẫn do credential và policy quyết định.
- C. Cả hai workspace luôn dùng cùng object state vì đều thuộc một bucket.

Chọn **B**. S3 backend dùng key chính cho workspace `default`. Workspace khác thêm `workspace_key_prefix` và tên workspace vào đường dẫn. Workspace là lựa chọn vị trí state, nên việc đổi tên ở CLI không làm STS cấp role môi trường khác. Với các môi trường có quyền và vòng phát hành khác nhau, đặt cấu hình root riêng để có backend và input rõ ràng, tái dùng module cho phần chung, rồi gắn mỗi pipeline với role chỉ chạm account và phạm vi state của môi trường đó. **Bài 8 — Nhiều account: Organizations, SCP** giải thích ranh giới account khi cần cách ly prod.

### 2.3 Đọc plan như quyết định phát hành

Bắt đầu từ phần danh tính và đích, nhất là khi chỉ định `-backend-config` lúc init. Kiểm account của phiên, Region của provider, bucket, key và workspace. Sau đó kiểm địa chỉ resource, ID thật và thuộc tính dự kiến đổi. Cùng một `main.tf` có thể phục vụ hai môi trường nên phải kiểm cả đích. Giới hạn người được tải state và file plan vì hai loại file này có thể giữ giá trị được che trên terminal.

Gắn phê duyệt với commit, môi trường và file đã lưu bằng `terraform plan -out=...`. Lập và duyệt lại khi Terraform báo file plan đã cũ hoặc có dấu hiệu AWS bị sửa giữa plan và apply. **Bài 25 — CI/CD không access key** đi tiếp từ đây với danh tính của runner.

Dùng `-detailed-exitcode` khi cần tự động phân biệt ba kết quả. Mã 0 là lượt plan thành công và không có diff, mã 2 là thành công và có diff, mã 1 là lỗi. Job tự động cần xử lý riêng mã 2 để đưa diff ra review. Nếu diff còn sau khi đã sửa HCL, đọc thuộc tính bị lệch để tìm giá trị mặc định của provider hoặc một lần sửa AWS xen giữa.

## 3. Con số và một phép tính thử

Ở US East (N. Virginia), S3 Standard có đơn giá PUT là 0,005 USD mỗi 1.000 request và GET là 0,0004 USD mỗi 1.000 request theo bảng giá tra 30/11/2026. Giả sử cả nhóm tạo đúng 2.500 yêu cầu thuộc nhóm PUT và 8.000 yêu cầu GET cho backend trong tháng. Đó là số request quan sát giả định từ S3, vì một lượt Terraform có thể gọi nhiều lần và còn có lockfile bên cạnh state.

```text
2.500 ÷ 1.000 × 0,005 USD = 0,0125 USD
8.000 ÷ 1.000 × 0,0004 USD = 0,0032 USD
Tiền hai nhóm request = 0,0157 USD
```

> **Suy luận.** Phép tính chỉ gồm hai nhóm request đã đếm. Versioning giữ các bản state và lockfile cũ nên còn có dung lượng, kể cả khi bạn chỉ thấy một state hiện hành. Tách số object lưu lại khỏi số lượt Terraform khi ước lượng. [Giá Amazon S3](https://aws.amazon.com/s3/pricing/)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Với giả định 100 request nhóm PUT/COPY/POST/LIST, 100 request GET và 10 KiB lưu trong một giờ, ước tính S3 là `100/1.000 × 0,005 + 100/1.000 × 0,0004 + (10/1.048.576) × 0,023/730 ≈ 0,00054 USD`. Với 20 request SQS Standard, phần queue ước tính 0 USD khi còn trong mức miễn phí 1 triệu request mỗi tháng, tức 20 × 0 USD. Giá tra ngày 30/11/2026 tại Virginia. [Giá S3](https://aws.amazon.com/s3/pricing/) · [Giá SQS](https://aws.amazon.com/sqs/pricing/)

### 4.1 Dựng chỗ giữ state và tạo tài nguyên ngoài Terraform

Dành 20–30 phút, dùng Bash, AWS CLI v2, Terraform từ 1.10 và `jq`. Dùng profile có quyền quản lý bucket backend và queue lab. Xác nhận account STS với sandbox đã chọn trước khi chạy các lệnh tạo. Dùng shell sạch nếu trước đó có credential override theo **Bài 3 — CLI, SDK và credential chain**.

```bash
export AWS_PROFILE=sandbox AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
aws sts get-caller-identity
```

```bash
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
SUFFIX="$(date -u +%Y%m%d%H%M%S)-$RANDOM"
BUCKET="hub24-$ACCOUNT-$SUFFIX"
KEY=dev/catalog/terraform.tfstate
QUEUE="hub24-subtitles-$SUFFIX"
WORK=$(mktemp -d /tmp/hub24-XXXXXX)
cd "$WORK" || exit 1

QUEUE_URL=$(aws sqs create-queue --queue-name "$QUEUE" \
  --attributes VisibilityTimeout=120,MaximumMessageSize=262144 \
  --query QueueUrl --output text) &&
  aws s3api create-bucket --bucket "$BUCKET" &&
  aws s3api put-bucket-versioning --bucket "$BUCKET" \
    --versioning-configuration Status=Enabled
export TF_VAR_queue_name="$QUEUE" TF_WORKSPACE=default
```

CLI tái hiện timeout 120 giây như ca Console. Lab ghi rõ cùng giới hạn tin nhắn ở AWS và HCL để diff tập trung vào timeout. Bucket mới đã có Block Public Access mặc định. AWS khuyên đợi 15 phút sau lần đầu bật versioning trước thao tác ghi hoặc xoá object. Trong thời gian chờ, đọc khối HCL dưới đây và dự đoán plan. [S3 — PutBucketVersioning](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutBucketVersioning.html)

```bash
sleep 900
```

### 4.2 Import đúng tên nhưng thử với cấu hình sai

Lưu khối HCL thành `main.tf`. Bản nháp bàn giao đặt rõ 30 giây, bằng giá trị mặc định của provider khi không khai báo trường này.

```hcl
terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
  backend "s3" {
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

variable "queue_name" {
  type = string
}

provider "aws" {
  region = "us-east-1"
}

resource "aws_sqs_queue" "jobs" {
  name                       = var.queue_name
  max_message_size           = 262144
  visibility_timeout_seconds = 30
}
```

Init rồi import queue bằng URL đã trả từ AWS. Đọc hiện trạng trực tiếp để có mốc so với plan, và dừng trước apply.

```bash
terraform init -backend-config="bucket=$BUCKET" -backend-config="key=$KEY" &&
  terraform import -lock-timeout=30s aws_sqs_queue.jobs "$QUEUE_URL" &&
  terraform state list &&
  aws sqs get-queue-attributes --queue-url "$QUEUE_URL" \
    --attribute-names VisibilityTimeout --query Attributes.VisibilityTimeout --output text &&
  terraform plan -lock-timeout=30s -detailed-exitcode
PLAN_CODE=$?
printf 'Mã thoát: %s\n' "$PLAN_CODE"
```

Ở AWS bạn cần thấy 120. Trong plan, tìm địa chỉ queue, dấu cập nhật tại chỗ và thuộc tính đề nghị đổi. Điều gì cần sửa để nhận bàn giao mà giữ thời hạn hiện tại?

```text
# Minh hoạ cấu trúc — giá trị là ví dụ, chưa chạy thật
~ visibility_timeout_seconds = 120 -> 30
```

<details>
<summary>Lời giải sau khi đã đọc plan</summary>

Đặt `visibility_timeout_seconds = 120` trong `main.tf` rồi lập plan mới trên cùng backend. Mã 0 cho biết plan không có diff. Câu lệnh đọc AWS đối chiếu rằng queue vẫn giữ 120 giây.

```bash
terraform plan -lock-timeout=30s -detailed-exitcode
PLAN_CODE=$?
printf 'Mã thoát: %s\n' "$PLAN_CODE"
aws sqs get-queue-attributes --queue-url "$QUEUE_URL" \
  --attribute-names VisibilityTimeout --query Attributes.VisibilityTimeout --output text
```

</details>

> **Chưa đo.** Lab dự kiến chuyển từ mã 2 sang 0, chưa chạy trên AWS thật. Nếu vẫn còn diff, đọc thuộc tính cụ thể trước khi tiếp tục.

### 4.3 Dọn theo thứ tự tài nguyên rồi tới backend

Chỉ xác nhận destroy nếu plan dọn đúng queue của bài. Chờ destroy thành công rồi xoá các phiên bản và delete marker trong bucket. Nếu dừng trước khi import, dọn queue theo URL bằng `aws sqs delete-queue --queue-url "$QUEUE_URL"` trước khi dọn bucket.

```bash
terraform destroy -lock-timeout=30s
```

```bash
aws s3api list-object-versions --bucket "$BUCKET" --output json > versions.json &&
  jq '{Objects: ((.Versions // []) + (.DeleteMarkers // []) |
    map({Key, VersionId})), Quiet: false}' versions.json > delete.json &&
  if jq -e '.Objects | length > 0' delete.json >/dev/null; then
    aws s3api delete-objects --bucket "$BUCKET" --delete file://delete.json > result.json &&
      jq -e '(.Errors // []) | length == 0' result.json
  fi &&
  aws s3api delete-bucket --bucket "$BUCKET" &&
  cd /tmp &&
  rm -rf -- "$WORK"
unset TF_VAR_queue_name TF_WORKSPACE
```

## 5. Tự kiểm

**1. Vì sao import đúng ID vẫn dẫn đến plan cập nhật ngay sau đó?**

<details>
<summary>Đáp án</summary>

Import lưu quan hệ giữa một địa chỉ và tài nguyên thật. Cấu hình vẫn mô tả giá trị mong muốn. Khi giá trị đó khác cái provider đọc từ AWS, plan đề nghị đưa tài nguyên về cấu hình.

</details>

**2. Vì sao hai pipeline cùng bật khoá S3 vẫn có thể lần lượt ghi đè cùng queue ngoài ý muốn?**

<details>
<summary>Đáp án</summary>

Nếu chúng dùng hai state key, chúng giữ hai lockfile riêng. Khoá ràng buộc lượt thao tác trên state, còn việc duy nhất một root được quản lý queue phải do phân chia ownership và quyền AWS đảm bảo.

</details>

**3. Vì sao phê duyệt một plan theo commit chưa đủ nếu job apply tự lập plan mới?**

<details>
<summary>Đáp án</summary>

Tài nguyên hiện hành, state và input có thể đổi dù commit giống hệt. Người duyệt cần biết plan nào, tài khoản nào và backend nào sẽ được dùng. Khi plan đã lưu không còn áp dụng được, gửi lại plan mới để review.

</details>

**Ôn lại — Bài 16. Vì sao xoá key thường trong bucket versioning chưa làm trống bucket backend?**

<details>
<summary>Đáp án</summary>

Xoá thông thường đặt delete marker lên key. Các phiên bản cũ còn lưu và admin phải xoá từng bản cùng marker trước khi xoá bucket.

</details>

## 6. Đi sâu

- [[devops-02-terraform]] — Đọc khi cần viết module, biến và output để tái dùng giữa các root.
- [[ch3-06-operations-iac]] — Đọc khi muốn so quy trình phát hiện drift và thay đổi của Terraform với CloudFormation.
- [[14-storage-design]] — Đọc khi thiết kế bucket state và cần quyết định chính sách giữ các phiên bản cũ.

→ **Bài 25 — CI/CD không access key** — Sau khi gắn đúng root với đúng môi trường, cho runner nhận phiên AWS ngay trong lượt chạy.
