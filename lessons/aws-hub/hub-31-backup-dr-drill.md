# Bài 31 — Backup và diễn tập DR

## 1. Tình huống

Máy in của phòng thiết bị đã nhả biên nhận `loan-105` trước khi ứng dụng đặt mượn gặp sự cố. Đến 14:16, job restore hoàn tất và bảng mới nhận được lượt đọc đầu tiên. Ba phút sau, kỹ thuật viên quét biên nhận để trả máy, nhưng màn hình báo thiết bị chưa có người mượn. Biên nhận của thiết bị khác vẫn tra được. Trước khi mở lại quầy, bạn đối chiếu gì để biết bảng đã khôi phục tới đâu?

## ⏸ Dừng lại — đoán trước

Bạn có bảng đích, lịch sử backup và sổ mượn. Bạn kiểm gì trước khi mở lại quầy?

- A. So số dòng ở bảng nguồn và bảng đích rồi mở lại khi hai số bằng nhau.
- B. Dùng sổ mượn để thử biên nhận trước và sau mốc của bản backup, rồi kiểm mỗi lượt tra trả đúng thiết bị và trạng thái.
- C. So thời điểm hoàn thành restore với mục tiêu thời gian rồi quyết định mở lại nếu còn trong giới hạn.

## 2. Cơ chế

### 2.1 Từ lịch backup tới tài nguyên có thể đọc

Chọn **B**. Sổ mượn cho biết lượt mượn nào đã được xác nhận. Hai bảng cùng có 500 dòng vẫn có thể khác nhau ở dòng quyết định thiết bị đang rảnh hay đang có người mượn. Thử vài biên nhận quanh mốc bản sao để tìm ranh giới, rồi đối chiếu cả dải ảnh hưởng trước khi mở lại quầy.

Trong AWS Backup, **backup plan** đặt lịch và thời hạn lưu, còn danh sách tài nguyên được chọn xác định bảng nào theo lịch ấy. **Recovery point** là bản sao cụ thể để phục hồi, được tổ chức trong vault. Kiểm ARN bảng và recovery point của job thực tế vì một tag đổi tên có thể khiến bảng rơi ngoài phạm vi plan. Backup theo yêu cầu giúp đặt hai lượt ghi thử ở hai phía bản sao.

Khi phục hồi DynamoDB, truyền ARN recovery point, role phục hồi và tên bảng đích. AWS tạo bảng mới. Giữ bảng đích ngoài đường ghi để có thể kiểm riêng trước khi đưa vào dùng. Với workload thật, kiểm luôn quyền đọc bảng đích và phần cấu hình phải áp lại, chẳng hạn TTL và Streams.

> **Nguồn.** AWS Backup tách role sử dụng cho backup/restore khỏi danh tính gửi yêu cầu. Tài liệu phục hồi DynamoDB liệt kê trường tên bảng và tham số mã hoá trong metadata. [Service roles](https://docs.aws.amazon.com/aws-backup/latest/devguide/iam-service-roles.html) · [Restore a DynamoDB table](https://docs.aws.amazon.com/aws-backup/latest/devguide/restoring-dynamodb.html)

Thử phục hồi bằng role có trong runbook, tại nơi dự kiến phục hồi. Thử quyền dùng key theo **Bài 30 — Secrets và KMS trong code**. Nếu cần chịu mất Region hoặc account, thử mở bản sao tại đích. Lab đo trong cùng account và Region.

### 2.2 Hai đồng hồ dùng hai loại bằng chứng

**RPO** là mức mất dữ liệu tối đa chấp nhận được, quy về thời gian. **RTO** là thời gian gián đoạn tối đa trước khi dịch vụ trở lại mức sử dụng đã cam kết. Đặt hai mục tiêu trước khi thử rồi so với kết quả đo. Cả hai dùng mốc hệ thống bắt đầu phục vụ sai, kể cả khi cảnh báo đến muộn.

Với RPO, tìm mốc dữ liệu lành đã đối soát liên tục tới đó. Có biên nhận 105 vẫn chưa đủ nếu thiếu biên nhận 104. Khi mới kiểm mẫu, ghi phạm vi chưa đối soát. Giữ hai số nếu có phát lại giao dịch: độ lùi của bản sao và độ lùi sau phát lại.

Với RTO, ghi từ lúc sự cố đến khi đường phục vụ qua kiểm tra. Đồng hồ chạy cả lúc báo động, chọn bản sao, xin quyền, restore, đối soát và đưa cấu hình mới vào dùng. Nếu mất 9 phút mới báo động, phần đó đã dùng 9 phút ngân sách RTO.

<svg viewBox="0 0 500 222" role="img" aria-labelledby="hub31-clock-t hub31-clock-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub31-clock-t">Hai thước đo quanh mốc sự cố</title>
<desc id="hub31-clock-d">Mốc dữ liệu nằm trước sự cố, còn các bước phục hồi nằm sau. Khoảng gián đoạn kết thúc muộn hơn thời điểm job hoàn tất.</desc>
<defs><marker id="hub31-clock-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/></marker></defs>
<path d="M30 114H478" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub31-clock-arr)"/>
<path d="M45 59H225" fill="none" stroke="#3b82f6" stroke-width="2"/>
<path d="M45 54v10M225 54v10" fill="none" stroke="#3b82f6" stroke-width="2"/>
<text x="147" y="45" text-anchor="middle" font-size="15" fill="currentColor">18 phút tới bản sao</text>
<path d="M225 59H455" fill="none" stroke="#10b981" stroke-width="2"/>
<path d="M225 54v10M455 54v10" fill="none" stroke="#10b981" stroke-width="2"/>
<text x="349" y="45" text-anchor="middle" font-size="15" fill="currentColor">23 phút gián đoạn</text>
<circle cx="45" cy="114" r="5" fill="#3b82f6" stroke="currentColor"/>
<circle cx="195" cy="114" r="5" fill="#3b82f6" stroke="currentColor"/>
<circle cx="225" cy="114" r="5" fill="#f43f5e" stroke="currentColor"/>
<circle cx="295" cy="114" r="5" fill="#8b5cf6" stroke="currentColor"/>
<circle cx="385" cy="114" r="5" fill="#8b5cf6" stroke="currentColor"/>
<circle cx="455" cy="114" r="5" fill="#10b981" stroke="currentColor"/>
<text x="45" y="99" text-anchor="middle" font-size="15" fill="currentColor">13:42</text>
<text x="196" y="139" text-anchor="middle" font-size="15" fill="currentColor">13:57</text>
<text x="225" y="99" text-anchor="middle" font-size="15" fill="currentColor">14:00</text>
<text x="295" y="139" text-anchor="middle" font-size="15" fill="currentColor">14:07</text>
<text x="385" y="99" text-anchor="middle" font-size="15" fill="currentColor">14:16</text>
<text x="455" y="139" text-anchor="middle" font-size="15" fill="currentColor">14:23</text>
<text x="58" y="167" text-anchor="middle" font-size="15" fill="currentColor">Bản sao</text>
<text x="166" y="188" text-anchor="middle" font-size="15" fill="currentColor">Sau phát lại</text>
<text x="237" y="167" text-anchor="middle" font-size="15" fill="currentColor">Sự cố</text>
<text x="306" y="188" text-anchor="middle" font-size="15" fill="currentColor">Gửi restore</text>
<text x="385" y="167" text-anchor="middle" font-size="15" fill="currentColor">Job xong</text>
<text x="455" y="188" text-anchor="middle" font-size="15" fill="currentColor">Mở lại</text>
</svg>

> **Nguồn.** AWS định nghĩa RPO theo điểm có thể phục hồi dữ liệu và RTO theo độ trễ tối đa để khôi phục dịch vụ. Tiêu chí mở lại quầy là hợp đồng nghiệp vụ của ví dụ. [Recovery objectives](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel-availability-and-recovery-objectives.html)

#### ⏸ Dừng lại — đoán trước

Lần restore kết thúc qua kiểm tra kỹ thuật lúc 14:16. Sổ mượn có hai biên nhận phát sinh sau mốc bản sao mà cả hai đều chưa thấy trong bảng. Còn 9 phút RTO. Đội nên làm gì trước khi mở ghi?

- A. Cho ứng dụng ghi vào bảng mới và chạy đối soát sau, vì bảng đã đọc được và còn trong RTO.
- B. Giữ đường ghi đóng, xác minh dải biên nhận và dùng nguồn phục hồi độc lập đã thử để bổ sung, rồi chạy phép kiểm mở lại.
- C. Phục hồi lại cùng recovery point sang một bảng khác với cấu hình đọc như ứng dụng để xác định có bỏ sót biên nhận hay không.

### 2.3 Runbook phải có bằng chứng để quyết định đi tiếp

Chọn **B**. Cùng một recovery point giữ cùng phạm vi dữ liệu. Cần nguồn khác để lấy hai biên nhận đến sau, hoặc một recovery point mới hơn đã xác nhận lành. Mở đường ghi sớm có thể cho mượn thiết bị đã có người nhận, làm quá trình đối soát khó hơn. Nếu thời hạn sắp hết và chưa có cách phục hồi đủ, ghi nhận nguy cơ trượt mục tiêu, báo người có quyền quyết định và giữ trạng thái chỉ đọc hoặc đóng quầy như đã thống nhất.

Một **runbook** là trình tự thao tác có người chịu trách nhiệm và điều kiện đi tiếp. Người trực lần đầu cần biết lấy ARN ở đâu, dùng phiên nào, ai ghi mốc và đưa bằng chứng gì để được phép mở lại.

<svg viewBox="0 0 500 285" role="img" aria-labelledby="hub31-run-t hub31-run-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub31-run-t">Vì sao bảng cách ly chưa nhận đường ghi</title>
<desc id="hub31-run-d">Hai nhánh sau phép đối soát. Nhánh thiếu biên nhận đi về bước bổ sung và thử lại; nhánh đạt đi tiếp tới bước thử đường phục vụ.</desc>
<defs><marker id="hub31-run-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="currentColor"/></marker></defs>
<rect x="170" y="14" width="160" height="39" rx="8" fill="#3b82f6" fill-opacity="0.14" stroke="#3b82f6"/>
<text x="250" y="39" text-anchor="middle" font-size="15" fill="currentColor">Bảng đã restore</text>
<path d="M250 54V81" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub31-run-arr)"/>
<path d="M250 82l94 44-94 44-94-44z" fill="#f59e0b" fill-opacity=".14" stroke="#f59e0b"/>
<text x="250" y="131" text-anchor="middle" font-size="15" fill="currentColor">Đủ biên nhận?</text>
<path d="M155 126H93V179" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub31-run-arr)"/>
<text x="94" y="112" text-anchor="middle" font-size="15" fill="currentColor">Thiếu</text>
<path d="M344 126H406V179" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub31-run-arr)"/>
<text x="405" y="112" text-anchor="middle" font-size="15" fill="currentColor">Đủ</text>
<rect x="22" y="180" width="142" height="45" rx="8" fill="#f43f5e" fill-opacity="0.14" stroke="#f43f5e"/>
<text x="93" y="208" text-anchor="middle" font-size="15" fill="currentColor">Bổ sung từ sổ</text>
<rect x="335" y="180" width="142" height="45" rx="8" fill="#10b981" fill-opacity="0.14" stroke="#10b981"/>
<text x="406" y="208" text-anchor="middle" font-size="15" fill="currentColor">Thử qua app</text>
<path d="M93 226V255H250V172" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub31-run-arr)" stroke-dasharray="5 4"/>
<text x="169" y="277" text-anchor="middle" font-size="15" fill="currentColor">Kiểm lại</text>
<path d="M406 226V253" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub31-run-arr)"/>
<text x="406" y="277" text-anchor="middle" font-size="15" fill="currentColor">Đạt thì mở ghi</text>
</svg>

| Giai đoạn | Bằng chứng | Quyết định |
|---|---|---|
| Cô lập sự cố | Giờ bắt đầu, tình trạng đường ghi, dấu giao dịch cuối trước lỗi | Khoanh dải giao dịch phải đối soát |
| Chọn bản sao | ARN bảng nguồn, ARN bản sao, mốc dữ liệu và dấu lỗi | Chọn bản sao đủ mới và có cơ sở cho rằng chưa chứa lỗi |
| Restore cách ly | ARN role, ID job, giờ job xong và tên bảng đích | Cho phép chạy kiểm tra trên bảng mới |
| Kiểm và mở lại | Danh sách biên nhận thiếu, kết quả bổ sung và kết quả thử qua ứng dụng | Người trực chốt thời điểm mở và người chịu trách nhiệm theo dõi |

> **Suy luận.** Lịch restore testing của AWS Backup giúp lặp lại bước tạo tài nguyên thử trên loại tài nguyên được hỗ trợ. Muốn đo mức phục vụ, đội vẫn phải định nghĩa phép validation và đường đọc/ghi đại diện cho app. Lab gửi một restore job theo yêu cầu rồi chạy phép kiểm riêng để thấy hai mốc tách nhau. [Restore testing](https://docs.aws.amazon.com/aws-backup/latest/devguide/restore-testing.html) · [Feature availability](https://docs.aws.amazon.com/aws-backup/latest/devguide/backup-feature-availability.html)

## 3. Con số và một phép tính thử

Giả sử mục tiêu của đội là RPO 10 phút và RTO 25 phút. Sự cố bắt đầu lúc 14:00, đội phát hiện lúc 14:04 rồi khởi chạy restore lúc 14:07. Job hoàn tất lúc 14:16, nhưng phép đối chiếu thấy bản sao chỉ đủ tới 13:42. Nhóm phát lại từ sổ, kiểm được cả dải tới 13:57 và thử đường tra biên nhận lúc 14:23. Quầy mở lại khi phép thử qua. Các mốc dùng cùng múi giờ.

```text
Restore job:             14:16 − 14:07 =  9 phút
Độ lùi chỉ từ bản sao:   14:00 − 13:42 = 18 phút, vượt RPO 8 phút
Độ lùi sau đối soát:     14:00 − 13:57 =  3 phút, trong RPO 7 phút
Gián đoạn tới lúc mở:    14:23 − 14:00 = 23 phút, trong RTO 2 phút
```

Ghi 9 phút làm RTO sẽ bỏ qua 7 phút đầu và 7 phút cuối. Bản sao đứng riêng trượt mục tiêu dữ liệu. Kết quả 3 phút dựa trên sổ bổ sung, nên khi mất luôn sổ, 18 phút mới là kết quả tham chiếu cho cùng recovery point.

> **Chưa đo.** Các mốc trên dùng để tập tính. Lab đo bằng job thật của người học trên bảng rất nhỏ, và dùng lượt tra Bash làm đại diện cho app. Ghi riêng thời gian đọc hướng dẫn và đo đường dùng thật trong lần diễn tập ứng dụng.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Ở `us-east-1`, giả sử tính rộng 1 MB cho mỗi bảng/bản backup trong một ngày, 1 MB restore và tối đa 100 đơn vị mỗi loại đọc/ghi. Với giá backup warm tối đa 0,14 USD/GB-tháng (incremental), restore 0,15 USD/GB, bảng Standard 0,25 USD/GB-tháng ngoài mức miễn phí, ước tính `0,001 × (0,14 + 2 × 0,25) / 30 + 0,001 × 0,15 + 100 × (0,625 + 0,125) / 1.000.000 ≈ 0,00025 USD` nếu dọn trong ngày và dùng vault chuẩn mặc định. [Giá AWS Backup](https://aws.amazon.com/backup/pricing/) · [Giá DynamoDB](https://aws.amazon.com/dynamodb/pricing/on-demand/) · [Bảng giá AWS Backup us-east-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AWSBackup/current/us-east-1/index.json) (tra 30/11/2026).

Dùng Bash, AWS CLI v2, `jq` và `date`. Profile sandbox cần quyền quản lý bảng, vault, backup/restore và role lab, gồm `iam:PassRole`. Chỉ tiếp tục khi kết quả opt-in dưới đây là `True`. [Describe region settings](https://docs.aws.amazon.com/cli/latest/reference/backup/describe-region-settings.html)

```bash
export AWS_PROFILE=sandbox
aws sts get-caller-identity
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=''
aws backup describe-region-settings --query 'ResourceTypeOptInPreference.DynamoDB' --output text
```

### 4.1 Chốt biên nhận 104 trong bản sao

Dựng tài nguyên lab, ghi biên nhận 104 cùng giờ xác nhận rồi yêu cầu backup bảng.

```bash
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub31-XXXXXXXX")
BASE="hub31-${WORK##*-}"
SOURCE="$BASE-source"
DEST="$BASE-restored"
VAULT="$BASE-vault"
ROLE="$BASE-backup"

aws backup create-backup-vault --backup-vault-name "$VAULT"
jq -n '{Version:"2012-10-17",Statement:[
  {Effect:"Allow",Principal:{Service:"backup.amazonaws.com"},Action:"sts:AssumeRole"}
]}' > "$WORK/trust.json"
ROLE_ARN=$(aws iam create-role --role-name "$ROLE" \
  --assume-role-policy-document "file://$WORK/trust.json" --query Role.Arn --output text)
for policy in AWSBackupServiceRolePolicyForBackup AWSBackupServiceRolePolicyForRestores; do
  aws iam attach-role-policy --role-name "$ROLE" \
    --policy-arn "arn:aws:iam::aws:policy/service-role/$policy"
done
aws iam wait role-exists --role-name "$ROLE"
sleep 10

TABLE_ARN=$(aws dynamodb create-table --table-name "$SOURCE" \
  --attribute-definitions AttributeName=receipt,AttributeType=S \
  --key-schema AttributeName=receipt,KeyType=HASH --billing-mode PAY_PER_REQUEST \
  --query TableDescription.TableArn --output text)
aws dynamodb wait table-exists --table-name "$SOURCE"
jq -n '{receipt:{S:"loan-104"},device:{S:"scope-104"},state:{S:"checked-out"}}' > "$WORK/104.json"
jq '.receipt.S = "loan-105" | .device.S = "scope-105"' "$WORK/104.json" > "$WORK/105.json"
aws dynamodb put-item --table-name "$SOURCE" --item "file://$WORK/104.json" &&
  ACK104=$(date +%s)
BACKUP_ID=$(aws backup start-backup-job --backup-vault-name "$VAULT" \
  --resource-arn "$TABLE_ARN" --iam-role-arn "$ROLE_ARN" --query BackupJobId --output text)
```

Hàm chờ dùng trường `State` khi backup, `Status` khi restore. Khi lỗi hoặc quá mốc chờ 20 phút, kiểm job và dừng lab. Ghi biên nhận 105 sau khi backup báo xong để nó nằm ngoài bản sao. File 105 đóng vai sổ độc lập.

```bash
wait_job() {
  local command=$1 key=$2 id=$3 field=$4 state attempt
  for ((attempt=0; attempt<120; attempt++)); do
    state=$(aws backup "$command" "$key" "$id" --query "$field" --output text) || return
    case "$state" in
      COMPLETED) return 0 ;;
      FAILED|ABORTED|EXPIRED|PARTIAL)
        aws backup "$command" "$key" "$id" >&2
        return 1 ;;
    esac
    sleep 10
  done
  printf 'Hết cửa sổ chờ job %s (%s)\n' "$id" "$state" >&2
  return 1
}
wait_job describe-backup-job --backup-job-id "$BACKUP_ID" State &&
  POINT=$(aws backup describe-backup-job --backup-job-id "$BACKUP_ID" \
    --query RecoveryPointArn --output text) &&
  aws dynamodb put-item --table-name "$SOURCE" --item "file://$WORK/105.json" &&
  ACK105=$(date +%s)
```

### 4.2 Phục hồi vào bảng cách ly và thử tra biên nhận

Xoá biên nhận 104 trong bảng sandbox để mô phỏng lỗi dữ liệu. Chờ một giây để tách mốc xác nhận và mốc lỗi, rồi bắt đầu đo ngay trước khi xoá.

```bash
sleep 1
T0=$(date +%s)
aws dynamodb delete-item --table-name "$SOURCE" --key '{"receipt":{"S":"loan-104"}}'
RESTORE_ID=$(aws backup start-restore-job --recovery-point-arn "$POINT" \
  --iam-role-arn "$ROLE_ARN" --resource-type DynamoDB \
  --metadata "targetTableName=$DEST,encryptionType=Default" --query RestoreJobId --output text)
wait_job describe-restore-job --restore-job-id "$RESTORE_ID" Status &&
  T_JOB=$(date +%s) &&
  aws dynamodb wait table-exists --table-name "$DEST"
```

`check_receipt` mô phỏng tiêu chí của quầy: đúng biên nhận, đúng thiết bị và đang cho mượn. Dùng lượt đọc nhất quán mạnh. Chạy cả hai lượt tra rồi xác định mốc bản sao bao phủ.

```bash
check_receipt() {
  local receipt=$1
  aws dynamodb get-item --table-name "$DEST" --consistent-read \
    --key "{\"receipt\":{\"S\":\"$receipt\"}}" --output json |
    jq -e --arg receipt "$receipt" --arg device "scope-${receipt#loan-}" \
      '.Item.receipt.S == $receipt and .Item.device.S == $device and .Item.state.S == "checked-out"'
}
check_receipt loan-104
check_receipt loan-105
printf 'Tới lúc thấy job hoàn tất: %s giây\n' "$((T_JOB - T0))"
```

Kỳ vọng biên nhận 104 đạt và biên nhận 105 thiếu. Nếu biên nhận 104 cũng không đạt, kiểm lại bản sao và đầu vào trước khi bổ sung biên nhận 105.

<details>
<summary>Đối chiếu sổ và chốt hai phép đo</summary>

Biên nhận 105 được xác nhận sau backup. Dùng file từ sổ để bổ sung biên nhận 105 với điều kiện biên nhận chưa có, rồi chốt mốc khi cả hai lượt tra đạt. Lab chỉ có hai xác nhận nên phép kiểm bao phủ toàn bộ phạm vi giả lập.

```bash
aws dynamodb put-item --table-name "$DEST" --item "file://$WORK/105.json" \
  --condition-expression 'attribute_not_exists(receipt)' &&
  check_receipt loan-104 &&
  check_receipt loan-105 &&
  T_READY=$(date +%s) &&
  printf 'Độ lùi theo mốc biên nhận (giây): bản sao=%s, sau đối soát=%s\nGián đoạn lab=%s giây\n' \
    "$((T0 - ACK104))" "$((T0 - ACK105))" "$((T_READY - T0))"
```

Mốc biên nhận là thước đo bảo thủ. Khi đã bổ sung, số lượt mượn mất là 0. Dùng `CompletionDate` trong mô tả job để tách độ trễ do polling.

</details>

### 4.3 Dọn sau khi hai job kết thúc

Xoá hai bảng lab, rồi xoá recovery point trước vault.

```bash
printf '%s\n' "$SOURCE" "$DEST" "$VAULT" "$POINT" "$ROLE"
for table in "$DEST" "$SOURCE"; do
  aws dynamodb delete-table --table-name "$table"
  aws dynamodb wait table-not-exists --table-name "$table"
done
aws backup delete-recovery-point --backup-vault-name "$VAULT" --recovery-point-arn "$POINT"
VAULT_DELETED=no
for ((attempt=0; attempt<30; attempt++)); do
  remaining=$(aws backup list-recovery-points-by-backup-vault --backup-vault-name "$VAULT" \
    --query 'length(RecoveryPoints)' --output text) || break
  if [ "$remaining" = 0 ]; then
    aws backup delete-backup-vault --backup-vault-name "$VAULT" && VAULT_DELETED=yes
    break
  fi
  sleep 10
done
cleanup_role() {
  for policy in AWSBackupServiceRolePolicyForBackup AWSBackupServiceRolePolicyForRestores; do
    aws iam detach-role-policy --role-name "$ROLE" \
      --policy-arn "arn:aws:iam::aws:policy/service-role/$policy"
  done
  aws iam delete-role --role-name "$ROLE" &&
    rm -f "$WORK"/{trust.json,104.json,105.json} &&
    rmdir "$WORK"
}
if [ "$VAULT_DELETED" = yes ]; then
  cleanup_role
else
  printf 'Kiểm recovery point và quyền xoá vault %s. Sau khi vault rỗng, chạy:\n' "$VAULT" >&2
  printf 'aws backup delete-backup-vault --backup-vault-name %q && cleanup_role\n' "$VAULT" >&2
fi
```

## 5. Tự kiểm

**1. Vì sao `COMPLETED` chưa phải mốc dừng đồng hồ RTO?**

<details>
<summary>Đáp án</summary>

Nó xác nhận job hạ tầng hoàn tất. Đồng hồ còn chạy qua thời gian kiểm dữ liệu, áp cấu hình và thử đường phục vụ đã cam kết. Dùng giờ job hoàn tất để đo riêng phần hạ tầng.

</details>

**2. Vì sao sổ biên nhận quan trọng hơn việc đếm tổng số dòng để chứng minh kết quả RPO?**

<details>
<summary>Đáp án</summary>

Sổ cho biết lượt mượn nào đã được xác nhận và ở mốc nào. Hai bảng có thể bằng số dòng nhưng thiếu những lượt mượn khác nhau. Kiểm dải biên nhận để thấy khoảng thiếu và phân biệt phần lấy được từ bản sao với phần lấy từ sổ.

</details>

**3. Vì sao runbook giữ bảng đích ngoài đường ghi trước khi đối soát?**

<details>
<summary>Đáp án</summary>

Thiết bị đã có người nhận nhưng chưa xuất hiện trên bảng đích có thể bị giao lần nữa. Phục hồi cách ly cho phép đọc và bổ sung dữ liệu theo nguồn đã xác minh, rồi mới chuyển ứng dụng sang bảng mới sau phép thử.

</details>

**Ôn lại — Bài 30. Vì sao nhìn thấy file mã hoá trong bản sao còn chưa chứng minh tác vụ phục hồi mở được file?**

<details>
<summary>Đáp án</summary>

Cần đúng bản mã data key, nonce và định dạng của file, cùng quyền giải mã với KMS key còn dùng được. Hãy thử mở một mẫu bằng đúng role phục hồi.

</details>

## 6. Đi sâu

- [[18-dr-ha]] — Đọc khi cửa sổ RPO hoặc RTO buộc bạn chuẩn bị bản sao và hạ tầng ở Region khác.
- [[dva-d1-04-dynamodb]] — Đọc khi phép kiểm ứng dụng cần thiết kế truy vấn theo khoá và chọn nhất quán đọc phù hợp.
- [[sre-04-incident-postmortem]] — Đọc khi cần biến timeline của buổi diễn tập thành hành động có người phụ trách và mốc kiểm lại.

→ **Bài 32 — Sự cố bill và dọn dẹp** — Sau diễn tập, kiểm các bản sao và bảng đích còn tồn tại để thấy tài nguyên nào tiếp tục tính tiền.
