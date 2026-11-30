# Bài 33 — App serverless end-to-end

## 1. Tình huống

Mẫu kính M-014 đã nằm trong ngăn chờ kiểm, nhưng màn hình tra cứu vẫn báo chưa có hồ sơ. Ở xưởng này, nhân viên quét mã trên mẫu để đăng ký, rồi bàn lưu vết dùng cùng mã để xác nhận hồ sơ đã được ghi vào sổ. Ngay sau khi nhóm phát hành bản mới của lớp tiếp nhận, job `sample-smoke` gửi M-014 và nhận HTTP 202 kèm một mã theo dõi, còn lần tra cứu kế tiếp trả 404. Một mã mẫu từ bản trước vẫn đọc được qua cùng địa chỉ HTTPS, trong khi bàn lưu vết chưa có dấu nào của M-014. Bạn mở bằng chứng nào để biết công việc đã đi tới đâu?

## ⏸ Dừng lại — đoán trước

Bạn chọn phép kiểm đầu tiên nào cho M-014?

- A. Đọc trực tiếp hàng M-014 bằng khóa chính và yêu cầu đọc nhất quán.
- B. Mở lịch sử lần chạy theo ARN mà POST trả về.
- C. Tìm log của worker lưu vết trong khoảng thời gian job gửi M-014.

## 2. Cơ chế

### 2.1 Từ yêu cầu đã nhận đến lần chạy cụ thể

Chọn **B**. Đọc bảng kiểm được kết quả cuối của nhánh ghi, còn xem log worker kiểm được một chặng phía sau. History của ARN thu hẹp phạm vi trước khi bạn làm hai việc ấy, vì nó ghi lần chạy đã bắt đầu bằng dữ liệu nào và đã vào state nào. Hãy giữ ARN cạnh mã mẫu trong báo cáo. Mã mẫu cho biết người dùng đang chờ hồ sơ nào, còn hai lần gửi lại cùng mã mẫu có thể cho hai ARN và hai kết quả khác nhau.

**API Gateway.** Theo **Bài 22 — API Gateway**, hai route dùng cùng một HTTP API, nhưng chúng trả lời hai câu hỏi của client. `POST /samples` tiếp nhận mã mới, còn `GET /samples/{id}` đọc hồ sơ theo mã. Trong lab cả hai yêu cầu chữ ký IAM, nên lượt GET không ký dùng để kiểm cửa trước và lượt GET đã ký dùng để tra nghiệp vụ. Khi lượt đã ký trả 404 trong ca này, handler đã đi được tới phép đọc và trả kết quả vắng hàng. Mã cũ đọc được qua cùng URL chỉ giúp kiểm route và quyền gọi.

**Lambda tiếp nhận.** Gateway gọi Lambda theo đường đồng bộ của **Bài 15 — Lambda dưới nắp**. Handler kiểm mã có dạng `M-014`, chọn trường để gửi sang workflow rồi gọi `StartExecution`. Sau khi API này trả ARN, chính handler chọn HTTP 202 để client có thể theo dõi mà không phải giữ kết nối đến khi bàn lưu vết xong. Vì vậy, hai lượt gửi có thể nhận cùng mã 202 dù một execution thành công và execution kia dừng ngay ở kiểm đầu vào. Để kiểm ca này tốt hơn một smoke test HTTP, lưu thêm ARN, mã mẫu và thời điểm gửi. Chỉ riêng cặp 202/404 chưa phân biệt được một lần chạy đang chờ ghi với một lần chạy đã kết thúc trước khi ghi.

**Step Functions.** Bài 21, **EventBridge và Step Functions**, sở hữu cách đọc input và dò bước dừng bằng history. Trong execution đúng ARN, `ExecutionStarted` cho thấy producer gửi `{"sample":"M-014"}`. State `Check` lại tra `$.sampleId`. Vì trường đó vắng mặt, Choice lấy nhánh mặc định `BadInput` và lần chạy kết thúc trước `Write`. Bạn đã có đủ ba mẩu để giải thích 404 trong lần thử này: input thực tế, quy tắc đang chạy và state cuối. Standard phù hợp với phép kiểm vì mỗi lần chạy có history truy vấn được theo ARN. Lab ghép hai tích hợp trực tiếp từ workflow, nên chỉ cần hai hàm Lambda cho cả đường vào và đường lưu vết, còn việc ghi bảng và phát tin đều có state riêng trong history.

> **Nguồn.** `StartExecution` trả ARN và thời điểm bắt đầu. `GetExecutionHistory` đọc theo ARN của execution Standard. Với JSONPath, `IsPresent` kiểm trường có mặt trước khi Choice rẽ nhánh. [StartExecution](https://docs.aws.amazon.com/step-functions/latest/apireference/API_StartExecution.html) · [GetExecutionHistory](https://docs.aws.amazon.com/step-functions/latest/apireference/API_GetExecutionHistory.html) · [Choice](https://docs.aws.amazon.com/step-functions/latest/dg/state-choice.html)

Trích đoạn trong `labs/aws-hub-33/infra/workflow.cjs` giữ nguyên điều kiện của cả hai lần thử.

```js
Check: {
  Type: 'Choice',
  Choices: [{ Variable: '$.sampleId', IsPresent: true, Next: 'Write' }],
  Default: 'BadInput',
},
```

<step-flow>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 510 298" role="img" aria-labelledby="hub33-path-t hub33-path-d" style="width:100%;max-width:510px;height:auto;display:block;margin:1.25rem auto">
<title id="hub33-path-t">Một mã mẫu qua hai đường xử lý</title>
<desc id="hub33-path-d">API mở execution. Workflow ghi ra bảng và phát SNS. SQS chuyển bản tin cho worker cập nhật cờ ở bảng.</desc>
<defs><marker id="hub33-path-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="currentColor"/></marker></defs>
<rect x="20" y="25" width="92" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="66.0" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Client</text>
<rect x="155" y="25" width="160" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="235.0" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Gateway + Lambda</text>
<rect x="356" y="25" width="136" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="424.0" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Step Functions</text>
<rect x="355" y="134" width="138" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/><text x="424.0" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">DynamoDB</text>
<rect x="159" y="134" width="120" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="219.0" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">SNS</text>
<rect x="20" y="134" width="91" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="65.5" y="158" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">SQS</text>
<rect x="20" y="238" width="148" height="38" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/><text x="94.0" y="262" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Lambda audit</text>
<g data-step="1"><path d="M112 44 H155" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M315 44 H356" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M155 64 V88 H66 V63" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="103" y="107" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">202 + ARN</text></g>
<g data-step="2"><path d="M424 63 V134" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="446" y="103" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Write</text><path d="M356 53 H322 V152 H279" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="282" y="112" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">Publish</text></g>
<g data-step="3"><path d="M159 153 H111" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M66 172 V238" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><path d="M168 257 H424 V172" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-path-a)"/><text x="305" y="246" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">audited = true</text></g>
</svg>
<step-note data-step="1">Client giữ ARN sau khi Lambda mở lần chạy. Lúc này GET chưa có bảo đảm về dữ liệu.</step-note>
<step-note data-step="2">Ca thiếu field dừng trước cả hai mũi tên từ workflow. Cả hai xuất hiện sau khi input đúng.</step-note>
<step-note data-step="3">Cờ trong DynamoDB chứng minh Lambda ở nhánh SQS đã tác động lên mẫu.</step-note>
</step-flow>

#### ⏸ Dừng lại — đoán trước

Lần chạy mới đã `SUCCEEDED`, nhưng sau vài lượt gọi GET vẫn thấy `audited: false`. Để lần theo quá trình giao việc của chính ARN này, bạn bắt đầu ở đâu?

- A. Tra state `Publish` của ARN mới rồi theo đúng topic và subscription.
- B. Tra metric số bản tin được nhận và độ tuổi bản tin trên queue.
- C. Tra metric `Invocations` và `Errors` của Lambda lưu vết.

### 2.2 Từ hàng đã ghi đến bàn lưu vết

Chọn **A**. Metric của queue và Lambda có ích khi đã khoanh đến từng tài nguyên, nhưng chúng đếm theo khoảng thời gian nên một lần tăng có thể đến từ mã mẫu khác. History cho biết lần chạy vừa theo đã phát gì và đích ở đâu. Từ đó bạn có thể kiểm lần lượt cấu hình giao tin, dấu nhận việc của worker và giá trị cuối cùng của đúng hàng M-014.

**DynamoDB.** Cách đọc theo khóa thuộc **Bài 18 — DynamoDB theo access pattern**. Workflow ghi hàng có khóa `id = M-014`; route GET đọc đúng khóa đó và yêu cầu đọc nhất quán trên bảng. Phép thử đọc bảng gốc để loại độ trễ của index. `Write` tạo một hàng mới và dùng điều kiện để không ghi đè hàng cùng mã. Trường `audited` chưa có khi hàng vừa được tạo, nên producer trả về `false` cho đến lúc worker xác nhận. Nhờ vậy, một phép GET phân biệt được ba mốc có ích cho người trực. 404 là chưa tra được hàng, 200 với cờ `false` là đã có hàng nhưng chưa xác nhận lưu vết, và 200 với cờ `true` là worker đã cập nhật hàng đó.

**SNS.** Sau khi `Write` xong, state `Publish` gửi mã mẫu lên topic. Cơ chế fan-out thuộc **Bài 20 — SQS và SNS**. Ứng dụng ghép một topic với một queue để có chỗ gắn thêm bên nhận về sau mà workflow vẫn phát một lần cho mỗi mẫu. Khi có thêm bàn nhận, nhóm gắn subscription thứ hai và vẫn giữ một lượt publish cho mỗi mẫu. Trong lab subscription dùng raw delivery để body ở queue là mã mẫu. Queue policy cho phép SNS gửi từ đúng topic này. `Publish` thành công cho bạn điểm xuất phát để lần theo subscription, còn việc worker cập nhật bảng xảy ra sau mốc đó.

**SQS và Lambda lưu vết.** Queue tách nhịp xử lý của bàn lưu vết khỏi nhịp ghi bảng. Event source mapping lấy tin từ SQS và gọi worker theo cách đã thực hành ở **Bài 20**. Lab lấy tối đa một bản tin mỗi lượt gọi vì ta đang quan sát một mẫu, với timeout Lambda 5 giây và visibility timeout 30 giây. Sau khi nhận mã, worker đặt `audited = true` trên đúng hàng đã có. Nếu bản tin được giao lại, lần ghi lặp vẫn đặt cùng giá trị. Nếu hàng vắng, điều kiện cập nhật ngăn worker tạo một hồ sơ chỉ chứa cờ lưu vết. Metric theo **Bài 27 — Observability** giúp định hướng khi phải kiểm worker, còn mốc nghiệm thu là đọc được cờ trên mã mẫu vừa gửi. Giữ cửa sổ kiểm khoảng 90 giây trong lab để có điểm dừng điều tra, vì chờ vô hạn sẽ che lấp sự khác biệt giữa đang xử lý và cấu hình giao việc sai.

> **Nguồn.** Step Functions hỗ trợ tác vụ DynamoDB và SNS trực tiếp. SNS cần quyền gửi vào queue, rồi Lambda đọc queue qua event source mapping. [DynamoDB](https://docs.aws.amazon.com/step-functions/latest/dg/connect-ddb.html) · [SNS](https://docs.aws.amazon.com/step-functions/latest/dg/connect-sns.html) · [Queue policy](https://docs.aws.amazon.com/sns/latest/dg/subscribe-sqs-queue-to-sns-topic.html) · [Lambda với SQS](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html)

### 2.3 Gắn kết quả với đúng lượt phát hành

Áp dụng **Bài 23 — CloudFormation và CDK**, lab dùng một stack và một tham số `InputKey` để tái hiện bản lệch rồi sửa. CDK đưa tham số vào biến môi trường của producer, còn định nghĩa workflow vẫn đọc `sampleId`. Giữ cùng URL, cùng workflow và cùng M-014 cho lượt so sánh vì bản lỗi dừng trước khi ghi. Sau khi đổi tham số, ARN mới phải cho thấy input mới, `Write` phải chạy được, rồi cờ lưu vết phải xuất hiện.

Stack cập nhật xong cho biết công cụ phát hành đã áp thay đổi hạ tầng. Muốn kết luận đường sử dụng đã hồi phục, người kiểm vẫn cần thêm một lần gửi từ route thật và theo nó tới bảng. Theo **Bài 25 — CI/CD không access key**, nếu chuyển bước áp cấu hình vào GitHub Actions thì job lấy phiên OIDC của role phát hành. Người chạy smoke test dùng quyền gọi API và đọc history của sandbox.

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 510 207" role="img" aria-labelledby="hub33-boundary-t hub33-boundary-d" style="width:100%;max-width:510px;height:auto;display:block;margin:1.25rem auto">
<title id="hub33-boundary-t">Biên thay đổi và nguồn kiểm</title>
<desc id="hub33-boundary-d">Pipeline chỉ thay tham số phía nhà phát hành. Kiểm kết quả ở HTTP, history và bảng từ đường người thử.</desc>
<defs><marker id="hub33-boundary-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="currentColor"/></marker></defs>
<rect x="14" y="20" width="120" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="74.0" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Job OIDC</text>
<rect x="193" y="20" width="125" height="38" rx="8" fill="#3b82f6" fill-opacity=".15" stroke="#3b82f6"/><text x="255.5" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">CloudFormation</text>
<rect x="379" y="20" width="117" height="38" rx="8" fill="#f59e0b" fill-opacity=".15" stroke="#f59e0b"/><text x="437.5" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">InputKey</text>
<path d="M134 39 H193" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<path d="M318 39 H379" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<path d="M438 58 V95" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<rect x="13" y="98" width="484" height="94" rx="8" fill="#10b981" fill-opacity=".15" stroke="#10b981"/>
<text x="27" y="125" text-anchor="start" font-family="system-ui,sans-serif" font-size="15" fill="currentColor">Đường người kiểm dùng sau khi update</text>
<path d="M77 157 H445" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#hub33-boundary-a)"/>
<circle cx="86" cy="157" r="6" fill="#3b82f6"/>
<circle cx="251" cy="157" r="6" fill="#f59e0b"/>
<circle cx="418" cy="157" r="6" fill="#10b981"/>
<text x="86" y="180" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">HTTP</text>
<text x="251" y="180" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">History</text>
<text x="418" y="180" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">GET</text>
</svg>

## 3. Con số và một phép tính thử

Chi phí Standard tính theo số state transition. Ở Bắc Virginia, giá tra ngày 30/11/2026 là 0,025 USD cho 1.000 transition, trước phần miễn phí. Đếm theo hai đường ở trên. Một lần hợp lệ vào `Check`, `Write`, `Publish`, rồi `Done`, tức bốn lượt vào state. Một lần lệch tên trường chỉ vào `Check` rồi `BadInput`, tức hai lượt. Với 10.000 yêu cầu trong ngày, giả sử 1.200 yêu cầu lệch tên và không có retry tự động. Khi đã sửa producer, đội gửi lại đúng 1.200 yêu cầu đó một lần mỗi yêu cầu. [Giá Step Functions](https://aws.amazon.com/step-functions/pricing/)

```text
8.800 × 4 + 1.200 × 2 = 37.600 transition trong lượt đầu
37.600 × 0,025 / 1.000 = 0,94 USD
1.200 × 4 × 0,025 / 1.000 = 0,12 USD cho lượt làm lại
```

Bản lỗi dùng ít transition hơn cho từng lần chạy vì dừng sớm, nhưng vẫn mất tiền cho cả `Check` lẫn `BadInput`. Khi xử lý lại để hoàn tất hồ sơ, tổng của riêng workflow thành 1,06 USD. Nếu 10.000 yêu cầu đều qua ngay lần đầu, con số sẽ là 1 USD cho 40.000 transition. Khoản chênh 0,06 USD chính là 2.400 transition đã tiêu cho những lần dừng sớm. Phép tính chưa cộng HTTP, Lambda, bảng và vận chuyển bản tin. Nó cũng giả định người trực khoanh đúng tập đã dừng trước `Write`. Một lần thất bại sau `Write` có hàng sẵn, nên gửi lại mù quáng sẽ chạm điều kiện chống ghi đè.

> **Suy luận.** Trong giả định trên, smoke test HTTP có thể báo 10.000 lượt đã tiếp nhận trong khi 12% hồ sơ chưa được ghi. Đếm execution `FAILED` theo cửa sổ phát hành cho thấy mức ảnh hưởng, rồi mở history của từng ARN cần xử lý để phân biệt thất bại trước khi ghi với thất bại khi phát tin.

## 4. Làm tay

Đặt budget alarm theo **Bài 2 — Dựng account an toàn**. Dự trù dưới 0,01 USD cho một giờ ở `us-east-1` với dữ liệu mẫu cỡ KB, theo giá tra ngày 30/11/2026 và trước ưu đãi. Để ước lượng phần request, lấy 40 lượt HTTP, 40 lượt gọi Lambda x86 128 MiB với tổng 40 giây, 30 đơn vị đọc và 10 đơn vị ghi DynamoDB, 4 request SNS, 1.200 request SQS, và 10 transition. Nhân các lượng đó với giá dịch vụ được khoảng 0,00087 USD. Chừa thêm cho log, lưu trữ và dữ liệu truyền. Dọn trong vòng một giờ vì mapping vẫn thăm dò SQS giữa các lượt thử. [API Gateway](https://aws.amazon.com/api-gateway/pricing/) · [Lambda](https://aws.amazon.com/lambda/pricing/) · [DynamoDB](https://aws.amazon.com/dynamodb/pricing/on-demand/) · [SNS](https://aws.amazon.com/sns/pricing/) · [SQS](https://aws.amazon.com/sqs/pricing/) · [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)

Chuẩn bị Bash, Node.js 22, npm, AWS CLI v2 có `configure export-credentials`, jq và curl có `--aws-sigv4`. Xem quyền cần cấp trong `labs/aws-hub-33/README.md`.

### 4.1 Dựng stack và lưu địa chỉ

Sửa profile, Region và số account ở ba dòng cấu hình đầu của `labs/aws-hub-33/env.sh`, sau đó chạy từ thư mục gốc repo. Setup in account và Region sau khi so khớp với danh tính AWS. Nó tạo tên stack bắt đầu bằng `hub33-` và ghi thông tin vào `labs/aws-hub-33/.lab/env.json` trước khi dựng. File này giúp các lệnh sau tìm lại cùng stack từ phiên Bash khác, kể cả khi setup bị ngắt giữa chừng.

```bash
bash labs/aws-hub-33/setup.sh
```

Setup synth từ `labs/aws-hub-33/infra/app.cjs`, nhúng hai file Python từ thư mục `app/` rồi mới đưa template cho CloudFormation. Setup in URL sau khi stack và producer đã sẵn sàng. Ở bước này producer dùng tên trường đúng nhưng chưa gửi M-014, vì phép thử cần hàng vắng trước lượt cố ý làm hỏng. Ba role chạy ứng dụng tách quyền ghi bảng, quyền đọc bảng và quyền nhận từ queue theo tác vụ mỗi bên thực hiện.

### 4.2 Cố ý để producer và Choice lệch nhau

Chạy `break.sh`. Script đổi cấu hình producer trong cùng stack, rồi chờ Lambda áp tham số. Trước khi gửi mẫu, nó thử GET không ký. Dự kiến nhận 403 vì route yêu cầu IAM. Lượt POST có chữ ký gửi JSON công khai với field `sampleId` và dự kiến nhận 202. Giữ ARN vừa in để xem producer đã chuyển JSON đó thành input gì ở phía trong.

```bash
bash labs/aws-hub-33/break.sh
```

Script in các sự kiện có ích từ history. Tìm `ExecutionStarted`, state `Check`, state `BadInput` và sự kiện kết thúc lỗi. Tiếp đó, lượt GET có chữ ký dự kiến trả 404 vì execution này chưa vào `Write`. Nếu thấy 202 mà chưa thấy sự kiện cuối, hãy chờ lần chạy đạt trạng thái kết thúc như script đang làm.

Bạn có thể mở lại lệnh dưới đây trong terminal đã chọn profile và Region sandbox, với `RUN` là ARN script vừa in. Đối chiếu input với Choice trước khi mở lời giải. Script giữ cả JSON ở `labs/aws-hub-33/.lab/broken-history.json`, nên phép so vẫn làm được sau khi bạn chuyển sang lần chạy khác.

```bash
aws stepfunctions get-execution-history --execution-arn "$RUN" \
  --query 'events[].{type:type,input:executionStartedEventDetails.input,state:stateEnteredEventDetails.name,error:executionFailedEventDetails.error}'
```

> **Chưa đo.** Các mã HTTP, trạng thái execution và cờ ở mục này là kết quả dự kiến trên sandbox. Template đã được synth và hai handler đã được kiểm cục bộ với AWS SDK giả lập.

### 4.3 Sửa producer rồi kiểm cả hai nhánh

<details>
<summary>Mở sau khi đối chiếu input với Choice</summary>

Đưa `InputKey` của producer về `sampleId`. Giữ nguyên tên trường của request bên ngoài và Choice trong workflow. Nhờ vậy, điều khác biệt trong history của hai ARN chỉ nằm ở cách producer dựng payload và ở các bước hệ quả. `ship.sh` thực hiện cả cập nhật và kiểm lại.

</details>

```bash
bash labs/aws-hub-33/ship.sh
```

Sau khi stack cập nhật, script gửi đúng M-014 từ cùng route và lấy ARN mới. Lần này bạn cần thấy `ExecutionSucceeded`, với `Write` và `Publish` trong history. Tiếp theo script đọc GET định kỳ cho đến khi thấy M-014 có `audited: true`. Nếu worker chạy trước lượt GET đầu thì bạn sẽ thấy cờ đã bật ngay. Nếu nó còn đang nhận việc thì GET có thể trả 200 với cờ `false` ở một vài lượt trung gian.

Nếu đã có ARN mà phép chờ cờ hết giờ, dùng lại ARN và GET trước khi gửi thêm. Kiểm đúng topic, subscription và mapping, rồi mở log group của worker theo tên script in. Vì lần này `Write` có thể đã tạo M-014, một POST nữa sẽ đụng điều kiện ghi và thêm một ARN lỗi khác vào cuộc điều tra. Muốn lặp lại cả phép đối chứng với cùng mã, dọn rồi dựng stack mới.

Sau khi làm xong đường CLI, có thể đọc `labs/aws-hub-33/.github/workflows/release.yml` để nối bước áp cấu hình với OIDC theo Bài 25. Workflow mẫu dùng template hiện tại của stack và chờ cập nhật xong. Đọc history và kiểm cờ vẫn là phép thử riêng từ profile sandbox. Sau khi job chạy xong, dùng `ship.sh` để kiểm.

### 4.4 Dọn sau khi ngừng gửi mẫu

Chép ARN và kết quả GET cần giữ ra ngoài thư mục `.lab/`, rồi gọi cleanup. Bạn có thể chạy từ Bash mới vì script lấy tên stack, Region và profile từ file trạng thái và xác nhận lại account. Nếu dùng workflow mẫu, chờ job phát hành kết thúc rồi mới dọn, để hai bên không cùng sửa stack.

```bash
bash labs/aws-hub-33/cleanup.sh
```

Cleanup tắt event source mapping và chờ dừng nhận việc, rồi kiểm các execution còn chạy để dừng trước khi yêu cầu xóa stack. CloudFormation dựa vào template để gỡ subscription và mapping trước khi xóa queue, rồi xóa cả bảng và log group. Khi waiter xác nhận stack đã biến mất, script mới xóa trạng thái cục bộ.

## 5. Tự kiểm

**1. Vì sao cả bản lệch field lẫn bản sửa đều trả 202?**

<details>
<summary>Đáp án</summary>

Handler chọn 202 khi `StartExecution` trả ARN. Người gọi đã có mã tra cứu vào thời điểm workflow còn xử lý hoặc chưa phản hồi kết quả cho client. Choice đọc payload trong execution, nên bản lệch vẫn bị từ chối sau khi producer đã mở được lần chạy. Mở history theo ARN vừa nhận để kiểm input và terminal state.

</details>

**2. Vì sao GET 200 chưa đủ để đóng việc cho bàn lưu vết?**

<details>
<summary>Đáp án</summary>

GET 200 cho biết hàng đã được ghi và route đọc tìm được hàng đó. `Write` xảy ra trước khi workflow phát tin cho SNS, còn worker nhận từ queue sau khi SNS giao tin. Cờ `audited: true` trên cùng mã mới chứng minh hiệu ứng cập nhật của worker. Nếu cờ chưa có sau cửa sổ kiểm, lấy ARN của lần gửi và theo `Publish` tới đúng subscription.

</details>

**3. Vì sao sửa một tham số, giữ workflow và dùng lại mã M-014?**

<details>
<summary>Đáp án</summary>

Workflow giữ nguyên giúp bạn kiểm lần thứ hai theo đúng hợp đồng mà lần đầu đã vi phạm. Dùng cùng mã giữ phép xác thực và đường đọc DynamoDB trong cùng điều kiện thử. History đầu tiên cho thấy `Write` chưa chạy, nên việc dùng lại mã trong lần sửa vẫn bắt đầu với hàng vắng. Đối chiếu hai ARN để chứng minh producer phát đúng field sau khi tham số đổi.

</details>

**Ôn lại — Bài 23. Vì sao cần chờ stack cập nhật trước khi gọi lại?**

<details>
<summary>Đáp án</summary>

Phản hồi từ thao tác cập nhật chỉ xác nhận CloudFormation đã nhận yêu cầu. Trong khoảng áp thay đổi, producer vẫn có thể dùng biến môi trường cũ. Waiter cho biết khi nào được chuyển sang kiểm hành vi, hoặc khi nào cần mở stack events để tìm lỗi cập nhật. Lần POST sau khi chờ mới là phép thử cho cấu hình cần giao.

</details>

## 6. Đi sâu

- [[dva-d1-03-api-gateway]] — Đọc khi mở thêm route và cần chọn kiểu tích hợp cho client khác.
- [[dva-d1-05-app-integration]] — Đọc khi có thêm đội nhận và cần chọn đường giao việc cho từng đội.
- [[dva-d3-01-packaging-iac]] — Đọc khi chuyển hàm inline sang gói phát hành có thể đối chiếu với commit.

→ **Bài 34 — App container end-to-end** — Theo dõi bản phát hành qua từng mốc khi ứng dụng dùng container và migration cơ sở dữ liệu.
