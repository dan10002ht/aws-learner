# Bài 1 — AWS là một đống API

## 1. Tình huống

09:12, job kiểm kê `inventory` báo tìm thấy 0 máy trong khi dashboard của đội vận hành vẫn có 6 máy đang phục vụ. Bạn mở EC2 Console ở Oregon và nhìn thấy đủ 6 máy, nhưng chạy lại đúng script từ terminal thì vẫn nhận danh sách rỗng cùng mã HTTP 200. Log của job ghi host `ec2.us-east-1.amazonaws.com`, còn góc Console ghi `us-west-2`. Một đồng nghiệp đề nghị cấp thêm quyền đọc vì nghĩ AWS đang giấu các máy mà job chưa được xem. Bạn cần bằng chứng nào để quyết định nên sửa quyền hay sửa nơi job hỏi?

## ⏸ Dừng lại — đoán trước

Giả sử job và phiên Console cùng đọc một account. Bạn kiểm gì đầu tiên?

- A. Đối chiếu Region trong thao tác liệt kê của hai bên, rồi hỏi lại đúng Region với cùng danh tính của job.
- B. Đổi Availability Zone bên trong `us-east-1` để tìm 6 máy.
- C. Thêm quyền tạo EC2 vì quyền đó bao trùm thao tác liệt kê.
- D. Lấy request ID từ job rồi dùng nó như ID của một máy để tra trong Console.

## 2. Cơ chế

### 2.1 Một lời gọi đi đến một phạm vi

Chọn **A**. Với phép liệt kê EC2 ở đầu bài, HTTP 200 cho biết dịch vụ đã trả lời thành công. Job đã hỏi một nơi khác với nơi bạn đang nhìn. Giữ nguyên danh tính và bộ lọc, đổi Region của job sang `us-west-2` rồi so lại kết quả. Nếu kết quả vẫn rỗng, giữ lại hai lần gọi để đối chiếu các tham số tìm kiếm. Như vậy, bạn có thể quy sự thay đổi cho đúng dữ kiện vừa đổi.

Đội đặt cả sáu máy ở hai **Availability Zone** (AZ) trong cùng **Region** Oregon, tức cùng khu vực AWS. Vì mỗi AZ là một vị trí cách ly bên trong Region, việc chia máy qua hai AZ thay đổi cách chúng chịu sự cố mà vẫn giữ chung phạm vi liệt kê. Subnet chỉ định AZ của máy khi bạn tạo EC2. Vì vậy, nếu đang tìm một máy mất khỏi bảng kiểm kê, hãy chốt Region trước, rồi mới đọc AZ để biết máy nằm ở đâu trong khu vực đó.

**Endpoint** là địa chỉ nhận yêu cầu API. Với cấu hình tiêu chuẩn, AWS CLI dùng tên dịch vụ và Region để chọn địa chỉ. Trong ví dụ, nó gửi lời gọi EC2 tới `ec2.us-west-2.amazonaws.com` cho Oregon. Console cũng dựa trên API để làm việc với tài nguyên, nên nút chọn Region là một phần của đầu vào vận hành. Một lần mở trang có thể gây ra nhiều lời gọi. Khi đối chiếu với CLI, hãy tìm thao tác thực sự lấy dữ liệu bạn đang nhìn, chẳng hạn `DescribeInstances`, rồi so các bộ lọc và phạm vi của riêng thao tác đó. Nhãn của nút trên giao diện thường gói nhiều chi tiết hơn tên operation. [CloudTrail — nguồn sự kiện](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)

> **Nguồn.** EC2 có endpoint theo Region và AWS mô tả các AZ là các vị trí cách ly bên trong một Region. Tài liệu endpoint cũng liệt kê IAM trong nhóm dịch vụ có global endpoint. [EC2 — Regions and Zones](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html) · [AWS service endpoints](https://docs.aws.amazon.com/general/latest/gr/rande.html) · [IAM endpoints](https://docs.aws.amazon.com/general/latest/gr/iam-service.html)

Đổi Region trên trang EC2 rồi liệt kê lại role IAM của cùng account, bạn vẫn thấy cùng tập role. Lý do là CLI gọi IAM qua global endpoint chuẩn `iam.amazonaws.com` trong partition thương mại. Với EC2, hai host ở hình dưới dẫn tới hai phạm vi liệt kê riêng. Hãy so cả hostname lẫn operation để biết request nhắm tới tập tài nguyên nào.

<svg viewBox="0 0 500 314" role="img" aria-labelledby="hub01-a-t hub01-a-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub01-a-t">Hai endpoint EC2 dẫn vào hai phạm vi kiểm kê</title>
<desc id="hub01-a-d">Endpoint phía tây dẫn vào Oregon và bao phủ hai AZ được vẽ, mỗi AZ có ba máy. Endpoint phía đông dẫn vào Virginia, nơi không có máy trong ví dụ.</desc>
<defs><marker id="hub01-a-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g text-anchor="middle"><text x="145" y="24">ec2.us-west-2</text><text x="379" y="24">ec2.us-east-1</text><text x="145" y="43">.amazonaws.com</text><text x="379" y="43">.amazonaws.com</text></g>
<g stroke="currentColor" fill="none" marker-end="url(#hub01-a-arrow)"><path d="M145 51 V88"/><path d="M379 51 V88"/></g>
<g stroke="currentColor" fill-opacity="0.15"><rect x="32" y="94" width="228" height="195" rx="12" fill="#3b82f6"/><rect x="270" y="94" width="198" height="195" rx="12" fill="#8b5cf6"/><rect x="48" y="144" width="196" height="53" rx="6" fill="#10b981"/><rect x="48" y="211" width="196" height="53" rx="6" fill="#10b981"/></g>
<text x="56" y="124">Oregon</text><text x="294" y="124">Virginia</text><text x="65" y="176">AZ thứ nhất</text><text x="65" y="243">AZ thứ hai</text>
<g fill="currentColor"><circle cx="175" cy="170" r="5"/><circle cx="196" cy="170" r="5"/><circle cx="217" cy="170" r="5"/><circle cx="175" cy="237" r="5"/><circle cx="196" cy="237" r="5"/><circle cx="217" cy="237" r="5"/></g>
<text x="369" y="198" text-anchor="middle">0 máy trong ví dụ</text>
</svg>

Trong kiểm kê liên account, AZ có hai trường hữu ích. `ZoneName` là tên như `us-east-1a` mà account dùng. `ZoneId` định danh vị trí vật lý nhất quán giữa các account. Điều này có ích khi hai đội cần biết hai subnet thuộc cùng vị trí: họ đối chiếu Zone ID, vì tên theo chữ cái có thể ánh xạ khác trong một số Region và account. Trong một lần debug lỗi “đếm 0 máy”, tên AZ chưa giúp bạn chọn endpoint. Đọc `RegionName` trước, rồi mới đọc `ZoneName` và `ZoneId` khi câu hỏi chuyển sang nơi đặt máy trong Region. [AWS — AZ IDs](https://docs.aws.amazon.com/global-infrastructure/latest/regions/az-ids.html)

### 2.2 CLI biến tham số thành request đã ký

Bạn gõ `aws ec2 describe-availability-zones --region us-west-2`. Tên operation trong CLI được ánh xạ thành `DescribeAvailabilityZones` của EC2. CLI chọn URL, mã hoá operation và tham số thành HTTP request, rồi ký bằng **Signature Version 4** (SigV4). Chữ ký giúp phía AWS xác thực ai gửi và kiểm các phần đã ký của request. CLI làm phần việc này bằng credential hiện có. **Bài 3 — CLI, SDK và credential chain** sẽ chỉ cách xác định credential đến từ đâu.

Để hai bên tính trên cùng dữ liệu, bên ký dựng một **canonical request**, tức bản biểu diễn theo quy tắc cố định của method, đường dẫn, query, các header được ký và hàm băm của payload. Sau đó CLI lập dữ liệu để ký, gắn phạm vi gồm ngày, Region và dịch vụ, rồi dùng khoá dẫn xuất từ secret để tính chữ ký. AWS tái tạo chữ ký từ request nhận được và thông tin credential. Ví dụ, nếu ký header `host` cho Oregon rồi tự thay header thành địa chỉ Virginia, phần dữ liệu mà AWS dùng để tính đã khác. Khi chạy một lệnh mới với `--region us-east-1`, CLI thực hiện lại cả việc chọn endpoint lẫn ký với phạm vi mới. Đó là hai thay đổi đi cùng nhau trong ví dụ mặc định.

> **Nguồn.** Tài liệu SigV4 mô tả quá trình chuẩn hoá request và phạm vi theo ngày, Region và dịch vụ. Chữ ký giúp xác minh request. Policy vẫn quyết định danh tính đã xác thực được phép thực hiện action hay không. [IAM — AWS Signature Version 4](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html) · [Canonical request và signing scope](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv-create-signed-request.html)

Khi đọc debug, tách ba nơi bạn dễ gộp thành một. Dòng endpoint cho biết CLI định gửi đi đâu. Phần `CanonicalRequest` và `StringToSign` ghi những gì client dùng để ký. Response và request ID cho thấy API đã trả lời gì, khi có phản hồi từ dịch vụ. Một URL đúng trong log chỉ cho biết công đoạn chọn địa chỉ đã chạy đến đó. Nếu client sau đó lỗi kết nối, bạn còn thiếu phản hồi. Nếu gặp `AccessDenied`, hãy ghi lại operation, đích đến và danh tính để chuyển sang nhánh kiểm quyền ở **Bài 7 — Debug AccessDenied**.

| Mảnh bằng chứng | Câu hỏi trả lời được |
|---|---|
| Operation và tham số | Client đã hỏi dịch vụ làm việc gì? |
| Endpoint và signing scope | Client nhắm tới đâu và ký cho Region, dịch vụ nào? |
| HTTP status và request ID | Phản hồi nào thuộc lần gọi đang xem? |

#### ⏸ Dừng lại — đoán trước

Từ cùng mạng nội bộ, bạn vẫn gửi được HTTP request tới ứng dụng trên hai máy cũ. Một lệnh tạo máy mới ở đúng Region lại hết thời gian chờ. Bằng chứng này ủng hộ việc gì?

- A. Tách phép kiểm ứng dụng đang phục vụ khỏi phép kiểm đường tạo máy.
- B. Khẳng định toàn bộ EC2 control plane trong Region vẫn hoạt động vì hai máy còn trả lời.
- C. Khởi động lại hai máy đang phục vụ để xác minh lệnh tạo máy.

### 2.3 Đường quản lý và đường phục vụ

Chọn **A**. Đường gọi dùng để đọc hoặc đổi trạng thái quản lý là **control plane**, chẳng hạn tạo EC2 hoặc liệt kê AZ. Đường thực hiện công việc của tài nguyên đang chạy là **data plane**, chẳng hạn máy nhận HTTPS và trả dữ liệu. Một HTTP 200 từ ứng dụng xác nhận bạn đã đến được ứng dụng trong lần thử đó. Lệnh tạo máy đi vào API EC2 và có các điểm phụ thuộc riêng. Đặt hai kết quả cạnh nhau giúp bạn thu hẹp phạm vi điều tra trước khi chọn hành động.

<svg viewBox="0 0 500 228" role="img" aria-labelledby="hub01-b-t hub01-b-d" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto" font-family="system-ui, sans-serif" font-size="16" fill="currentColor">
<title id="hub01-b-t">Hai đường kiểm cho cùng một hệ thống</title>
<desc id="hub01-b-d">Đội vận hành gửi RunInstances tới API EC2 và thấy timeout. Client ứng dụng gửi HTTPS đến máy đang chạy và nhận HTTP 200.</desc>
<defs><marker id="hub01-b-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8Z" fill="currentColor"/></marker></defs>
<g stroke="currentColor" fill-opacity="0.15"><rect x="18" y="40" width="115" height="47" rx="8" fill="#3b82f6"/><rect x="345" y="40" width="137" height="47" rx="8" fill="#3b82f6"/><rect x="18" y="148" width="115" height="47" rx="8" fill="#10b981"/><rect x="345" y="148" width="137" height="47" rx="8" fill="#10b981"/></g>
<g stroke="currentColor" fill="none" marker-end="url(#hub01-b-arrow)"><path d="M137 64 H337"/><path d="M137 172 H337"/></g>
<path d="M18 115 H482" stroke="currentColor" stroke-opacity="0.35" stroke-dasharray="5 5"/>
<g text-anchor="middle"><text x="76" y="69">Vận hành</text><text x="414" y="69">API EC2</text><text x="237" y="53">RunInstances</text><text x="237" y="88">Timeout</text><text x="76" y="177">Client</text><text x="414" y="177">Máy đang chạy</text><text x="237" y="161">HTTPS</text><text x="237" y="197">HTTP 200</text></g>
</svg>

> **Suy luận.** Nếu phiên tạo máy hết thời gian chờ và chưa có phản hồi, kết quả riêng lẻ chưa chỉ ra lỗi ở AWS, ở đường mạng đến API hay ở bước khác của client. So thêm một phép đọc quản lý trong đúng Region để định hướng. Bảo toàn những máy đang phục vụ trong lúc tìm bằng chứng. [AWS Fault Isolation Boundaries — control planes and data planes](https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/control-planes-and-data-planes.html)

Điều này đổi cả cách đặt phép kiểm trực. Nếu công việc là đảm bảo khách lấy được hoá đơn, probe nên gọi đường HTTP mà khách dùng và kiểm nội dung phù hợp. Để đảm bảo đội trực có thể tăng công suất, theo dõi riêng đường quản lý và tình trạng của cơ chế tăng công suất. Một nhóm máy còn sống cho bạn thời gian điều tra. Nếu mất máy mà thao tác thêm máy đang gặp trục trặc, số máy cũ lại quyết định khả năng chịu tải. Hai tín hiệu cùng hữu ích vì chúng trả lời hai câu hỏi vận hành ở hai thời điểm khác nhau.

## 3. Con số và một phép tính thử

AWS công bố một response mẫu của `DescribeAvailabilityZones` với bốn mục cho `us-west-2`, mang tên từ `us-west-2a` đến `us-west-2d`. Dùng bốn mục từ mẫu đã đối chiếu ngày 30/11/2026 làm dữ liệu đầu vào, giả sử bạn chia 12 worker đều theo số AZ trong response. Sau đó thử giả định tài nguyên của đúng một AZ không còn phục vụ.

```text
12 worker ÷ 4 AZ = 3 worker/AZ
12 worker − 3 worker = 9 worker còn phục vụ
9 ÷ 12 × 100 = 75% số worker ban đầu
```

> **Suy luận.** 75% là tỷ lệ theo số worker trong mô hình chia đều, chưa đo sức tải hay xác minh placement thật. Một response liệt kê AZ chỉ cung cấp danh sách vị trí mà lời gọi trả về. Khi áp dụng trên account của bạn, lấy phân bố từ danh sách máy thay vì suy ra rằng cứ thấy bốn AZ thì workload đã được trải đều. [EC2 API — response mẫu](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/API_DescribeAvailabilityZones.html)

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Lab hỏi lại đúng ca kiểm kê bằng `DescribeInstances`, sử dụng một máy chạy sẵn trong sandbox Oregon. Không dựng thêm máy cho bài này. Chi phí workload hiện hữu vẫn theo giá EC2, còn lab thêm 0 giờ chạy máy, 0 GB lưu trữ và 0 GB truyền dữ liệu từ máy, tức **0 USD tăng thêm** theo trang giá tra ngày 30/11/2026. [Giá EC2 On-Demand](https://aws.amazon.com/ec2/pricing/on-demand/)

Dành 20 phút, dùng Bash, AWS CLI v2 và `grep`. Profile sandbox cần `ec2:DescribeInstances` ở `us-west-2` và `us-east-1`. Log debug nằm trong thư mục tạm chỉ người dùng hiện tại đọc được. Log gốc có thể chứa header xác thực, nên chỉ ghi lại các trường mà bài yêu cầu.

### 4.1 Chọn máy đang chạy ở Oregon

Thay tên profile rồi kiểm account trước. Đọc một ID đang chạy ở Oregon để dùng cùng bộ lọc qua cả ba lần thử. Nếu chưa có máy đang chạy ở đó, thực hành khi có máy sandbox sẵn hoặc sau khi dựng máy ở **Bài 12 — EC2 thực chiến**.

```bash
PROFILE=sandbox
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true AWS_PAGER=""
aws_lab() { aws --profile "$PROFILE" "$@"; }
aws_lab sts get-caller-identity --region us-west-2 --query Account --output text
```

```bash
INSTANCE=$(aws_lab ec2 describe-instances --region us-west-2 \
  --filters Name=instance-state-name,Values=running \
  --query 'Reservations[0].Instances[0].InstanceId' --output json)
printf 'EC2 đã chọn: %s\n' "$INSTANCE"
```

Chỉ tiếp tục nếu đầu ra là một ID dạng `"i-..."`. Bỏ cặp dấu nháy JSON rồi dùng bộ lọc `instance-id`. Đếm ở cấp instance vì một reservation có thể chứa nhiều máy. [AWS CLI — DescribeInstances và bộ lọc](https://docs.aws.amazon.com/cli/latest/reference/ec2/describe-instances.html)

```bash
INSTANCE=${INSTANCE#\"}
INSTANCE=${INSTANCE%\"}
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub01-XXXXXXXX")
inventory() {
  aws_lab ec2 describe-instances --region "$1" --debug \
    --filters "Name=instance-id,Values=${INSTANCE:?Chưa có ID máy}" \
    --query 'length(Reservations[].Instances[])' --output json
}
inventory us-west-2 > "$WORK/baseline.txt" 2> "$WORK/baseline.log" &&
  cat "$WORK/baseline.txt"
```

### 4.2 Cố ý để job hỏi nhầm Region

Giữ nguyên ID và profile nhưng chuyển request sang Virginia, như job trong tình huống. Đối chiếu một máy ở Oregon với 0 máy ở Virginia, rồi tìm endpoint và signing scope để giải thích vì sao lần thứ hai trả `0` dù CLI vẫn thoát thành công.

```bash
inventory us-east-1 > "$WORK/wrong.txt" 2> "$WORK/wrong.log" &&
  cat "$WORK/wrong.txt"
grep -Ei 'Endpoint provider result:|CanonicalRequest:|StringToSign:|^[0-9]{8}/(us-west-2|us-east-1)/ec2/aws4_request$' \
  "$WORK/baseline.log" "$WORK/wrong.log"
```

Khi đọc log, tìm `DescribeInstances` và dòng chứa HTTP status của response. Một lần trả `0` khác với một lần `AccessDenied`. Nếu Virginia bị policy sandbox chặn, bạn cần một profile thử nghiệm có quyền đọc ở cả hai Region để tái hiện đúng kết quả 200.

### 4.3 Sửa đầu vào và xác minh

<details>
<summary>Mở sau khi đã đọc hai kết quả kiểm kê</summary>

Lần hỏi nhầm đi tới `ec2.us-east-1.amazonaws.com`, với phạm vi ký `us-east-1/ec2`. Region đó trả một tập kết quả rỗng cho bộ lọc máy ở Oregon. Truyền lại `us-west-2` và giữ nguyên bộ lọc. Nếu máy vẫn tồn tại, phép đếm quay lại `1`.

```bash
inventory us-west-2 > "$WORK/fixed.txt" 2> "$WORK/fixed.log" &&
  cat "$WORK/fixed.txt"
grep -E 'Endpoint provider result:|^[0-9]{8}/us-west-2/ec2/aws4_request$' \
  "$WORK/fixed.log"
```

Ở job thật, ghi Region cùng operation và kết quả đếm để lần sau bạn có thể so ngay với phạm vi mà ticket yêu cầu. Dùng hostname và chuỗi phạm vi ký khi bản CLI trình bày debug bằng nhãn khác.

</details>

Dọn các file debug cục bộ sau khi ghi chép. Máy sẵn có của sandbox thuộc vòng đời của đội đã dựng nó.

```bash
rm -f "$WORK"/{baseline,wrong,fixed}.{txt,log}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao đổi AZ trong cùng Region không sửa được lần hỏi nhầm endpoint EC2 ở bài này?**

<details>
<summary>Đáp án</summary>

Vì endpoint đang định phạm vi ở cấp Region cho phép liệt kê EC2. AZ là phạm vi hẹp hơn nằm bên trong Region đó. Hãy sửa đầu vào chọn Region trước, rồi dùng AZ để phân tích vị trí máy trong phần kết quả đúng.

</details>

**2. Vì sao khi đổi hostname sau lúc ký, có kết nối HTTPS tới host mới vẫn chưa đủ để request thành công?**

<details>
<summary>Đáp án</summary>

Vì `host` là một phần được ký. AWS xác minh trên request đã nhận, nên sửa host làm đầu vào xác minh khác đầu vào đã dùng lúc ký. Hãy để client tạo và ký request mới cho đúng điểm đến.

</details>

**3. Vì sao một phép gọi HTTP vào máy còn chạy không xác nhận khả năng tăng số máy?**

<details>
<summary>Đáp án</summary>

Lời gọi HTTP chỉ kiểm công việc hiện tại của máy đang chạy. Thêm máy đi qua API quản lý cùng các bước cấp phát riêng. Quan sát khả năng phục vụ và khả năng cấp phát bằng hai tín hiệu độc lập.

</details>

**Ôn lại — Bài 1. Vì sao hai đồng nghiệp dùng hai account nên so Zone ID khi cần xác nhận hai subnet ở cùng vị trí?**

<details>
<summary>Đáp án</summary>

Tên AZ có thể được ánh xạ khác theo account ở một số Region. Zone ID cho cả hai người một giá trị định danh cùng vị trí để đối chiếu. Đây là bài đầu course nên câu ôn lấy từ tình huống vừa học.

</details>

## 6. Đi sâu

- [[01-cloud-concepts]] — Đọc khi cần chọn Region từ yêu cầu độ trễ, dữ liệu và dịch vụ sẵn có.
- [[dva-d1-01-sdk-api]] — Đọc khi chuyển phép thử từ CLI sang SDK và muốn tìm nơi cấu hình client hoặc nhìn lỗi API trong code.
- [[17-route53-cloudfront]] — Đọc khi cần phân biệt API quản lý toàn cục với đường phục vụ lưu lượng ở edge.

→ **Bài 2 — Dựng account an toàn** — Khi đã đọc được nơi một request đi tới, chuẩn bị account và danh tính có thể dùng để thử request đó mỗi ngày.
