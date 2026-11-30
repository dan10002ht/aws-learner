# Bài 11 — DNS và edge

## 1. Tình huống

Trang trạng thái bản phát hành trả HTTP 403 cho file `/status.txt` ngay sau khi nhóm đổi CloudFront distribution. Tên `status.example.com` đã trỏ sang distribution mới, trình duyệt kiểm được chứng chỉ và log cho thấy file có trong bucket. Bucket giữ Block Public Access, còn origin mới đã gắn OAC với chế độ ký request. Bucket policy được chép từ bản cũ ngay trước lúc chuyển. Từ lúc phân giải tên đến lúc đọc file, bước nào đã qua và bước nào đang từ chối?

## ⏸ Dừng lại — đoán trước

Với dữ kiện đã có, chọn phép kiểm nào?

- A. Hạ TTL DNS để CloudFront xin lại quyền đọc S3.
- B. Đối chiếu ARN của distribution nhận request với điều kiện cấp quyền ở bucket, rồi thử lại bằng một cache key còn trống.
- C. Cấp lại chứng chỉ ở Region của bucket rồi giữ nguyên bucket policy.
- D. Đổi origin sang endpoint website S3 để tiếp tục dùng OAC đang gắn.

## 2. Cơ chế

### 2.1 Tên tới đúng edge và TLS đúng tên là hai phép kiểm

Chọn **B**. Client đã qua HTTPS ở distribution mới, nên bước tiếp theo là kiểm lượt đọc ở origin. Khi chưa có bằng chứng đó, dùng DNS và TLS để xác định client đã tới đâu.

**Hosted zone** chứa bản ghi của một miền. Nếu hai zone cùng tên, resolver công cộng hỏi bộ NS được miền cha uỷ quyền. Chạy `dig +trace status.example.com` để tìm bộ NS đó, hoặc hỏi thẳng `dig @<name-server> status.example.com A` để kiểm bản ghi trong một zone.

Với đích `d1234example.cloudfront.net`, CNAME ở tên con trả về tên đích. Tên gốc của zone, hay **apex**, đã có NS và SOA nên dùng alias tại đó. Alias trả địa chỉ của target.

| Cấu hình | Dùng khi |
|---|---|
| Public hosted zone | Công bố bản ghi qua bộ NS đã uỷ quyền |
| Private hosted zone | Phục vụ tên nội bộ cho các VPC đã gắn |
| A alias / AAAA alias | Trỏ tới distribution cho IPv4 và thêm AAAA khi distribution bật IPv6 |

Client bắt tay TLS bằng tên `status.example.com`, nên distribution cần khai báo tên đó trong alternate domain names và gắn chứng chỉ bao phủ tên. Với HTTPS từ client đến CloudFront, chứng chỉ ACM phải ở `us-east-1`. Dùng hostname mặc định của distribution để kiểm origin độc lập với cấu hình tên riêng.

> **Nguồn.** Route 53 hướng dẫn tạo alias cho distribution và ghi rõ điều kiện khai báo alternate domain name. CloudFront yêu cầu ACM ở `us-east-1` cho kết nối HTTPS giữa viewer và CloudFront. [Hosted zones](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/AboutHZWorkingWith.html) · [Alias và CNAME](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html) · [Route 53 tới CloudFront](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-to-cloudfront-distribution.html) · [CloudFront và chứng chỉ](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html)

### 2.2 Lượt truy cập S3 có danh tính riêng

**Origin** là nơi CloudFront lấy file khi edge cần một bản. Dùng REST endpoint của bucket vì OAC không hỗ trợ endpoint website S3. Chế độ `always` của **Origin Access Control (OAC)** làm CloudFront ký lượt đọc bằng SigV4. Bucket policy cấp `s3:GetObject` cho `cloudfront.amazonaws.com` trên ARN của object, với `AWS:SourceArn` giới hạn đúng distribution. Policy chép từ bản cũ sẽ từ chối nếu ARN còn trỏ về distribution cũ.

<step-flow>
<svg viewBox="0 0 500 243" role="img" aria-labelledby="hub11-e-t hub11-e-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub11-e-t">DNS, HTTPS và lượt đọc origin</title>
<desc id="hub11-e-d">Resolver trả IP edge. Client kết nối tới edge. Nếu miss, CloudFront ký lượt đọc S3 và bucket xét ARN của distribution.</desc>
<defs><marker id="hub11-e-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8 Z" fill="currentColor"/></marker></defs>
<rect x="31" y="36" width="150" height="46" rx="7" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="106" y="65" text-anchor="middle">Client</text><rect x="315" y="36" width="150" height="46" rx="7" fill="#8b5cf6" fill-opacity="0.15" stroke="#8b5cf6"/><text x="390" y="65" text-anchor="middle">Route 53</text><rect x="31" y="154" width="150" height="46" rx="7" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="106" y="183" text-anchor="middle">CloudFront</text><rect x="315" y="154" width="150" height="46" rx="7" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b"/><text x="390" y="183" text-anchor="middle">Bucket S3</text>
<g data-step="1"><path d="M182 50 H313" fill="none" stroke="currentColor" marker-end="url(#hub11-e-a)"/><path d="M314 70 H183" fill="none" stroke="currentColor" marker-end="url(#hub11-e-a)"/><text x="247" y="43" text-anchor="middle">Qua resolver</text><text x="247" y="91" text-anchor="middle">IP edge</text></g>
<g data-step="2"><path d="M105 83 V152" fill="none" stroke="currentColor" marker-end="url(#hub11-e-a)"/><text x="113" y="123">HTTPS</text></g>
<g data-step="3"><path d="M182 177 H313" fill="none" stroke="currentColor" marker-end="url(#hub11-e-a)"/><text x="247" y="166" text-anchor="middle">OAC ký</text></g>
<g data-step="4"><path d="M314 194 H183" stroke="#f43f5e" stroke-width="2" marker-end="url(#hub11-e-a)"/><text x="248" y="220" text-anchor="middle">403 · ARN khác</text></g>
</svg>
<step-note data-step="1">Resolver hỏi Route 53 theo chuỗi uỷ quyền. Khi đã có đáp án trong cache DNS, resolver dùng lại IP còn hạn.</step-note>
<step-note data-step="2">CloudFront kết thúc TLS cho tên người dùng gọi. Chứng chỉ phía viewer được kiểm ở bước này.</step-note>
<step-note data-step="3">Khi cần lấy object, CloudFront ký lần gọi mới theo cấu hình OAC của origin.</step-note>
<step-note data-step="4">Bucket policy so ARN và từ chối lượt đọc. Trình duyệt vẫn thấy TLS thành công.</step-note>
</step-flow>

> **Nguồn.** Hướng dẫn AWS dùng bucket S3 thông thường, chế độ luôn ký và điều kiện `AWS:SourceArn` cho lượt đọc. Với SSE-KMS, quyền trên khoá đi theo một lần đánh giá khác. Lab dùng SSE-S3 để cô lập lỗi ở bucket policy. [CloudFront OAC với S3](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)

#### ⏸ Dừng lại — đoán trước

Policy đã sửa. Tại cùng một điểm edge, `/status.txt?retry=2` vẫn cho 403 còn một đường dẫn có sẵn khác cho 200. Cache policy bỏ qua query string. Phép thử nào hợp với dữ kiện này?

- A. Tăng `retry` vì mỗi giá trị chắc chắn tạo một bản cache mới.
- B. Kiểm thời gian giữ lỗi của edge và gọi lại đường dẫn cũ sau khoảng đó.
- C. Đổi A alias sang CNAME để tải lại origin response.

### 2.3 Edge giữ một bản theo khoá và thời hạn

Chọn **B**. **Cache key** là khoá CloudFront dùng để tìm response đã giữ. Cache policy quyết định có tính thêm query string, header và cookie ngoài đường dẫn hay không. Nếu policy bỏ query string, `?retry=2` vẫn dùng bản trước đó. CloudFront mặc định giữ lỗi 10 giây (tra 30/11/2026). Khi hai lượt gọi ra kết quả khác nhau, so `x-amz-cf-pop` để biết chúng đến cùng điểm edge hay không.

**TTL** là thời gian bản cache còn hợp lệ. Giá trị do origin gửi, ví dụ `Cache-Control: max-age=300`, chịu sàn và trần của cache policy. Thiếu chỉ dẫn hết hạn thì dùng default TTL. Với asset tĩnh, đổi tên theo phiên bản tạo một URL mới. Nếu phải giữ URL và muốn edge cập nhật trước hạn, dùng invalidation để xoá bản ở CloudFront. Trình duyệt có cache riêng.

> **Nguồn.** AWS mô tả các thành phần của cache key, cách CloudFront dùng TTL và thời gian cache lỗi mặc định. [Cache key](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html) · [TTL](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html) · [Cache lỗi](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/custom-error-pages-expiration.html) · [Invalidation](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html)

## 3. Con số và một phép tính thử

Bài lab dùng managed cache policy `CachingOptimized`. AWS công bố minimum TTL 1 giây, default TTL 86.400 giây và maximum TTL 31.536.000 giây (tra 30/11/2026). Giả sử tại một edge, CloudFront nhận bản v1 của `/status.txt` tại 10:00:00 với `Cache-Control: max-age=300`. S3 ghi đè v2 lúc 10:00:55, CDN chưa có invalidation và vẫn giữ v1. [Managed cache policies](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html)

```text
TTL trong khoảng của policy = 300 giây
Mốc hết hạn = 10:00:00 + 300 giây = 10:05:00
Khoảng từ lúc ghi v2 đến mốc hết hạn = 300 − 55 = 245 giây
Tại 10:02:30, thời hạn còn lại = 300 − 150 = 150 giây
```

<svg viewBox="0 0 500 215" role="img" aria-labelledby="hub11-c-t hub11-c-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">
<title id="hub11-c-t">TTL ở edge và thời điểm ghi S3</title>
<desc id="hub11-c-d">Biểu đồ thời gian cho thấy edge giữ v1 đến giây 300 trong khi origin có v2 từ giây 55.</desc>
<defs><marker id="hub11-c-a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8 Z" fill="currentColor"/></marker></defs>
<text x="14" y="32">Tính từ lúc edge lấy bản v1</text>
<path d="M112 75 H466" stroke="currentColor" marker-end="url(#hub11-c-a)"/>
<path d="M112 69 V82 M175 69 V82 M453 69 V82" stroke="currentColor"/>
<g text-anchor="middle"><text x="112" y="61">0 s</text><text x="175" y="61">55 s</text><text x="453" y="61">300 s</text></g>
<text x="14" y="113">Edge</text><rect x="112" y="94" width="341" height="29" rx="4" fill="#3b82f6" fill-opacity="0.15" stroke="#3b82f6"/><text x="277" y="114" text-anchor="middle">v1 còn hạn</text>
<text x="14" y="157">S3</text><path d="M112 153 H175" stroke="currentColor" stroke-width="2"/><rect x="175" y="137" width="278" height="29" rx="4" fill="#10b981" fill-opacity="0.15" stroke="#10b981"/><text x="312" y="157" text-anchor="middle">v2 đã ghi</text>
<path d="M175 84 V177 M453 84 V177" stroke="currentColor" opacity="0.45" stroke-dasharray="4 4"/>
<text x="314" y="195" text-anchor="middle">Cùng URL còn trả v1 tại edge</text>
</svg>

> **Suy luận.** Request tại 10:02:30 vẫn có thể thấy v1 từ edge đã giữ bản đó. Ở edge chưa từng lấy v1, lượt miss có thể thấy v2 ngay sau khi bản mới được ghi. Đo riêng cache trình duyệt khi dùng chung header `max-age` cho cả hai tầng.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dùng Bash, AWS CLI v2, `jq`, `curl` và `dig`. Khoảng 25 phút thao tác, cộng thời gian triển khai và vô hiệu hoá distribution. Dự trù dưới 0,01 USD với hai file S3 nhỏ và CloudFront còn hạn mức miễn phí hằng tháng (1 TB truyền ra và 10 triệu request). Nếu làm thêm DNS, xoá zone trong 12 giờ để phí zone bằng 0 USD. Dưới 20 query chuẩn khoảng `20 × 0,40 / 1.000.000 = 0,000008 USD`. Giá tra 30/11/2026. [Giá Route 53](https://aws.amazon.com/route53/pricing/) · [Giá CloudFront](https://aws.amazon.com/cloudfront/pricing/pay-as-you-go/) · [Giá S3](https://aws.amazon.com/s3/pricing/)

### 4.1 Tạo origin riêng tư và distribution

Dùng hostname mặc định để cô lập lỗi OAC. Dừng nếu STS trả account khác dự kiến. Bucket mới dùng Block Public Access và SSE-S3 mặc định. [Mặc định của S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingBucket.html)

```bash
export AWS_PROFILE=sandbox AWS_DEFAULT_REGION=us-east-1 AWS_REGION=us-east-1
aws sts get-caller-identity
export AWS_PAGER="" AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub11-XXXXXXXX")
LAB=$(basename "$WORK" | tr '[:upper:]' '[:lower:]')
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET="$LAB-$ACCOUNT"
S3HOST="$BUCKET.s3.us-east-1.amazonaws.com"
aws s3api create-bucket --bucket "$BUCKET"
printf 'release v1\n' > "$WORK/release.txt"
for key in status.txt verify.txt; do
  aws s3api put-object --bucket "$BUCKET" --key "$key" \
    --body "$WORK/release.txt" --cache-control 'max-age=300' --content-type text/plain
done
OAC=$(aws cloudfront create-origin-access-control \
  --origin-access-control-config \
  "Name=$LAB,SigningProtocol=sigv4,SigningBehavior=always,OriginAccessControlOriginType=s3" \
  --query OriginAccessControl.Id --output text)
jq -n --arg name "$LAB" --arg origin "$S3HOST" --arg oac "$OAC" '{
  CallerReference:$name, Comment:$name, Enabled:true,
  Origins:{Quantity:1, Items:[{
    Id:$name, DomainName:$origin, OriginAccessControlId:$oac,
    S3OriginConfig:{OriginAccessIdentity:""}
  }]},
  DefaultCacheBehavior:{
    TargetOriginId:$name, ViewerProtocolPolicy:"redirect-to-https",
    CachePolicyId:"658327ea-f89d-4fab-a63d-7e88639e58f6"
  },
  ViewerCertificate:{CloudFrontDefaultCertificate:true}
}' > "$WORK/distribution.json"
aws cloudfront create-distribution \
  --distribution-config "file://$WORK/distribution.json" > "$WORK/created.json"
DIST=$(jq -r '.Distribution.Id' "$WORK/created.json")
HOST=$(jq -r '.Distribution.DomainName' "$WORK/created.json")
ARN=$(jq -r '.Distribution.ARN' "$WORK/created.json")
```

### 4.2 Gài lỗi quyền và phân biệt với DNS

Đổi ký tự cuối ARN để mô phỏng policy còn dùng distribution cũ. Sau khi trạng thái `Deployed`, lần đầu qua CloudFront phải cho 403 của bài toán.

```bash
WRONG_ARN="${ARN%?}A"
[ "$WRONG_ARN" != "$ARN" ] || WRONG_ARN="${ARN%?}B"
jq -n --arg r "arn:aws:s3:::$BUCKET/*" --arg src "$WRONG_ARN" '{
  Version:"2012-10-17",
  Statement:[{Effect:"Allow",Principal:{Service:"cloudfront.amazonaws.com"},
    Action:"s3:GetObject",Resource:$r,Condition:{StringEquals:{"AWS:SourceArn":$src}}}]
}' > "$WORK/broken.json"
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "file://$WORK/broken.json"
aws cloudfront wait distribution-deployed --id "$DIST"
curl -sS -D - -o /dev/null "https://$HOST/status.txt"
curl -sS -D - -o /dev/null "https://$S3HOST/status.txt"
aws s3api get-bucket-policy --bucket "$BUCKET" --query Policy --output text | jq .
printf 'ARN của distribution: %s\n' "$ARN"
```

### 4.3 Sửa quyền và kiểm lại edge

<details>
<summary>Mở sau khi đã tìm ra ARN mà bucket đang dùng</summary>

Thay ARN trong bucket policy. Kiểm `/verify.txt` trước vì chưa được gọi qua edge, rồi kiểm `/status.txt` sau. Mỗi vòng chờ tối đa hai phút để policy có hiệu lực và cache lỗi hết hạn.

```bash
jq --arg src "$ARN" '.Statement[0].Condition.StringEquals["AWS:SourceArn"]=$src' \
  "$WORK/broken.json" > "$WORK/fixed.json"
aws s3api put-bucket-policy --bucket "$BUCKET" --policy "file://$WORK/fixed.json"
fetch_when_ready() {
  local deadline=$((SECONDS + 120))
  until curl -fsS --max-time 5 -D - "https://$HOST/$1"; do
    [ "$SECONDS" -lt "$deadline" ] || return 1
    sleep 10
  done
}
fetch_when_ready verify.txt
fetch_when_ready status.txt
curl -sS -D - -o /dev/null "https://$S3HOST/status.txt"
```

Qua edge sẽ thấy `release v1`, còn lượt S3 trực tiếp vẫn 403.

</details>

### 4.4 Thử DNS trực tiếp trên zone chưa uỷ quyền

Nếu có quyền quản trị một miền, dùng tên miền đó thay `example.com`. Hỏi thẳng NS để thử CNAME, nên bước này không cần uỷ quyền từ miền cha hay thay đổi DNS đang phục vụ. [Tạo public hosted zone](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/CreatingHostedZone.html)

```bash
DOMAIN=example.com
ZONE="$LAB.${DOMAIN%.}."
aws route53 create-hosted-zone --name "$ZONE" --caller-reference "$LAB" \
  > "$WORK/zone.json"
ZONE_ID=$(jq -r '.HostedZone.Id | split("/")[-1]' "$WORK/zone.json")
NS=$(jq -r '.DelegationSet.NameServers[0]' "$WORK/zone.json")
RECORD="cdn.$ZONE"
jq -n --arg name "$RECORD" --arg value "$HOST." '{
  Name:$name,Type:"CNAME",TTL:60,ResourceRecords:[{Value:$value}]
}' > "$WORK/record.json"
jq -n --slurpfile rr "$WORK/record.json" \
  '{Changes:[{Action:"CREATE",ResourceRecordSet:$rr[0]}]}' > "$WORK/change.json"
CHANGE=$(aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" \
  --change-batch "file://$WORK/change.json" --query ChangeInfo.Id --output text)
aws route53 wait resource-record-sets-changed --id "$CHANGE"
dig @"$NS" "$RECORD" CNAME +norecurse +noall +answer

jq '.Changes[0].Action="DELETE"' "$WORK/change.json" > "$WORK/delete-record.json"
CHANGE=$(aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" \
  --change-batch "file://$WORK/delete-record.json" --query ChangeInfo.Id --output text)
aws route53 wait resource-record-sets-changed --id "$CHANGE"
aws route53 delete-hosted-zone --id "$ZONE_ID"
```

### 4.5 Dọn tài nguyên

Tắt distribution, chờ triển khai, rồi xoá bằng ETag mới trước khi xoá OAC.

```bash
aws cloudfront get-distribution-config --id "$DIST" > "$WORK/current.json"
ETAG=$(jq -r '.ETag' "$WORK/current.json")
jq '.DistributionConfig | .Enabled=false' "$WORK/current.json" > "$WORK/disabled.json"
aws cloudfront update-distribution --id "$DIST" --if-match "$ETAG" \
  --distribution-config "file://$WORK/disabled.json"
aws cloudfront wait distribution-deployed --id "$DIST"
ETAG=$(aws cloudfront get-distribution-config --id "$DIST" --query ETag --output text)
aws cloudfront delete-distribution --id "$DIST" --if-match "$ETAG"
OAC_ETAG=$(aws cloudfront get-origin-access-control --id "$OAC" --query ETag --output text)
aws cloudfront delete-origin-access-control --id "$OAC" --if-match "$OAC_ETAG"
for key in status.txt verify.txt; do
  aws s3api delete-object --bucket "$BUCKET" --key "$key"
done
aws s3api delete-bucket-policy --bucket "$BUCKET"
aws s3api delete-bucket --bucket "$BUCKET"
rm -f "$WORK"/{release.txt,distribution.json,created.json,broken.json,fixed.json,zone.json,record.json,change.json,delete-record.json,current.json,disabled.json}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao dig thẳng vào NS của zone thấy bản ghi mới còn resolver công cộng vẫn trả kết quả cũ?**

<details>
<summary>Đáp án</summary>

Hỏi trực tiếp chỉ kiểm nội dung tại NS chỉ định. Resolver công cộng đi qua uỷ quyền và có thể còn cache. Xem miền cha đang cấp bộ NS nào rồi đối chiếu TTL của câu trả lời đang thấy.

</details>

**2. Vì sao trình duyệt xong TLS nhưng bucket vẫn trả AccessDenied?**

<details>
<summary>Đáp án</summary>

Chứng chỉ xác thực tên ở lượt client tới CloudFront. Khi đọc từ origin, S3 đánh giá request do CloudFront ký. Statement phải khớp action, object và ARN của distribution thực sự gọi.

</details>

**3. Vì sao thêm query string chưa giúp bỏ qua 403 đã cache?**

<details>
<summary>Đáp án</summary>

Policy có thể bỏ qua query string, nên hai URL dùng cùng cache key và cùng response lỗi. Thử một key chưa được gọi mà cùng phạm vi policy hoặc đợi error TTL trước khi gọi lại URL ban đầu.

</details>

**Ôn lại — Bài 10. Vì sao bỏ NAT cho subnet chỉ đọc S3 cần kiểm association của bảng route?**

<details>
<summary>Đáp án</summary>

Gateway endpoint chỉ cài route prefix list vào những bảng được chọn. Nếu subnet dùng bảng khác, gói đến S3 ngoài CIDR của VPC có thể hết đường ngay sau khi bỏ NAT.

</details>

## 6. Đi sâu

- [[17-route53-cloudfront]] — Đọc khi cần đưa nhiều nhóm người dùng về các origin khác nhau hoặc cần policy định tuyến và health check.
- [[net-20-dns-phan-giai]] — Đọc khi cần lần từng lần hỏi từ root tới máy chủ có thẩm quyền.
- [[net-26-cdn]] — Đọc khi đã tái hiện hit và miss và cần hiểu lúc nhiều tầng cache dùng chung một origin.
- [[14-storage-design]] — Đọc khi chọn cách tổ chức object, mã hoá và vòng đời cho bucket đứng sau CloudFront.

→ **Bài 12 — EC2 thực chiến** — Từ đường phân phối file qua edge, chuyển sang dựng và vận hành máy chạy ứng dụng.
