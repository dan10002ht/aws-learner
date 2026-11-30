# Bài 26 — Chiến lược deploy

## 1. Tình huống

Một khách gửi hai ảnh chụp cùng bản đồ công viên: ảnh PNG mở được, ảnh SVG báo lỗi. Tính năng tải bản đồ vừa qua một đợt phát hành, nhưng trong 12 lần khách bấm lại trên cùng thiết bị chỉ có ba lần lỗi. Đội chạy lại bài kiểm bằng PNG và nhận kết quả đúng. Người trực còn đúng một cửa sổ quan sát trước khi pipeline phải quyết định có mở đợt phát hành cho toàn bộ người dùng hay không. Cần giữ lại bằng chứng nào để quyết định trong cửa sổ đó?

## ⏸ Dừng lại — đoán trước

Bạn chọn phép thử nào trước?

- A. Gọi trực tiếp bản mới với SVG, dùng kết quả đó để kết luận về cả những lần khách đã gọi.
- B. Gọi qua đường sản xuất với cả hai định dạng, ghi bản thực thi và kết quả của từng lượt, rồi so trong cùng định dạng.
- C. Dùng tỷ lệ lỗi tổng trên đường sản xuất để quyết định, vì tỷ lệ này phản ánh tác động đang thấy ở khách.

## 2. Cơ chế

### 2.1 Lambda alias đổi đích ở từng lượt gọi

Chọn **B**. Phép thử giữ đường gọi của khách và tách ảnh hưởng của bản thực thi khỏi ảnh hưởng của định dạng. Tỷ lệ lỗi chung phản ánh tác động ở mức phân tải hiện tại, nên nó có thể tăng khi bản mới nhận thêm lượt dù code giữ nguyên.

Lambda **publish version** để chốt code và cấu hình được lưu theo bản. **Alias** là tên ổn định mà bên gọi dùng, ví dụ `live`. Nếu tích hợp hoặc script đang gọi ARN không kèm alias, thay đích của `live` không đổi đường gọi đó. Dùng số version để thử bản cụ thể và dùng alias để thử đường phục vụ khách.

Canary đưa một phần lượt gọi thật vào bản mới để đo trước khi tăng tải. Với weighted alias, Lambda giữ một version chính và nhận thêm một version phụ cùng trọng số. Hai version đều đã publish, dùng cùng execution role và cùng cấu hình hàng đợi lỗi, hoặc cùng không cấu hình. Đặt trọng số 0,25 thì mỗi lượt có xác suất 25% vào bản phụ. Ba lỗi trong 12 lượt ở ca mở bài là kết quả quan sát, còn phân phối theo xác suất cho phép mẫu khác cho số lỗi khác. Hai lần bấm của cùng một khách cũng có thể tới hai bản.

> **Nguồn.** Lambda nêu giới hạn hai versions, các yêu cầu cấu hình và độ biến động của tỷ lệ quan sát ở tải thấp. [Weighted alias](https://docs.aws.amazon.com/lambda/latest/dg/configuring-alias-routing.html) · [Cấu hình version](https://docs.aws.amazon.com/lambda/latest/dg/configuration-versions.html)

<ab-toggle data-labels="Canary|Rollback">
<svg viewBox="0 0 470 157" role="img" aria-labelledby="hub26a1-t hub26a1-d" style="width:100%;max-width:470px;height:auto;display:block;margin:1.25rem auto">
<title id="hub26a1-t">Alias đang chia lượt</title>
<desc id="hub26a1-d">Nhánh bản mới nhận một phần công việc.</desc>
<defs><marker id="hub26a1-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<g fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub26a1-arr)"><path d="M139 78 H229 L316 44"/><path d="M139 78 H229 L316 112"/></g>
<rect x="26" y="55" width="112" height="46" rx="7" fill="#8b5cf6" fill-opacity=".15" stroke="currentColor"/>
<rect x="320" y="20" width="124" height="46" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/>
<rect x="320" y="90" width="124" height="46" rx="7" fill="#f43f5e" fill-opacity=".15" stroke="currentColor"/>
<g font-size="16" text-anchor="middle" fill="currentColor"><text x="82" y="84">Alias live</text><text x="382" y="49">Bản cũ</text><text x="382" y="119">Bản mới</text><text x="220" y="49">75%</text><text x="245" y="122">25%</text></g>
</svg>
<svg viewBox="0 0 470 157" role="img" aria-labelledby="hub26a0-t hub26a0-d" style="width:100%;max-width:470px;height:auto;display:block;margin:1.25rem auto">
<title id="hub26a0-t">Alias sau rollback</title>
<desc id="hub26a0-d">Chỉ nhánh bản cũ còn hoạt động.</desc>
<defs><marker id="hub26a0-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs>
<g fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#hub26a0-arr)"><path d="M139 78 H229 L316 44"/></g>
<rect x="26" y="55" width="112" height="46" rx="7" fill="#8b5cf6" fill-opacity=".15" stroke="currentColor"/>
<rect x="320" y="20" width="124" height="46" rx="7" fill="#3b82f6" fill-opacity=".15" stroke="currentColor"/>
<rect x="320" y="90" width="124" height="46" rx="7" fill="#f43f5e" fill-opacity=".03" stroke="currentColor" stroke-dasharray="5 5"/>
<g font-size="16" text-anchor="middle" fill="currentColor"><text x="82" y="84">Alias live</text><text x="382" y="49">Bản cũ</text><text x="382" y="119">Bản mới</text><text x="220" y="49">100%</text></g>
</svg>
<ab-note>Mỗi lượt chọn một nhánh. Hai lượt từ cùng khách có thể nhận hai bản khác nhau.</ab-note>
<ab-note>Bản mới vẫn tồn tại để gọi trực tiếp bằng số version, còn alias chỉ gửi lượt mới tới bản cũ.</ab-note>
</ab-toggle>

Với invoke đồng bộ, lưu `ExecutedVersion` cạnh `FunctionError` như ở **Bài 15 — Lambda dưới nắp**. Trên production, dimension `ExecutedVersion` giúp chia số đo của alias theo bản thực thi. Nếu handler biểu diễn lỗi bằng một kết quả trả về bình thường, đếm kết quả nghiệp vụ ở nơi đọc phản hồi. Tính tỷ lệ trên đúng bản và cửa sổ, kèm cả số lỗi lẫn tổng lượt. [Invoke API](https://docs.aws.amazon.com/lambda/latest/api/API_Invoke.html) · [Theo dõi lưu lượng qua alias](https://docs.aws.amazon.com/lambda/latest/dg/configuring-alias-routing.html#configuring-alias-routing-monitor)

Hãy gọi cả hai định dạng với cùng bản đồ, rồi đếm theo bản thực thi × định dạng. Ô bản mới × SVG còn trống nghĩa là vẫn chưa thử trúng ca nghi ngờ. Giữ cả những lượt thành công để người duyệt biết mẫu được lấy từ đâu.

### 2.2 ECS mở chỗ cho task mới hoặc giữ nguyên cả hai bản

Trên ECS, nếu chạy **rolling**, scheduler đổi task theo từng nhóm ngay trong service. `minimumHealthyPercent` đặt sàn số task phải được tính là khỏe, làm tròn lên. `maximumPercent` đặt trần cho số task `RUNNING` hoặc `PENDING` trong lúc deploy, làm tròn xuống. Với desired count là 3 và giới hạn 100%–150%, sàn là 3 và trần là 4. ECS có thể mở một task mới và chờ nó đủ điều kiện tính là khỏe rồi ngừng một task cũ. Xem **Bài 13 — ASG và ALB** về cách diễn giải health check và **Bài 14 — Container trên ECS Fargate** về việc đọc lý do task chưa lên được.

Với desired count 1 và cùng cấu hình, sàn và trần đều là 1. Scheduler không có bước khởi động thêm hoặc ngừng task cũ hợp lệ. Tăng trần mở chỗ trên cấu hình, còn CPU và bộ nhớ thực tế phải kiểm qua service event. Rolling cũng chưa đảm bảo tỷ trọng request theo số task từng bản.

Với blue/green, ECS giữ nhóm blue đang phục vụ và dựng nhóm green riêng. Nếu dùng ALB, bạn có thể mở đường thử tới green trước khi chuyển production. Sau khi chuyển hết lưu lượng, ECS giữ blue trong thời gian quan sát (**bake time**) để có đích quay về. Canary và linear cũng dùng hai nhóm, nhưng cho green nhận traffic từng phần.

| Chiến lược ECS | Cách chuyển | Đường quay về |
|---|---|---|
| Rolling | Thay task trong cùng service theo sàn và trần đã đặt | Triển khai lại revision cũ để thay task |
| Blue/green | Chuyển toàn bộ production sang green sau kiểm thử | Định tuyến về blue khi nhóm này còn chạy |
| Canary | Chuyển một phần, quan sát rồi chuyển phần còn lại | Định tuyến phần đang thử về blue |
| Linear | Tăng tỷ lệ green theo các bước đều | Định tuyến phần đã chuyển về blue |

Các lựa chọn trong bảng thuộc controller `ECS`. Đối chiếu controller trước khi dùng cấu hình từ CodeDeploy.

<svg viewBox="0 0 505 244" role="img" aria-labelledby="hub26b-t hub26b-d" style="width:100%;max-width:505px;height:auto;display:block;margin:1.25rem auto">
<title id="hub26b-t">Ba cách mở traffic ECS</title>
<desc id="hub26b-d">Trục dọc là tỷ lệ production vào green cho blue/green và canary. Rolling biểu diễn số task mới thay vì tỷ lệ traffic.</desc>
<g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M26 57v113h135M185 57v113h135M345 57v113h135"/><path d="M27 132h128M27 95h128M186 95h128M346 95h128" opacity=".18" stroke-dasharray="3 4"/></g>
<path d="M27 170h33v-37h35v-38h35v-37h22" fill="none" stroke="#3b82f6" stroke-width="3"/>
<path d="M186 170h68V58h61" fill="none" stroke="#10b981" stroke-width="3"/>
<path d="M346 170h30v-25h54V58h46" fill="none" stroke="#8b5cf6" stroke-width="3"/>
<g fill="currentColor" text-anchor="middle" font-size="15"><text x="91" y="29">Rolling</text><text x="251" y="29">Blue/green</text><text x="411" y="29">Canary</text><text x="96" y="195">Số task mới</text><text x="252" y="195">Traffic green</text><text x="415" y="195">Traffic green</text><text x="252" y="227">Mỗi đường đi từ trái sang phải theo thời gian</text></g>
</svg>

Khi giữ hai nhóm song song, dự trù công suất và kiểm consumer chạy ở cả hai nhóm vì trọng số HTTP chỉ chi phối lượt đi qua đường đó.

> **Nguồn.** Tài liệu ECS mô tả giới hạn rolling, chiến lược của controller ECS và các giai đoạn đổi lưu lượng. [ECS rolling](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html) · [Controller và chiến lược](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs_service-options.html) · [Lifecycle hooks](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-lifecycle-hooks.html)

#### ⏸ Dừng lại — đoán trước

Một service ECS đang ở giai đoạn canary. Green khỏe theo health check, nhưng kiểm nghiệp vụ phát hiện nó ghi tên định dạng mới vào cùng kho mà blue đang đọc. Blue đọc thất bại với các bản ghi đã đổi. Bạn xử lý thế nào?

- A. Đưa lưu lượng trở lại blue ngay, sau đó thử đọc lại một bản ghi green vừa cập nhật để xác định phạm vi lỗi.
- B. Dừng tăng lưu lượng, chặn đường ghi gây lỗi, chuyển về blue khi đường đọc đã tương thích và kiểm các bản ghi green đã chạm.
- C. Kéo dài cửa sổ canary, chủ yếu theo dõi tỷ lệ thành công của green để quyết định có chuyển toàn bộ hay không.

### 2.3 Rollback phải xét đích gọi và dữ liệu đã đổi

Chọn **B**. Chuyển traffic ngược chỉ tác động lên lượt gọi sau đó. Lượt đã ghi xuống kho vẫn để lại thay đổi, và lần invoke đang chạy có thể tiếp tục ghi. Để chuẩn bị, phát hành khả năng đọc cả hai tên định dạng trước khi bật cách ghi mới. Chỉ bỏ cách đọc cũ sau cửa sổ rollback. Nếu đã có bản ghi lỗi, khoanh tập cần sửa bằng log hoặc dữ liệu đối soát trước khi mở lại đường ghi.

Với Lambda trong lab, hai bản không ghi dữ liệu. Xóa toàn bộ `AdditionalVersionWeights` và đặt lại version chính là đủ để đổi đích alias, sau đó gọi lại mà vẫn dùng `live`. Khi canary thành công thì làm động tác tương ứng, đặt version mới làm chính và xóa trọng số phụ. Trong pipeline thật, lưu version cũ trước khi đổi alias. Nếu có nhiều actor cùng được sửa, `RevisionId` của alias cho phép cập nhật với điều kiện alias vẫn là revision mà bạn đọc. Một update bị từ chối vì revision không còn khớp là lý do để kiểm ai đang sở hữu release trước khi ghi đè. [UpdateAlias](https://docs.aws.amazon.com/lambda/latest/api/API_UpdateAlias.html)

ECS có các cơ chế phát hiện deployment thất bại như deployment circuit breaker cho rolling và CloudWatch alarms cho các chiến lược ECS được hỗ trợ. Rollback tự động cần có deployment trước đó đã hoàn tất để quay lại. Với Lambda, weighted alias tự nó chỉ chia traffic. Pipeline hoặc công cụ triển khai như CodeDeploy mới thực thi quyết định dựa trên alarm hay hook. Xem **Bài 27 — Observability cho một app** để chọn số đo cho alarm. [ECS deployment failure detection](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-failure-detection.html) · [Lambda rolling deployments](https://docs.aws.amazon.com/lambda/latest/dg/configuring-alias-routing.html#configuring-alias-routing-roll)

> **Suy luận.** Một cửa sổ hết giờ mà chưa có đủ lượt SVG trên bản mới chỉ cho biết số đo còn thiếu. Nếu release phải quyết định ở mốc đó, giữ trọng số cũ hoặc quay về rồi thử bản mới có kiểm soát bằng số version.

## 3. Con số và một phép tính thử

AWS cảnh báo mẫu nhỏ có thể lệch tỷ lệ cấu hình. Với trọng số 0,25 như trong lab, giả sử 100 lượt độc lập, 10% dùng SVG và định dạng độc lập với định tuyến. Mọi lượt SVG vào bản mới đều lỗi. [Weighted alias](https://docs.aws.amazon.com/lambda/latest/dg/configuring-alias-routing.html)

```text
Xác suất một lượt tìm ra lỗi = 0,25 × 0,10 = 0,025
Xác suất 100 lượt đều bỏ sót = (1 − 0,025)^100 ≈ 7,95%
Nếu cả 100 lượt đều là SVG qua cùng alias: (1 − 0,25)^100 ≈ 0,0000000000321%
```

Dùng tập thử cố định để tìm lỗi SVG và traffic thực tế để ước lượng ảnh hưởng.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Lab ở `us-east-1` dùng Lambda x86 theo yêu cầu. Giá tra 30/11/2026 là 0,20 USD/triệu lượt và 0,0000166667 USD/GB-giây ở bậc đầu. Với tối đa 60 lượt thử, 128 MB, ngân sách tính phí 3 giây mỗi lượt (gồm biên cho khởi tạo), ước tính `60 × 0,20 / 1.000.000 + 60 × 0,125 × 3 × 0,0000166667 ≈ 0,000387 USD` trước free tier. [Giá AWS Lambda](https://aws.amazon.com/lambda/pricing/)

Lab chỉ dựng Lambda để tái hiện lỗi định tuyến mà không phát sinh chi phí task và load balancer ECS. Chuẩn bị Bash, AWS CLI v2, `jq` và `zip`. Profile phải tạo và chuyển execution role cho Lambda, quản lý function/version/alias và gọi invoke. Code chỉ trả kết quả hoặc ném lỗi nên role không cần quyền ghi Logs. Chạy trong cùng phiên Bash và kiểm account trước khi tạo.

### 4.1 Chốt bản đang phục vụ

```bash
export AWS_PROFILE=sandbox
aws sts get-caller-identity
export AWS_REGION=us-east-1
SUFFIX="$(date +%s)-$RANDOM"
FN="hub26-map-$SUFFIX"
ROLE="hub26-run-$SUFFIX"
WORK=$(mktemp -d "${TMPDIR:-/tmp}/hub26-XXXXXX")

ROLE_ARN=$(aws iam create-role --role-name "$ROLE" \
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}' \
  --query Role.Arn --output text)
aws iam wait role-exists --role-name "$ROLE"
sleep 10

cat > "$WORK/app.py" <<'PY'
def handler(event, context):
    return {"map_id": "park-7", "format": event["format"], "result": "rendered"}
PY
(cd "$WORK" && zip -q map.zip app.py)

aws lambda create-function --function-name "$FN" --role "$ROLE_ARN" \
  --runtime python3.13 --handler app.handler --memory-size 128 --timeout 2 \
  --zip-file "fileb://$WORK/map.zip" --query State
aws lambda wait function-active-v2 --function-name "$FN"
OLD=$(aws lambda publish-version --function-name "$FN" --query Version --output text)
aws lambda wait published-version-active --function-name "$FN" --qualifier "$OLD"
aws lambda create-alias --function-name "$FN" --name live --function-version "$OLD"
aws lambda invoke --function-name "$FN" --qualifier live \
  --payload '{"format":"svg"}' --cli-binary-format raw-in-base64-out "$WORK/body.json"
jq . "$WORK/body.json"
```

Ghi số `ExecutedVersion` và kết quả SVG làm mốc.

### 4.2 Đưa bản có hồi quy vào đường gọi

Trong bản thứ hai, mô phỏng bộ mã hóa SVG bị thiếu bằng một ngoại lệ chỉ ở nhánh đó. Publish rồi cho bản mới nhận 25% lượt gọi, đủ để có mẫu với số lượt trong lab. Cặp version dùng chung role và không ghi dữ liệu.

```bash
cat > "$WORK/app.py" <<'PY'
def handler(event, context):
    if event["format"] == "svg":
        raise ValueError("SVG encoder unavailable")
    return {"map_id": "park-7", "format": event["format"], "result": "rendered"}
PY
(cd "$WORK" && zip -q canary.zip app.py)
aws lambda update-function-code --function-name "$FN" \
  --zip-file "fileb://$WORK/canary.zip" --query LastUpdateStatus
aws lambda wait function-updated-v2 --function-name "$FN"
NEW=$(aws lambda publish-version --function-name "$FN" --query Version --output text)
aws lambda wait published-version-active --function-name "$FN" --qualifier "$NEW"
ROUTING=$(jq -cn --arg v "$NEW" '{AdditionalVersionWeights:{($v):0.25}}')
aws lambda update-alias --function-name "$FN" --name live --routing-config "$ROUTING"

for format in png svg; do
  payload=$(jq -cn --arg format "$format" '{format:$format}')
  for i in $(seq 1 20); do
    aws lambda invoke --function-name "$FN" --qualifier live \
      --payload "$payload" --cli-binary-format raw-in-base64-out "$WORK/body.json" \
      --output json | jq -r --arg format "$format" \
      '[$format, .ExecutedVersion, (.FunctionError // "ok")] | @tsv'
  done
done | tee "$WORK/attempts.tsv"
sort "$WORK/attempts.tsv" | uniq -c
```

Nhìn vào ba cột định dạng, version, kết quả. Hãy tìm ô gây lỗi và xác định động tác phải làm trên alias để lượt gọi kế tiếp vẫn tới đúng tên `live` mà nhận bản ổn định. Nếu bộ mẫu SVG không có bản mới, gọi một lượt với `--qualifier "$NEW"` để xác nhận riêng lỗi bản mới. Ghi lượt đó ở ngoài bảng lấy mẫu alias. Với 20 lượt SVG và trọng số 0,25, mô hình độc lập cho xác suất bỏ sót bản phụ là `0,75^20 ≈ 0,317%`.

> **Chưa đo.** Dự kiến PNG thành công ở cả hai bản. SVG vào bản cũ thành công và SVG vào bản mới báo lỗi từ handler. Số lượt tại từng ô sẽ khác giữa các lần thực hành.

### 4.3 Đổi đích và chạy lại SVG

<details>
<summary>Mở sau khi đã tìm ô có lỗi</summary>

Giữ bản cũ làm đích chính và xóa bản phụ khỏi cấu hình. Đọc cấu hình trả về để xác nhận không còn trọng số, rồi kiểm bằng đúng đường gọi SVG đã lỗi. Trong lab chỉ một người sửa alias nên không dùng điều kiện `RevisionId`.

```bash
aws lambda update-alias --function-name "$FN" --name live --function-version "$OLD" \
  --routing-config '{"AdditionalVersionWeights":{}}' \
  --query '{primary:FunctionVersion,weights:RoutingConfig.AdditionalVersionWeights}'
for i in 1 2 3; do
  aws lambda invoke --function-name "$FN" --qualifier live \
    --payload '{"format":"svg"}' --cli-binary-format raw-in-base64-out "$WORK/body.json" \
    --query '{version:ExecutedVersion,error:FunctionError}'
  jq . "$WORK/body.json"
done
```

Giữ bảng trước khi rollback và các kết quả sau rollback. Cặp bằng chứng cho thấy lần thử ở bản phụ thất bại và đường gọi cũ đã phục vụ được SVG khi chỉ còn bản ổn định.

</details>

Xóa alias trước, rồi xóa function theo tên chưa kèm version để dọn toàn bộ phiên bản. Sau cùng xóa role và file tạm.

```bash
aws lambda delete-alias --function-name "$FN" --name live
aws lambda delete-function --function-name "$FN"
aws iam delete-role --role-name "$ROLE"
rm -f "$WORK"/{app.py,map.zip,canary.zip,body.json,attempts.tsv}
rmdir "$WORK"
```

## 5. Tự kiểm

**1. Vì sao quan sát một lượt SVG thành công qua `live` chưa đủ để mở canary lên 100%?**

<details>
<summary>Đáp án</summary>

Alias có thể vừa chọn bản cũ. Dùng `ExecutedVersion` để xác nhận bản mới đã nhận đúng loại dữ liệu cần thử, rồi đọc cả số lượt và lỗi của ô đó.

</details>

**2. Vì sao rolling ECS có thể đứng yên dù tải thấp và không có task nào lỗi khi chạy?**

<details>
<summary>Đáp án</summary>

Scheduler còn chịu sàn và trần triển khai. Với một task, 100%–150% cho cả sàn lẫn trần bằng một sau làm tròn. Không có bước khởi động thêm hoặc ngừng task hiện tại nào thỏa giới hạn.

</details>

**3. Vì sao alarm báo lỗi giảm sau khi chuyển blue vẫn chưa đủ để đóng sự cố?**

<details>
<summary>Đáp án</summary>

Alarm quan sát một cửa sổ và chỉ số cụ thể. Lượt đã ghi dữ liệu theo bản mới vẫn có thể làm bản cũ hoặc đường xử lý sau gặp lỗi. Kiểm lại dữ liệu đã chạm và chạy phép thử nghiệp vụ qua đích hiện tại.

</details>

**Ôn lại — Bài 25. Vì sao role staging chỉ có quyền sửa alias staging vẫn cần ràng buộc nhánh được chạy workflow?**

<details>
<summary>Đáp án</summary>

Phạm vi ghi giới hạn thứ phiên làm được sau khi vào AWS. Ràng buộc nhánh giới hạn job nào được vào đường lấy phiên đó. Thiếu lớp thứ hai thì một nhánh ngoài quy trình vẫn có thể dùng đúng quyền staging.

</details>

## 6. Đi sâu

- [[dva-d3-03-deploy-strategies]] — Đọc khi muốn lắp lịch tăng traffic và pre/post hook cho Lambda qua SAM hoặc CodeDeploy.
- [[cn-05-deployments]] — Đọc khi cần so giới hạn chỗ trống lúc rolling ECS với cách Kubernetes thay Pod.
- [[cn-16-gitops]] — Đọc khi muốn quyết định nâng canary được phản ánh trong luồng cấu hình mà controller đồng bộ từ Git.

→ **Bài 27 — Observability cho một app** — Từ tín hiệu dừng phát hành, dựng đường dẫn tới dữ liệu và người có thể xác minh lỗi.
