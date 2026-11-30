# Bài 30 — Secrets và KMS trong code

## 1. Tình huống

Trong bản nhận xét PR của đài phát thanh, một reviewer khoanh vào biểu đồ của `cue-publisher`. Từ 06:20, tiến trình lâu đời nhất bắt đầu nhận 401 khi gửi lịch phát, còn tiến trình khởi động lúc 06:21 vẫn gửi được. Hai tiến trình dùng cùng một bản build và cùng một tên secret. Đội tích hợp ghi lại một lần thay token trước giờ lên sóng. Bạn sẽ đo gì để phân biệt một lượt thay token bị lỗi với một tiến trình giữ nhầm token?

## ⏸ Dừng lại — đoán trước

Bạn có thể chạy một phép thử trước khi can thiệp vào hai tiến trình. Bạn chọn gì?

- A. Đối chiếu version mà mỗi tiến trình đang dùng với version hiện hành, rồi dùng version hiện hành gọi thử một thao tác đọc của đích tích hợp.
- B. Chạy lại bước kiểm tra của workflow rotation bằng version đang chờ, rồi dùng kết quả của bước đó để đánh giá cả hai tiến trình.
- C. Chuyển nhãn hiện hành về version trước để kiểm tra liệu đích tích hợp còn chấp nhận token cũ hay không.

## 2. Cơ chế

### 2.1 Một tên secret, hai version và hai nơi phải đổi

Chọn **A**. Khi tải secret, ghi `VersionId` và giờ nạp vào cache, giữ token ngoài log. Một lượt thử độc lập tại đích cho biết bản hiện hành dùng được, còn ID trong log chỉ ra tiến trình báo lỗi đang cầm bản nào.

Secrets Manager lưu các **version**, tức những giá trị riêng biệt dưới cùng tên secret, và gắn nhãn để caller chọn version theo vai trò. `GetSecretValue` mặc định trả version có nhãn `AWSCURRENT`. Khi chuyển nhãn đó sang bản mới, bản vừa mất nhãn hiện hành nhận `AWSPREVIOUS`. Đổi nhãn chỉ ảnh hưởng lần đọc AWS tiếp theo, nên hai tiến trình cùng tên secret vẫn có thể gửi khác token.

> **Nguồn.** Secrets Manager chọn `AWSCURRENT` theo mặc định. Khi API chuyển nhãn `AWSCURRENT`, dịch vụ tự chuyển `AWSPREVIOUS` sang version vừa mất nhãn hiện hành. [Versions in a secret](https://docs.aws.amazon.com/secretsmanager/latest/userguide/whats-in-a-secret.html) · [UpdateSecretVersionStage](https://docs.aws.amazon.com/secretsmanager/latest/apireference/API_UpdateSecretVersionStage.html)

Một lần **rotation** đổi credential cả ở nơi lưu và ở nơi kiểm credential. Với rotation dùng Lambda, `createSecret` chuẩn bị giá trị mới và đặt nhãn `AWSPENDING`. `setSecret` áp credential mới vào hệ thống đích. `testSecret` dùng bản đang chờ để thử kết nối hoặc thực hiện một thao tác phù hợp. Khi lần thử thành công, `finishSecret` chuyển nhãn hiện hành để lượt nạp tiếp theo nhận giá trị mới. Lab làm tay phần chuyển version và kiểm đích để thấy ranh giới giữa hai lần đổi.

<step-flow>
<svg viewBox="0 0 500 244" role="img" aria-labelledby="hub30-rot-t hub30-rot-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub30-rot-t">Trạng thái hai token qua lần đổi</title>
<desc id="hub30-rot-d">Hai cột là hai version. Ba hàng cho biết nhãn trong AWS, token được đích nhận và token worker cũ đang giữ.</desc>
<defs><marker id="hub30-rot-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/></marker></defs>
<rect x="172" y="38" width="145" height="178" rx="8" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/>
<rect x="330" y="38" width="145" height="178" rx="8" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/>
<text x="244" y="65" text-anchor="middle" font-size="15" fill="currentColor">Token cũ</text>
<text x="403" y="65" text-anchor="middle" font-size="15" fill="currentColor">Token mới</text>
<text x="85" y="110" text-anchor="middle" font-size="15" fill="currentColor">Nhãn ở AWS</text>
<text x="85" y="158" text-anchor="middle" font-size="15" fill="currentColor">Đích chấp nhận</text>
<text x="85" y="201" text-anchor="middle" font-size="15" fill="currentColor">Worker cũ giữ</text>
<path d="M175 122H472" fill="none" stroke="#3b82f6" stroke-width="2"/>
<path d="M175 170H472" fill="none" stroke="#3b82f6" stroke-width="2"/>
<g data-step="1" data-until="2"><text x="244" y="110" text-anchor="middle" font-size="15" fill="currentColor">AWSCURRENT</text></g>
<g data-step="1" data-until="3"><text x="244" y="158" text-anchor="middle" font-size="15" fill="currentColor">Có</text></g>
<g data-step="1"><text x="244" y="201" text-anchor="middle" font-size="15" fill="currentColor">Đang giữ</text></g>
<g data-step="2" data-until="2"><text x="403" y="110" text-anchor="middle" font-size="15" fill="currentColor">AWSPENDING</text></g>
<g data-step="2"><text x="403" y="158" text-anchor="middle" font-size="15" fill="currentColor">Có</text></g>
<g data-step="3"><text x="244" y="110" text-anchor="middle" font-size="15" fill="currentColor">AWSPREVIOUS</text><text x="403" y="110" text-anchor="middle" font-size="15" fill="currentColor">AWSCURRENT</text></g>
<g data-step="4"><rect x="191" y="134" width="107" height="34" rx="8" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/><text x="244" y="157" text-anchor="middle" font-size="15" fill="currentColor">Đã thu hồi</text></g>
</svg>
<step-note data-step="1">Worker đã sao chép token khỏi AWS vào bộ nhớ riêng.</step-note>
<step-note data-step="2">Đích chấp nhận token mới trong lúc token cũ còn phục vụ.</step-note>
<step-note data-step="3">Lần đọc mới đổi version, cache vẫn giữ token cũ.</step-note>
<step-note data-step="4">Sau khi thu hồi, worker còn giữ token cũ sẽ bị đích từ chối.</step-note>
</step-flow>

Nếu đích cho phép hai token cùng tồn tại, đội có thể cấp token mới, thử, chuyển nhãn, chờ worker nạp lại rồi mới thu hồi token cũ. Nếu worker làm mới cache mỗi 60 giây rồi đợi lượt gửi đang chạy kết thúc, khoảng chờ phải bao phủ cả hai mốc. Với đích chỉ giữ một mật khẩu, bước áp mật khẩu mới đã có thể làm bản cũ hết hiệu lực trước khi chuyển nhãn. Khi đó cần thiết kế lại nhịp chuyển hoặc chấp nhận một cửa sổ gián đoạn có kiểm thử.

Trong `cue-publisher`, khi bản mới đã qua phép thử, cho worker bỏ cache và nạp lại một lần có giới hạn. Ghi version và kết quả gửi kế tiếp. Xem **Bài 20 — SQS và SNS** trước khi cho tác vụ gửi lại và **Bài 29 — Quota và throttling** khi chính lời gọi AWS bị giới hạn.

Khi muốn quay lại, kiểm xem đích còn chấp nhận token cũ hay không. `AWSPREVIOUS` giữ giá trị trước đó, còn thu hồi token là việc ở hệ thống đích.

> **Nguồn.** Với rotation bằng Lambda, AWS mô tả từng bước tạo, áp lên đích, thử và chuyển nhãn. Cách duy trì hai token ở trên là thiết kế của nhóm vận hành, phụ thuộc khả năng của đích. [Lambda rotation functions](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotate-secrets_lambda-functions.html)

### 2.2 Chọn nơi lưu theo vòng đời của giá trị

Parameter Store đưa cấu hình ra khỏi bản build: tên kênh phát dùng `String`, mã cấu hình nhạy cảm do bên khác quản lý có thể dùng `SecureString`. Khi lấy `SecureString` với yêu cầu giải mã, caller cần quyền phù hợp với parameter và khoá.

Secrets Manager phù hợp với giá trị phải cấp, kiểm, công bố và thu hồi. Với API bên ngoài, đội phải tích hợp thao tác đổi token của nhà cung cấp.

Ở mức throughput mặc định, parameter Standard tối đa 4 KB và không tính thêm phí Parameter Store. Secrets Manager tính 0,40 USD/secret/tháng và phí API riêng. `GetParameter` dùng chung 40 lượt/giây với `GetParameters` và `GetParametersByPath` trong mỗi account và Region. Khi nhiều worker nạp cấu hình cùng lúc, đo số lượt theo giây như **Bài 29 — Quota và throttling**. [Giá Systems Manager](https://aws.amazon.com/systems-manager/pricing/) · [Quota](https://docs.aws.amazon.com/general/latest/gr/ssm.html) · [Giá Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/) (tra 30/11/2026).

> **Nguồn.** AWS mô tả Parameter Store là kho cấu hình và trỏ sang Secrets Manager khi cần vòng đời secret với rotation. `SecureString` vẫn có đường giải mã qua KMS. [Parameter Store](https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html)

#### ⏸ Dừng lại — đoán trước

Đội mã hoá tệp lịch phát ở app trước khi lưu. Mỗi tệp dùng một data key riêng, tức khoá bí mật mã hoá bytes của tệp. Sau khi worker khởi động lại, ứng dụng vẫn phải mở được tệp. Bên cạnh bản mã tệp, đội nên giữ gì?

- A. ARN của KMS key và thời điểm tạo tệp, để yêu cầu KMS cấp lại data key theo ngày.
- B. Bản mã của đúng data key đã dùng, cùng nonce và thông tin định dạng để giải mã tệp.
- C. Giữ nonce cạnh tệp và lưu mỗi data key dưới dạng một version của cùng secret, rồi để tác vụ đọc lấy version hiện hành.

### 2.3 Một data key cho bytes, một KMS key bảo vệ data key

Chọn **B**. `GenerateDataKey` sinh một khoá dữ liệu mới rồi trả hai dạng của cùng khoá. Bản rõ dùng trực tiếp trong thư viện mã hoá. Bản đã mã hoá, trường `CiphertextBlob`, được KMS bảo vệ dưới KMS key. ARN hay alias cho biết tài nguyên KMS nào được dùng, nhưng chúng không mang thông tin đủ để tạo lại khoá dữ liệu của lần trước.

Tác vụ ghi lấy bản rõ vào bộ nhớ, mã hoá bytes tại app rồi lưu bản mã dữ liệu và bản mã data key cạnh nhau. Với AES-GCM, lưu cả nonce, tức giá trị dùng cho lượt mã hoá, và tag xác thực do thư viện trả kèm. Ghi version định dạng để lần đọc tương lai biết tách các trường. Tác vụ đọc gửi `CiphertextBlob` của data key cho `Decrypt`, nhận lại bản rõ của khoá đó, rồi mở bản mã bằng AES-GCM tại app. Với ứng dụng thật, dùng AWS Encryption SDK hoặc định dạng và thư viện đã được review. Bỏ tham chiếu tới khoá khi xong, vì runtime có thể giữ bản sao trong bộ nhớ.

<svg viewBox="0 0 500 268" role="img" aria-labelledby="hub30-env-t hub30-env-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub30-env-t">Đường đi của file và data key</title>
<desc id="hub30-env-d">KMS chỉ xử lý data key. Bản mã data key nằm cùng bản mã dữ liệu và quay lại KMS khi cần mở.</desc>
<defs><marker id="hub30-env-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/></marker></defs>
<rect x="165" y="12" width="170" height="45" rx="8" fill="#8b5cf6" fill-opacity="0.14" stroke="#8b5cf6"/>
<text x="250" y="41" text-anchor="middle" font-size="15" fill="currentColor">KMS key</text>
<rect x="16" y="111" width="153" height="53" rx="8" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/>
<text x="92" y="133" text-anchor="middle" font-size="15" fill="currentColor">Ghi ở app</text>
<text x="92" y="153" text-anchor="middle" font-size="15" fill="currentColor">AES-GCM</text>
<rect x="331" y="111" width="153" height="53" rx="8" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/>
<text x="408" y="133" text-anchor="middle" font-size="15" fill="currentColor">Đọc ở app</text>
<text x="408" y="153" text-anchor="middle" font-size="15" fill="currentColor">AES-GCM</text>
<path d="M183 57L106 109" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub30-env-arr)"/>
<path d="M316 57L392 109" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub30-env-arr)"/>
<text x="94" y="79" text-anchor="middle" font-size="14" fill="currentColor">Sinh data key</text>
<text x="411" y="79" text-anchor="middle" font-size="14" fill="currentColor">Mở data key</text>
<rect x="46" y="210" width="408" height="46" rx="8" fill="#f59e0b" fill-opacity="0.14" stroke="#f59e0b"/>
<text x="250" y="239" text-anchor="middle" font-size="15" fill="currentColor">Bản mã tệp + nonce + bản mã data key</text>
<path d="M92 164V208" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub30-env-arr)"/>
<path d="M408 210V166" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub30-env-arr)"/>
<path d="M252 209V58" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub30-env-arr)" stroke-dasharray="5 4"/>
<text x="261" y="186" text-anchor="start" font-size="14" fill="currentColor">Gửi bản mã khoá</text>
</svg>

> **Suy luận.** Phục hồi cần quyền dùng KMS key còn hoạt động. Khi đổi hoặc dọn key, thử mở một mẫu cũ. [GenerateDataKey](https://docs.aws.amazon.com/kms/latest/APIReference/API_GenerateDataKey.html) · [KMS concepts](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html)

Có thể chỉ cấp quyền tạo data key cho tác vụ ghi, và cấp quyền giải mã cho tác vụ phục hồi riêng. Khi lỗi đến từ quyền sử dụng key, lấy đúng ARN và action theo **Bài 7 — Debug AccessDenied**.

## 3. Con số và một phép tính thử

Ví dụ dùng KMS key đối xứng do khách hàng quản lý ở `us-east-1`, giá 0,03 USD trên 10.000 request tính phí, 20.000 request thuộc free tier mỗi tháng và 1 USD/tháng cho một key mới chưa rotation, tính theo giờ. Giả định 20.000 lượt còn trống và một key hoạt động suốt tháng. [Giá AWS KMS, tra 30/11/2026](https://aws.amazon.com/kms/pricing/)

Một tháng app ghi 600.000 bản mã và đọc 1.400.000 lượt. Mỗi lượt ghi gọi `GenerateDataKey`, mỗi lượt đọc gọi `Decrypt`. Đội gộp công việc để bỏ 400.000 lượt đọc lặp, vẫn cấp khoá riêng cho từng bản mã.

```text
Ban đầu: (600.000 + 1.400.000 − 20.000) / 10.000 × 0,03 + 1 = 6,94 USD
Sau khi gộp: (600.000 + 1.000.000 − 20.000) / 10.000 × 0,03 + 1 = 5,74 USD
Chênh: 6,94 − 5,74 = 1,20 USD/tháng
```

> **Chưa đo.** Đây là số lượt gọi theo thiết kế, chưa tính retry. Đo lượt gọi thật và độ trễ trước khi định giữ bản rõ của data key lâu hơn trong bộ nhớ.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Ước tính `us-east-1`: với một secret tồn tại một giờ, tối đa 20 lượt gọi Secrets Manager, một key tính hai giờ và tối đa 20 lượt KMS tính phí, tổng khoảng `0,40 / 720 + 20 × 0,05 / 10.000 + 2 × 1 / 720 + 20 × 0,03 / 10.000 = 0,00349 USD` trước tín dụng, theo tháng 30 ngày. Secrets Manager dừng tính tiền secret được đánh dấu xoá. KMS dừng tính tiền key trong thời gian chờ xoá khi bạn không huỷ lịch. [Giá Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/) · [Giá AWS KMS](https://aws.amazon.com/kms/pricing/) (tra 30/11/2026).

Dành khoảng 25 phút. Dùng Bash, AWS CLI v2, Python 3 có `cryptography` và `cmp`. Chọn profile sandbox có quyền quản lý secret và KMS key của lab. Chạy cùng một Bash với token giả, giữ `set -x` tắt. Kiểm account trước khi chạy tiếp.

```bash
export AWS_PROFILE=sandbox
aws sts get-caller-identity
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=''
```

### 4.1 Hai lần nạp của worker

Tạo secret và một file biểu diễn token mà đích đang chấp nhận. Biến `LOADED` mô phỏng bộ nhớ tiến trình cũ. Tách ID và giá trị bằng tab vì token giả không có khoảng trắng.

```bash
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub30-XXXXXXXX")
NAME="hub30-${WORK##*-}"
printf %s cue-before > "$WORK/before"
printf %s cue-after > "$WORK/after"
cp "$WORK/before" "$WORK/target"
SECRET=$(aws secretsmanager create-secret --name "$NAME" \
  --secret-string "file://$WORK/before" --query ARN --output text)
read -r OLD LOADED < <(
  aws secretsmanager get-secret-value --secret-id "$SECRET" \
    --query '[VersionId,SecretString]' --output text
)
test "$LOADED" = "$(cat "$WORK/target")" && printf 'Worker cũ gửi được\n'
```

Tạo version chờ và cho đích nhận cả hai token. Thử bản chờ trước khi chuyển nhãn hiện hành. Lúc thu hồi, chỉ để lại token mới ở đích.

```bash
NEW=$(aws secretsmanager put-secret-value --secret-id "$SECRET" \
  --version-stages AWSPENDING --secret-string "file://$WORK/after" \
  --query VersionId --output text)
printf '%s\n' cue-before cue-after > "$WORK/overlap"
PENDING=$(aws secretsmanager get-secret-value --secret-id "$SECRET" \
  --version-stage AWSPENDING --query SecretString --output text)
grep -Fxq -- "$PENDING" "$WORK/overlap" &&
  aws secretsmanager update-secret-version-stage --secret-id "$SECRET" \
    --version-stage AWSCURRENT --move-to-version-id "$NEW" \
    --remove-from-version-id "$OLD" &&
  aws secretsmanager update-secret-version-stage --secret-id "$SECRET" \
    --version-stage AWSPENDING --remove-from-version-id "$NEW" &&
  cp "$WORK/after" "$WORK/target"

aws secretsmanager list-secret-version-ids --secret-id "$SECRET" \
  --query 'Versions[].{id:VersionId,stages:VersionStages}'
read -r CURRENT FRESH < <(
  aws secretsmanager get-secret-value --secret-id "$SECRET" \
    --query '[VersionId,SecretString]' --output text
)
printf 'Version đang giữ: %s\nVersion tại lần đọc mới: %s\n' "$OLD" "$CURRENT"
test "$LOADED" = "$(cat "$WORK/target")" || printf 'Worker cũ bị đích từ chối\n'
test "$CURRENT" = "$NEW" && test "$FRESH" = "$(cat "$WORK/target")" && printf 'Worker mới gửi được\n'
```

Dùng ID và nhãn để dự đoán điều gì xảy ra nếu chuyển nhãn AWS về bản cũ và giữ nguyên file `target`.

<details>
<summary>Kiểm lại sau khi cho worker nạp mới</summary>

Giữ nguyên đích và nạp lại từ cùng ARN secret. `AWSPREVIOUS` vẫn chứa bản cũ mà đích đã thu hồi.

```bash
read -r RELOADED LOADED < <(
  aws secretsmanager get-secret-value --secret-id "$SECRET" \
    --query '[VersionId,SecretString]' --output text
)
test "$RELOADED" = "$NEW" &&
  test "$LOADED" = "$(cat "$WORK/target")" &&
  printf 'Worker cũ đã nạp bản mới và gửi được\n'
```

</details>

### 4.2 Giữ bản mã data key qua hai tiến trình

Tạo KMS key riêng. Tiến trình ghi lưu bản mã dữ liệu, nonce và bản mã data key. Lần đọc chạy trong tiến trình Python mới và gọi KMS mở data key.

```bash
KMS=$(aws kms create-key --description "$NAME" --query KeyMetadata.Arn --output text)
printf 'Segment 06:20\n' > "$WORK/in.txt"
cat > "$WORK/envelope.py" <<'PY'
import base64
import json
import os
import subprocess
import sys
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

mode, arn, directory = sys.argv[1:]
work = Path(directory)

def kms(*args):
    return json.loads(subprocess.check_output(["aws", "kms", *args, "--output", "json"]))

def decode(value):
    return base64.b64decode(value, validate=True)

def new_data_key():
    return kms("generate-data-key", "--key-id", arn, "--key-spec", "AES_256")

if mode == "write":
    key = new_data_key()
    nonce = os.urandom(12)
    data = (work / "in.txt").read_bytes()
    encrypted = AESGCM(decode(key["Plaintext"])).encrypt(nonce, data, None)
    (work / "nonce").write_bytes(nonce)
    (work / "payload").write_bytes(encrypted)
    (work / "wrapped").write_bytes(decode(key["CiphertextBlob"]))
else:
    if mode == "wrong-key":
        key = new_data_key()
    else:
        key = kms("decrypt", "--key-id", arn, "--ciphertext-blob", f"fileb://{work}/wrapped")
    data = AESGCM(decode(key["Plaintext"])).decrypt(
        (work / "nonce").read_bytes(), (work / "payload").read_bytes(), None
    )
    (work / "out.txt").write_bytes(data)
PY
python3 "$WORK/envelope.py" write "$KMS" "$WORK"
```

Chạy từng lệnh dưới đây. `wrong-key` sinh data key mới dưới cùng KMS key và dùng nó thử mở payload cũ. AES-GCM báo `InvalidTag` vì bản mã được xác thực bằng data key khác. `read` mở đúng data key từ `wrapped`, nên khôi phục được các byte ban đầu.

```bash
python3 "$WORK/envelope.py" wrong-key "$KMS" "$WORK"
python3 "$WORK/envelope.py" read "$KMS" "$WORK" &&
  cmp "$WORK/in.txt" "$WORK/out.txt" && printf 'Bản rõ khớp\n'
```

Lên lịch xoá bảy ngày cho secret và KMS key riêng của lab. [Xoá secret](https://docs.aws.amazon.com/secretsmanager/latest/userguide/manage_delete-secret.html)

```bash
printf '%s\n' "$SECRET" "$KMS"
aws secretsmanager delete-secret --secret-id "$SECRET" --recovery-window-in-days 7
aws kms schedule-key-deletion --key-id "$KMS" --pending-window-in-days 7
rm -f "$WORK"/{before,after,target,overlap,in.txt,out.txt,envelope.py,nonce,payload,wrapped}
rmdir "$WORK"
unset PENDING FRESH LOADED
```

## 5. Tự kiểm

**1. Vì sao hai worker có cùng bản build và ARN secret vẫn gửi token khác nhau?**

<details>
<summary>Đáp án</summary>

Chúng lấy giá trị ở hai thời điểm. Sau khi đổi nhãn hiện hành, lượt nạp mới thấy version mới, còn tiến trình cũ vẫn giữ bytes đã lấy từ trước. So version đã nạp với version AWS đang trả và gọi thử ở đích để tách lỗi cache khỏi lỗi token mới.

</details>

**2. Vì sao chuyển `AWSCURRENT` về bản trước chưa đủ để khôi phục lượt gửi?**

<details>
<summary>Đáp án</summary>

Chuyển nhãn đổi kết quả của lượt đọc secret. Đích tích hợp có trạng thái riêng và có thể đã thu hồi token trước đó. Phép xác nhận là đọc đúng version rồi dùng credential đó thử ở đích bằng thao tác có kết quả quan sát được.

</details>

**3. Vì sao phải giữ bản mã data key theo từng file nếu còn biết ARN của KMS key?**

<details>
<summary>Đáp án</summary>

ARN chỉ xác định key bảo vệ data key. `Decrypt` cần đúng bản mã data key của file để trả về khoá đã dùng cho file ấy. Dùng một data key vừa tạo sẽ không mở được bản mã cũ.

</details>

**Ôn lại — Bài 28. Vì sao lịch sử quản lý là nơi thích hợp để tìm người vừa chuyển nhãn version secret?**

<details>
<summary>Đáp án</summary>

Đổi nhãn là thao tác quản lý tài nguyên. Đối chiếu sự kiện `UpdateSecretVersionStage`, Region, thời điểm và định danh secret để lần đến phiên gọi. Ghi lại ID version ở worker để ghép thay đổi phía AWS với thời điểm nạp ở app.

</details>

## 6. Đi sâu

- [[11-kms]] — Đọc khi cần xác định cách key policy, IAM và grant phối hợp để cấp quyền sử dụng khoá.
- [[dva-d2-03-secrets]] — Đọc khi cần chọn cách cấp cấu hình nhạy cảm cho Lambda và kiểm quyền từ ứng dụng đến dịch vụ lưu.
- [[ch3-04-detective-controls]] — Đọc khi cần giữ dấu vết thay đổi secret và key lâu hơn cửa sổ tra cứu sự kiện.

→ **Bài 31 — Backup và diễn tập DR** — Bản sao chỉ giúp lúc khôi phục nếu đội mở được dữ liệu và kiểm rằng ứng dụng phục vụ lại từ đó.
