# Bài 3 — CLI, SDK và credential chain

## 1. Tình huống

`Unexpected AWS account: got 111122223333, expected 444455556666` hiện trong terminal khi job `export-check` tự kiểm tra danh tính trước khi đọc kho báo cáo. Ngay trước đó, `aws sso login --profile sandbox` vừa báo đăng nhập thành công. Job chọn profile qua `AWS_PROFILE`, còn shell đang giữ ba biến credential từ ca trực ở một sandbox khác. Phiên cũ vẫn còn hạn nên STS trả account của phiên đó và job dừng. Vì sao lần đăng nhập thành công vừa rồi chưa quyết định danh tính ký request?

## ⏸ Dừng lại — đoán trước

Job chọn profile bằng biến `AWS_PROFILE=sandbox` rồi gọi `aws sts get-caller-identity`. Bạn kiểm gì trước?

- A. Đăng nhập Identity Center thêm một lần nữa rồi chạy lại nguyên lệnh.
- B. Kiểm nguồn credential mà lệnh vừa chọn, sau đó so kết quả với lần chỉ định `--profile sandbox`.
- C. Đổi Region của dịch vụ cho trùng Region đăng nhập Identity Center.
- D. Tăng số lượt retry cho lời gọi STS.

## 2. Cơ chế

### 2.1 Profile chỉ định một cấu hình, credential chain quyết định ai ký

Chọn **B**. Credential là vật liệu để CLI hoặc SDK ký lời gọi. Một bộ tạm thời gồm access key ID, secret access key và session token. Ba giá trị phải thuộc cùng phiên. Còn profile là một cấu hình có tên trên máy, trong đó bạn chọn Region mặc định và cách lấy credential. Đăng nhập Identity Center chuẩn bị phiên đăng nhập để nguồn SSO có thể lấy credential. Nó không đổi các biến mà shell đã truyền sang tiến trình chạy job.

Mỗi ứng viên có thể cung cấp credential được gọi là một **provider**. Credential chain là thứ tự client thử các provider. Trong chế độ mặc định, CLI thấy bộ biến môi trường đầy đủ thì chọn bộ đó trước khi tìm nguồn SSO trong profile. Việc bộ đó thuộc tài khoản nào chỉ lộ ra khi AWS nhận request. Nếu AWS từ chối bộ đã được chọn vì hết hạn, lỗi về cho lời gọi. Chain không dùng phản hồi đó để tự chuyển sang một profile khác.

> **Nguồn.** Tài liệu IAM mô tả cả hai đường trong ca này. CLI ưu tiên credential từ môi trường khi gọi mặc định. Chỉ định `--profile` trên lệnh bỏ qua provider lấy credential trực tiếp từ môi trường. `AWS_PROFILE` chọn profile mặc định và vẫn để provider môi trường tham gia. [Dùng credential tạm thời](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html) · [Tệp cấu hình CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-files.html)

Dùng thứ tự sau để khoanh vùng CLI v2. Trước hết đọc tham số lệnh để biết profile nào được chọn. Nếu không chỉ định `--profile`, kiểm credential môi trường trước. Các nguồn dựa trên cấu hình gồm assume role, web identity và Identity Center, rồi credential từ tệp dùng chung, tiến trình lấy credential và giá trị trong tệp config. Ở cuối danh sách là credential của container và instance profile EC2. Một profile assume role còn có thể chỉ định nguồn riêng để lấy phiên role. Khi lần lỗi, đọc đúng loại provider của profile thay vì tìm access key cạnh mọi tên profile. [Thứ tự cấu hình và credential của AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-configure.html)

<step-flow>
<svg viewBox="0 0 500 260" role="img" aria-labelledby="hub03-a-t hub03-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub03-a-t">Hai lần chọn credential trong cùng terminal</title>
<desc id="hub03-a-d">Cùng lệnh STS có thể nhận credential từ môi trường hoặc từ Identity Center. Cờ profile tường minh chuyển đường chọn sang profile sandbox.</desc>
<defs><marker id="hub03-a-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g data-step="1"><g stroke="currentColor"><rect x="154" y="12" width="192" height="48" rx="8" fill="#3b82f6" fill-opacity="0.15"/><rect x="25" y="104" width="196" height="48" rx="8" fill="#f59e0b" fill-opacity="0.15"/><rect x="279" y="104" width="196" height="48" rx="8" fill="#10b981" fill-opacity="0.15"/><rect x="141" y="210" width="218" height="42" rx="8" fill="#3b82f6" fill-opacity="0.15"/></g><g text-anchor="middle"><text x="250" y="42">Lệnh AWS CLI</text><text x="123" y="134">Biến credential</text><text x="377" y="134">Profile sandbox · SSO</text><text x="250" y="237">STS GetCallerIdentity</text></g></g>
<g data-step="2" data-until="2"><g stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#hub03-a-arr)"><path d="M192 60 L126 101"/><path d="M123 152 V229 H138"/></g><text x="25" y="89">AWS_PROFILE</text><text x="25" y="188">Phiên cũ</text></g>
<g data-step="3"><g stroke="currentColor" stroke-width="2" fill="none" marker-end="url(#hub03-a-arr)"><path d="M308 60 L374 101"/><path d="M377 152 V229 H362"/></g><text x="371" y="89">--profile</text><text x="390" y="188">Phiên SSO</text></g>
</svg>
<step-note data-step="1">Mỗi lệnh mới tự phân giải credential. Tên sandbox và bộ biến từ lần trực hôm qua cùng có mặt.</step-note>
<step-note data-step="2">Chọn profile mặc định qua môi trường vẫn để CLI xét bộ credential trực tiếp trước. Do phiên cũ còn hạn, STS có thể trả về một danh tính hợp lệ ở account khác.</step-note>
<step-note data-step="3">Thêm <code>--profile sandbox</code> đổi cách CLI chọn credential trong lần gọi này. Dùng lại cùng API để cô lập phần vừa thay.</step-note>
</step-flow>

Hai phép kiểm trả lời hai câu khác nhau. `aws configure list` cho biết kiểu nguồn và nơi CLI tìm thấy cấu hình, chẳng hạn `env` hay `sso`. Nó có thể hiển thị phần cuối của key, nên đọc tại chỗ. `aws sts get-caller-identity` nhờ chính AWS xác nhận danh tính đã ký request. Dùng kết quả STS so với account dự kiến và ARN role, vì hai role trong cùng account vẫn có quyền khác nhau. Nếu SDK là bên gặp lỗi, thực hiện phép kiểm qua chính SDK với cùng cách tạo client.

SDK cũng có chain, nhưng cần đọc đúng tài liệu của ngôn ngữ và phiên bản đang chạy. Chẳng hạn một client Node.js được khởi tạo với `credentials` tường minh sẽ dùng nguồn do chương trình chọn. Provider mặc định của Node.js v3 đang bỏ qua nguồn trực tiếp từ môi trường khi đã chọn profile, kể cả qua `AWS_PROFILE` (mã nguồn tra ngày 30/11/2026). Ca mở bài vì thế cần kiểm lại từ tiến trình Node.js nếu job dùng SDK. [Mã nguồn provider Node.js](https://github.com/aws/aws-sdk-js-v3/blob/main/packages-internal/credential-provider-node/src/defaultProvider.ts) Dùng profile SSO trên laptop và để SDK lấy phiên của workload khi chạy trên AWS. Xem **Bài 6 — Role và STS** để hiểu quá trình cấp phiên. [Provider theo từng SDK](https://docs.aws.amazon.com/sdkref/latest/guide/standardized-credentials.html) · [AWS SDK for JavaScript v3 trên Node.js](https://docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/setting-credentials-node.html)

### 2.2 Đăng nhập SSO và chọn nơi gửi request

`aws configure sso` ghi cấu hình cục bộ. Phần `sso-session` giữ thông tin để đăng nhập vào Identity Center, gồm URL và Region nơi Identity Center được cấu hình. Phần profile trỏ đến session đó và chọn account, role cùng Region mặc định cho API dịch vụ. Một session đăng nhập có thể phục vụ nhiều profile trong phạm vi các account và role được cấp. Vì vậy cùng người đăng nhập vẫn có thể ký bằng hai role khác nhau, tuỳ profile dùng cho lần gọi. [Cấu hình Identity Center cho CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html)

`aws sso login --profile sandbox` lấy hoặc làm mới token đăng nhập và lưu vào cache cục bộ. Khi một lệnh chọn provider SSO, CLI dùng phiên này để lấy credential tạm cho account và role trong profile. Với cấu hình `sso-session` được khuyến nghị, CLI có thể làm mới credential dịch vụ trong khi phiên đăng nhập còn sử dụng được. Khi cần đăng nhập tương tác lại, gọi `sso login`. Dùng STS sau bước đó để chốt danh tính đã chọn. Lúc kiểm lỗi, ghi profile và ARN đã nhận, còn key và token giữ trong kho của client.

Như ở **Bài 1 — AWS là một đống API**, CLI thường chọn endpoint theo dịch vụ và Region của lời gọi. `--region` thay Region cho một lần gọi. `--endpoint-url` thay địa chỉ cho lần gọi đó và ưu tiên hơn endpoint cấu hình qua môi trường hoặc profile. Với bài lab chạy tài khoản thật, có thể đặt `AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true` để bỏ các endpoint cấu hình sẵn và giữ lệnh không có `--endpoint-url`. Cờ tường minh vẫn được dùng nếu bạn đưa vào lệnh. Khi tự dựng dịch vụ mô phỏng cục bộ ở buổi khác, chỉ override ở tiến trình lab và dùng credential thử nghiệm riêng. [Thứ tự cấu hình endpoint CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-endpoints.html)

#### ⏸ Dừng lại — đoán trước

Lệnh có đúng profile SSO, nhưng được thêm `--endpoint-url http://127.0.0.1:4566`. Không có dịch vụ chạy cổng đó. `aws sts get-caller-identity` báo không kết nối được. Bạn thay gì trước?

- A. Bỏ `--endpoint-url` rồi chạy lại với cùng profile.
- B. Đăng nhập lại và giữ nguyên URL.
- C. Thêm quyền `sts:GetCallerIdentity` vào role.

Chọn **A**. CLI gửi request tới địa chỉ loopback đã chỉ định. Đổi phiên đăng nhập vẫn giữ URL đó. Khi bỏ cờ và chạy lại trên endpoint AWS, bạn mới dùng phản hồi STS làm bằng chứng về danh tính AWS. Nếu có service mô phỏng lắng nghe tại đó, JSON nó trả về mô tả hành vi của service mô phỏng.

> **Suy luận.** Hai trục phân giải độc lập giúp chọn phép thử. Sai account trong phản hồi STS từ endpoint AWS thì đổi cách lấy credential. Sai địa chỉ trong lỗi kết nối thì giữ nguyên profile và kiểm cấu hình endpoint trước.

### 2.3 Kết quả CLI đi qua mấy lớp trước khi vào script

Một API danh sách có thể chia dữ liệu thành nhiều trang. Theo mặc định CLI theo token để gom các trang với command hỗ trợ tự phân trang. Sau khi nhận dữ liệu, `--query` chạy biểu thức JMESPath để chọn trường. Ví dụ STS trả `Account`, `Arn` và `UserId`, nhưng bước kiểm account chỉ cần hai trường đầu. Nếu service hỗ trợ bộ lọc phía máy chủ, dùng bộ lọc đó để giới hạn dữ liệu được gửi về. Dùng `--query` để lấy đúng hình dạng mà script sẽ đọc.

Với `--output json`, CLI áp dụng query trên cấu trúc kết quả đã gom. Với `--output text`, CLI có thể áp dụng query theo từng trang. Do đó chọn phần tử đầu bằng `Items[0]` khi dùng text có thể sinh một dòng cho mỗi trang. Khi viết script cần đúng một bản ghi, giữ JSON và dùng `jq -e` để giá trị `false` hoặc `null` trả mã lỗi. Giữ `set -o pipefail` trong Bash để lỗi ở vế CLI cũng làm ống lệnh thất bại. [Bộ lọc và kiểu đầu ra của CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-filter.html)

**Pager** là chương trình hiển thị đầu ra, ví dụ `less`. Nó nằm sau phần tải dữ liệu, nên `--no-cli-pager` giúp script nhận kết quả trực tiếp mà vẫn lấy các trang theo mặc định. Cờ `--no-paginate` lại giới hạn lệnh vào lần gọi API đầu. Nếu một file kiểm kê chỉ có các tài nguyên đầu danh sách, đọc hai cờ này trước khi sửa biểu thức lọc. Dùng `--page-size` với lệnh hỗ trợ khi cần điều chỉnh kích cỡ mỗi lời gọi. [Phân trang và pager trong CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-usage-pagination.html)

<svg viewBox="0 0 500 318" role="img" aria-labelledby="hub03-b-t hub03-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub03-b-t">Ranh giới giữa trang API và pager</title>
<desc id="hub03-b-d">Hai trang API được gom thành một kết quả JSON. Từ đó đầu ra có thể qua pager khi xem tay hoặc đi thẳng vào jq trong script.</desc>
<defs><marker id="hub03-b-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" fill="none" marker-end="url(#hub03-b-arr)"><path d="M180 53 H314"/><path d="M116 81 V112 L221 149"/><path d="M384 81 V112 L279 149"/><path d="M219 203 L130 252"/><path d="M281 203 L370 252"/></g>
<g stroke="currentColor"><rect x="52" y="25" width="128" height="56" rx="8" fill="#3b82f6" fill-opacity="0.15"/><rect x="320" y="25" width="128" height="56" rx="8" fill="#3b82f6" fill-opacity="0.15"/><rect x="153" y="154" width="194" height="49" rx="8" fill="#10b981" fill-opacity="0.15"/><rect x="33" y="257" width="174" height="48" rx="8" fill="#8b5cf6" fill-opacity="0.15"/><rect x="293" y="257" width="174" height="48" rx="8" fill="#8b5cf6" fill-opacity="0.15"/></g>
<g text-anchor="middle"><text x="116" y="58">Trang API 1</text><text x="384" y="58">Trang API 2</text><text x="250" y="42">token</text><text x="250" y="184">JSON sau --query</text><text x="120" y="286">Pager khi xem tay</text><text x="380" y="286">jq trong script</text><text x="405" y="226">--no-cli-pager</text></g>
</svg>

Retry nằm ở lớp gọi API. Ví dụ một trang đã về và lời gọi trang tiếp theo gặp throttling, tức dịch vụ giới hạn tần suất, thì client có thể thử lại lời gọi trang thứ hai. Tăng retry làm thay đổi ngân sách số lượt gọi, không làm đổi account hay khôi phục trang đã bị bỏ qua bằng `--no-paginate`. Với script đặt thời hạn chạy, cấu hình retry có chủ ý rồi đo thời gian thực tế. Thời gian chờ mỗi lần còn phụ thuộc timeout kết nối, thời gian nhận phản hồi và khoảng đợi giữa hai lần. Xem **Bài 29 — Quota và throttling** khi cần thiết kế backoff cho cả job. [Các chế độ retry của AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-retries.html)

## 3. Con số và một phép tính thử

Theo tài liệu CLI v2 tra ngày 30/11/2026, chế độ `standard` mặc định cho phép **2 lần thử lại**, tức **3 lượt tính cả lượt đầu**. Giả sử command cần hai trang, trang đầu trả dữ liệu ngay, còn trang sau trả lỗi thuộc loại có thể retry hai lần rồi thành công. Phép đếm cần làm trên từng lời gọi API.

```text
Trang 1: 1 lượt gọi ban đầu
Trang 2: 1 lượt gọi ban đầu + 2 lượt retry = 3 lượt
Tổng: 1 + 3 = 4 lượt gọi API dữ liệu cho 2 trang
```

> **Nguồn.** `max_attempts` tính cả lượt ban đầu. Với `AWS_MAX_ATTEMPTS=2`, trang thứ hai trong kịch bản trên dừng sau lượt thứ hai nếu vẫn lỗi. Số lượt này chỉ tính API dữ liệu, chưa tính các lời gọi để lấy credential. [Retry trong CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-retries.html)

Một log ghi bốn lượt gọi chưa đủ để kết luận CLI retry ba lần. Để đo, ghép các lượt theo API và trang, rồi đếm số phản hồi lỗi trước khi trang đó thành công. Trong ca tài khoản bị lệch ở đầu bài, lời gọi STS có thể thành công ngay lần đầu và trả account sai kỳ vọng. Khi đó chênh lệch nằm ở danh tính, dù thống kê retry trông hoàn toàn bình thường.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn** trước khi làm lab. Chi phí ước tính **0 USD**, gồm đăng nhập Identity Center và các lần gọi STS, cả hai đều có giá bổ sung 0 USD theo AWS ngày 30/11/2026. `0 USD (SSO) + 3 × 0 USD (STS) = 0 USD`. Lab dùng assignment sandbox đã có và không dựng tài nguyên AWS. [AWS — Chi phí IAM, Identity Center và STS](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html#intro-cost)

### 4.1 Chuẩn bị hai profile trong một Bash riêng

Dành 20–30 phút trên Linux hoặc macOS với AWS CLI v2, Bash và `jq`. Chuẩn bị hai assignment Identity Center ở hai account sandbox, một account đích và một account từng dùng trước đó. Mở Bash riêng để đặt cấu hình và cache của CLI trong một home tạm. Nếu máy cần proxy hoặc CA riêng, giữ các biến kết nối cần thiết.

```bash
bash
```

Trong shell lab, tạo hai profile theo hướng dẫn của wizard. Chọn hai account khác nhau, dùng hai tên session riêng và giữ scope mặc định `sso:account:access`. Chọn `us-east-1` cho API dịch vụ ở cả hai profile. Region của Identity Center lấy theo cổng đăng nhập.

```bash
set +x
LAB_HOME=$(mktemp -d "${TMPDIR:-/tmp}/hub03-XXXXXXXX") || exit 1
export HOME="$LAB_HOME"
trap 'rm -rf -- "${LAB_HOME:?}"' EXIT
export AWS_CONFIG_FILE="$LAB_HOME/config"
export AWS_SHARED_CREDENTIALS_FILE="$LAB_HOME/credentials"
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
unset AWS_PROFILE AWS_DEFAULT_PROFILE AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
unset AWS_SESSION_TOKEN AWS_SECURITY_TOKEN AWS_ROLE_ARN AWS_WEB_IDENTITY_TOKEN_FILE
set -o pipefail
LAB_PROFILE="${LAB_HOME##*/}"
PREVIOUS_PROFILE="$LAB_PROFILE-previous"
aws configure sso --profile "$LAB_PROFILE"
aws configure sso --profile "$PREVIOUS_PROFILE"
```

Lấy ID mong đợi và ID cũ trực tiếp từ hai profile. Nếu phép kiểm cuối báo lỗi, chỉnh cấu hình trước khi diễn lại sự cố.

```bash
EXPECTED_ACCOUNT=$(aws configure get sso_account_id --profile "$LAB_PROFILE")
PREVIOUS_ACCOUNT=$(aws configure get sso_account_id --profile "$PREVIOUS_PROFILE")
test -n "$EXPECTED_ACCOUNT" && test -n "$PREVIOUS_ACCOUNT" &&
  test "$EXPECTED_ACCOUNT" != "$PREVIOUS_ACCOUNT" || exit 1
```

### 4.2 Tái hiện phiên cũ còn sống trong terminal

Đăng nhập profile cũ rồi lấy bộ credential tạm qua `export-credentials`. `jq` chuyển ba trường thành một dòng để Bash đọc thẳng vào các biến, không ghi file hay in giá trị. Giữ shell lab tắt trace. Sau đó đăng nhập vào profile đích như trong tình huống. [Lệnh export-credentials](https://docs.aws.amazon.com/cli/latest/reference/configure/export-credentials.html)

```bash
aws sso login --profile "$PREVIOUS_PROFILE" || exit 1
IFS=$'\t' read -r AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN < <(
  aws configure export-credentials --profile "$PREVIOUS_PROFILE" --format process |
    jq -er '[.AccessKeyId, .SecretAccessKey, .SessionToken]
      | select(all(.[]; type == "string" and length > 0)) | @tsv'
) || exit 1
export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
export AWS_PROFILE="$LAB_PROFILE"
aws sso login --profile "$LAB_PROFILE" || exit 1
```

Chạy phép kiểm của job. STS trả JSON, còn `jq` báo lỗi khi lệch account. Đối chiếu ARN và ID nhận được với hai profile.

```bash
aws sts get-caller-identity --region us-east-1 --no-cli-pager \
  --query '{Account:Account,Arn:Arn}' --output json |
  tee "$LAB_HOME/identity.json" |
  jq -er --arg account "$EXPECTED_ACCOUNT" '
    if .Account == $account then .Arn
    else "Unexpected AWS account: got \(.Account), expected \($account)\n" | halt_error(1)
    end'
jq . "$LAB_HOME/identity.json"
printf 'Account đích: %s\nAccount của profile cũ: %s\n' \
  "$EXPECTED_ACCOUNT" "$PREVIOUS_ACCOUNT"
```

### 4.3 Sửa, kiểm lại và thoát phiên lab

<details>
<summary>Mở sau khi đã xác định nguồn ký</summary>

Hai biến thể dưới đây giữ nguyên Region. Lượt đầu dùng cờ `--profile` trong khi bộ credential cũ vẫn hiện diện. Lượt sau gỡ cả ba biến để lệnh dùng `AWS_PROFILE` cũng chọn SSO. Cả hai phải qua cùng phép kiểm account.

```bash
aws sts get-caller-identity --profile "$LAB_PROFILE" --region us-east-1 \
  --no-cli-pager --query '{Account:Account,Arn:Arn}' --output json |
  jq -e --arg account "$EXPECTED_ACCOUNT" '.Account == $account'

unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
aws sts get-caller-identity --region us-east-1 \
  --no-cli-pager --query '{Account:Account,Arn:Arn}' --output json |
  jq -e --arg account "$EXPECTED_ACCOUNT" '.Account == $account'
```

</details>

Dọn cả khi bạn dừng trước lời giải. `sso logout` dọn cache của home tạm, rồi `exit` chạy trap xoá thư mục lab. [Lệnh sso logout](https://docs.aws.amazon.com/cli/latest/reference/sso/logout.html)

```bash
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
aws sso logout --no-cli-pager
exit
```

## 5. Tự kiểm

**1. Vì sao login vào sandbox thành công mà `AWS_PROFILE=sandbox aws sts get-caller-identity` vẫn có thể trả account khác?**

<details>
<summary>Đáp án</summary>

Login chuẩn bị phiên cho provider SSO, còn biến `AWS_PROFILE` chọn profile mặc định. Khi bộ credential môi trường được xét trước và vẫn còn hiệu lực, chính bộ đó ký lời gọi. Xem nguồn trong `configure list` rồi dùng STS để đối chiếu danh tính. Chỉ định `--profile sandbox` ở lần thử đối chứng.

</details>

**2. Vì sao `--region us-east-1` không khắc phục kết nối tới `127.0.0.1` khi lệnh vẫn có `--endpoint-url`?**

<details>
<summary>Đáp án</summary>

Địa chỉ đích đã được chọn tường minh. Region vẫn là đầu vào của client, nhưng URL truyền trên lệnh quyết định nơi nó gửi request. Giữ profile, bỏ override rồi kiểm STS trên endpoint mặc định của dịch vụ.

</details>

**3. Vì sao dùng `--no-paginate` để tắt `less` có thể làm số dòng kiểm kê giảm?**

<details>
<summary>Đáp án</summary>

Cờ đó dừng việc theo token của API sau trang đầu. Để bỏ chương trình hiển thị mà giữ dữ liệu các trang, dùng `--no-cli-pager`. Nếu script cần xử lý cấu trúc kết quả chung, dùng JSON rồi kiểm bằng `jq`.

</details>

**Ôn lại — Bài 2. Vì sao ứng dụng trên máy cá nhân dùng profile Identity Center thay vì tạo access key cho root?**

<details>
<summary>Đáp án</summary>

Profile Identity Center lấy phiên tạm theo assignment của người dùng, giảm quyền và giới hạn thời gian so với thông tin xác thực root. Root dành cho tác vụ cần root và được bảo vệ bằng MFA. Dùng account sandbox và kiểm lại account bằng STS trước khi chạy lệnh thao tác tài nguyên.

</details>

## 6. Đi sâu

- [[03-iam]] — Đọc phần role và credential tạm thời khi cần nhận diện thành phần nào trong một phiên dùng để xác thực.
- [[ch3-01-iam-deep-dive]] — Đọc khi profile chọn đúng account nhưng lời gọi lấy phiên role vẫn thất bại, để lần lại trust và quyền.
- [[10-iam-advanced]] — Đọc khi cần theo dõi một phiên qua hai account và đối chiếu quyền của phía xin phiên với phía cấp.

→ **Bài 4 — Mô hình chi phí** — Sau khi đã chốt ai gọi và gọi vào đâu, hãy tính phần sử dụng mà từng đường gọi có thể đưa lên hoá đơn.
