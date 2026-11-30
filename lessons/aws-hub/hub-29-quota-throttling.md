# Bài 29 — Quota và throttling

## 1. Tình huống

Bên lề bảng lịch tưới có một phép chia viết tay: 960 đầu đo, chia hai giây, bằng 480. Màn hình của khu nhà kính tra CloudWatch để tô màu các khu tưới. Từ khi mỗi đầu đo có vòng đọc riêng, cả dãy cột có lúc chuyển sang màu xám vài nhịp rồi tự hiện lại. Log của tiến trình thu thập có lỗi `ThrottlingException` ở `GetMetricData`, trùng lúc các đầu đo bắt đầu đọc. Người duyệt đã đối chiếu 480 với mốc 500 request/giây trong tài liệu. Còn thiếu phép đo nào trước khi quyết định sửa lịch gọi hay xin thêm quota?

## ⏸ Dừng lại — đoán trước

Bạn chọn việc gì trước?

- A. Lấy quota đang áp dụng cho API ở đúng account và Region, rồi đếm số lượt gọi, gồm retry, theo từng giây quanh lúc lỗi.
- B. Dùng số trung bình 480 request/giây để kết luận vẫn còn chỗ, rồi cho mỗi đầu đo thêm một lần retry trong cùng nhịp.
- C. Xin ngay 1.000 request/giây từ con số 960 đầu đo, vì hệ thống cần làm mới cả màn hình trong một nhịp.

## 2. Cơ chế

### 2.1 Tra giới hạn và đo cùng đơn vị

Chọn **A**. **Quota** là giới hạn AWS áp cho một phạm vi cụ thể, chẳng hạn số request gọi một API mỗi giây trong một account và Region. Trong CloudWatch, `GetMetricData` có quota mặc định 500 request/giây cho mỗi account ở mỗi Region được hỗ trợ, theo tài liệu tra 30/11/2026. **Service Quotas** là nơi tra giá trị mặc định và, khi dịch vụ cung cấp, giá trị đang áp dụng. Luôn đối chiếu đúng API, đơn vị, account và Region.

`GetMetricData` cho đến 500 truy vấn metric mỗi request. Bảng quota còn ghi 180.000 datapoint/giây khi `StartTime` nằm trong ba giờ gần nhất, tính cho account và Region, không điều chỉnh được. Gộp 40 đầu đo làm giảm request nhưng vẫn trả từng ấy điểm nếu giữ nguyên cửa sổ và chu kỳ lấy mẫu.

> **Nguồn.** Bảng quota CloudWatch ghi 500 request/giây cho `GetMetricData` và các quota datapoint riêng. API reference nêu giới hạn 500 truy vấn metric mỗi request. [CloudWatch service quotas](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch_limits.html) · [GetMetricData](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_GetMetricData.html)

Trong ca nhà kính, các vòng đọc cùng đồng hồ nên 960 lượt đầu tập trung vào một phần của giây. Giây sau hệ thống gần như chỉ chờ. Phép chia 960 cho 2 chỉ cho tải trung bình của hai giây. Còn những lượt retry quay lại trong cửa sổ kế tiếp và cạnh tranh với nhóm request mới. Cộng tải của các caller dùng chung account và Region. Tách số lượt đọc cần thiết khỏi số attempt thực gửi để thấy phần tải do retry tạo ra.

<svg viewBox="0 0 490 240" role="img" aria-labelledby="hub29-b-t hub29-b-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub29-b-t">Trung bình hai giây che mất đỉnh</title>
<desc id="hub29-b-d">Giây đầu có 960 lượt mới và giây sau không có lượt mới của bộ thu. Trung bình 480 nằm sát dưới mốc 500.</desc>
<defs><marker id="hub29-b-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<path d="M60 20V195H465" fill="none" stroke="currentColor" stroke-width="1.5"/>
<rect x="106" y="38" width="95" height="157" fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"/>
<circle cx="319" cy="195" r="4" fill="#3b82f6"/>
<path d="M61 113H460" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4"/>
<path d="M61 117H340" fill="none" stroke="#10b981" stroke-width="2"/>
<g fill="currentColor" font-size="15"><text x="108" y="29">960 lượt mới</text><text x="350" y="100">Quota 500</text><text x="350" y="137">TB 480</text><text x="105" y="219">Giây thứ nhất</text><text x="276" y="219">Giây thứ hai</text><text x="331" y="185">0</text></g>
</svg>

Dùng `AWS/Usage` với `Sum` của `CallCount` để tìm phút xảy ra sự cố, rồi xem `ThrottleCount` cùng dimension nếu có. Một tổng 28.800 lượt/phút chỉ cho bạn trung bình 480 lượt/giây. Như Bài 27, giữ đúng dimension khi so hai chuỗi. Dùng log attempt với UTC, mã lỗi, API và Region để xác định đỉnh theo giây.

> **Nguồn.** AWS mô tả các metric quota `CallCount`, `ThrottleCount` và kỳ thu thập một phút. [CloudWatch usage metrics](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Usage-Metrics.html)

### 2.2 SDK phân loại lỗi và tự giãn giờ gửi

Sau khi dịch vụ từ chối một lượt gọi, SDK đọc mã lỗi và HTTP status để quyết định có thử lại. SDK standard thử lại cả `ThrottlingException` và `RequestTimeout`, nhưng trả `ValidationException` về ứng dụng. HTTP 400 có thể đi cùng các mã dẫn tới quyết định khác nhau. Với thao tác ghi, xem **Bài 20 — SQS và SNS** trước khi bật retry.

**Backoff** đặt một trần đợi tăng theo cấp số nhân. **Full jitter** chọn một khoảng đợi ngẫu nhiên từ 0 đến trần ở mỗi lần retry. Theo tài liệu retry 2026, CloudWatch dùng mốc cơ sở 1.000 ms cho throttling. Retry đầu rút trong khoảng 0–1.000 ms, retry thứ hai rút trong 0–2.000 ms. Hai lượt rút độc lập nên client có thể đợi lần hai ngắn hơn lần một. Trần công thức tăng tới 20 giây, chưa tính chỉ dẫn riêng từ server. Tài liệu yêu cầu bản SDK có hỗ trợ và bật `AWS_NEW_RETRIES_2026=true` trong giai đoạn chuyển đổi.

<svg viewBox="0 0 490 205" role="img" aria-labelledby="hub29-j-t hub29-j-d" style="width:100%;max-width:490px;height:auto;display:block;margin:1.25rem auto">
<title id="hub29-j-t">Cửa sổ rút thời gian chờ cho từng retry</title>
<desc id="hub29-j-d">Lượt một rút từ 0 đến 1 giây, lượt hai từ 0 đến 2 giây tính từ lỗi trước lượt đó. Các chấm là ba mẫu độc lập.</desc>
<defs><marker id="hub29-j-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs>
<path d="M94 22V147M250 22V147M406 22V147" fill="none" stroke="currentColor" stroke-opacity=".34" stroke-dasharray="3 5"/>
<rect x="94" y="34" width="156" height="30" rx="4" fill="#3b82f6" fill-opacity=".14" stroke="#3b82f6"/>
<rect x="94" y="89" width="312" height="30" rx="4" fill="#10b981" fill-opacity=".14" stroke="#10b981"/>
<g fill="currentColor"><circle cx="126" cy="49" r="4"/><circle cx="186" cy="49" r="4"/><circle cx="232" cy="49" r="4"/><circle cx="118" cy="104" r="4"/><circle cx="281" cy="104" r="4"/><circle cx="386" cy="104" r="4"/></g>
<g fill="currentColor" font-size="15"><text x="13" y="54">Retry 1</text><text x="13" y="109">Retry 2</text><text x="86" y="163">0 s</text><text x="242" y="163">1 s</text><text x="398" y="163">2 s</text><text x="94" y="192">Thời gian đợi kể từ lỗi ngay trước mỗi lần thử lại</text></g>
</svg>

`standard` còn có ngân sách retry trong SDK, tức bộ đếm được tiêu khi thử lại và bổ sung khi xử lý thành công theo quy tắc SDK. Nếu ngân sách cạn, SDK có thể dừng trước `max_attempts`. Quota 500 request/giây nằm ở dịch vụ. Như cách đếm ở **Bài 3**, đặt ngân sách tính luôn lượt đầu. Với Boto3, dùng `total_max_attempts` trong `Config`. Một nhịp làm mới hai giây cần đo thời gian gọi và chờ, rồi dừng theo hạn của màn hình.

Chế độ `adaptive` có thêm cơ chế giới hạn tốc độ ở client, có thể làm chậm cả lượt đầu sau khi thấy throttling. Giới hạn ở phạm vi client SDK nên lỗi của một nhóm có thể làm chậm nhóm khác dùng chung client. Dùng standard làm mốc đo trước khi cân nhắc adaptive cho từng nhóm.

> **Nguồn.** AWS mô tả cách phân loại lỗi, công thức full jitter và sự khác biệt của standard/adaptive. Boto3 ghi rõ `total_max_attempts` tính cả lượt đầu. [Retry behavior](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html) · [Boto3 retries](https://boto3.amazonaws.com/v1/documentation/api/latest/guide/retries.html)

#### ⏸ Dừng lại — đoán trước

Đội đã dàn đều lịch gửi trong hai giây và đổi sang SDK standard, nhưng một đợt mở rộng sắp tới sẽ cần 620 lượt đọc mới mỗi giây ở cùng Region, ngay cả khi không retry. Quota thực tế là 500 request/giây. Có thể gom các truy vấn cùng cửa sổ thời gian vào một request. Bạn chọn gì?

- A. Đặt tối đa năm attempt và giữ lịch mới, cho SDK thêm cơ hội phân phối lại 120 lượt dư mỗi giây.
- B. Dùng adaptive cho mọi công việc trong tiến trình và giữ tốc độ đầu vào, để SDK giữ lại phần dư cho tới chu kỳ sau.
- C. Gộp request và giới hạn tải được nhận theo nhu cầu làm tươi dữ liệu. Nếu vẫn cần hơn quota, chuẩn bị yêu cầu tăng kèm số đo.

Chọn **C**. Hàng chờ tăng ít nhất 120 công việc/giây. Full jitter giãn retry, còn gộp request giảm tải ở lượt đầu. Giữ lượt cần cho kỳ hiển thị hiện tại và bỏ lượt đã hết hạn.

### 2.3 Từ số đo đến yêu cầu tăng quota

Gộp các truy vấn cùng cửa sổ bắt đầu và kết thúc. Đếm cả request lấy trang tiếp theo qua `NextToken`. Đo lại request/giây, datapoint/giây và độ trễ. Tải lấy trang có thể vẫn chiếm phần quota còn trống sau khi gộp.

Mở Service Quotas của đúng Region, chọn CloudWatch và tìm **Rate of GetMetricData requests**, mã `L-5E141212`. Nếu quota có `Adjustable=true`, nêu account, Region, giá trị thực tế và mong muốn, thời điểm cần, đỉnh đã đo cùng thay đổi code đã làm. Trong hồ sơ, 780 request/giây ở đỉnh sau tối ưu và 20% dự phòng cho ra 936, đủ cơ sở để đề nghị 950. Theo dõi yêu cầu rồi đọc lại `get-service-quota` trước khi mở giới hạn client. Với quota cố định, giảm tải theo đơn vị quota ấy.

> **Suy luận.** Đặt giới hạn gửi dựa vào phần quota dành cho luồng này, chừa phần có căn cứ cho caller khác và retry. Bốn worker cần chia chung phần quota này. Chỉ kiểm số tác vụ đồng thời chưa khống chế được request/giây vì thời gian xử lý có thể đổi. [Yêu cầu tăng quota](https://docs.aws.amazon.com/servicequotas/latest/userguide/request-quota-increase.html)

## 3. Con số và một phép tính thử

Giữ mốc mặc định 500 request/giây đã tra, giả sử bộ thu đưa 960 lần đọc vào một giây, rồi không gửi việc mới ở giây sau. Lấy mô hình năng lực cứng theo từng giây để ước lượng áp lực, vì tài liệu không mô tả chính xác cửa sổ giới hạn nội bộ. Trong giây cao điểm có 100 request/giây của các caller khác. So lịch gửi ban đầu với gộp 40 truy vấn cùng cửa sổ vào một request, giả sử mỗi request gộp nhận đủ điểm trong một trang.

```text
Trung bình riêng bộ thu = 960 ÷ 2 = 480 request/giây
Đỉnh trước khi gộp = 960 + 100 = 1.060 request/giây
Phần vượt trong mô hình = 1.060 − 500 = 560 request trong giây đó
Đỉnh sau khi gộp = làm_tròn_lên(960 ÷ 40) + 100 = 124 request/giây
Biên còn lại theo rate = (500 − 124) ÷ 500 = 75,2%
```

Nếu 560 lượt dư cùng quay lại ở một mốc, chúng vẫn vượt phần 400 còn lại sau tải của caller khác. Full jitter rải lượt thử, còn gộp giảm ngay số request ở lượt đầu. Đo lại đỉnh attempt, số trang và độ trễ làm mới để biết hệ thống còn nghẽn ở đâu.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù 0 USD cho lab. Tra quota chỉ đọc và không tạo tài nguyên. Mọi `GetMetricData` chạy vào loopback, nên có `0 × đơn giá metric request = 0 USD` bên CloudWatch. Trang giá tra 30/11/2026 nêu `GetMetricData` thật có tính phí. [Giá CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)

Dùng Bash, AWS CLI v2 và Python 3.10 trở lên với `venv`, `pip`. Dành 20–25 phút. Profile cần quyền đọc hai giá trị quota và lịch sử yêu cầu. Mô phỏng trả lỗi cho những lần đọc đầu để thấy SDK hẹn lần gửi tiếp.

### 4.1 Lấy mốc thật của sandbox

Thay tên profile và kiểm account. Đọc quota mặc định trước, rồi đọc quota đang áp dụng. Nếu chưa lấy được giá trị đang áp dụng, kiểm Region và mã quota. Giá trị mặc định chỉ dùng làm mốc tham khảo.

```bash
export AWS_PROFILE=sandbox
aws sts get-caller-identity
export AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1
export AWS_PAGER=""
export AWS_IGNORE_CONFIGURED_ENDPOINT_URLS=true
SERVICE=monitoring
RATE_QUOTA=L-5E141212
aws service-quotas get-aws-default-service-quota --service-code "$SERVICE" \
  --quota-code "$RATE_QUOTA" --query 'Quota.{Name:QuotaName,Default:Value}'
aws service-quotas get-service-quota --service-code "$SERVICE" \
  --quota-code "$RATE_QUOTA" --query 'Quota.{Name:QuotaName,Applied:Value,Adjustable:Adjustable}'
```

### 4.2 Gây burst rồi gộp truy vấn

Mock trên `127.0.0.1` mở cửa sổ một giây từ lượt đến đầu tiên. Sau 500 lượt trong cửa sổ, nó trả `ThrottlingException` cho phần vượt. Cả lượt bị chặn đều góp vào số đếm. Boto3 dùng credential giả, proxy tắt và gửi HTTP thật vào loopback. Dùng bản `1.44.3` phát hành ngày 13/11/2026. [Boto3 trên PyPI](https://pypi.org/project/boto3/1.44.3/)

```bash
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub29-XXXXXXXX") || exit 1
python3 -m venv "$WORK/venv"
PY="$WORK/venv/bin/python"
"$PY" -m pip install 'boto3==1.44.3' 'botocore==1.44.3'
cat > "$WORK/retry.py" <<'PY'
import json
import sys
from collections import Counter
from contextlib import closing
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from time import monotonic

import boto3
from botocore.config import Config
from botocore.exceptions import ClientError

calls, batch, limit, attempts = map(int, sys.argv[1:])
arrivals = []
windows = Counter()


class CloudWatchLab(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    disable_nagle_algorithm = True

    def do_POST(self):
        self.rfile.read(int(self.headers["Content-Length"]))
        arrivals.append(monotonic())
        window = int(arrivals[-1] - arrivals[0])
        windows[window] += 1
        limited = windows[window] > limit
        payload = ({"__type": "ThrottlingException", "message": "Simulated rate limit"}
                   if limited else {"MetricDataResults": []})
        body = json.dumps(payload).encode()
        self.send_response(400 if limited else 200)
        self.send_header("Content-Type", "application/x-amz-json-1.0")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args):
        pass


def measure(client):
    results = Counter()
    now = datetime.now(timezone.utc)
    queries = [{"Id": f"soil{i}", "Expression": "TIME_SERIES(0)"} for i in range(batch)]
    for _ in range(calls):
        try:
            client.get_metric_data(StartTime=now - timedelta(minutes=2), EndTime=now,
                                   MetricDataQueries=queries)
            results["OK"] += 1
        except ClientError as error:
            results[error.response["Error"]["Code"]] += 1
    print("Results:", dict(results))


with HTTPServer(("127.0.0.1", 0), CloudWatchLab) as server:
    worker = Thread(target=server.serve_forever)
    worker.start()
    try:
        with closing(boto3.client(
            "cloudwatch",
            endpoint_url=f"http://127.0.0.1:{server.server_port}",
            region_name="us-east-1",
            aws_access_key_id="lab-access",
            aws_secret_access_key="lab-secret",
            config=Config(proxies={}, connect_timeout=1, read_timeout=1,
                          retries={"mode": "standard", "total_max_attempts": attempts}),
        )) as client:
            measure(client)
    finally:
        server.shutdown()
        worker.join()

print("Attempts by second:", dict(windows))
if calls == 2:
    print("Gaps (ms):", [round(1000 * (b - a)) for a, b in zip(arrivals, arrivals[1:])])
PY
export AWS_NEW_RETRIES_2026=true
"$PY" "$WORK/retry.py" 960 1 500 1
"$PY" "$WORK/retry.py" 24 40 500 1
```

Bốn số là lượt gọi mới, truy vấn mỗi lượt, quota mock và tổng attempt tối đa mỗi lượt. Cả hai cách gửi 960 truy vấn. Trước khi xem lời giải, dùng `Attempts by second` để xác định cửa sổ nào tràn và dự đoán chênh lệch số lỗi.

<details>
<summary>Lời giải burst và phép đo retry</summary>

Nếu 960 lượt đến trong cửa sổ đầu, mock chấp nhận 500 và chặn 460. Với 24 lượt gộp, mọi lượt lọt dưới quota. Máy chậm có thể đưa một phần tải sang giây sau. Cộng số vượt 500 của từng cửa sổ để kiểm số lỗi quan sát được. Nếu cả hai lượt chạy đều dưới quota mỗi giây, lặp với quota mock 50 để thấy sự khác biệt ở quy mô máy đó.

Để thấy retry, hạ quota xuống một lượt mỗi giây rồi gọi hai lần liền. Lượt đầu lấp quota. Khi cho ba attempt, lượt thứ hai có thể vượt sang giây kế tiếp nhờ backoff. Nếu cả hai lần retry vẫn rơi vào giây đầu, lượt cuối sẽ trả lỗi. Chạy lại và so khoảng cách giữa các request.

```bash
"$PY" "$WORK/retry.py" 2 1 1 1
for run in 1 2 3; do
  "$PY" "$WORK/retry.py" 2 1 1 3
done
```

`Gaps (ms)` gồm khoảng cách giữa hai lượt mới, rồi các khoảng do SDK hẹn lại. Khi còn một lượt lỗi sau ba attempt, app có thể giữ điểm gần nhất và đánh dấu dữ liệu cũ.

</details>

> **Chưa đo.** Cửa sổ cố định thuộc mock. AWS không công bố cách CloudWatch chia các cửa sổ nội bộ.

### 4.3 Chuẩn bị thông tin xin tăng và dọn lab

So `Applied` với mức xin 950 dựa trên đỉnh 780. Nếu cần tăng thật, chọn **Request increase at account level**, nhập giá trị rồi xem lịch sử. Bài này chỉ đọc lịch sử yêu cầu.

```bash
aws service-quotas list-requested-service-quota-change-history-by-quota \
  --service-code "$SERVICE" --quota-code "$RATE_QUOTA" \
  --query 'RequestedQuotas[].{Value:DesiredValue,Status:Status}'
rm -r "$WORK"
```

## 5. Tự kiểm

**1. Vì sao `CallCount` 28.800 mỗi phút vẫn đi cùng throttling ở quota 500 request/giây?**

<details>
<summary>Đáp án</summary>

28.800 chia 60 là 480 trung bình. Các request có thể dồn vào vài giây rồi có khoảng chờ. Dùng số attempt phía gọi theo từng giây và tổng hợp theo account, Region, API để kiểm đỉnh.

</details>

**2. Vì sao SDK standard cho phép ba attempt mà app vẫn nhận lỗi trước khi đủ lượt?**

<details>
<summary>Đáp án</summary>

Ba là số tối đa. SDK dừng nếu lỗi bị phân loại không retry được hoặc nếu ngân sách retry đã cạn. Lấy mã lỗi cuối và số retry SDK ghi để phân biệt với trường hợp đã thử đủ ba lượt.

</details>

**3. Vì sao gộp 40 truy vấn mỗi request chưa bảo đảm hết throttling?**

<details>
<summary>Đáp án</summary>

Số request có thể giảm trong khi tổng số datapoint yêu cầu giữ nguyên. Kiểm mốc datapoint riêng và số trang thực trả, rồi điều chỉnh cửa sổ đọc hoặc chu kỳ lấy mẫu nếu chúng mới là phần bị nghẽn.

</details>

**Ôn lại — Bài 28. Vì sao Event history rỗng chưa trả lời được ai đã xoá hàng định tuyến trong DynamoDB?**

<details>
<summary>Đáp án</summary>

Event history chứa sự kiện quản lý. `DeleteItem` là data event. Tra đích nhận log đã chọn đúng API và bảng từ trước sự cố, rồi đọc danh tính phiên trong bản ghi.

</details>

## 6. Đi sâu

- [[dva-d4-01-observability]] — Đọc khi cần xây biểu đồ số lượt và lỗi từ metric, log hoặc dữ liệu phát từ app.
- [[be-07-resilience-code]] — Đọc khi hạn của request đi qua nhiều tầng và cần tính ngân sách timeout, retry theo từng chặng.
- [[ds-22-reliability-patterns]] — Đọc khi tốc độ nhận việc cao hơn khả năng xử lý và cần thiết kế backpressure.
- [[dva-d1-03-api-gateway]] — Đọc khi bên từ chối là API Gateway trước ứng dụng, để tra đúng phạm vi throttling của gateway.

→ **Bài 30 — Secrets và KMS trong code** — Khi ứng dụng đọc secret hoặc gọi KMS, chọn đường lấy và làm mới dữ liệu để tránh áp lực request mỗi lần xử lý.
