# Bài 17 — Vận hành RDS/Aurora

## 1. Tình huống

“Database đã báo available, sao worker vẫn báo lỗi?” Ca bảo trì vừa chuyển writer PostgreSQL sang AZ khác và tên endpoint giữ nguyên. Từ terminal mới, người trực chạy được `SELECT 1`. Worker vẫn báo lỗi trên một kết nối mở từ trước lúc đổi writer. Cùng một endpoint, vì sao hai lượt gọi có kết quả khác nhau?

## ⏸ Dừng lại — đoán trước

Bạn kiểm giả thuyết nào trước?

- A. Tên endpoint giữ nguyên nên socket cũ dùng tiếp được. Kiểm xem bảng có bị khoá.
- B. So kết nối mở trước và sau failover. Endpoint có thể đổi đích trong khi socket cũ vẫn gắn với writer trước đó.
- C. Đọc trên standby của Multi-AZ DB instance trong lúc pool tự phục hồi.
- D. Khôi phục theo thời điểm để lấy lại writer cũ.

## 2. Cơ chế

### 2.1 Một tên endpoint có thể dẫn tới writer khác

Chọn **B**. Với **RDS Multi-AZ DB instance**, AWS giữ standby đồng bộ ở AZ khác. Khi standby lên writer, RDS đổi bản ghi DNS sang đích mới. Socket đã mở vẫn nối tới máy cũ, nên pool phải bỏ kết nối hỏng. Khi mở socket mới, driver cần phân giải tên ra đích mới. **Bài 11 — DNS và edge** giải thích cache DNS.

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 226" role="img" aria-labelledby="hub17-dns-t hub17-dns-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="hub17-dns-t">RDS Multi-AZ đổi đích, giữ tên DB endpoint</title>
<desc id="hub17-dns-d">Một ứng dụng dùng cùng tên endpoint. Mũi tên DNS đổi từ AZ A sang AZ B. Lần thử lại mở kết nối mới.</desc>
<defs><marker id="hub17-dns-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="currentColor"/></marker></defs>
<rect x="26" y="89" width="91" height="40" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="71.5" y="114" text-anchor="middle" fill="currentColor" font-size="15">App</text>
<rect x="154" y="89" width="133" height="40" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="220.5" y="114" text-anchor="middle" fill="currentColor" font-size="15">DB endpoint</text>
<rect x="340" y="41" width="118" height="45" rx="7" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="399" y="68.5" text-anchor="middle" fill="currentColor" font-size="15">Instance A</text>
<rect x="340" y="140" width="118" height="45" rx="7" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="399" y="167.5" text-anchor="middle" fill="currentColor" font-size="15">Instance B</text>
<text x="399" y="27" text-anchor="middle" fill="currentColor" font-size="14">AZ A</text>
<text x="399" y="207" text-anchor="middle" fill="currentColor" font-size="14">AZ B</text>
<g data-step="1" data-until="1"><path d="M117 108H153" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub17-dns-arrow)"/><path d="M287 101Q316 72 339 64" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub17-dns-arrow)"/><text x="308" y="54" text-anchor="middle" fill="currentColor" font-size="14">DNS</text></g>
<g data-step="2" data-until="2"><text x="399" y="107" text-anchor="middle" fill="currentColor" font-size="14">Mất writer</text></g>
<g data-step="2"><path d="M287 116Q316 150 339 162" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub17-dns-arrow)"/><text x="307" y="170" text-anchor="middle" fill="currentColor" font-size="14">DNS</text></g>
<g data-step="3"><path d="M117 108H153" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub17-dns-arrow)"/><text x="150" y="151" text-anchor="middle" fill="currentColor" font-size="14">Kết nối mới</text></g>
</svg>
<step-note data-step="1">Ứng dụng mở socket đến A qua tên do RDS quản lý. B ở AZ khác để dự phòng.</step-note>
<step-note data-step="2">Đích của tên đổi sang B. Socket đã nối tới A không tự chuyển đi theo DNS.</step-note>
<step-note data-step="3">Lần mở kết nối mới dùng đích mới sau khi driver nhận bản ghi DNS cập nhật.</step-note>
</step-flow>

So giờ failover trong sự kiện RDS với giờ socket lỗi và giờ truy vấn đầu tiên thành công trên kết nối mới. Nếu mất kết nối khi đang chờ phản hồi lệnh ghi, tra khoá nghiệp vụ trước khi gửi lại để tránh ghi hai lần.

> **Nguồn.** RDS đổi đích DNS, cần mở lại các kết nối và có sự kiện đánh dấu đầu và cuối failover. [RDS failover](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html)

**Read replica** của RDS có endpoint đọc riêng và sao chép bất đồng bộ. Gửi lượt đọc sang writer nếu API cần thấy chính thay đổi vừa ghi.

| Kiểu triển khai | Đường ghi và đường đọc |
|---|---|
| RDS Multi-AZ DB instance | App dùng endpoint của instance. Standby đồng bộ dùng để đổi vai và không phục vụ đọc. |
| RDS Multi-AZ DB cluster | App ghi qua writer endpoint. Reader endpoint phục vụ đọc trên các standby đọc được. |
| Aurora có replica | Cluster endpoint trỏ tới writer. Reader endpoint chia các lần mở kết nối tới Aurora Replica, nên pool giữ kết nối lâu có thể dồn truy vấn vào vài máy. Aurora Replica còn có thể lên writer. |

[RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html) · [Read replicas](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ReadRepl.html) · [Aurora endpoints](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html)

### 2.2 Chọn mốc quay lại khi lỗi nằm trong dữ liệu

Một lần import đã commit giá sai, nên cả standby và replica đều có thể nhận dữ liệu sai. Automated backup kết hợp snapshot của storage và transaction log. **Point-in-time recovery** (PITR) dùng hai phần đó để dựng DB tới giây bạn chọn. Snapshot thủ công dựng DB về mốc của bản chụp và được giữ đến lúc bạn xoá.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 195" role="img" aria-labelledby="hub17-history-t hub17-history-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="hub17-history-t">PITR tách lịch sử nguồn và bản phục hồi</title>
<desc id="hub17-history-d">Trục thời gian nguồn có ba dòng, mất dòng rồi ghi dòng 4. Một nhánh từ thời điểm trước xóa đi tới bản khôi phục.</desc>
<defs><marker id="hub17-history-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="currentColor"/></marker></defs>
<text x="240" y="22" text-anchor="middle" fill="currentColor" font-size="17">Lịch sử nguồn (UTC)</text>
<path d="M46 67H448" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub17-history-arrow)"/>
<path d="M86 61v12" fill="none" stroke="currentColor" stroke-width="1.5" /><text x="86" y="93" text-anchor="middle" fill="currentColor" font-size="14">14:11</text>
<path d="M235 61v12" fill="none" stroke="currentColor" stroke-width="1.5" /><text x="235" y="93" text-anchor="middle" fill="currentColor" font-size="14">14:12:05</text>
<path d="M383 61v12" fill="none" stroke="currentColor" stroke-width="1.5" /><text x="383" y="93" text-anchor="middle" fill="currentColor" font-size="14">Sau đó</text>
<text x="86" y="51" text-anchor="middle" fill="currentColor" font-size="15">Giá đúng</text>
<text x="235" y="51" text-anchor="middle" fill="currentColor" font-size="15">Import lỗi</text>
<text x="383" y="51" text-anchor="middle" fill="currentColor" font-size="15">Giao dịch mới</text>
<path d="M168 58v18" fill="none" stroke="currentColor" stroke-width="1.5" />
<path d="M168 77V133H238" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub17-history-arrow)"/>
<text x="135" y="125" text-anchor="middle" fill="currentColor" font-size="14">Mốc PITR</text>
<rect x="240" y="113" width="196" height="43" rx="7" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="338" y="139.5" text-anchor="middle" fill="currentColor" font-size="15">DB mới: Giá đúng</text>
<text x="340" y="180" text-anchor="middle" fill="currentColor" font-size="14">Giao dịch mới vẫn ở nguồn</text>
</svg>

Chọn mốc UTC trước commit sai. RDS gửi transaction log lên S3 mỗi 5 phút. Kiểm mốc đã nằm trong cửa sổ lưu và sớm hơn `LatestRestorableTime` trước khi restore.

> **Nguồn.** PITR của RDS DB instance dựng instance mới bằng backup của nguồn. Aurora PITR dựng DB cluster mới. [Automated backups](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.html) · [RDS PITR](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_PIT.html) · [Aurora backups](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Aurora.Managing.Backups.html)

Restore dựng endpoint riêng và có thể lấy subnet group, security group hay parameter group mặc định. Đối chiếu khoá nghiệp vụ trước khi chép các dòng cần sửa về nguồn. Chuyển app sang bản restore sẽ bỏ lại giao dịch hợp lệ đến sau mốc đó. Xem **Bài 31 — Backup và diễn tập DR** để đo thời gian khôi phục. [RDS restore CLI](https://docs.aws.amazon.com/cli/latest/reference/rds/restore-db-instance-to-point-in-time.html)

#### ⏸ Dừng lại — đoán trước

Worker PostgreSQL đã dùng RDS Proxy, nhưng số kết nối tới DB vẫn tăng theo số phiên. Mỗi phiên giữ một bảng tạm giữa các lượt truy vấn. Kiểm gì tiếp?

- A. Kiểm lượng kết nối bị gắn riêng cho phiên và thử lại với thao tác không cần bảng tạm.
- B. Chuyển nguồn dữ liệu sang standby của Multi-AZ DB instance để tăng chỗ cho kết nối.
- C. Tăng thời gian giữ backup để proxy có thêm lịch sử kết nối.

### 2.3 Kiểm trạng thái phiên và cài đặt trước khi đổi cấu hình

Chọn **A**. **RDS Proxy** cho nhiều phiên dùng lần lượt kết nối trong pool. Bảng tạm PostgreSQL gắn với phiên, nên proxy phải dành riêng kết nối DB cho phiên đó. AWS gọi đây là **pinning**. So số kết nối client và DB cùng với `DatabaseConnectionsCurrentlySessionPinned` để tìm chỗ pool mất khả năng dùng chung.

Proxy hỗ trợ đổi đích khi failover. App vẫn cần xử lý giao dịch đang dở. [RDS Proxy](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html) · [RDS Proxy pinning](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-pinning.html)

**Parameter group** gom cài đặt engine. Kiểm family và những DB cùng gắn nhóm trước khi sửa. Aurora có nhóm cho cluster và cho instance. Trong nhóm đang gắn, tham số động có thể áp ngay, tham số tĩnh cần reboot. Khi gắn nhóm mới lên RDS DB instance, cần reboot để cả hai loại có hiệu lực. Xác nhận bằng `SHOW log_min_duration_statement;` trên PostgreSQL.

**Cửa sổ bảo trì** là lịch AWS áp công việc đã hẹn, như nâng cấp engine. Kiểm `PendingModifiedValues` và pending maintenance để biết việc nào đang chờ. Nhóm `pending-reboot` cần reboot. Cửa sổ snapshot tự động phải đặt riêng. [Modifying DB parameters](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_WorkingWithParamGroups.Modifying.html) · [RDS maintenance](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_UpgradeDBInstance.Maintenance.html)

## 3. Con số và một phép tính thử

AWS ghi thời gian failover điển hình của RDS Multi-AZ **DB instance** là 60–120 giây. Thời gian đó phụ thuộc hoạt động của database tại lúc đổi vai. Giả sử event cho thấy instance đổi vai mất 90 giây. App tốn thêm 20 giây mới mở được kết nối và truy vấn thành công. Giả sử đội đặt SLO là gián đoạn tối đa 2 phút.

```text
Mất phục vụ phía app = 90 + 20 = 110 giây
SLO giả định         = 2 phút = 120 giây
Phần còn lại        = 120 − 110 = 10 giây
```

> **Suy luận.** 20 giây ở đây tính từ lúc DB đổi vai xong. Khi đo thật, lấy hai mốc trên cùng trục thời gian để khỏi cộng trùng các khoảng chạy song song. [RDS failover](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Ở `us-east-1` ngày 30/11/2026, một RDS PostgreSQL Multi-AZ `db.t4g.micro` giá 0,032 USD/giờ và gp3 giá 0,230 USD/GB-tháng. Dự trù hai giờ với 20 GiB gp3 và tối đa hai IPv4 công cộng, mỗi địa chỉ 0,005 USD/giờ. Phép tính là `2 × (0,032 + 20 × 0,230 / 730 + 2 × 0,005) ≈ 0,097 USD` trước thuế và tín dụng. Dành 20–30 phút thao tác, cộng thời gian AWS dựng và dọn DB. [RDS for PostgreSQL pricing](https://aws.amazon.com/rds/postgresql/pricing/) · [AWS Price List, us-east-1](https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonRDS/current/us-east-1/index.json) · [VPC pricing](https://aws.amazon.com/vpc/pricing/)

### 4.1 Tạo mạng và DB

Dùng Bash, AWS CLI v2, `curl`, `jq`, `openssl` và `psql`. Profile cần quyền quản lý VPC và RDS lab. Dùng một IPv4 egress ổn định, vì cổng 5432 chỉ mở cho địa chỉ đó. Giữ `set -x` tắt. Thay `sandbox` và kiểm account trước khi tạo mạng.

```bash
export AWS_PROFILE=sandbox
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
aws sts get-caller-identity
export AWS_DEFAULT_REGION=us-east-1 AWS_REGION=us-east-1
```

Hai AZ dùng subnet khác dải để bạn nhận ra writer đổi chỗ từ địa chỉ PostgreSQL trả về. Cả hai subnet dùng route đến internet gateway. [RDS VPC access](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_CommonTasks.Connect.ScenariosForAccess.html)

```bash
LAB="hub17-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub17-XXXXXXXX")
read -r AZ_A AZ_B < <(aws ec2 describe-availability-zones \
  --filters Name=zone-type,Values=availability-zone Name=state,Values=available \
  --query 'AvailabilityZones[:2].ZoneName' --output text)
CLIENT_IP=$(curl -4fsS https://checkip.amazonaws.com)
VPC=$(aws ec2 create-vpc --cidr-block 10.17.0.0/16 \
  --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=$LAB}]" \
  --query Vpc.VpcId --output text)
aws ec2 wait vpc-available --vpc-ids "$VPC"
aws ec2 modify-vpc-attribute --vpc-id "$VPC" --enable-dns-support
aws ec2 modify-vpc-attribute --vpc-id "$VPC" --enable-dns-hostnames
IGW=$(aws ec2 create-internet-gateway \
  --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=$LAB}]" \
  --query InternetGateway.InternetGatewayId --output text)
aws ec2 attach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW"
RT=$(aws ec2 describe-route-tables \
  --filters "Name=vpc-id,Values=$VPC" Name=association.main,Values=true \
  --query 'RouteTables[0].RouteTableId' --output text)
aws ec2 create-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW"

subnet17() {
  aws ec2 create-subnet --vpc-id "$VPC" --availability-zone "$1" --cidr-block "$2" \
    --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=$LAB-$1}]" \
    --query Subnet.SubnetId --output text
}
SUB_A=$(subnet17 "$AZ_A" 10.17.1.0/24)
SUB_B=$(subnet17 "$AZ_B" 10.17.2.0/24)
aws ec2 wait subnet-available --subnet-ids "$SUB_A" "$SUB_B"
aws rds create-db-subnet-group --db-subnet-group-name "$LAB" \
  --db-subnet-group-description "$LAB" --subnet-ids "$SUB_A" "$SUB_B"
SG=$(aws ec2 create-security-group --vpc-id "$VPC" --group-name "$LAB" \
  --description "$LAB" --query GroupId --output text)
aws ec2 authorize-security-group-ingress --group-id "$SG" \
  --protocol tcp --port 5432 --cidr "${CLIENT_IP:?}/32"
```

Kiểm ingress chỉ có đúng IPv4 `/32`. Chọn minor PostgreSQL 17 hỗ trợ Multi-AZ, rồi dùng file riêng để truyền mật khẩu và CA cho TLS.

```bash
PG_VERSION=$(aws rds describe-orderable-db-instance-options --engine postgres \
  --db-instance-class db.t4g.micro --vpc \
  --query 'OrderableDBInstanceOptions[?MultiAZCapable && StorageType==`gp3`].EngineVersion' \
  --output json | jq -er 'map(select(test("^17\\.[0-9]+$"))) | sort_by(split(".") | map(tonumber)) | last')
umask 077
openssl rand -hex 24 | jq -Rn '{MasterUserPassword:input}' > "$WORK/create.json"
curl -fsS https://truststore.pki.rds.amazonaws.com/us-east-1/us-east-1-bundle.pem -o "$WORK/ca.pem"
aws rds create-db-instance --cli-input-json "file://$WORK/create.json" \
  --db-instance-identifier "$LAB" --engine postgres --engine-version "${PG_VERSION:?}" \
  --db-instance-class db.t4g.micro --master-username hubadmin \
  --allocated-storage 20 --storage-encrypted --multi-az --backup-retention-period 0 \
  --publicly-accessible --db-subnet-group-name "$LAB" --vpc-security-group-ids "$SG" \
  --query 'DBInstance.DBInstanceIdentifier' &&
aws rds wait db-instance-available --db-instance-identifier "$LAB" &&
DB_HOST=$(aws rds describe-db-instances --db-instance-identifier "$LAB" \
  --query 'DBInstances[0].Endpoint.Address' --output text) &&
jq -er --arg h "$DB_HOST" '[$h,"5432","postgres","hubadmin",.MasterUserPassword] | join(":")' \
  "$WORK/create.json" > "$WORK/pgpass" &&
rm -f "$WORK/create.json"

sql17() (
  export PGPASSFILE="$WORK/pgpass" PGSSLMODE=verify-full PGSSLROOTCERT="$WORK/ca.pem" PGCONNECT_TIMEOUT=5
  exec psql -X -w -h "$DB_HOST" -p 5432 -U hubadmin -d postgres -At -v ON_ERROR_STOP=1 "$@"
)
OLD_IP=$(sql17 -c 'SELECT inet_server_addr();')
printf 'Writer trước failover: %s\n' "$OLD_IP"
```

### 4.2 Giữ một kết nối mở qua lần đổi writer

Giữ phiên cũ bằng một truy vấn ngủ. Khi thấy nó trong `pg_stat_activity`, yêu cầu failover và đoán truy vấn cũ sẽ kết thúc thế nào.

```bash
PGAPPNAME=hub17-old sql17 -c 'SELECT pg_sleep(240);' > "$WORK/old.log" 2>&1 &
OLD_PID=$!
ready_deadline=$((SECONDS + 20))
until [ "$(sql17 -c "SELECT count(*) FROM pg_stat_activity WHERE application_name = 'hub17-old' AND state = 'active';")" = 1 ]; do
  if (( SECONDS >= ready_deadline )) || ! kill -0 "$OLD_PID" 2>/dev/null; then
    break
  fi
  sleep 2
done
if (( SECONDS < ready_deadline )) && kill -0 "$OLD_PID" 2>/dev/null; then
  aws rds reboot-db-instance --db-instance-identifier "$LAB" --force-failover \
    --query 'DBInstance.DBInstanceStatus'
  old_status=0
  wait "$OLD_PID" || old_status=$?
  printf 'Mã thoát của kết nối cũ: %s\n' "$old_status"
else
  kill "$OLD_PID" 2>/dev/null || true
  wait "$OLD_PID" 2>/dev/null || true
fi
sed -n '1,8p' "$WORK/old.log"
```

Mã thoát khác 0 và thông báo của `psql` cho biết socket cũ đã ngắt. Đối chiếu với event ở bước sau.

### 4.3 Mở lại qua chính hostname cũ

<details>
<summary>Mở sau khi đã so kết quả kết nối cũ với dự đoán</summary>

Mở kết nối mới bằng cùng hostname. Chỉ tính thành công khi truy vấn trả địa chỉ khác.

```bash
deadline=$((SECONDS + 180))
while (( SECONDS < deadline )); do
  if NEW_IP=$(sql17 -c 'SELECT inet_server_addr();' 2>"$WORK/reconnect.log") &&
    [ -n "$NEW_IP" ] && [ "$NEW_IP" != "$OLD_IP" ]; then
    printf 'Cùng hostname %s, writer mới %s\n' "$DB_HOST" "$NEW_IP"
    break
  fi
  sleep 5
done
aws rds describe-events --source-type db-instance --source-identifier "$LAB" \
  --event-categories failover --duration 60 --query 'Events[].{Utc:Date,Event:Message}'
```

So hai địa chỉ với hai subnet. Nếu hết hạn, đọc event và `reconnect.log` để xem còn vướng kết nối hay chưa đổi vai.

</details>

### 4.4 Dọn tài nguyên

Chờ DB bị xoá trước khi gỡ mạng. Nếu một lệnh dọn lỗi, xử lý lệnh đó rồi tiếp tục từ chỗ dừng.

```bash
aws rds delete-db-instance --db-instance-identifier "$LAB" \
  --skip-final-snapshot --delete-automated-backups &&
aws rds wait db-instance-deleted --db-instance-identifier "$LAB" &&
aws rds delete-db-subnet-group --db-subnet-group-name "$LAB" &&
aws ec2 delete-security-group --group-id "$SG" &&
aws ec2 delete-subnet --subnet-id "$SUB_A" &&
aws ec2 delete-subnet --subnet-id "$SUB_B" &&
aws ec2 delete-route --route-table-id "$RT" --destination-cidr-block 0.0.0.0/0 &&
aws ec2 detach-internet-gateway --vpc-id "$VPC" --internet-gateway-id "$IGW" &&
aws ec2 delete-internet-gateway --internet-gateway-id "$IGW" &&
aws ec2 delete-vpc --vpc-id "$VPC"
rm -f "${WORK:?}"/{create.json,pgpass,ca.pem,old.log,reconnect.log}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao vẫn cần kiểm nguồn sau khi restore đúng mốc?**

<details>
<summary>Đáp án</summary>

Nguồn có thể đã nhận giao dịch hợp lệ sau mốc phục hồi. So hai bên để biết dòng nào cần chép và dòng nào đã đổi trên nguồn.

</details>

**2. Vì sao tên endpoint giữ nguyên mà ứng dụng có thể lỗi khi Multi-AZ failover?**

<details>
<summary>Đáp án</summary>

DNS đổi đích, còn socket đang mở vẫn nối tới đích cũ. Ứng dụng cần mở lại kết nối và xử lý riêng các giao dịch chưa rõ kết quả.

</details>

**3. Vì sao thêm RDS Proxy đôi khi chưa giảm số kết nối backend theo kỳ vọng?**

<details>
<summary>Đáp án</summary>

Nếu phiên giữ bảng tạm hoặc trạng thái cần pinning, proxy phải dành đúng kết nối backend cho phiên đó. Đo số phiên đang pin rồi lần tới thao tác tạo trạng thái.

</details>

**Ôn lại — Bài 16. Vì sao S3 cho phục hồi bản cũ ở cùng key bằng cách gỡ marker?**

<details>
<summary>Đáp án</summary>

Với versioning bật, thao tác xoá thiếu version ID đặt marker lên đầu lịch sử của key. Gỡ đúng marker cho phần tử bên dưới lên hiện hành. Nếu đó là bản dữ liệu thì GET thường đọc được.

</details>

## 6. Đi sâu

- [[15-db-design]] — Đọc khi chọn giữa Multi-AZ DB instance, Multi-AZ DB cluster và Aurora, hoặc cần so các endpoint của Aurora.
- [[18-dr-ha]] — Đọc khi đã diễn tập restore một DB và cần đặt mục tiêu phục hồi cho cả hệ thống.
- [[be-07-resilience-code]] — Đọc khi driver đã kết nối lại nhưng ứng dụng vẫn cần xác định những lỗi được retry và khoảng đợi giữa các lần.

→ **Bài 18 — DynamoDB theo access pattern** — Sau khi vận hành một database quan hệ, thử thiết kế bảng theo câu hỏi ứng dụng sẽ gửi tới kho dữ liệu.
