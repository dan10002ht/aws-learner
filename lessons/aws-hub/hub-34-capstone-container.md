# Bài 34 — App container end-to-end

## 1. Tình huống

Cảnh hai dừng để người nhắc thoại chép tay tên đạo cụ lên mép kịch bản. Bình thường, ứng dụng `props` hiện nhãn của từng món trên màn hình để người trực biết phải đưa gì ra sân khấu tiếp theo. Hôm nay đội vừa phát hành bản dùng tên hiển thị mới, job GitHub số 58 đã xanh và `/healthz` qua tên miền của ứng dụng vẫn trả 200. Màn hình chỉ báo lỗi khi người trực chọn đạo cụ số 1, vì lần đó trình duyệt gọi `/label` và nhận 500. Trong lịch phát hành, việc đổi cấu trúc bảng có giờ riêng. Bạn cần đặt những mốc nào cạnh nhau để biết thứ tự nào đã bị đảo?

## ⏸ Dừng lại — đoán trước

Bạn chọn hai mốc nào trước khi đề nghị đội đổi cấu hình?

- A. Lần bản mới bắt đầu nhận request và lần migration commit.
- B. Lần tên miền bắt đầu trả 200 và lần alias chuyển đích.
- C. Lần RDS bắt đầu báo lỗi và lần bảo trì writer gần nhất.

## 2. Cơ chế

### 2.1 Từ tên miền đến task nhận request

Chọn **A**. Lịch phát hành ghi thứ tự dự kiến, còn người trực cần dựng lại thứ tự đã thực sự xảy ra. Lấy lượt gọi lỗi làm mốc chung, rồi lần từ tên miền tới phiên bản nhận request và dữ liệu mà phiên bản ấy đọc. Việc giữ cùng URL qua các lần thử giúp mỗi lần đo đều đi qua đúng đường mà người dùng đang đi.

**Domain và chứng chỉ.** Dùng tên miền ứng dụng như ở **Bài 11 — DNS và edge** vì bạn cần kiểm cùng lúc alias trỏ về đâu và chứng chỉ có bao phủ tên đang gọi hay không. Nếu bắt tay TLS thành công, client đã tới một listener trình được chứng chỉ hợp lệ cho tên đó. Một ALB cũ vẫn có thể trả chứng chỉ hợp lệ khi cả hai stack từng phục vụ cùng tên, nên nếu đội mới chuyển đích, hãy so alias với ALB mà lượt phát hành định cập nhật. Thử bằng hostname mặc định của ALB sẽ thay đổi tên mà client đưa vào phép kiểm chứng chỉ. Trong lab, giữ nguyên tên con do setup tạo để lần gọi trước và sau migration đều đi qua DNS và HTTPS.

**ALB và probe.** Sau khi HTTPS thành công, cả hai route đi qua cùng listener và target group như ở **Bài 13 — ASG và ALB**. Target trả 200 cho `/healthz` vì app đã nghe ở cổng 8080 và handler này chỉ trả trạng thái của tiến trình. Khi người trực bấm xem nhãn, cùng ALB đưa request tới app nhưng handler phải chạy thêm một câu SQL. Vì thế probe có thể xanh đúng theo cấu hình ngay lúc route nghiệp vụ trả 500. Giữ probe riêng để ECS còn đo được tiến trình và đường ALB tới task, đồng thời bổ sung phép thử nghiệp vụ ở mốc nghiệm thu để đo thứ mà probe chưa chạm đến.

**Task và revision.** Trong một lượt rolling deploy, task cũ và task mới có thể cùng nhận request, nên hai lần đọc nhãn thành công liên tiếp vẫn chưa chứng minh bản mới đã đọc được. Theo **Bài 14 — Container trên ECS Fargate**, bắt đầu từ revision mà job đăng ký rồi đối chiếu với tập task đang phục vụ. Lab gắn commit vào `X-Release` bên cạnh mã HTTP để bạn biết lượt vừa đo thuộc bản nào. Nếu CloudWatch ghi `42703` cho đúng bản mới, PostgreSQL đã nhận truy vấn tới mức phải phân tích tên cột. Khi đó, hãy giữ bằng chứng SQL và mốc của lượt gọi vì chúng phân biệt được lỗi schema với chuyện một task chưa kéo xong image hay chưa đến được DB.

> **Nguồn.** PostgreSQL dùng `42703` cho `undefined_column`. ECS circuit breaker dùng các kiểm tra sức khoẻ đã cấu hình, gồm kiểm tra từ load balancer. [PostgreSQL](https://www.postgresql.org/docs/current/errcodes-appendix.html) · [ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html)

<svg viewBox="0 0 500 326" role="img" aria-labelledby="hub34-map-title hub34-map-desc" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub34-map-title">Hai đường gặp nhau ở ECS</title>
<desc id="hub34-map-desc">Client phân giải tên bằng Route 53 rồi đi qua ALB với chứng chỉ ACM, vào Fargate và tới RDS. GitHub dùng OIDC để đẩy image vào ECR và cập nhật ECS. Các cạnh nét đứt biểu diễn đường điều khiển hoặc tra cứu, cạnh liền là đường dữ liệu.</desc>
<defs><marker id="hub34-map-arrow" markerWidth="8" markerHeight="7" refX="7" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="currentColor"/></marker></defs>
<rect x="14" y="96" width="270" height="220" rx="15" fill="#3b82f6" fill-opacity="0.13" stroke="#3b82f6" stroke-opacity="0.65"/>
<rect x="27" y="249" width="244" height="56" rx="10" fill="#10b981" fill-opacity="0.15" stroke="#10b981" stroke-opacity="0.7"/>
<g stroke="currentColor" stroke-width="1.5" marker-end="url(#hub34-map-arrow)" fill="none">
<path d="M138 53V127"/><path d="M138 163V194"/><path d="M138 230V262"/>
<path d="M190 35H312" stroke-dasharray="5 4"/><path d="M383 161V194"/><path d="M317 228Q262 250 211 224"/>
</g>
<g fill="currentColor" text-anchor="middle" font-size="15" font-family="system-ui,sans-serif">
<text x="138" y="39" font-weight="700">Client</text><text x="379" y="39">Route 53 · alias</text>
<text x="138" y="150" font-weight="700">ALB + ACM</text><text x="383" y="146" font-weight="700">GitHub Actions</text>
<text x="138" y="219" font-weight="700">ECS Fargate</text><text x="383" y="219" font-weight="700">ECR</text>
<text x="138" y="286" font-weight="700">RDS PostgreSQL</text>
</g>
<g fill="currentColor" font-size="13" font-family="system-ui,sans-serif">
<text x="26" y="116">VPC</text><text x="147" y="82">HTTPS</text><text x="146" y="183">HTTP :8080</text><text x="146" y="248">TLS :5432</text>
<text x="288" y="147">OIDC</text><text x="397" y="181">Đẩy image</text><text x="227" y="201">Đổi revision</text><text x="296" y="257">Kéo image</text>
</g>
<path d="M332 152Q269 165 204 199" fill="none" stroke="currentColor" stroke-dasharray="5 4" marker-end="url(#hub34-map-arrow)"/>
</svg>

### 2.2 Từ schema đang dùng đến thứ tự pipeline

**RDS và lịch migration.** Theo **Bài 17 — Vận hành RDS/Aurora**, kiểm trạng thái instance giúp khoanh cửa sổ bảo trì hoặc gián đoạn kết nối. Trạng thái `available` vẫn đúng kể cả khi schema chưa có `display_name`. Khi code mới gửi `COALESCE(display_name, label)`, PostgreSQL phải xác định cả hai tên cột trước khi xét giá trị của hàng. Vì vậy fallback chỉ bắt đầu có tác dụng sau khi cột mới tồn tại. Đặt giờ của lỗi `42703` cạnh giờ task migration hoàn thành sau khi commit. Nếu lượt đọc lỗi đến trước mốc đó và cùng revision đọc được sau khi thêm cột, có thể kiểm lại giả thuyết mà chưa đụng DNS, ALB hay image.

**Pipeline và điều kiện đưa traffic.** Theo **Bài 25 — CI/CD không access key**, job dùng phiên OIDC giới hạn vào repo và nhánh lab để đưa image lên ECR và cập nhật service. Khi xem log job, giữ commit, digest và ARN revision cạnh nhau để lần được từ source tới image. Mốc ECS `COMPLETED` cho biết rollout đã ổn định theo các phép kiểm đã cấu hình. Vì mốc này chưa thử đọc nhãn, ứng dụng cần thêm một điều kiện trước rollout và một điều kiện sau rollout. Trước đó, task chạy migration phải dừng với exit 0. Sau đó, lượt gọi qua domain phải trả đúng nhãn và đúng commit mới. Theo **Bài 26 — Chiến lược deploy**, hai điều kiện này vẫn cần khi đổi rolling thành canary, vì chia traffic chỉ đổi bản nào nhận request.

**Mở rộng rồi thu gọn.** Lượt đổi tên thật cần chừa một khoảng mà code cũ và code mới đều chạy được. Ở bước mở rộng (*expand*), thêm cột nullable và giữ `label`. Nếu chưa điền `display_name`, bản mới lấy `label` làm fallback trong khi bản cũ vẫn đọc như trước. Sau đó chuyển luồng ghi và điền lại các bản ghi có sẵn, rồi kiểm kết quả qua hai phiên bản trong cửa sổ rollback. Khi đã qua cửa sổ đó và các bên đọc lẫn ghi đều rời cột cũ, bước thu gọn (*contract*) mới được bỏ `label`. Nếu bỏ cột khi một phiên bản cũ vẫn có thể quay lại phục vụ, việc đổi ARN thành công sẽ đưa lỗi SQL trở lại. Lab chỉ thực thi bước expand vì mục tiêu là quan sát đúng ranh giới này.

<svg viewBox="0 0 500 218" role="img" aria-labelledby="hub34-proof-title hub34-proof-desc" style="width:100%;max-width:500px;height:auto;display:block;margin:1.25rem auto">
<title id="hub34-proof-title">Kết quả theo mốc migration</title>
<desc id="hub34-proof-desc">Ba cột là bản cũ, bản lỗi và bản mới sau ALTER cùng gọi vào bảng props. Health luôn trả 200. Hàng kiểm đọc nhãn chỉ trả 500 ở bản lỗi, nơi cột display_name chưa có.</desc>
<rect x="248" y="42" width="118" height="142" rx="9" fill="#f43f5e" fill-opacity="0.15"/>
<rect x="129" y="129" width="111" height="49" rx="8" fill="#10b981" fill-opacity="0.15"/>
<rect x="374" y="129" width="111" height="49" rx="8" fill="#10b981" fill-opacity="0.15"/>
<path d="M14 93H486M14 125H486M14 186H486" fill="none" stroke="currentColor" stroke-opacity="0.35"/>
<g text-anchor="middle" fill="currentColor" font-family="system-ui,sans-serif" font-size="15">
<text x="310" y="24">Cùng app trước và sau migration</text>
<text x="185" y="67" font-weight="700">Bản cũ</text><text x="307" y="67" font-weight="700">Bản lỗi</text><text x="430" y="67" font-weight="700">Sau ALTER</text>
<text x="185" y="115">200</text><text x="307" y="115">200</text><text x="430" y="115">200</text>
<text x="185" y="151" font-weight="700">200</text><text x="307" y="151" font-weight="700">500</text><text x="430" y="151" font-weight="700">200</text>
<text x="185" y="169" font-size="13">Lantern</text><text x="307" y="169" font-size="13">42703 trong log</text><text x="430" y="169" font-size="13">Lantern</text>
</g>
<g fill="currentColor" font-family="system-ui,sans-serif" font-size="15">
<text x="14" y="115">/healthz</text><text x="14" y="153">/label</text>
</g>
</svg>

#### ⏸ Dừng lại — đoán trước

Sau khi task migration dừng, bạn nghiệm thu bản mới theo bằng chứng nào?

- A. Task migration thoát 0 và dòng mẫu vẫn còn trong bảng.
- B. ECS báo `COMPLETED` và ARN revision khớp log job.
- C. `/label` qua domain trả nhãn đúng và `X-Release` của bản mới.

Chọn **C**. A cho biết điều kiện để triển khai đã đạt, còn B cho biết service đang dùng revision dự kiến. C đặt cả hai vào đường mà người trực sử dụng và chứng minh lần đọc nhãn đã chạy qua bản cần giao. Nếu nhận nhãn đúng nhưng header là commit cũ, hãy đợi rollout ổn định rồi gọi lại, vì phép thử vừa đo một task khác.

## 3. Con số và một phép tính thử

Ở Bắc Virginia ngày 30/11/2026, lab dùng PostgreSQL Single-AZ `db.t4g.micro` và 20 GiB gp3. Bình thường service giữ một task Linux/x86 với 0,25 vCPU và 0,5 GB, nhưng dự toán chừa chỗ cho hai task vì một lượt rolling có thể giữ bản cũ trong lúc mở bản mới. Lần chạy migration diễn ra sau khi lượt triển khai đã ổn định, nên cũng có một khoảng hai task cùng hoạt động. Giả sử ALB có hai IPv4, mỗi task có một IPv4, tháng quy đổi 730 giờ và lưu lượng thử dùng trung bình 0,1 LCU. [Fargate](https://aws.amazon.com/fargate/pricing/) · [ELB](https://aws.amazon.com/elasticloadbalancing/pricing/) · [VPC](https://aws.amazon.com/vpc/pricing/) · [RDS](https://aws.amazon.com/rds/postgresql/pricing/)

```text
Một task/giờ = 3.600 × (0,25 × 0,000011244 + 0,5 × 0,000001235)
             = 0,0123426 USD
ALB + LCU + IPv4 + hai task + DB + gp3
= 0,0225 + 0,1 × 0,008 + 4 × 0,005 + 2 × 0,0123426 + 0,016 + 20 × 0,115 / 730
≈ 0,08714 USD/giờ, tức 0,17427 USD cho hai giờ
```

Dự toán tính hai task suốt cửa sổ, dù chúng chỉ chồng nhau một phần thời gian. ALB, ngược lại, có khoản cố định theo giờ hoặc phần giờ ngay cả lúc không có request. Khi tính tiền dọn muộn, hãy tính tiếp thời gian ALB và DB còn tồn tại. Việc đưa desired count về 0 chỉ giảm compute và IPv4 của task.

> **Suy luận.** Một IPv4 công khai cho task khoảng 0,005 USD/giờ, trong khi ví dụ NAT Gateway theo AZ khoảng 0,045 USD/giờ cộng phí xử lý dữ liệu như **Bài 10 — Nối riêng tư**. Lab đưa task vào public subnet để kéo image và gửi log qua IPv4 đó, nhưng nhóm bảo mật chỉ nhận cổng 8080 từ ALB. RDS ở subnet isolated vì nó chỉ cần nhận kết nối PostgreSQL từ task trong VPC. Quyết định này phù hợp với bài làm ngắn và ít task. Nếu số task tăng, phải so lại chi phí và yêu cầu về đường ra của cả nhóm.

## 4. Làm tay

Đặt budget alarm theo **Bài 2**. Dự trù `2 × 0,08714 + 0,03 ≈ 0,21 USD` cho hai giờ trước tín dụng và thuế. Phần 0,03 USD là dự phòng cho secret, DNS, log, image và lưu lượng. Chuẩn bị trước khi dựng vì thời gian tính phí bắt đầu từ lúc tài nguyên được tạo, kể cả khi bạn còn chờ ACM hoặc RDS. Lab dùng Bash, AWS CLI v2, Node.js 22, npm, jq, curl, Git đã có danh tính và GitHub CLI đã đăng nhập. Chi tiết quyền và file nằm trong `labs/aws-hub-34/README.md`.

### 4.1 Dựng từ thư mục lab

Sửa hai giá trị đầu `labs/aws-hub-34/env.sh`. Chọn profile AWS sandbox và tên public hosted zone đã uỷ quyền trong chính account đó. Từ thư mục gốc repo, chạy setup. Script in account, file trạng thái và sau khi dựng xong mới in URL HTTPS. File trạng thái lưu tên tài nguyên và profile để bạn có thể dọn từ một shell mới, kể cả khi setup dừng giữa chừng. Repo GitHub tạo riêng chỉ chứa app, workflow mẫu và file truy vấn.

```bash
bash labs/aws-hub-34/setup.sh
```

Setup dùng CDK như **Bài 23 — CloudFormation và CDK** để tạo stack. Route 53 và ACM ghép alias với listener TLS, rồi ALB giới hạn truy cập vào IPv4 dùng lúc setup. Subnet group của RDS trải trên hai subnet isolated, còn nhóm bảo mật của DB chỉ nhận kết nối từ task. Service khởi đầu ở 0 task vì ECR chưa chứa image, nên bạn có thể dựng đường phục vụ trước khi ECS phải kéo image. Lượt workflow đầu tiên sẽ đẩy image bất biến rồi mới nâng desired count lên một.

### 4.2 Lấy đường chuẩn rồi đảo thứ tự

Chạy baseline để phát hành bản chỉ đọc `label`. Lần này bạn phải thấy `/healthz` xanh và `/label` trả `Lantern` kèm commit của bản vừa giao. Script kiểm cả body và header, vì một JSON đúng từ bản cũ sẽ không có ích khi bạn so lại thứ tự ở bước sau. Việc lấy đường chuẩn cũng giúp bạn tách lỗi route khỏi lỗi DNS mới dựng hoặc một job chưa nhận được phiên OIDC.

```bash
bash labs/aws-hub-34/ship.sh baseline
```

Sau khi baseline qua, chạy chế độ `broken`. Script chỉ đổi truy vấn sang `COALESCE(display_name, label)` trong repo lab và dispatch workflow bỏ qua migration. Bạn dự kiến thấy cùng hostname và `/healthz` vẫn là 200, nhưng `/label` là 500 đi kèm commit mới. Đọc mốc log rồi lần tới mã `42703`. Cột chưa tồn tại nên PostgreSQL dừng ngay ở khâu phân tích câu SQL, trước khi fallback có cơ hội đọc `label`.

```bash
bash labs/aws-hub-34/ship.sh broken
```

> **Chưa đo.** Các mã HTTP qua ALB và trạng thái workflow trên cloud là kết quả dự kiến. SQL đã được kiểm riêng trên PostgreSQL cục bộ. Dùng log, revision và header của lần chạy sandbox để ghi nhận kết quả thật.

### 4.3 Mở rộng schema và thử lại cùng phiên bản

Trước khi sửa, ghi lại `X-Release` của lượt 500 và thời điểm lỗi trong CloudWatch. Sau đó chạy chế độ `expand`. Workflow dùng revision đang phục vụ để chạy một ECS task riêng với cùng mạng VPC, thay command bằng lệnh mở rộng schema. Task chờ commit SQL rồi mới thoát 0. Vì chế độ này không thay service, `X-Release` sau khi gọi lại phải giữ nguyên. Sự khác biệt bạn quan sát được là `/label` quay về `Lantern` trong khi image vẫn như cũ. Chính việc giữ revision giúp phân biệt tác dụng của migration với tác dụng của một lượt build khác.

```sql
ALTER TABLE props ADD COLUMN IF NOT EXISTS display_name text;
```

```bash
bash labs/aws-hub-34/ship.sh expand
```

Trong `labs/aws-hub-34/.github/workflows/release.yml`, chế độ `safe` đặt bước expand trước rollout. Trích đoạn dưới giữ điều kiện của hai bước và lời gọi chính. Workflow đầy đủ lấy mạng và revision của service, chạy task, chờ dừng rồi kiểm exit code trước khi sang bước kế tiếp. Nếu muốn thử `safe` như một lượt phát hành mới với schema cũ, hãy dựng lại lab, chạy `baseline` rồi chạy `safe` thay cho `broken`. Chạy `safe` trên stack vừa sửa vẫn hợp lệ vì câu ALTER có `IF NOT EXISTS`, nhưng lúc đó không còn tái hiện được điều kiện schema ban đầu.

```yaml
- name: Expand schema in PostgreSQL
  if: inputs.phase == 'expand' `` inputs.phase == 'safe'
  run: `
    # Run the ECS migration task and wait for it to stop.
    aws ecs describe-tasks --cluster "$LAB" --tasks "$task" --output json |
      jq -e '.tasks[0].containers[] | select(.name == "app") | .exitCode == 0'
- name: Roll out image
  if: inputs.phase != 'expand'
  run: `
    # Build, publish and register the image revision.
    aws ecs update-service --cluster "$LAB" --service "$LAB" \
      --task-definition "$rev" --desired-count 1 >/dev/null
```

### 4.4 Dọn và chốt bằng chứng

Từ một phiên Bash mới ở thư mục gốc repo, gọi cleanup. Script nạp lại trạng thái và xác nhận profile còn trỏ vào đúng account trước khi làm việc. Nó huỷ và chờ workflow, dừng task migration còn sót rồi mới xoá stack, vì một job hoặc task đang chạy có thể tiếp tục giữ hoặc đổi tài nguyên mà bạn đang dọn. Sau khi stack biến mất, script xoá CNAME xác thực còn sót, deregister và xoá revision ngoài stack, rồi xoá repo lab. OIDC provider chỉ bị xoá khi setup là bên tạo nó. Hosted zone có sẵn vẫn được giữ lại.

```bash
bash labs/aws-hub-34/cleanup.sh
```

Nếu một API dọn gặp lỗi, giữ file trạng thái để chạy lại sau khi xử lý lỗi đó. Dấu mốc kết thúc của bài làm là hai bằng chứng rõ ràng. Thứ nhất, bạn có cùng commit trả 500 trước ALTER và 200 sau ALTER. Thứ hai, stack đã xoá xong và repo GitHub lab đã được dọn. Chỉ nhìn service về 0 sẽ bỏ sót ALB, DB và những khoản tính theo thời gian.

## 5. Tự kiểm

**1. Vì sao so kết quả qua cùng domain ở cả hai phía của migration?**

<details>
<summary>Đáp án</summary>

Giữ cùng domain giữ được đường DNS, TLS và ALB trong phép so. Nếu một lần dùng endpoint khác, bạn chưa biết thay đổi đến từ nơi nhận request hay từ schema. Header commit cho biết hai phép đo thật sự chạm cùng bản app, còn nội dung nhãn chứng minh đúng truy vấn nghiệp vụ đã chạy được sau ALTER.

</details>

**2. Vì sao job số 58 và ECS có thể báo thành công trong khi người trực vẫn lỗi?**

<details>
<summary>Đáp án</summary>

Job đã đẩy image và đổi revision, còn ECS đã thấy task trả lời probe theo cấu hình. Route `/healthz` chỉ kiểm tiến trình HTTP nên rollout có thể ổn định ngay cả khi cột mà `/label` dùng chưa tồn tại. Muốn nghiệm thu bản mới, kiểm exit của migration rồi yêu cầu route thật trả nhãn đúng cùng header của commit mới.

</details>

**3. Vì sao thêm cột giữ được rollback, còn bỏ cột cũ có thể phá rollback?**

<details>
<summary>Đáp án</summary>

Sau expand, bản cũ còn đọc được `label` vì schema giữ nguyên cột đó. Bản mới cũng dùng được hàng chưa backfill vì giá trị `NULL` khiến truy vấn lấy `label`. Nếu contract bỏ `label` quá sớm, đổi lại ARN cũ vẫn đưa traffic về code cũ, nhưng PostgreSQL sẽ báo thiếu cột. Vì vậy phải xác nhận các bên đọc và ghi đã rời cột cũ trước khi thu gọn.

</details>

**Ôn lại — Bài 33. Sau HTTP 202, vì sao cần giữ ARN?**

<details>
<summary>Đáp án</summary>

HTTP 202 nhận yêu cầu nhưng công việc còn chạy qua nhiều bước. ARN mở đúng execution của yêu cầu đó, nên bạn kiểm được nó tới bước ghi hay dừng trước đó. Tương tự, trạng thái rollout trong bài này giúp khoanh đúng lượt phát hành, còn cần thêm kết quả riêng của lượt đọc dữ liệu.

</details>

## 6. Đi sâu

- [[cap-03-deploy]] — Xem khi cần triển khai frontend và migration cho ứng dụng của course CAPSTONE.
- [[dva-d3-03-deploy-strategies]] — Xem để chọn mốc nghiệm thu và điều kiện rollback khi dùng chiến lược khác rolling.
- [[be-02-database-engineering]] — Xem khi hai phiên bản cùng phải đọc trong thời gian schema còn thay đổi.

→ Khép lại AWS thực chiến, chọn bước ôn tiếp theo ở [lộ trình chứng chỉ AWS](/aws).
