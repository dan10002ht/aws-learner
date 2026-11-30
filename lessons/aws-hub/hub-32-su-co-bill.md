# Bài 32 — Sự cố bill và dọn dẹp

## 1. Tình huống

Bút đỏ của kế toán khoanh đúng một dòng trên bản in chi phí số hoá bản đồ địa hình. Dòng đó tăng 54 USD trong chín ngày, dù nhóm đã kết thúc đợt thử và dashboard không còn lượt xử lý nào. Stack đã biến mất khỏi Region thường dùng, nơi danh sách EC2 cũng trống. Khoản phát sinh nằm dưới EC2 - Other, còn bộ lọc tag chưa tìm thấy tên dự án. Bạn xin mảnh bằng chứng nào để lần tới thứ vẫn tính tiền?

## ⏸ Dừng lại — đoán trước

Bạn chọn nguồn nào để bắt đầu khoanh phạm vi?

- A. Lấy chi tiết khoản tăng theo loại usage, account và Region, rồi chọn API kiểm kê tương ứng.
- B. Mở lịch sử xoá stack để tìm tất cả tài nguyên CloudFormation từng tạo cho dự án.
- C. Lọc mọi báo cáo theo tag dự án và lấy ngày đóng stack làm điểm kết thúc điều tra.

## 2. Cơ chế

### 2.1 Đi từ dòng tiền tới nơi cần kiểm kê

Chọn **A**. Ảnh EC2 chỉ trả lời Region và loại tài nguyên đang mở trên màn hình. Lịch sử stack đáng xem sau khi đã biết khoản nào tăng, vì hạ tầng dùng trong đợt thử có thể nằm ngoài stack. Ghi kỳ hoá đơn, khoảng ngày có biến động và account nhận bill. Để so riêng phí gp3, giữ Unblended cost và đặt Charge type → Include only → Usage. Credit và Refund là loại dòng riêng, nên cần thêm bộ lọc khi so mức sử dụng. [Cost Explorer — Charge type](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-filtering.html)

Mở Bills để đối chiếu nhóm dịch vụ và kỳ tính tiền. Trong Cost Explorer, chọn độ phân giải theo ngày và thu hẹp về EC2 - Other. Nhóm theo **Usage type**, tức tên loại sử dụng mà hệ thống tính phí ghi nhận, để tìm dòng thay đổi. Sau đó lọc theo dòng ấy, lần lượt kiểm linked account và Region. Giữ bộ lọc đã chốt qua mỗi lần đổi cách nhóm, vì tên Region và account có ích nhất khi gắn với đúng dòng phí đang điều tra.

Đội số hoá tìm thấy phần tăng dưới loại lưu trữ volume gp3 ở account thử nghiệm, tập trung tại một Region khác với ảnh chụp EC2. Người trực chuyển sang EBS của account đó và kiểm volume theo trạng thái, thời điểm tạo, dung lượng và thông tin gắn đĩa. Kiểm thêm các Region đã bật trong account nếu cần xác nhận tài nguyên thử nghiệm đã được dọn hết. Danh sách chỉ hoàn chỉnh khi ghi cả Region không truy cập được. Một lỗi quyền cần được chuyển cho người có quyền kiểm, vì lỗi đó không cho biết số dư tài nguyên.

> **Nguồn.** Cost Explorer tách EC2 - Instances và EC2 - Other, và dữ liệu được cập nhật ít nhất mỗi 24 giờ. Một phần dữ liệu có thể cập nhật muộn hơn. Dùng API dịch vụ để đọc trạng thái ngay lúc xử lý. [Billing và Cost Explorer](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/differences-billing-data-cost-explorer-data.html) · [Làm mới dữ liệu](https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html)

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 236" role="img" aria-labelledby="hub32-bill-t hub32-bill-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub32-bill-t">Khoanh Region từ dòng phí</title>
<desc id="hub32-bill-d">Dòng phí gp3 dẫn sang Region phụ. Ảnh EC2 Region chính nằm ngoài đường điều tra.</desc>
<defs><marker id="hub32-bill-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="currentColor"/></marker></defs>
<rect x="122" y="15" width="256" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="250.0" y="39" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">EC2 - Other · lưu trữ gp3</text>
<path d="M250 53 V75" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub32-bill-a)"/>
<rect x="18" y="83" width="464" height="137" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/>
<text x="32" y="108" text-anchor="start" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Account thử nghiệm</text>
<rect x="34" y="124" width="190" height="77" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/>
<text x="129" y="151" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Region thường dùng</text>
<text x="129" y="177" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Danh sách EC2 trống</text>
<rect x="272" y="124" width="194" height="77" rx="8" fill="#f43f5e" fill-opacity=".15" stroke="#f43f5e"/>
<text x="369" y="151" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Region trên dòng phí</text>
<text x="369" y="177" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Volume gp3 rời máy</text>
<path d="M250 110 H369 V124" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub32-bill-a)"/>
</svg>

Nếu đã bật chi tiết theo tài nguyên cho dịch vụ được hỗ trợ, đối chiếu thêm ID. Nếu chưa có, ghép thời điểm tạo và dung lượng, rồi lần dấu vết theo **Bài 28 — Điều tra bằng CloudTrail**.

#### ⏸ Dừng lại — đoán trước

Region có khoản tăng trả về hai volume gp3 ở trạng thái `available`. Một volume 250 GB có tag giữ tới cuối đợt khôi phục, volume còn lại 2.250 GB chưa có tag. Một kỹ sư từng dùng account này để chuyển dữ liệu giữa hai đợt thử. Bạn gắn quyết định dọn vào dấu hiệu nào?

- A. Dung lượng 2.250 GB khớp phí ước lượng, nên xóa sau khi lưu ID vào ticket.
- B. Giữ cả hai đến khi hết kỳ hoá đơn để bảng chi phí xác nhận khoản nào biến mất.
- C. Dùng dung lượng và trạng thái để xếp thứ tự điều tra, rồi đối chiếu nguồn tạo, chủ sở hữu và yêu cầu giữ dữ liệu trước khi xóa.

### 2.2 Chặn phát sinh và giữ bằng chứng

Chọn **C**. Dung lượng lớn giải thích được phép tính, còn `available` cho biết volume chưa gắn vào instance. Một volume được tháo trong lúc di chuyển dữ liệu hoặc chuẩn bị phục hồi cũng có thể ở trạng thái đó. Ghi ID, Region, trạng thái, thời điểm tạo, dung lượng, thông số hiệu năng và bằng chứng xác nhận của đội sở hữu. Kiểm lại trạng thái ngay trước khi dọn. Với ca này, sau khi đội số hoá xác nhận volume 2.250 GB là bản làm việc có thể bỏ và không còn job sử dụng, bạn yêu cầu xoá đích danh volume đó. Volume 250 GB tiếp tục nằm trong thời hạn giữ đã ghi ở ticket phục hồi.

> **Nguồn.** EBS tính dung lượng gp3 đã cấp đến khi giải phóng. Volume phải ở trạng thái `available` để xoá, và việc xoá làm mất dữ liệu trên đó. Với EC2 đã dừng, EBS vẫn có thể tiếp tục tính tiền. [Giá EBS](https://aws.amazon.com/ebs/pricing/) · [Xoá volume](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-deleting-volume.html) · [Dừng và khởi động EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html)

Tạm dừng lịch của job còn tạo volume trước khi dọn. Nếu bill tính snapshot, kiểm danh sách snapshot riêng. Ghi thời điểm dừng nguồn tạo và thời điểm AWS xác nhận đã xoá, theo UTC. Đọc lại API trong đúng account và Region để xác minh volume không còn. Sau khi Cost Explorer nạp thêm ngày sử dụng, mở cùng bộ lọc và so phần phát sinh mới. Tổng tháng vẫn chứa chín ngày chi phí đã tích luỹ, nên theo dõi mức tăng từng ngày. Nếu ngày sau giờ xoá vẫn có mức tăng tương tự, trở lại danh sách account và Region cùng loại usage để tìm ứng viên còn lại.

Khi cần đề nghị điều chỉnh khoản phí, mở case **Account and billing support** từ account có quyền xử lý bill. Gửi kỳ hoá đơn, phạm vi ngày, loại usage, account, Region, ID đã xác minh, tổng tiền đang đề nghị xem xét và các mốc dừng. Ví dụ, hãy ghi 54 USD là ước tính phần storage của volume trong chín ngày và đính kèm dòng bill tương ứng khi có. Ghi dữ liệu nào còn chưa khớp để Support có thể đối chiếu, cùng biện pháp đã áp dụng để tránh phát sinh tiếp. Việc điều chỉnh do AWS xem xét. Đội vận hành vẫn đóng phần chặn phát sinh dựa trên kiểm kê và nhật ký thay đổi. [AWS Support — quản lý case](https://docs.aws.amazon.com/awssupport/latest/user/case-management.html)

### 2.3 Biến một lần dọn thành lượt kiểm kê định kỳ

Bắt đầu từ danh sách tài nguyên của dịch vụ rồi tra tag của từng mục. Đối với EBS, gọi `DescribeVolumes` ở các Region đã bật và giữ cả mục không có tag. Phân công người nhận theo account khi thiếu `Owner`, rồi mở ticket nếu volume đã rời instance và vẫn chưa tìm được mục đích sử dụng. Chọn một mốc để đội có thời gian phản hồi, chẳng hạn 72 giờ kể từ **lần đầu lượt quét thấy volume rời máy**. Trường `CreateTime` chỉ cho biết lúc tạo đĩa, nên không thay thế được mốc này.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 255" role="img" aria-labelledby="hub32-scan-t hub32-scan-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub32-scan-t">Hàng rà soát theo thời gian quan sát</title>
<desc id="hub32-scan-d">Hai hàng cho biết volume gắn hay rời máy. Mốc 72 giờ tạo ranh giới theo dõi, chỉ volume rời máy thiếu hồ sơ được đưa đi xác minh.</desc>
<defs><marker id="hub32-scan-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="currentColor"/></marker></defs>
<rect x="120" y="114" width="355" height="77" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/>
<rect x="346" y="114" width="129" height="77" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/>
<text x="64" y="82" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Gắn máy</text>
<text x="64" y="156" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Rời máy</text>
<path d="M120 77 H475" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/>
<path d="M120 202 H477" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub32-scan-a)"/>
<path d="M347 193 V211" fill="none" stroke="currentColor" stroke-width="1.5"/>
<text x="347" y="230" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">72 giờ</text>
<text x="215" y="244" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Từ lần đầu thấy rời máy</text>
<circle cx="260" cy="77" r="6" fill="#3b82f6"/>
<circle cx="245" cy="150" r="6" fill="#10b981"/>
<text x="245" y="176" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Có lịch giữ</text>
<circle cx="409" cy="150" r="6" fill="#f43f5e"/>
<text x="409" y="176" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Xác minh</text>
</svg>

Nếu volume đã gắn lại lúc tái kiểm, đóng ticket theo trạng thái mới. Quy ước `Owner`, `Project` và `RetainUntil` giúp ticket đi đúng người và biết lúc nào cần hỏi lại. Dùng tag policy trong Organizations để thống nhất cách viết và giá trị ở những loại tài nguyên được hỗ trợ. Kiểm riêng cấu hình required tag keys và luồng tạo nếu mục tiêu là buộc có tag từ đầu. Lượt quét vẫn phải nhìn cả tài nguyên trực tiếp, vì một truy vấn Resource Groups Tagging API không đưa vào danh sách những tài nguyên chưa từng được gắn tag. Trên phần theo dõi tiền, kích hoạt tag phân bổ chi phí ở Billing nếu muốn dùng tag đó làm chiều lọc. Xem **Bài 2 — Dựng account an toàn** cho tầng phát hiện và **Bài 4 — Mô hình chi phí** cho cách đặt ước lượng trước khi chạy thử.

> **Nguồn.** Kiểm tuân thủ tag cơ bản và khai báo required tag keys là hai cấu hình của tag policy. `GetResources` trả về tài nguyên hiện có tag hoặc từng có tag. Khoảng trống đó giải thích vì sao cần bắt đầu từ API của dịch vụ khi tìm volume chưa từng có tag. [Ví dụ tag policy](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_example-tag-policies.html) · [GetResources](https://docs.aws.amazon.com/resourcegroupstagging/latest/APIReference/API_GetResources.html) · [Kích hoạt tag phân bổ chi phí](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/activating-tags.html)

## 3. Con số và một phép tính thử

Trang giá EBS tra ngày 30/11/2026 minh hoạ vùng có đơn giá gp3 0,08 USD/GB-tháng. Với ví dụ tháng 30 ngày, 2.250 GB được cấp trong chín ngày và các thông số hiệu năng ở mức bao gồm trong giá dung lượng, phần storage đã phát sinh là 54 USD. Nếu đội chờ qua hai ngày làm việc để tiếp tục xác minh, hãy tính ước lượng cho chính hai ngày đó.

```text
2.250 GB × 0,08 USD/GB-tháng = 180 USD/tháng
180 USD × 9 / 30 = 54 USD đã phát sinh
180 USD × 2 / 30 = 12 USD phát sinh thêm sau hai ngày
180 USD × (9 + 2) / 30 = 66 USD nếu dừng sau ngày thứ 11
```

> **Suy luận.** Dùng mức khoảng 6 USD/ngày để đặt hạn phản hồi cho chủ dữ liệu và giải thích tác động của việc chờ. Dùng thời điểm cấp và giải phóng thực tế, đơn giá Region và bộ lọc phí nhất quán khi đối chiếu với bill. gp3 tính theo giây với tối thiểu 60 giây. [Giá EBS](https://aws.amazon.com/ebs/pricing/)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Với hai volume gp3 1 GB trong 30 phút, giả định 0,08 USD/GB-tháng ở mỗi Region, tháng 30 ngày và hiệu năng mặc định, ước tính `2 × 1 × 0,08 × 0,5 / 720 ≈ 0,00011 USD` trước credit và thuế, theo giá tra ngày 30/11/2026. Dọn cả hai ngay trong buổi. [Giá Amazon EBS](https://aws.amazon.com/ebs/pricing/)

### 4.1 Tạo hai volume ở hai Region

Dùng Bash, AWS CLI v2 và `jq`, với profile sandbox có quyền liệt kê Region, AZ, gọi `tag:GetResources` và tạo, xem, xoá volume. Lab dùng `us-east-1` và `us-east-2`. Kiểm account trước khi chạy các lệnh bên dưới. Dùng shell sạch theo **Bài 3 — CLI, SDK và credential chain**.

```bash
export AWS_PROFILE=sandbox AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""
aws sts get-caller-identity
```

Tạo một volume có đánh dấu đang giữ ở Region thường dùng, rồi tạo thêm một volume trống trong Region thứ hai. Chỉ volume có tag mới mang tên lượt lab ở AWS. Lưu ID thứ hai vào file riêng để xác minh và dọn sau bài tập, vì việc tra theo ID có sẵn sẽ bỏ qua bước điều tra.

```bash
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
RUN="hub32-$(date -u +%Y%m%d%H%M%S)-$RANDOM"
WORK=$(mktemp -d /tmp/hub32-XXXXXX)
PRIMARY=us-east-1
SPILL=us-east-2
AZ1=$(aws ec2 describe-availability-zones --region "$PRIMARY" \
  --filters Name=state,Values=available --query 'AvailabilityZones[0].ZoneName' --output text)
AZ2=$(aws ec2 describe-availability-zones --region "$SPILL" \
  --filters Name=state,Values=available --query 'AvailabilityZones[0].ZoneName' --output text)

KEEP=$(aws ec2 create-volume --region "$PRIMARY" --availability-zone "$AZ1" \
  --volume-type gp3 --size 1 --tag-specifications \
  "ResourceType=volume,Tags=[{Key=Name,Value=$RUN-keep},{Key=Owner,Value=lab},{Key=Keep,Value=true}]" \
  --query VolumeId --output text)
aws ec2 create-volume --region "$SPILL" --availability-zone "$AZ2" \
  --volume-type gp3 --size 1 --query VolumeId --output text > "$WORK/created.id"
aws ec2 wait volume-available --region "$PRIMARY" --volume-ids "$KEEP"
aws ec2 wait volume-available --region "$SPILL" --volume-ids "$(cat "$WORK/created.id")"
```

Trong lượt diễn tập, hãy coi file sau là phần tóm tắt mà kế toán chuyển tới. Volume là tài nguyên thật. Tóm tắt được dựng tại chỗ vì buổi lab ngắn hơn chu kỳ cập nhật Cost Explorer.

```bash
jq -n --arg account "$ACCOUNT" --arg region "$SPILL" \
  '{account:$account,service:"EC2 - Other",region:$region,
    usageFamily:"EBS gp3 volume storage",unit:"GB-month"}' > "$WORK/bill-example.json"
jq . "$WORK/bill-example.json"
```

### 4.2 Tìm thứ báo cáo theo tag bỏ sót

Hãy tìm ứng viên theo dòng phí trước, rồi thêm một lượt quét các Region đã bật. Lưu đầu ra riêng cho mỗi Region. `describe-regions` mặc định lấy các Region đã bật. Nếu thiếu quyền, dòng báo lỗi cho biết Region nào còn phải kiểm.

```bash
REGIONS=$(aws ec2 describe-regions --query 'Regions[].RegionName' --output text)
for REGION in $REGIONS; do
  aws ec2 describe-volumes --region "$REGION" \
    --filters Name=status,Values=available Name=volume-type,Values=gp3 \
    --output json > "$WORK/$REGION.json" || printf 'Chưa kiểm được %s\n' "$REGION" >&2
done

TARGET_REGION=$(jq -er .region "$WORK/bill-example.json")
for REGION in "$PRIMARY" "$TARGET_REGION"; do
  jq -r --arg region "$REGION" '.Volumes[] |
    [$region,.VolumeId,.Size,.CreateTime,
      ((.Tags // []) | map(.Key + "=" + .Value) | join(","))] | @tsv' \
    "$WORK/$REGION.json"
done
```

Khoanh ứng viên theo Region, giờ tạo, dung lượng và trạng thái. Sau đó dùng ID đã ghi khi dựng làm đối chứng giữa hai nguồn. Mỗi volume được tra ở Region của nó, nên việc thiếu một dòng sẽ có ý nghĩa ngay cả khi sandbox còn volume khác.

```bash
tag_seen() {
  local mapping
  mapping=$(aws resourcegroupstaggingapi get-resources --region "$1" \
    --resource-type-filters ec2:volume --output json) || return 1
  jq -er --arg id "$2" 'any(.ResourceTagMappingList[]; .ResourceARN | endswith("/" + $id)) | tostring' <<< "$mapping"
}
SPILL_ID=$(cat "$WORK/created.id")
tag_seen "$PRIMARY" "$KEEP"
tag_seen "$TARGET_REGION" "$SPILL_ID"
```

Dự kiến lần lượt thấy `true` cho đĩa có `Keep=true` và `false` cho đĩa chưa từng gắn tag, dù ID thứ hai hiện trong kết quả EC2. Nếu lượt kiểm dương trả `false`, kiểm sự hiện diện của tag và chờ dữ liệu tag cập nhật trước khi diễn giải. Chỉ xoá sau khi đối chiếu với ID ghi lúc tạo.

### 4.3 Xác nhận đúng tài nguyên rồi dừng phát sinh

<details>
<summary>Mở sau khi đã khoanh ứng viên theo Region và dung lượng</summary>

Lấy ID mà lượt dựng đã lưu để đóng vai trò xác nhận của chủ tài nguyên. Phép kiểm sau chỉ chấp nhận đúng ID trong tập ứng viên đã thu ở Region trên dòng phí. Đọc lại trạng thái hiện tại trước khi gọi xóa, rồi dùng waiter để xác minh hậu điều kiện.

```bash
ORPHAN=$(jq -er --arg id "$(cat "$WORK/created.id")" \
  '.Volumes[] | select(.VolumeId == $id and .Size == 1) | .VolumeId' \
  "$WORK/$TARGET_REGION.json") &&
  test "$(aws ec2 describe-volumes --region "$TARGET_REGION" --volume-ids "$ORPHAN" \
    --query 'Volumes[0].State' --output text)" = available &&
  aws ec2 delete-volume --region "$TARGET_REGION" --volume-id "$ORPHAN" &&
  aws ec2 wait volume-deleted --region "$TARGET_REGION" --volume-ids "$ORPHAN" &&
  date -u '+Đã xác minh xoá lúc %Y-%m-%dT%H:%M:%SZ'
```

</details>

> **Chưa đo.** Lượt xoá dự kiến chỉ làm biến mất ID tại Region thứ hai. Dùng volume còn lại để kiểm chỉ có ứng viên đã xác nhận bị xoá. Khi tập viết tóm tắt gửi Support, dùng ID, Region và giờ xoá vừa xác minh, kèm ước lượng của lab. Giữ bản nháp ở máy.

### 4.4 Dọn cả tài nguyên đối chứng

Giữ đúng phiên Bash đang có các biến của lượt làm. Khối sau dọn được cả khi bạn dừng trước bước lời giải. `describe-volumes` dùng filter theo ID để trả danh sách rỗng khi tài nguyên đã biến mất. Chỉ dọn file làm việc khi cả hai waiter đã thành công.

```bash
for REGION in "$SPILL" "$PRIMARY"; do
  ID=$KEEP
  if [ "$REGION" = "$SPILL" ]; then ID=$(cat "$WORK/created.id"); fi
  FOUND=$(aws ec2 describe-volumes --region "$REGION" \
    --filters "Name=volume-id,Values=$ID" --query 'Volumes[0].VolumeId' --output text) || break
  if [ "$FOUND" != None ]; then
    aws ec2 delete-volume --region "$REGION" --volume-id "$ID" || break
  fi
  aws ec2 wait volume-deleted --region "$REGION" --volume-ids "$ID" || break
  if [ "$REGION" = "$PRIMARY" ]; then
    rm -f -- "$WORK"/*.json "$WORK/created.id"
    rmdir -- "$WORK"
  fi
done
```

## 5. Tự kiểm

**1. Vì sao bảng theo ngày và API hiện tại trả lời hai câu hỏi khác nhau sau khi xoá đĩa?**

<details>
<summary>Đáp án</summary>

API cho biết volume còn tồn tại tại thời điểm kiểm. Bảng theo ngày còn giữ các khoản đã phát sinh và cần thời gian nạp dữ liệu. Dùng thời điểm xoá làm mốc, rồi đối chiếu từng ngày sử dụng kế tiếp bằng cùng loại usage, Region và account.

</details>

**2. Vì sao đã có tag policy vẫn cần quét tài nguyên từ API của dịch vụ?**

<details>
<summary>Đáp án</summary>

Chuẩn giá trị tag giúp tìm người phụ trách từ các tag có mặt. Phạm vi báo cáo tuân thủ cơ bản và phạm vi hỗ trợ áp quy tắc phụ thuộc cấu hình. API dịch vụ đưa cả tài nguyên chưa từng có tag vào tập cần rà, để đội vận hành tìm owner hoặc hồ sơ giữ trước khi dọn.

</details>

**3. Vì sao hai đĩa cùng `available` có thể dẫn đến hai quyết định xử lý?**

<details>
<summary>Đáp án</summary>

Trạng thái chỉ xác nhận chúng đang rời máy. Đĩa có mục đích khôi phục vẫn có vòng đời đã được duyệt, trong khi đĩa thử nghiệm đã được chủ xác nhận hết nhu cầu có thể bị xoá và ngừng phát sinh phần dung lượng.

</details>

**Ôn lại — Bài 28. Vì sao nên mở đúng Region và khoảng giờ tạo volume khi dò CloudTrail?**

<details>
<summary>Đáp án</summary>

Event history hiển thị sự kiện quản lý theo Region. Lọc `CreateVolume` trong khoảng thời gian suy từ API của EBS giúp lấy đúng sự kiện làm căn cứ tìm danh tính tạo và lần lại job hoặc người chịu trách nhiệm.

</details>

## 6. Đi sâu

- [[ch4-04-cost-visibility]] — Đọc khi cần chọn độ chi tiết giữa Cost Explorer và báo cáo sử dụng, hoặc thiết kế tag cho nhiều nhóm cùng trả tiền.
- [[ch3-04-detective-controls]] — Đọc khi cần tìm nguồn log đã ghi thao tác tạo tài nguyên ở thời điểm có biến động.
- [[ch3-05-multi-account-governance]] — Đọc khi quy trình quét phải đi qua nhiều account, và đội vận hành cần phân phạm vi quản trị theo OU.

→ **Bài 33 — App serverless end-to-end** — Đưa dấu vết điều tra và đường dọn tài nguyên vào ngay lần dựng ứng dụng đầu tiên.
