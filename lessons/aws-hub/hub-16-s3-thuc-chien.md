# Bài 16 — S3 thực chiến

## 1. Tình huống

Báo cáo đối soát `exports/2026-11-30/ready.csv` tải được khi người trực kiểm thử, nhưng đến lúc kế toán bấm lại thì đường dẫn có chữ ký trả HTTP 404. Log của job dọn ghi đã xoá đúng key đó mặc dù ca bàn giao chưa kết thúc. Bucket đã bật versioning và thời hạn ghi trên đường dẫn vẫn còn. Đội vận hành cần lấy lại báo cáo ngay tại key đang dùng để khỏi gửi lại đường dẫn cho cả nhóm. Vì sao bản cũ còn giữ mà lần tải vẫn thất bại, và thao tác nào đưa báo cáo trở lại?

## ⏸ Dừng lại — đoán trước

Bạn kiểm và sửa theo hướng nào?

- A. Chờ danh sách object bắt kịp lần xoá rồi gửi lại đường dẫn cũ.
- B. Liệt kê version của đúng key, rồi xoá theo ID nếu phần tử hiện hành thực sự là delete marker.
- C. Tạo thêm một URL có chữ ký với thời hạn dài hơn cho cùng key.
- D. Tắt Block Public Access để người nhận tải được bản cũ.

## 2. Cơ chế

### 2.1 Một key có lịch sử riêng

Chọn **B**. S3 general purpose bucket tra object theo cả chuỗi key. Dấu `/` trong `exports/2026-11-30/ready.csv` giúp người vận hành gom các key theo **prefix**, tức phần đầu giống nhau. List với prefix `exports/2026-11-30/` sẽ lấy cả `ready.csv` và `ready.tmp` nếu hai key cùng tồn tại. Thêm delimiter `/` khi cần gom phần sâu hơn thành nhóm trong kết quả list. Khi khôi phục, so khớp toàn bộ key vì cả `ready.csv.checksum` cũng lọt vào lần liệt kê bắt đầu bằng `ready.csv`.

Sau lần put hoặc delete thành công, GET và LIST trực tiếp tới S3 phản ánh trạng thái mới. AWS gọi đó là **strong consistency**. Mốc xác nhận là phản hồi thành công của S3, nên nếu job treo và chưa biết request thành công hay thất bại thì phải đọc lại. Nếu trình duyệt đang tải qua lớp cache, hãy test trực tiếp trên S3 để loại ảnh hưởng của lớp ở giữa. Cơ chế cache nằm ở **Bài 11 — DNS và edge**.

> **Nguồn.** S3 công bố strong read-after-write consistency cho PUT và DELETE của object. Prefix gom key theo chuỗi đầu và delimiter giúp list theo tầng. [S3 User Guide](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html) · [Using prefixes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-prefixes.html)

Versioning giữ một ID riêng cho mỗi lần ghi dưới cùng key. Một lệnh `GetObject` chỉ có bucket và key đọc **version hiện hành**. Nếu bạn muốn lấy một bản cụ thể trong lịch sử, gửi thêm version ID và dùng quyền đọc version. Nhờ vậy, lúc xử lý báo động, hai lần GET cùng key mà hỏi hai phiên bản khác nhau có thể trả hai kết quả đúng cùng lúc.

Khi versioning đang bật, `DeleteObject` thiếu version ID ghi một **delete marker** vào đầu lịch sử. Marker là trạng thái biểu thị key đã bị xoá, vì vậy lần đọc thông thường trả 404 cho principal có đủ quyền để nhận kết quả đó. Các bản dữ liệu vẫn nằm dưới marker và có thể đọc bằng ID. Nếu xoá hẳn version dữ liệu bằng ID của nó, S3 loại bỏ chính version đó. Vì thế hãy nhìn cả tên key, cờ `IsLatest` và trường chứa bản ghi trước khi dùng ID làm thao tác dọn hay phục hồi.

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 190" role="img" aria-labelledby="hub16-version-t hub16-version-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="hub16-version-t">Bản hiện hành của cùng key qua ba thao tác</title>
<desc id="hub16-version-d">Một bản dữ liệu giữ nguyên vị trí. Con trỏ GET trỏ lần lượt vào dữ liệu, marker và lại dữ liệu.</desc>
<defs><marker id="hub16-version-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="currentColor"/></marker></defs>
<text x="340" y="25" text-anchor="middle" fill="currentColor" font-size="17">Lịch sử của ready.csv</text>
<rect x="23" y="88" width="134" height="44" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="90" y="115" text-anchor="middle" fill="currentColor" font-size="15">GET theo key</text>
<rect x="242" y="132" width="196" height="40" rx="7" fill="#10b981" fill-opacity=".15" stroke="currentColor"/><text x="340" y="157" text-anchor="middle" fill="currentColor" font-size="15">v1 — có dữ liệu</text>
<g data-step="1" data-until="1"><path d="M157 112 Q193 112 241 152" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub16-version-arrow)"/><text x="175" y="151" text-anchor="middle" fill="currentColor" font-size="14">200</text></g>
<g data-step="2" data-until="2"><rect x="242" y="50" width="196" height="40" rx="7" fill="#f43f5e" fill-opacity=".15" stroke="currentColor"/><text x="340" y="75" text-anchor="middle" fill="currentColor" font-size="15">m1 — delete marker</text><path d="M157 106 Q194 88 241 71" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub16-version-arrow)"/><text x="179" y="70" text-anchor="middle" fill="currentColor" font-size="14">404</text></g>
<g data-step="3"><path d="M157 112 Q193 112 241 152" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub16-version-arrow)"/><text x="175" y="151" text-anchor="middle" fill="currentColor" font-size="14">200</text></g>
</svg>
<step-note data-step="1">PUT đã tạo v1. GET chỉ có key đọc bản hiện hành và trả nội dung.</step-note>
<step-note data-step="2">DELETE thiếu ID đẩy m1 lên đầu. v1 vẫn còn để đọc bằng ID và quyền đọc version.</step-note>
<step-note data-step="3">DELETE chỉ đích danh m1 loại marker khỏi lịch sử. GET theo key lại thấy v1.</step-note>
</step-flow>

> **Nguồn.** AWS mô tả hai hành vi riêng của DELETE có và thiếu version ID, cùng hành vi 404 khi delete marker là bản hiện hành. [Versioning workflows](https://docs.aws.amazon.com/AmazonS3/latest/userguide/versioning-workflows.html) · [Managing delete markers](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ManagingDelMarkers.html)

Sau khi dừng job dọn, gỡ đúng marker để đưa phần tử ngay dưới lên hiện hành. Nếu phần tử đó cũng là marker, GET vẫn trả 404. Đọc cả lịch sử và cân nhắc copy đúng bản dữ liệu lên cùng key để tạo bản hiện hành mới. Kiểm nội dung với manifest hoặc checksum tin cậy vì HTTP 200 chỉ xác nhận lần đọc đã có dữ liệu. [Restoring previous versions](https://docs.aws.amazon.com/AmazonS3/latest/userguide/RestoringPreviousVersions.html)

### 2.2 Giữ bản để quay lui và đặt lịch dọn

Versioning làm mỗi lần ghi lại cùng báo cáo giữ thêm một bản. **Lifecycle** đặt lịch xử lý từng bản theo tuổi, để bạn giữ đủ thời gian đối soát và dọn các bản thay thế sau đó.

Hai đồng hồ cần theo dõi. `Expiration` lấy tuổi bản hiện hành và trên bucket đang bật versioning sẽ đặt delete marker lên trước một bản hiện hành là dữ liệu. `NoncurrentVersionExpiration` tính tuổi từ lúc version trở thành bản cũ, nghĩa là lúc có version tiếp theo của cùng key. Khi quy tắc thứ hai chạy, version dữ liệu đủ điều kiện bị xoá vĩnh viễn. Một marker có thể nằm sau những lần ghi khác, nên nhận diện marker bằng trường `DeleteMarkers` khi list version, tách khỏi bản dữ liệu trong `Versions`.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 180" role="img" aria-labelledby="hub16-life-t hub16-life-d" style="width:100%;max-width:480px;height:auto;display:block;margin:1.25rem auto">
<title id="hub16-life-t">Hai thời điểm bắt đầu tính tuổi</title>
<desc id="hub16-life-d">Hai thanh trên trục ngày. Bản v1 được tạo ở ngày 1 và bắt đầu tính tuổi noncurrent từ ngày 8.</desc>
<text x="240" y="23" text-anchor="middle" fill="currentColor" font-size="17">Lịch sử tuổi của v1</text>
<rect x="50" y="47" width="133" height="32" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/><text x="116" y="68" text-anchor="middle" fill="currentColor" font-size="14">Hiện hành</text>
<rect x="183" y="47" width="255" height="32" rx="7" fill="#f59e0b" fill-opacity=".15" stroke="currentColor"/><text x="310" y="68" text-anchor="middle" fill="currentColor" font-size="14">Noncurrent</text>
<path d="M50 109H438" fill="none" stroke="currentColor" stroke-width="1.5" />
<path d="M183 80V114" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>
<path d="M50 103v12" fill="none" stroke="currentColor" stroke-width="1.5" /><text x="50" y="135" text-anchor="middle" fill="currentColor" font-size="14">Ngày 1</text>
<path d="M183 103v12" fill="none" stroke="currentColor" stroke-width="1.5" /><text x="183" y="135" text-anchor="middle" fill="currentColor" font-size="14">Ngày 8</text>
<path d="M438 103v12" fill="none" stroke="currentColor" stroke-width="1.5" /><text x="438" y="135" text-anchor="middle" fill="currentColor" font-size="14">Ngày 22</text>
<text x="183" y="158" text-anchor="middle" fill="currentColor" font-size="14">v2 thay v1</text>
<text x="365" y="158" text-anchor="middle" fill="currentColor" font-size="14">Đủ 14 ngày tuổi noncurrent</text>
</svg>

Giả sử bản `v1` ghi ngày 1, rồi bản `v2` thay nó ngày 8. Với `NoncurrentDays=14`, đồng hồ của `v1` bắt đầu ở ngày 8. Khi đánh giá theo lịch Lifecycle, S3 cộng số ngày rồi làm tròn mốc đến nửa đêm UTC kế tiếp. Mốc đủ điều kiện và thời điểm thao tác hoàn tất là hai thời điểm riêng. Điều này quan trọng khi job kiểm dữ liệu đòi biết bản nào *được đảm bảo còn để khôi phục*. Ngay trước khi ra quyết định, xem ID thật từ API và kiểm nội dung, thay vì suy ra chỉ từ ngày trong lịch.

> **Nguồn.** Tuổi noncurrent lấy từ lúc bản kế tiếp được tạo và mốc hành động theo số ngày được làm tròn theo UTC. AWS xử lý expiration bất đồng bộ. [Lifecycle rule elements](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html) · [Expiring objects](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-expire-general-considerations.html)

Thử rule trên prefix hẹp như `exports/tmp/`. Nếu bỏ dấu `/` cuối, rule cũng khớp `exports/tmp-old/2026.csv`. Rule áp lên cả dữ liệu có sẵn, nên kiểm bản nào đủ tuổi ngay ngày đầu.

#### ⏸ Dừng lại — đoán trước

File phục hồi đã đọc được với profile của người trực. Người nhận có URL được phát hành bằng một phiên tạm thời, trên URL ghi thời hạn 10 phút, nhưng phiên dùng để ký đã hết sau 3 phút. Người nhận mở URL ở phút thứ 4. Kết luận nào có ích nhất?

- A. Đọc lại Lifecycle vì 4 phút vẫn nằm trong thời hạn trên URL.
- B. Kiểm phiên ký và tạo URL mới bằng credential còn hiệu lực.
- C. Bỏ mã hoá của object để tránh cho người nhận phải có key.

### 2.3 URL có chữ ký mở quyền cho đúng một thao tác

Chọn **B**. Một **presigned URL** mang chữ ký cho một request cụ thể, như GET đến đúng bucket và key trong ca này. Bên nhận dùng URL như một thông tin mang quyền, còn S3 đánh giá request dựa trên credential và quyền của bên ký. Vì vậy đừng chép toàn bộ URL vào log ứng dụng, ticket hay lịch sử lệnh. Khi phát hành URL tải báo cáo, máy chủ cần xác thực người nhận và tra key từ báo cáo mà họ được quyền xem. Nếu cho client tự điền key rồi ký bằng role có quyền toàn bucket thì thời hạn ngắn vẫn cho phép lấy dữ liệu ngoài phạm vi ứng dụng.

Bạn có thể dùng cùng URL cho nhiều lần GET trong thời gian còn hiệu lực. AWS kiểm hạn khi bắt đầu request. Một lượt tải đang chạy qua mốc hết hạn có thể tiếp tục. Khi mất mạng và phải mở lượt tải mới sau mốc đó, request mới bị từ chối. Hạn thực tế chịu cả thời hạn ghi trên URL lẫn thời hạn credential ký, lấy mốc đến trước. Bucket policy cũng có thể siết thêm điều kiện, chẳng hạn giới hạn tuổi chữ ký. Khi log báo tải hỏng, hãy ghi mốc thời gian và mã lỗi đã lọc query string, rồi kiểm xem vướng thời hạn hay trạng thái của key.

> **Nguồn.** Tài liệu presigned URL giải thích quyền của signer, hạn khi ký bằng credential tạm thời và lần tải tiếp tục nếu đã bắt đầu trước hạn. [Using presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)

**Block Public Access** (BPA) chặn các đường cấp quyền công khai qua ACL và policy, theo tổ hợp chặt nhất trong các lớp áp dụng. Giữ BPA bật và cấp quyền đọc cho principal ký URL để S3 xét request đã ký theo quyền của principal đó.

S3 mặc định mã hoá dữ liệu mới bằng **SSE-S3**, tức dùng khoá do S3 quản lý. Đổi mặc định sang SSE-KMS tác động tới lần ghi mới dùng cấu hình mặc định. Để xác định bản cũ dùng gì, đọc metadata của đúng version. **Bài 30 — Secrets và KMS trong code** giải thích lớp quyền KMS.

> **Nguồn.** BPA xét các lớp cùng áp dụng. S3 tự mã hoá lần upload mới và đổi default encryption không mã hoá lại object đã có. [Block Public Access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html) · [Default encryption](https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html)

## 3. Con số và một phép tính thử

Ngày 30/11/2026, S3 Standard ở `us-east-1` tính 0,023 USD/GB-tháng cho bậc 50 TB đầu. Giả sử 1.000 key báo cáo, mỗi key có một bản hiện hành và hai bản cũ, mỗi version 1 MiB. Cả ba ở S3 Standard tròn một tháng. S3 dùng 1 GB tính tiền bằng 1.024 MiB.

```text
Dung lượng bản hiện hành = 1.000 / 1.024 = 0,9765625 GB
Dung lượng bản cũ        = 2.000 / 1.024 = 1,953125 GB
Tiền lưu cả ba bản      = 2,9296875 × 0,023 = 0,06738 USD/tháng
Phần tăng từ bản cũ     = 1,953125 × 0,023 = 0,04492 USD/tháng
```

> **Suy luận.** Cùng 1.000 dòng trong list object hiện hành, tiền lưu có thể gấp ba khi mỗi key có thêm hai bản cùng kích thước. Đây là phép tính tiền lưu cho các version dữ liệu cố định, bỏ qua byte của marker, request và data transfer. Muốn ước lượng một bucket đang chạy, đo cả tuổi và byte ở phiên bản cũ vì hai đại lượng này quyết định bao nhiêu GB-tháng còn tồn tại sau khi bật Lifecycle. [Amazon S3 Pricing](https://aws.amazon.com/s3/pricing/)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Với `us-east-1`, ngày 30/11/2026, lấy dư 20 request nhóm PUT/COPY/POST/LIST và 20 request nhóm GET ở S3 Standard. Giá lần lượt 0,005 và 0,0004 USD mỗi 1.000 request, tức `20 / 1.000 × 0,005 + 20 / 1.000 × 0,0004 = 0,000108 USD`. Vài chục byte trong dưới một giờ gần như không đổi con số. Mức này trước tín dụng và thuế, dùng được với ngân sách dưới 0,001 USD cho một lượt lab nhỏ. Chọn sandbox còn tín dụng nếu cần thực trả 0 USD. [Amazon S3 Pricing](https://aws.amazon.com/s3/pricing/)

Dùng Bash, AWS CLI v2, `jq` và `curl`. Profile phải quản lý được bucket của lab, ghi, xoá và liệt kê version, đọc cả key lẫn version. Thay `sandbox` bằng profile thử và kiểm account. Làm trong một phiên Bash để các biến còn nguyên tới lúc dọn.

### 4.1 Ghi bản báo cáo và thử hai đường tải

```bash
export AWS_PROFILE=sandbox
export AWS_PAGER="" AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN
aws sts get-caller-identity
export AWS_DEFAULT_REGION=us-east-1 AWS_REGION=us-east-1
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
BUCKET="hub16-$ACCOUNT-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
KEY=exports/2026-11-30/ready.csv
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub16-XXXXXXXX")
printf 'order_id,total\n001,150\n' > "$WORK/ready.csv"
aws s3api create-bucket --bucket "$BUCKET" &&
  aws s3api put-bucket-versioning --bucket "$BUCKET" \
    --versioning-configuration Status=Enabled && sleep 900
```

Khi mới bật versioning, AWS khuyến nghị chờ 15 phút trước các lần ghi và xoá đầu tiên. Dùng thời gian đó để đọc lại cấu hình Lifecycle ở mục 2.2 và dự đoán trước kết quả của ba lần GET trong bài. Chỉ chuyển sang bước xoá khi lệnh ghi dưới đây trả version ID. [Versioning workflows](https://docs.aws.amazon.com/AmazonS3/latest/userguide/versioning-workflows.html)

```bash
aws s3api put-object --bucket "$BUCKET" --key "$KEY" \
  --body "$WORK/ready.csv" --query '{Id:VersionId,Encryption:ServerSideEncryption}'

SIGNED_URL=$(aws s3 presign "s3://$BUCKET/$KEY" --expires-in 600)
curl -fsS -o "$WORK/before.csv" "$SIGNED_URL" &&
  cmp "$WORK/before.csv" "$WORK/ready.csv"
curl -sS -o /dev/null -w '%{http_code}\n' "${SIGNED_URL%%\?*}"
```

Lần có chữ ký phải tải được dữ liệu có cùng byte. Lần bỏ query string thường trả 403 vì client vô danh. Lúc đọc trường `Encryption`, `AES256` cho thấy SSE-S3 đang áp cho bản vừa ghi. Hai request HTTP cùng key ở đây giúp bạn kiểm quyền tải độc lập với mã hoá lưu trữ.

### 4.2 Giả lập job dọn, tìm trạng thái vừa đổi

```bash
aws s3api delete-object --bucket "$BUCKET" --key "$KEY"
curl -sS -o /dev/null -w '%{http_code}\n' "$SIGNED_URL"

aws s3api list-object-versions --bucket "$BUCKET" --prefix "$KEY" \
  --query '{Data:Versions[].{Key:Key,Id:VersionId,Latest:IsLatest},Markers:DeleteMarkers[].{Key:Key,Id:VersionId,Latest:IsLatest}}'
```

Nếu URL vẫn trong hạn và phiên có quyền list bucket, mã GET dự kiến là 404. Lệnh delete sẽ cho biết nó vừa tạo marker. Trong danh sách, tìm dòng có `Latest=true` và kiểm dòng ở nhóm nào. Đoán xem điều gì xảy ra nếu bạn gọi `delete-object` lần nữa mà vẫn bỏ trống version ID. Sau đó xác định ID nào cần truyền để khôi phục **đúng key hiện hành**.

### 4.3 Khôi phục rồi dùng lại URL

<details>
<summary>Mở sau khi đã so khớp key, version và cờ hiện hành</summary>

Lọc marker của đúng key và lấy ID hiện hành. Nếu nhóm rỗng, xem lại kết quả list trước khi gọi delete. Chỉ thao tác trên bucket mới tạo cho lab.

```bash
MARKER=$(aws s3api list-object-versions --bucket "$BUCKET" --prefix "$KEY" |
  jq -er --arg key "$KEY" '
    .DeleteMarkers[]? | select(.Key == $key and .IsLatest) | .VersionId
  ') &&
  aws s3api delete-object --bucket "$BUCKET" --key "$KEY" --version-id "$MARKER" &&
  curl -fsS -o "$WORK/recovered.csv" "$SIGNED_URL" &&
  cmp "$WORK/recovered.csv" "$WORK/ready.csv"
```

Nếu đã quá 10 phút, tạo lại URL cho cùng key rồi chạy hai lệnh kiểm nội dung cuối. Trong cửa sổ còn hạn, việc tải lại bằng chính URL cũ cho thấy lúc nãy đã đổi trạng thái hiện hành của key, còn URL vẫn mang cùng quyền.

</details>

Dọn mọi version và marker trong bucket lab, kể cả marker thừa nếu bạn đã thử xoá thêm. CLI tự gom các trang list, vòng lặp đọc theo tab do `jq @tsv` sinh. Bucket này chỉ chứa key mẫu, không dùng vòng lặp cho key tuỳ ý chứa ký tự điều khiển.

```bash
printf '%s\n' "$BUCKET"
aws s3api list-object-versions --bucket "$BUCKET" > "$WORK/versions.json" &&
  jq -r '((.Versions // []) + (.DeleteMarkers // []))[] | [.Key,.VersionId] | @tsv' \
    "$WORK/versions.json" > "$WORK/versions.tsv" &&
  while IFS=$'\t' read -r object version; do
    aws s3api delete-object --bucket "$BUCKET" --key "$object" --version-id "$version" ||
      break
  done < "$WORK/versions.tsv"
aws s3api delete-bucket --bucket "$BUCKET"
unset SIGNED_URL
rm -f "$WORK"/{ready.csv,before.csv,recovered.csv,versions.json,versions.tsv}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao sau khi nhận phản hồi xoá thành công, việc GET thường trả 404 nhưng GET có version ID vẫn trả được báo cáo?**

<details>
<summary>Đáp án</summary>

GET chỉ có key nhìn phần tử hiện hành là delete marker. GET với ID nhắm vào bản dữ liệu bên dưới marker và dùng quyền đọc version. Hai kết quả cùng phản ánh trạng thái đã xác nhận của key.

</details>

**2. Vì sao `NoncurrentDays=14` chưa cho biết bản ghi từ ngày 1 sẽ bị dọn khi nào?**

<details>
<summary>Đáp án</summary>

Cần biết ngày bản đó mất vị trí hiện hành và quy tắc có thật sự khớp prefix hay không. Sau đó mới tính mốc UTC đủ điều kiện. Kiểm lại danh sách version để biết hành động bất đồng bộ đã xảy ra chưa.

</details>

**3. Vì sao cấp presigned URL cho người nhận vẫn giữ được Block Public Access?**

<details>
<summary>Đáp án</summary>

URL mang chữ ký của principal cụ thể cho một thao tác. S3 xét quyền của principal và các điều kiện áp dụng cho request đó. Quyền công khai qua ACL hay bucket policy không cần tham gia.

</details>

**Ôn lại — Bài 7. Vì sao một statement có `s3:GetObject` trên ARN bucket vẫn chưa cấp quyền cho lần tải báo cáo?**

<details>
<summary>Đáp án</summary>

Lần tải nhắm vào ARN của object có cả bucket và key. Policy của signer cần khớp resource đó và các điều kiện của request, sau đó S3 còn xét các policy áp dụng khác.

</details>

## 6. Đi sâu

- [[05-s3]] — Đọc khi cần so các lớp lưu trữ hoặc muốn thực hành thêm quy tắc chuyển lớp.
- [[14-storage-design]] — Đọc khi yêu cầu giữ bản chống xoá dẫn tới Object Lock hoặc cần sao chép dữ liệu sang Region khác.
- [[ch4-02-storage-cost]] — Đọc khi tiền lưu bản cũ đã đo được và cần tính thêm giá truy xuất và thời gian giữ tối thiểu.

→ **Bài 17 — Vận hành RDS/Aurora** — Theo dõi kết nối ứng dụng khi database đổi writer sang AZ khác.
