Tôi đã đọc hết 8 bài (bỏ phần SVG) và đối chiếu với BRIEF, OUTLINE, bài mẫu hub-07, hub-06/15/16 và review đợt 2. Các phần đã kiểm và không có lỗi:
- **Phép tính:** tính lại bằng python3, tất cả đều đúng.
- **Lệnh và cú pháp:** `bash -n` qua hết mọi khối lệnh. Biểu thức `jq` của hub-20 chạy thật ra đúng kết quả. Ba bản CDK mà hub-23 ghim đều có trên npm.
- **Gate:** gate PASS cả 8 bài.
- **Wiki link:** 24 wiki link đều có slug thật.
- **Đầu lab:** cả 8 lab đều mở bằng `export AWS_PROFILE` rồi `get-caller-identity`.

**Chung cho cả đợt**
- [nên sửa] Mở bài lại lặp khuôn. Ba bài mở bằng "Phiếu … ghi": hub-18 "Phiếu bàn giao cho ca đóng gói", hub-21 "Phiếu bàn giao cho lô đóng gói", hub-23 "Phiếu phát hành ghi". Bốn bài 18, 19, 21, 23 cùng bối cảnh kho/đóng gói/nhãn. Hub-23 và hub-24 cùng một ca: giá trị "mode" của một SSM parameter bị đổi. Đề xuất: hub-21 mở bằng câu hỏi của lead, hub-23 mở bằng dòng log CI, và đổi bối cảnh kho ở 2 trong 4 bài.
- [nên sửa] Idempotency bị dạy lại liên tiếp ở 15, 18, 20, 21, cộng câu Ôn lại của 22. Ca mở hub-18 ("thông điệp tạo đơn đến hai lần") là phạm vi của Bài 20. Đề xuất: giữ conditional write nhưng đổi nguồn ghi đè thành job backfill nạp lại bản cũ, hoặc hai màn hình cùng sửa một đơn. Câu Ôn lại của hub-22 nên hỏi về cơ chế của Bài 21 (event đã tới target hay chưa), không hỏi idempotency.
- [độn] Cả 8 bài dài 16.625–17.896 ký tự, vượt mức nhắm 16.500. Bài 21, 22, 23, 25 cần cắt khoảng 1.300 ký tự mỗi bài, chỗ cắt nêu dưới từng bài.

**Bài 18 — DynamoDB**
- [nên sửa] §2.1 — Bài dùng `lane=READY#02` và câu "Hàm băm theo mã đơn chọn hậu tố cố định" trước khi giải thích write sharding ở §2.2, nên người đọc chưa hiểu "#02" là gì. Đề xuất: dời đoạn này sang đầu §2.2.
- [nhỏ — giọng] §2.1 đoạn "Màn kho biết trạng thái…" và §2.2 câu "Đếm số khóa khác nhau mới đo được tập khóa; vẫn cần đo tần suất…" là câu cụt, khó hiểu. Mật độ khoảng 12 thuật ngữ. Đề xuất: gom on-demand/provisioned vào một bảng 2 dòng.
- [độn] §2.3 đoạn Streams và event source mapping không được lab dùng tới. Rút còn 2 câu, cắt được khoảng 600 ký tự.
- Về kỹ thuật: đúng (giá on-demand, 1.000 WCU / 3.000 RCU mỗi partition, mốc gấp đôi đỉnh trong 30 phút, stream giữ 24 giờ). Lab tái hiện đúng ca ghi đè.

**Bài 19 — Chọn kho dữ liệu và cache**
- [nên sửa] §3 — Phép tính chỉ ra cache tiết kiệm "0,11875 USD/tháng" mà không đặt cạnh giá ElastiCache, nên ngầm hiểu sai là cache giúp tiết kiệm tiền. Đề xuất: thêm dòng giá node nhỏ nhất (cache.t4g.micro Valkey khoảng 0,0128 USD/giờ, tức khoảng 9,3 USD/tháng, cần tra lại) và kết luận rằng ở quy mô này cache có lý do là độ trễ và tải lên nguồn, không phải tiền.
- [nên sửa] §2.2/§4 — ElastiCache chỉ được nhắc bằng một câu mơ hồ ("hỏi cùng endpoint từ đường mạng tới cache"), và lab chạy Valkey cục bộ mà không nói vì sao. Đề xuất: thêm 2 câu. ElastiCache chỉ truy cập được từ trong VPC qua SG; lab chạy cục bộ để khỏi dựng EC2 trong VPC và trả tiền node theo giờ.
- [nhỏ] §1 câu "Đội đã tách file PDF ra khỏi bản quy tắc vì hai bên có cách đọc khác nhau" lạc ý. Ở hộp ⏸ thứ hai, phương án C "DynamoDB từ chối đọc" là phương án rơm.
- [độn] Đoạn EBS/EFS/Multi-Attach ở §2.1 (khoảng 700 ký tự) và câu về xác thực quyền xem ở §2.2.
- Về lab: đúng. Ca chạy chồng ra D/C như bài mô tả.

**Bài 20 — SQS và SNS**
- [nhỏ] §3/§4 — "Đơn giá trong ví dụ AWS" trích từ trang chi phí của solution Automated Security Response. Đề xuất: chỉ dùng trang pricing chính thức.
- [nhỏ] §4.2 — Hai lệnh `INSERT` được viết tay nên sổ đôi là giả lập, không gắn với hai lượt nhận. Đề xuất: mỗi file a.json/b.json sinh ra một lệnh INSERT lấy `export_id` từ Body.
- [nhỏ] §5 câu 3 tối nghĩa ("Vì sao một subscription lỗi policy không làm hai worker phí nhận cùng ID?").
- [nhỏ — giọng] Đầu §2.3 là chuỗi câu cụt: "Hai worker đọc chung một queue để chia việc. Kiểm toán cần nhận bản riêng nên có queue riêng."
- Về kỹ thuật: đúng (visibility, receipt handle cũ, long poll 20 giây, cửa sổ dedup FIFO 5 phút, filter mất tới 15 phút để áp dụng).

**Bài 21 — EventBridge và Step Functions**
- [nên sửa] §4 — Lab không chạm Retry/Catch/`ResultPath`, trong khi đây là cơ chế chính của §2.2 và của Tự kiểm câu 2. Đề xuất: thêm một state Task gọi `arn:aws:states:::aws-sdk:ssm:getParameter` mà role không có quyền. State này có `Retry` với `MaxAttempts:1` và `Catch` với `ResultPath:"$.failure"`, rồi đọc kết quả trong history. Vẫn 0 USD.
- [nên sửa] §4.3 dọn — Vòng chờ 18 lượt cho state machine biến mất trước khi xoá role không cần thiết, vì xoá role không phụ thuộc trạng thái DELETING. Đề xuất: rút còn `delete-state-machine`, `delete-role-policy`, hai lệnh `delete-role`, rồi `rm`. Cắt được khoảng 700 ký tự.
- [nhỏ — giọng] §2.1 đoạn "Kiểm từng entry của `PutEvents`…" có 8 câu cụt liền nhau. Đoạn Classic/`eventsv2` (có nguồn) là chi tiết phụ lại đứng đầu phần cơ chế, nên dời xuống thành một câu chú thích.
- Về kỹ thuật: đúng (185 lần retry trong 24 giờ, retrier chờ 2 rồi 4 giây, Express async at-least-once / sync at-most-once, phép tính 2,06 USD).

**Bài 22 — API Gateway**
- [nên sửa, cần xác minh] §2.1/§4.2 — Bài khẳng định phản hồi preflight có allow-origin, allow-methods, và allow-headers chỉ chứa `content-type`. Bảng nguồn không có mệnh đề nào về hành vi của HTTP API khi header được xin không nằm trong AllowHeaders. Có thể gateway trả 204 mà bỏ toàn bộ header `access-control-allow-*`. Đề xuất: viết trung tính ("phản hồi không cấp `x-request-id`") và gắn nhãn `Chưa đo` cho phần output.
- [nên sửa — mật độ] §2.2–2.3 có khoảng 15 thuật ngữ mới (stage, auto-deploy, ba loại authorizer, iss/aud/scope, payload 1.0/2.0, base64, rate/burst, usage plan, API key, quota). Đề xuất: gom authorizer và HTTP/REST vào một bảng, bỏ đoạn payload 1.0/base64. Cắt được khoảng 600 ký tự.
- [nhỏ] §2.3 nói về throttling mà không có con số. Đề xuất: thêm quota mặc định của account mỗi Region (10.000 rps, burst 5.000, cần tra lại). Ở hộp ⏸ thứ hai, phương án A và B là phương án rơm.
- [độn] §4.1 — Hàm `wait_deployment` dài khoảng 25 dòng, và việc suy `PARTITION` từ ARN là thừa với sandbox commercial.

**Bài 23 — CloudFormation và CDK**
- [nhỏ] §1 — Câu mở lộ đáp án ("limited!, có thêm dấu chấm than mà mẫu cho phép không nhận"), nên hộp ⏸ không còn gì để đoán. Đề xuất: chỉ nói "sự kiện tài nguyên có dòng UPDATE_FAILED".
- [nhỏ — mật độ] §2.1 có 6 đoạn định nghĩa liền nhau (template, stack, logical/physical ID, change set, Replacement, synth, cloud assembly, construct path). Đề xuất: đưa Replacement True/False/Conditional vào một bảng 3 dòng.
- [độn] §2.2 đoạn UPDATE_ROLLBACK_FAILED/ResourcesToSkip (khoảng 800 ký tự) không có trong lab, rút còn 2 câu. Ở §4.3, câu "khi anh chạy" nên đổi thành "bạn".
- Về kỹ thuật: đúng (AllowedPattern bị SSM từ chối lúc áp, `wait stack-rollback-complete` chờ đúng UPDATE_ROLLBACK_COMPLETE, drift ở `/Value`, giới hạn 500 resource).

**Bài 24 — Terraform trên AWS**
- [sai] §1 mâu thuẫn với §4.2 — Mở bài viết "dòng `~ value` cho biết lượt apply đầu tiên sẽ đổi chế độ sang `active`", nhưng chính lab ghi provider đánh dấu `value` là sensitive, nên plan chỉ hiện `(sensitive value)`. Người duyệt không thể đọc được "active" từ plan.
- [nên sửa] Ca trùng tài nguyên với Bài 23. Đề xuất: import một SQS queue tạo trên Console với `VisibilityTimeout=120` trong khi HCL để mặc định. Plan sẽ hiện `~ visibility_timeout_seconds = 120 -> 30` đọc được rõ, vẫn 0 USD, và giải quyết luôn lỗi sensitive ở trên.
- [nhỏ] §4.1 — Bài nhắc chờ 15 phút sau khi bật versioning nhưng không có lệnh chờ, lặp đúng lỗi wave2 đã nêu ở hub-16. Đề xuất: thêm `sleep 900` hoặc nói rõ lab bỏ qua bước này. `put-public-access-block` thừa vì đã là mặc định.
- [nhỏ] `allowed_account_ids = [var.account_id]` lấy account từ chính profile đang chạy nên luôn đúng, không kiểm được gì. Provider ghim `= 6.0.0` (06/2025), nên đổi thành `~> 6.0`.
- Về khối dọn: đúng thứ tự, xoá đủ version và delete marker.

**Bài 25 — CI/CD không access key**
- [sai — trùng] §1/§4 — Ca mở bài và lab lặp đúng hộp ⏸ thứ hai và §2.3 của Bài 6: thêm environment làm `sub` đổi, nên STS từ chối. Bài 6 có cả ghi chú subject có ID cho repo tạo sau 15/07/2026. §2.1 còn định nghĩa lại claim, aud, sub và OIDC provider. Đề xuất: đổi ca theo phạm vi OUTLINE (quyền tối thiểu, tách môi trường). Role staging tin `repo:…:*` nên một job trên nhánh `feature` lấy được phiên. Lab cho thấy lần chạy từ `feature` thành công (lỗ hổng), sửa sang subject `environment:` cộng deployment branch policy, rồi chạy lại từ `feature` để thấy bị chặn. §2.1 rút còn một câu trỏ "như Bài 6".
- [nên sửa] §4.1/4.2 — Lab bắt làm tay nhiều bước: đặt branch policy qua UI, tự thay `HUB25_ENV_NAME`, tự lưu YAML (lại thiếu `mkdir -p .github/workflows`), bấm Run workflow trên UI. Đề xuất tự động hoá:
  - `gh api -X PUT repos/$REPO/environments/$ENV_NAME` với `{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}`, rồi `gh api -X POST …/deployment-branch-policies -f name=$BRANCH -f type=branch`.
  - Sinh YAML bằng heredoc có sẵn `$ENV_NAME`.
  - Lần chạy đầu cũng dùng `gh workflow run`.
- [nhỏ] §3 phép tính "15 − 4 = 11 phút" quá hiển nhiên, cùng lỗi wave2 đã chê ở hub-13. Đề xuất: thay bằng ca job dài hơn 900 giây khiến phiên hết hạn giữa chừng. §2.2 cụm "người duyệt… ở gói hỗ trợ" mơ hồ, nên nói rõ gói GitHub nào có tính năng này.
- [độn] Bài dài 17.896 ký tự, sát trần. Cắt đoạn cuối §2.3 và rút gọn nhánh kiểm provider có sẵn.

| Bài | Verdict |
|---|---|
| 18 | SỬA NHẸ (dời đoạn sharding, đổi nguồn ghi đè cho khỏi trùng Bài 20) |
| 19 | SỬA NHẸ (§3 thiếu giá ElastiCache, ElastiCache chỉ có một câu) |
| 20 | OK (chỉ lỗi nhỏ) |
| 21 | SỬA NHẸ (lab chưa có Retry/Catch, khối dọn dài thừa) |
| 22 | SỬA NHẸ (khẳng định preflight chưa có nguồn, mật độ thuật ngữ) |
| 23 | SỬA NHẸ (mở bài lộ đáp án, cắt độn) |
| 24 | SỬA NẶNG (mở bài mâu thuẫn với value sensitive, trùng tài nguyên với 23) |
| 25 | SỬA NẶNG (trùng ca và lab với Bài 6, lab bắt làm tay) |

Brain: không áp dụng, vì đây là việc soát nội dung chứ không phải debug app Avada.